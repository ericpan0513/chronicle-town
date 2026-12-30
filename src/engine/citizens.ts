import { REGIME_LABELS } from '../data/eras';
import { FIGURE_MAP } from '../data/figures';
import { POLICY_MAP } from '../data/policies';
import { TECH_NODES } from '../data/techTree';
import {
  GRID_SIZE,
  type ActiveEventModal,
  type CitizenMoraleTier,
  type CityState,
  type CivScarId,
  type EraId,
  type EventDef,
  type FigureInstance,
  type PersonalityTag,
  type PolicyId,
  type RngFn,
} from './types';

const DRAIN_SCARS = new Set<CivScarId>([
  'war_ravaged',
  'plague_shadow',
  'volcanic_winter',
  'quake_ruins',
]);

const HARSH_MORALE_POLICIES = new Set<PolicyId>([
  'salt_iron_monopoly',
  'strict_sea_ban',
  'tariff_protection_wall',
]);

const WELFARE_MORALE_POLICIES = new Set<PolicyId>([
  'public_granary_ration',
  'free_press_charter',
  'eight_hour_labor_law',
  'compute_tax_ubi',
]);

const ERA_GARRISON_THRESHOLD: Record<EraId, number> = {
  1: 28,
  2: 46,
  3: 68,
  4: 95,
  5: 130,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function formatCitizenPop(pop: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(pop) ? pop : 120));
  if (safe >= 10000) return `${(safe / 1000).toFixed(0)}k`;
  if (safe >= 1000) return `${(safe / 1000).toFixed(1)}k`;
  return String(safe);
}

export function getCitizenPopTarget(state: CityState): number {
  const housingCount = state.buildings.filter((b) => b.kind === 'housing').length;
  return Math.round(
    120 + state.era * 180 + housingCount * 95 + state.stats.prosperity * 1.4,
  );
}

export function getCitizenVitalityMultiplier(state: CityState): number {
  const pop = Number.isFinite(state.citizenPop) ? state.citizenPop : 120;
  const eraBaseline = 100 + state.era * 160;
  const ratio = pop / eraBaseline;
  // Smoothly map ratio around 1.0 -> [0.85, 1.15]
  const raw = 1 + (ratio - 1) * 0.25;
  return clamp(Number(raw.toFixed(3)), 0.85, 1.15);
}

export interface CitizenMoraleFactor {
  label: string;
  delta: number;
}

export interface CitizenMoraleBreakdown {
  morale: number;
  tier: CitizenMoraleTier;
  tierLabel: string;
  tone: 'good' | 'neutral' | 'warn' | 'danger';
  yearlyDelta: number;
  factors: CitizenMoraleFactor[];
}

export function getCitizenMoraleValue(state: CityState): number {
  if (typeof state.citizenMorale === 'number' && Number.isFinite(state.citizenMorale)) {
    return clamp(Math.round(state.citizenMorale), 0, 100);
  }
  // Safe fallback for older saves without explicit citizenMorale
  return clamp(Math.round(state.stats.stability * 0.7 + 22), 20, 85);
}

export function getCitizenMoraleTier(morale: number): {
  tier: CitizenMoraleTier;
  tierLabel: string;
  tone: 'good' | 'neutral' | 'warn' | 'danger';
} {
  if (morale >= 75) return { tier: 'boom', tierLabel: '市井熱潮', tone: 'good' };
  if (morale >= 45) return { tier: 'steady', tierLabel: '市井平穩', tone: 'neutral' };
  if (morale >= 25) return { tier: 'grumbling', tierLabel: '怨聲載道', tone: 'warn' };
  return { tier: 'uprising', tierLabel: '怒潮沸騰', tone: 'danger' };
}

