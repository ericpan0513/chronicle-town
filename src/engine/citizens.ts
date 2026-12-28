import { FIGURE_MAP } from '../data/figures';
import { TECH_NODES } from '../data/techTree';
import {
  GRID_SIZE,
  type ActiveEventModal,
  type CityState,
  type CivScarId,
  type EraId,
  type EventDef,
  type FigureInstance,
  type PersonalityTag,
  type RngFn,
} from './types';

const DRAIN_SCARS = new Set<CivScarId>([
  'war_ravaged',
  'plague_shadow',
  'volcanic_winter',
  'quake_ruins',
]);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function formatCitizenPop(pop: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(pop) ? pop : 120));
  if (safe >= 10000) return `${(safe / 1000).toFixed(0)}k`;
  if (safe >= 1000) return `${(safe / 1000).toFixed(1)}k`;
  return String(safe);
}

export function getCitizenVitalityMultiplier(state: CityState): number {
  const pop = Number.isFinite(state.citizenPop) ? state.citizenPop : 120;
  const eraBaseline = 100 + state.era * 160;
  const ratio = pop / eraBaseline;
  // Smoothly map ratio around 1.0 -> [0.85, 1.15]
  const raw = 1 + (ratio - 1) * 0.25;
  return clamp(Number(raw.toFixed(3)), 0.85, 1.15);
}

export function getCitizenMoraleStatus(state: CityState): {
  label: string;
  tone: 'good' | 'neutral' | 'warn';
} {
  const hasDrainScar = (state.activeScars ?? []).some((s) => DRAIN_SCARS.has(s.id));
  if (state.stats.stability < 35 || hasDrainScar) {
    return { label: '人心惶惶', tone: 'warn' };
  }
  if (state.stats.stability >= 65 && (state.citizenPop ?? 120) >= 120) {
    return { label: '安居樂業', tone: 'good' };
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

export function advanceCitizenPopulation(state: CityState): number {
  const current = Number.isFinite(state.citizenPop) ? state.citizenPop : 120;
  const housingCount = state.buildings.filter((b) => b.kind === 'housing').length;
  const popTarget = Math.round(
    120 + state.era * 180 + housingCount * 95 + state.stats.prosperity * 1.4,
  );

  const hasDrainScar = (state.activeScars ?? []).some((s) => DRAIN_SCARS.has(s.id));
  if (state.stats.stability < 35 || hasDrainScar) {
    const drainRate = hasDrainScar && state.stats.stability < 35 ? 0.06 : 0.04;
    const lost = Math.max(3, Math.round(current * drainRate));
    return Math.max(40, current - lost);
  }

  if (state.stats.stability >= 55 && current < popTarget) {
    const gap = popTarget - current;
    const rate = state.stats.stability >= 75 ? 0.075 : 0.045;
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
  if (living.length === 0) return false;
  if ((state.citizenPop ?? 120) < 140) return false;
  if (state.stats.stability < 45) return false;
  if (state.year - (state.lastCitizenSparkYear ?? 0) < 6) return false;

  if (rng() >= 0.15) return false;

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