export function computeCitizenMoraleBreakdown(state: CityState): CitizenMoraleBreakdown {
  const morale = getCitizenMoraleValue(state);
  const factors: CitizenMoraleFactor[] = [];

  // 1. Stability backdrop (gentle pull, NOT 1:1 with stability)
  const stabPull = clamp(Number(((state.stats.stability - 52) * 0.08).toFixed(2)), -2.6, 2.4);
  if (Math.abs(stabPull) >= 0.15) {
    factors.push({
      label: stabPull >= 0 ? '社稷安穩' : '政局動盪',
      delta: stabPull,
    });
  }

  // 2. Policies (harsh taxes/bans pull morale down even if army keeps stability high!)
  for (const pol of state.activePolicies ?? []) {
    const pName = POLICY_MAP[pol.id]?.name ?? pol.id;
    if (HARSH_MORALE_POLICIES.has(pol.id)) {
      factors.push({ label: `苛政《${pName}》`, delta: -1.15 });
    } else if (WELFARE_MORALE_POLICIES.has(pol.id)) {
      factors.push({ label: `德政《${pName}》`, delta: 0.9 });
    }
  }

  // 3. Active historical scars
  const scars = state.activeScars ?? [];
  if (scars.length > 0) {
    factors.push({ label: `文明創傷×${scars.length}`, delta: Number((-1.35 * scars.length).toFixed(2)) });
  }

  // 4. Heavy militarization burden ("guns vs butter" felt by ordinary citizens)
  if (state.stats.military > ERA_GARRISON_THRESHOLD[state.era]) {
    factors.push({ label: '重兵徭役負擔', delta: -0.95 });
  }

  // 5. Diplomatic trade blockade hurts everyday livelihoods
  if ((state.diplomacy?.blockadeYearsLeft ?? 0) > 0) {
    factors.push({ label: '鄰邦貿易封鎖', delta: -1.1 });
  }

  // 6. Elected leader legitimacy & regime flavor
  const hasElected = Boolean(
    state.electedLeaderUid &&
      state.figures.some((f) => f.alive && f.uid === state.electedLeaderUid),
  );
  if (hasElected) {
    factors.push({ label: '民選領袖孚眾', delta: 0.75 });
  }
  if (state.regime === 'divided') {
    factors.push({ label: '割據戰亂', delta: -1.6 });
  } else if (state.regime === 'republic' || state.regime === 'anarchy_commune') {
    factors.push({ label: `${REGIME_LABELS[state.regime]}民權`, delta: 0.45 });
  }

  // 7. Gentle equilibrium drift at extreme high morale so boom requires active care
  if (morale > 84) {
    factors.push({ label: '高民心自然回落', delta: -0.55 });
  }

  const rawDelta = factors.reduce((sum, f) => sum + f.delta, 0);
  const yearlyDelta = clamp(Number(rawDelta.toFixed(2)), -4.5, 3.5);
  const { tier, tierLabel, tone } = getCitizenMoraleTier(morale);

  return {
    morale,
    tier,
    tierLabel,
    tone,
    yearlyDelta,
    factors,
  };
}

/**
 * Advances independent citizen morale, decrements active boom/strike timers,
 * and triggers non-blocking City Boom (🏮) or Street Strike (🪧) pulses.
 */
export function advanceCitizenMorale(state: CityState, rng: RngFn): void {
  const breakdown = computeCitizenMoraleBreakdown(state);
  const nextMorale = clamp(Number((breakdown.morale + breakdown.yearlyDelta).toFixed(1)), 0, 100);
  state.citizenMorale = nextMorale;

  if ((state.citizenBoomYears ?? 0) > 0) {
    state.citizenBoomYears = Math.max(0, (state.citizenBoomYears ?? 0) - 1);
  }
  if ((state.citizenStrikeYears ?? 0) > 0) {
    state.citizenStrikeYears = Math.max(0, (state.citizenStrikeYears ?? 0) - 1);
  }

  // Mid-tier Grumbling (25..44): non-blocking Street Strike toast
  const strikeCd = state.eventCooldowns['__citizen_strike'] ?? 0;
  if (
    state.year >= 14 &&
    nextMorale < 44 &&
    (state.citizenStrikeYears ?? 0) === 0 &&
    strikeCd <= 0 &&
    !state.activeToast &&
    rng() < (nextMorale < 25 ? 0.24 : 0.16)
  ) {
    state.citizenStrikeYears = 3;
    state.citizenBoomYears = 0;
    state.eventCooldowns['__citizen_strike'] = 15;
    const prosLoss = Math.min(Math.round(state.stats.prosperity * 0.12), 12);
    state.stats.prosperity = Math.max(0, Number((state.stats.prosperity - prosLoss).toFixed(1)));
    state.citizenPop = Math.max(40, (state.citizenPop ?? 120) - 14);
    state.logs.push({
      id: `log_${state.nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'chronicle',
      highlight: true,
      text: `🪧 市井罷市：百姓對苛政與重擔怨聲載道，街坊自發關門罷市 3 年（繁榮 -${prosLoss}、產出 -20%、民口 -14）！`,
    });
    state.activeToast = {
      id: `toast_${state.nextUid++}`,
      eventId: 'citizen_street_strike',
      title: '🪧 街坊罷市減產',
      text: `民心跌至 ${Math.round(nextMorale)}，茶坊與工坊連袂關門抗議！快查「市井民情」安撫百姓！`,
      summaryHint: `繁榮 -${prosLoss} · 繁榮產出 -20%（3年）· 民口 -14`,
      tone: 'citizen',
      year: state.year,
    };
    return;
  }

  // High-tier Boom (>= 76): non-blocking Civic Prosperity Festival toast
  const boomCd = state.eventCooldowns['__citizen_boom'] ?? 0;
  if (
    state.year >= 12 &&
    nextMorale >= 76 &&
    (state.citizenBoomYears ?? 0) === 0 &&
    (state.citizenStrikeYears ?? 0) === 0 &&
    boomCd <= 0 &&
    !state.activeToast &&
    rng() < 0.13
  ) {
    state.citizenBoomYears = 4;
    state.eventCooldowns['__citizen_boom'] = 18;
    state.citizenPop = (state.citizenPop ?? 120) + 20;
    state.logs.push({
      id: `log_${state.nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'chronicle',
      highlight: true,
      text: `🏮 市井繁榮熱潮：百姓安居樂業、萬巷張燈結綵 4 年（繁榮產出 +15%、研發速度 +10%、民口 +20）！`,
    });
    state.activeToast = {
      id: `toast_${state.nextUid++}`,
      eventId: 'citizen_prosperity_boom',
      title: '🏮 市井繁榮熱潮',
      text: `${state.cityName}民心高達 ${Math.round(nextMorale)}！街坊夜市燈火通明，商旅與學徒蜂擁而至！`,
      summaryHint: '繁榮產出 +15% · 科技樹研發 +10%（4年）· 民口 +20',
      tone: 'citizen',
      year: state.year,
    };
  }
}

export function getCitizenMoraleStatus(state: CityState): {
  label: string;
  tone: 'good' | 'neutral' | 'warn';
} {
  const hasDrainScar = (state.activeScars ?? []).some((s) => DRAIN_SCARS.has(s.id));
  const morale = getCitizenMoraleValue(state);
  if (state.stats.stability < 35 || hasDrainScar || morale < 35) {
    return { label: morale < 25 ? '怒潮沸騰' : '人心惶惶', tone: 'warn' };
  }
  if ((state.stats.stability >= 65 && (state.citizenPop ?? 120) >= 120) || morale >= 75) {
    return { label: morale >= 75 ? '市井熱潮' : '安居樂業', tone: 'good' };
  }
  return { label: '市井平穩', tone: 'neutral' };
}

export function getTargetVisibleCitizens(state: CityState): number {
  const housingCount = state.buildings.filter((b) => b.kind === 'housing').length;
  const scarCount = (state.activeScars ?? []).length;
  const raw = Math.round(
    5 + state.era * 2 + housingCount * 1.3 + (state.stats.stability - 50) * 0.08 - scarCount * 2,
  );
  return clamp(raw, 6, 22);
}

export function getCitizenRoleDistribution(state: CityState): {
  folk: number;
  worker: number;
  scholar: number;
  militia: number;
  total: number;
} {
  const hasWorkshop =
    state.buildings.some((b) => b.kind === 'workshop') ||
    state.buildings.filter((b) => b.kind === 'housing').length >= 2;
  const hasScholar =
    state.unlockedTechNodes.includes('writing_chronicles') ||
    state.buildings.some((b) => b.kind === 'academy') ||
    state.civTags.includes('enlightened');
  const hasMilitia =
    state.buildings.some((b) => b.kind === 'barracks') ||
    state.civTags.includes('martial');

  const slots: Array<'folk' | 'worker' | 'scholar' | 'militia'> = ['folk', 'folk'];
  if (hasWorkshop) slots.push('worker', 'worker');
  if (hasScholar) slots.push('scholar');
  if (hasMilitia) slots.push('militia');

  const total = getTargetVisibleCitizens(state);
  const counts = { folk: 0, worker: 0, scholar: 0, militia: 0, total };
  for (let i = 0; i < total; i += 1) {
    counts[slots[i % slots.length]] += 1;
  }
  return counts;
}

const CITIZEN_ROLE_TITLES: Record<EraId, Record<'folk' | 'worker' | 'scholar' | 'militia', string>> = {
  1: { folk: '部落採集者', worker: '打製石匠', scholar: '結繩記事人', militia: '狩獵長矛手' },
  2: { folk: '市集小販', worker: '青銅鑄工', scholar: '竹簡書生', militia: '城邦甲士' },
  3: { folk: '坊市茶客', worker: '鐵坊巧匠', scholar: '書院學子', militia: '府兵巡衛' },
  4: { folk: '街坊市民', worker: '蒸汽技工', scholar: '報館記者', militia: '國民警衛' },
  5: { folk: '都會上班族', worker: '工程師傅', scholar: '開源極客', militia: '維安巡官' },
};

const CITIZEN_SURNAMES = ['阿林', '小陳', '阿明', '阿秀', '老周', '阿華', '小蘇', '老鄭'];

export interface CitizenInspectorProfile {
  displayName: string;
  roleTitle: string;
  roleIcon: string;
  moodLabel: string;
  moodTone: 'good' | 'neutral' | 'warn' | 'danger';
  quote: string;
  policyOpinion: string;
  favoriteLegend: string | null;
}

export function buildCitizenInspectorProfile(
  state: CityState,
  role: 'folk' | 'worker' | 'scholar' | 'militia',
  variant: number,
  bubbleText?: string,
): CitizenInspectorProfile {
  const roleTitle = CITIZEN_ROLE_TITLES[state.era][role];
  const roleIcon =
    role === 'worker' ? '🛠️' : role === 'scholar' ? '📚' : role === 'militia' ? '🛡️' : '🧑‍🌾';
  const nameIdx = Math.abs(variant + state.era * 3 + role.length) % CITIZEN_SURNAMES.length;
  const displayName = `${CITIZEN_SURNAMES[nameIdx]}（${roleTitle}）`;

  const moraleInfo = computeCitizenMoraleBreakdown(state);
  const living = state.figures.filter((f) => f.alive);
  const fav = living.length > 0 ? living[Math.abs(variant) % living.length] : null;

  let quote = bubbleText ?? '';
  if (!quote) {
    if ((state.citizenStrikeYears ?? 0) > 0) {
      quote = '街坊都在罷市抗議呢，官府總該聽聽百姓心聲了吧！';
    } else if ((state.citizenBoomYears ?? 0) > 0) {
      quote = '最近夜市燈火通明，生意好到收錢收到手軟！';
    } else if (moraleInfo.tier === 'uprising') {
      quote = '賦稅重、日子苦，大家已經準備上街請願了…';
    } else if (fav) {
      quote = `剛才在廣場偷聽${fav.name}說話，雖然聽不太懂但感覺超厲害！`;
    } else {
      quote = `在${state.cityName}過著平凡又帶點歪史味的一天。`;
    }
  }

  let policyOpinion = `目前實行「${REGIME_LABELS[state.regime]}」，`;
  if ((state.diplomacy?.blockadeYearsLeft ?? 0) > 0) {
    policyOpinion += `鄰邦正在貿易封鎖（剩 ${state.diplomacy!.blockadeYearsLeft} 年），市集物價漲了不少。`;
  } else if (state.activePolicies.length > 0) {
    const firstPol = POLICY_MAP[state.activePolicies[0].id];
    const isHarsh = HARSH_MORALE_POLICIES.has(state.activePolicies[0].id);
    policyOpinion += firstPol
      ? isHarsh
        ? `街坊私下抱怨《${firstPol.name}》管得太緊。`
        : `大家對《${firstPol.name}》普遍頗有好評。`
      : '百姓正觀望朝廷新動向。';
  } else {
    policyOpinion +=
      moraleInfo.morale >= 65
        ? '街坊氣氛融洽，對未來充滿期待！'
        : '大家盼著城裡能出點安民良策。';
  }

  return {
    displayName,
    roleTitle,
    roleIcon,
    moodLabel: `${moraleInfo.tierLabel}（民心 ${Math.round(moraleInfo.morale)}）`,
    moodTone: moraleInfo.tone,
    quote,
    policyOpinion,
    favoriteLegend: fav ? fav.name : null,
  };
}

export function advanceCitizenPopulation(state: CityState): number {
  const current = Number.isFinite(state.citizenPop) ? state.citizenPop : 120;
  const popTarget = getCitizenPopTarget(state);
  const morale = getCitizenMoraleValue(state);

  const hasDrainScar = (state.activeScars ?? []).some((s) => DRAIN_SCARS.has(s.id));
  if (state.stats.stability < 35 || hasDrainScar || morale < 25) {
    const drainRate =
      (hasDrainScar && state.stats.stability < 35) || morale < 25 ? 0.055 : 0.04;
    const lost = Math.max(3, Math.round(current * drainRate));
    return Math.max(40, current - lost);
  }

  if ((state.stats.stability >= 55 || morale >= 70) && current < popTarget) {
    const gap = popTarget - current;
    const rate = state.stats.stability >= 75 || morale >= 75 ? 0.075 : 0.045;
    const gain = Math.max(4, Math.round(Math.min(gap, Math.max(current * rate, gap * 0.12))));
    return Math.min(popTarget, current + gain);
  }

  if (current > popTarget * 1.25) {
    return Math.max(40, current - Math.max(2, Math.round((current - popTarget) * 0.05)));
  }

  // Mild natural drift when stability is moderate (35-54)
  if (current < popTarget) {
    return Math.min(popTarget, current + Math.max(1, Math.round(current * 0.015)));
  }

  return Math.max(40, current);
}

export interface ElectionTally {
  winner: FigureInstance;
  runnerUp: FigureInstance;
  winnerPct: number;
  runnerUpPct: number;
  reasonText: string;
}

function figureHasAnyTag(fig: FigureInstance, tags: PersonalityTag[]): boolean {
  const def = FIGURE_MAP[fig.figureId];
  return Boolean(def && tags.some((t) => def.personalityTags.includes(t)));
}

function candidateProminence(fig: FigureInstance): number {
  const def = FIGURE_MAP[fig.figureId];
  if (!def) return fig.contributionScore;
  const statSum =
    def.stats.stability + def.stats.prosperity + def.stats.military + def.stats.tech;
  return fig.contributionScore * 0.5 + statSum;
}

export function selectElectionCandidates(
  state: CityState,
): [FigureInstance, FigureInstance] | null {
  if (state.regime === 'divided') return null;
  const living = state.figures.filter((f) => f.alive);
  if (living.length < 2) return null;

  const sortByProminence = (list: FigureInstance[]) =>
    [...list].sort((a, b) => candidateProminence(b) - candidateProminence(a));

  if (state.regime === 'monarchy' || state.regime === 'feudal' || state.regime === 'tribal') {
    const rulers = sortByProminence(living.filter((f) => figureHasAnyTag(f, ['ruler'])));
    if (rulers.length < 2) return null;
    return [rulers[0], rulers[1]];
  }

  if (state.regime === 'technocracy') {
    const pool = sortByProminence(
      living.filter((f) => figureHasAnyTag(f, ['scientist', 'visionary', 'ruler'])),
    );
    if (pool.length < 2) return null;
    return [pool[0], pool[1]];
  }

  // republic, anarchy_commune, merchant_league: rulers first, then civic/philosopher/revolutionary/merchant
  const rulers = sortByProminence(living.filter((f) => figureHasAnyTag(f, ['ruler'])));
  const civic = sortByProminence(
    living.filter(
      (f) =>
        !rulers.some((r) => r.uid === f.uid) &&
        figureHasAnyTag(f, ['philosopher', 'revolutionary', 'merchant']),
    ),
  );
  const combined = [...rulers, ...civic];
  if (combined.length < 2) return null;
  return [combined[0], combined[1]];
}

export function computeElectionTally(
  state: CityState,
  candA: FigureInstance,
  candB: FigureInstance,
): ElectionTally {
  const policyIds = new Set((state.activePolicies ?? []).map((p) => p.id));
  const tags = new Set(state.civTags ?? []);

  const scoreCandidate = (fig: FigureInstance) => {
    const def = FIGURE_MAP[fig.figureId];
    if (!def) return { score: 10, factors: [] as string[] };

    let score = def.stats.stability + def.stats.prosperity + def.stats.tech * 0.5 + 8;
    const factors: string[] = [];

    if (tags.has('martial')) {
      score += def.stats.military * 1.4;
      if (def.stats.military >= 7) factors.push('尚武民風');
    }
    if (tags.has('enlightened') || tags.has('visionary')) {
      score += def.stats.tech * 1.3;
      if (figureHasAnyTag(fig, ['philosopher', 'scientist', 'visionary'])) {
        score += 6;
        factors.push(tags.has('enlightened') ? '啟蒙思潮' : '狂想遠見');
      }
    }
    if (tags.has('poetic') || tags.has('decadent')) {
      score += def.stats.prosperity * 1.2;
      if (figureHasAnyTag(fig, ['poet', 'hedonist'])) {
        score += 5;
        factors.push(tags.has('poetic') ? '詩意風雅' : '奢靡享樂');
      }
    }
    if (tags.has('superstitious') && figureHasAnyTag(fig, ['ruler', 'ambitious'])) {
      score += 7;
      factors.push('天命威望');
    }

    if (
      state.regime === 'merchant_league' ||
      policyIds.has('free_trade_port') ||
      policyIds.has('private_land_deed')
    ) {
      score += def.stats.prosperity * 0.9;
      if (figureHasAnyTag(fig, ['merchant'])) {
        score += 6;
        factors.push('通商市集派');
      }
    }
    if (
      state.regime === 'republic' ||
      state.regime === 'anarchy_commune' ||
      policyIds.has('free_press_charter') ||
      policyIds.has('eight_hour_labor_law') ||
      policyIds.has('compute_tax_ubi')
    ) {
      if (figureHasAnyTag(fig, ['philosopher', 'revolutionary', 'medical'])) {
        score += 7;
        factors.push('公民自由呼聲');
      }
    }
    if (
      state.regime === 'monarchy' ||
      state.regime === 'feudal' ||
      policyIds.has('salt_iron_monopoly') ||
      policyIds.has('strict_sea_ban') ||
      policyIds.has('tariff_protection_wall')
    ) {
      if (figureHasAnyTag(fig, ['ruler', 'general', 'ambitious'])) {
        score += 6;
        factors.push('集權秩序派');
      }
    }
    if (state.regime === 'technocracy' && figureHasAnyTag(fig, ['scientist', 'visionary'])) {
      score += 8;
      factors.push('科研精英體制');
    }

    return { score, factors };
  };

  const resA = scoreCandidate(candA);
  const resB = scoreCandidate(candB);

  const aWins = resA.score >= resB.score;
  const winner = aWins ? candA : candB;
  const runnerUp = aWins ? candB : candA;
  const winRes = aWins ? resA : resB;
  const loseScore = aWins ? resB.score : resA.score;

  const total = Math.max(1, winRes.score + loseScore);
  const rawPct = Math.round((winRes.score / total) * 100);
  const winnerPct = clamp(rawPct <= 50 ? 51 : rawPct, 51, 68);
  const runnerUpPct = 100 - winnerPct;

  const uniqueFactors = Array.from(new Set(winRes.factors)).slice(0, 2);
  const reasonText =
    uniqueFactors.length > 0
      ? `受「${uniqueFactors.join('＋')}」帶動，市民選票多數倒向【${winner.name}】`
      : `憑藉較高城中聲望與治世口碑，市民選票略勝一籌支持【${winner.name}】`;

  return { winner, runnerUp, winnerPct, runnerUpPct, reasonText };
}

export function canTriggerCityElection(state: CityState, allowRegularEvents: boolean): boolean {
  if (!allowRegularEvents) return false;
  if (state.era < 2 || state.regime === 'divided') return false;
  if (state.stats.stability <= 0 || state.activeEvent || state.pendingEndingOffer) return false;
  if ((state.eventCooldowns.__global ?? 0) > 4) return false;

  const lastElection = state.lastElectionYear ?? 0;
  const hasLivingElected = Boolean(
    state.electedLeaderUid &&
      state.figures.some((f) => f.alive && f.uid === state.electedLeaderUid),
  );
  if (hasLivingElected) {
    if (state.year - lastElection < 22) return false;
  } else if (lastElection > 0 && state.year - lastElection < 10) {
    return false;
  }

  return selectElectionCandidates(state) !== null;
}

export function buildCityElectionModal(
  state: CityState,
  electionDef: EventDef,
  buildModal: (state: CityState, ev: EventDef, actors: FigureInstance[]) => ActiveEventModal,
): ActiveEventModal | null {
  const pair = selectElectionCandidates(state);
  if (!pair) return null;
  const tally = computeElectionTally(state, pair[0], pair[1]);
  const modal = buildModal(state, electionDef, [tally.winner, tally.runnerUp]);
  const scoreboard = `\n\n📊 市民開票：${tally.winner.name} ${tally.winnerPct}% vs ${tally.runnerUp.name} ${tally.runnerUpPct}%（${tally.reasonText}）。`;
  return {
    ...modal,
    chronicleText: `${modal.chronicleText}${scoreboard}`,
  };
}

const CITIZEN_HOUSING_NAMES: Record<EraId, string> = {
  1: '茅草屋',
  2: '磚瓦民宅',
  3: '雕樑府第',
  4: '紅磚聯排屋',
  5: '摩天公寓',
};

export function maybeTriggerCitizenSpark(state: CityState, rng: RngFn): boolean {
  const living = state.figures.filter((f) => f.alive);
  const morale = getCitizenMoraleValue(state);

  // Leaderless / Empty-town safety net: citizens rally to accelerate recruitment (+25%) without auto-ascending tech
  if (living.length === 0) {
    if (morale < 35) return false;
    if (state.year - (state.lastCitizenSparkYear ?? 0) < 4) return false;
    if (rng() >= 0.35) return false;
    state.draftProgress += 25;
    if (state.draftProgress >= 100) {
      state.draftProgress -= 100;
      state.draftCharges += 1;
    }
    state.lastCitizenSparkYear = state.year;
    state.logs.push({
      id: `log_${state.nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'chronicle',
      highlight: true,
      text: '📣 草莽舉賢：無賢空窗期，城中百姓自發奔走推舉民間奇才，招募進度 +25%！',
    });
    return true;
  }

  if ((state.citizenPop ?? 120) < 140) return false;
  if (state.stats.stability < 45 && morale < 60) return false;
  if (state.year - (state.lastCitizenSparkYear ?? 0) < 6) return false;

  const sparkChance = morale >= 75 ? 0.21 : 0.15;
  if (rng() >= sparkChance) return false;

  const roll = rng();

  // Option A (0..0.38): Street eavesdropping tech insight (+7% to active researching node)
  const activeNode = TECH_NODES.find(
    (n) =>
      !state.unlockedTechNodes.includes(n.id) &&
      n.prereqs.every((p) => state.unlockedTechNodes.includes(p)) &&
      state.year >= n.minYear &&
      (!n.conditions?.minTech || state.stats.tech >= n.conditions.minTech),
  );
  if (roll < 0.38 && activeNode) {
    const cur = state.techProgress[activeNode.id] ?? 0;
    state.techProgress[activeNode.id] = Math.min(99, Number((cur + 7).toFixed(1)));
    state.lastCitizenSparkYear = state.year;
    state.logs.push({
      id: `log_${state.nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'chronicle',
      highlight: true,
      text: `💡 庶民頓悟：街坊百姓長期旁聽名家論道，自發為「${activeNode.icon} ${activeNode.name}」推進 +7% 研發進度！`,
    });
    return true;
  }

  // Option B (0.38..0.72): Citizens build a new housing tile themselves
  const maxBuildings = 6 + state.era * 4;
  if (roll < 0.72 && state.buildings.length < maxBuildings) {
    const occupied = new Set(state.buildings.map((b) => `${b.gridX},${b.gridY}`));
    const free: Array<{ x: number; y: number }> = [];
    for (let x = 0; x < GRID_SIZE; x += 1) {
      for (let y = 0; y < GRID_SIZE; y += 1) {
        if (!occupied.has(`${x},${y}`)) free.push({ x, y });
      }
    }
    if (free.length > 0) {
      const tile = free[Math.floor(rng() * free.length)];
      const name = CITIZEN_HOUSING_NAMES[state.era];
      state.buildings.push({
        id: `bld_${state.nextUid++}`,
        kind: 'housing',
        name,
        eraBuilt: state.era,
        gridX: tile.x,
        gridY: tile.y,
        builtYear: state.year,
        builderName: '城中百姓',
        popAnim: 0,
      });
      state.citizenPop = (state.citizenPop ?? 120) + 25;
      state.lastCitizenSparkYear = state.year;
      state.logs.push({
        id: `log_${state.nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'chronicle',
        highlight: true,
        text: `🏘️ 街坊自建：城中百姓互助添瓦，自發建起新「${name}」（人口 +25）！`,
      });
      return true;
    }
  }

  // Option C: Grassroots folk recommendation boosts draftProgress +20
  state.draftProgress += 20;
  if (state.draftProgress >= 100) {
    state.draftProgress -= 100;
    state.draftCharges += 1;
  }
  state.lastCitizenSparkYear = state.year;
  state.logs.push({
    id: `log_${state.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'chronicle',
    highlight: true,
    text: `📣 草莽舉賢：茶肆酒館百姓奔走相告舉薦奇才，招募進度大幅提前 +20%！`,
  });
  return true;
}

