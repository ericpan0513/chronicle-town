import { CIV_TAG_LABELS, REGIME_LABELS } from '../data/eras';
import { DISASTER_MAP, DISASTER_MODULES, isDisasterEligible, type DisasterModuleDef } from '../data/disasters';
import { FIGURE_MAP } from '../data/figures';
import { POLICY_MAP } from '../data/policies';
import { getRunSeedDef } from '../data/runSeeds';
import { CIV_SCAR_MAP } from '../data/scars';
import { TECH_NODE_MAP, TECH_NODES } from '../data/techTree';
import type {
  ActiveEventModal,
  ActiveToastBanner,
  BuildingInstance,
  BuildingKind,
  CityState,
  DisasterId,
  FigureInstance,
  RngFn,
} from './types';

export interface DisasterWeightEntry {
  def: DisasterModuleDef;
  weight: number;
  reasons: string[];
}

export interface DisasterRiskProfileEntry {
  def: DisasterModuleDef;
  probabilityPct: number;
  reasons: string[];
  livingHeroes: string[];
  activePolicies: string[];
  cooldownYears: number;
}

const BUILDING_KIND_ZH: Record<Exclude<BuildingKind, 'campfire' | 'wonder'>, string> = {
  housing: '民居',
  workshop: '工坊',
  market: '市集',
  barracks: '兵營',
  academy: '學堂',
};

function evaluateDisasterWeight(def: DisasterModuleDef, state: CityState): DisasterWeightEntry {
  let weight = def.baseWeight;
  const reasons: string[] = [];

  for (const bonus of def.structureBonuses) {
    let matched = false;
    if (bonus.buildingKind) {
      const count = state.buildings.filter((b) => b.kind === bonus.buildingKind).length;
      if (count > 0) {
        const scaled = bonus.delta * Math.min(2, count);
        weight += scaled;
        reasons.push(`${BUILDING_KIND_ZH[bonus.buildingKind]}×${count}`);
      }
    } else if (bonus.minBuildings !== undefined && state.buildings.length >= bonus.minBuildings) {
      matched = true;
      reasons.push(`建築≥${bonus.minBuildings}`);
    } else if (bonus.minWonders !== undefined && state.wondersBuilt.length >= bonus.minWonders) {
      matched = true;
      reasons.push(`奇觀≥${bonus.minWonders}`);
    } else if (bonus.minCitizenPop !== undefined && state.citizenPop >= bonus.minCitizenPop) {
      matched = true;
      reasons.push(`民口≥${bonus.minCitizenPop}`);
    } else if (bonus.eraLte !== undefined && state.era <= bonus.eraLte) {
      matched = true;
    } else if (bonus.eraIn && bonus.eraIn.includes(state.era)) {
      matched = true;
    } else if (bonus.civTag && state.civTags.includes(bonus.civTag)) {
      matched = true;
      reasons.push(`${CIV_TAG_LABELS[bonus.civTag]}民風`);
    } else if (bonus.regime && state.regime === bonus.regime) {
      matched = true;
      reasons.push(REGIME_LABELS[bonus.regime]);
    } else if (bonus.policy && state.activePolicies.some((p) => p.id === bonus.policy)) {
      matched = true;
      const pName = POLICY_MAP[bonus.policy]?.name ?? bonus.policy;
      reasons.push(bonus.delta < 0 ? `《${pName}》減險` : `《${pName}》`);
    } else if (bonus.techNode && state.unlockedTechNodes.includes(bonus.techNode)) {
      matched = true;
      const tName = TECH_NODE_MAP[bonus.techNode]?.name ?? bonus.techNode;
      reasons.push(bonus.delta < 0 ? `${tName}減險` : tName);
    }

    if (matched) {
      weight += bonus.delta;
    }
  }

  const clamped = Math.max(0.15, Number(weight.toFixed(2)));
  return { def, weight: clamped, reasons };
}

export function computeDisasterWeights(state: CityState): DisasterWeightEntry[] {
  const entries: DisasterWeightEntry[] = [];
  for (const def of DISASTER_MODULES) {
    if (!isDisasterEligible(def, state)) continue;
    entries.push(evaluateDisasterWeight(def, state));
  }
  return entries;
}

/**
 * Returns the Top-N highest-risk dynamic disasters for the current era & tech level,
 * including normalized probability %, Chinese risk drivers, and living hero/policy mitigators.
 */
export function getCityDisasterRiskProfile(
  state: CityState,
  topN = 3,
): DisasterRiskProfileEntry[] {
  const eraTechEligible = DISASTER_MODULES.filter((def) => {
    if (state.era < def.minEra || state.era > def.maxEra) return false;
    if (state.year < def.minYear) return false;
    if (def.requiredTechNodeId && !state.unlockedTechNodes.includes(def.requiredTechNodeId)) {
      return false;
    }
    if (
      def.requiredAnyTechOrEra &&
      !state.unlockedTechNodes.includes(def.requiredAnyTechOrEra.techNodeId) &&
      state.era < def.requiredAnyTechOrEra.era
    ) {
      return false;
    }
    if (def.forbiddenTechNodeId && state.unlockedTechNodes.includes(def.forbiddenTechNodeId)) {
      return false;
    }
    return true;
  });

  if (eraTechEligible.length === 0) return [];
  const weighted = eraTechEligible.map((def) => {
    const entry = evaluateDisasterWeight(def, state);
    const cooldownYears = state.disasterCooldowns?.[def.id] ?? 0;
    return { ...entry, cooldownYears };
  });
  const activeWeightTotal = weighted
    .filter((e) => e.cooldownYears <= 0)
    .reduce((sum, e) => sum + e.weight, 0);
  const living = state.figures.filter((f) => f.alive);

  return weighted
    .sort((a, b) => {
      const aCooling = a.cooldownYears > 0 ? 1 : 0;
      const bCooling = b.cooldownYears > 0 ? 1 : 0;
      if (aCooling !== bCooling) return aCooling - bCooling;
      return b.weight - a.weight;
    })
    .slice(0, topN)
    .map((entry) => {
      const { def, weight, reasons, cooldownYears } = entry;
      const livingHeroes = living
        .filter((f) => {
          if (def.heroMitigators.figureIds?.includes(f.figureId)) return true;
          const fDef = FIGURE_MAP[f.figureId];
          return Boolean(
            fDef &&
              def.heroMitigators.personalities?.some((t) => fDef.personalityTags.includes(t)),
          );
        })
        .map((f) => f.name);
      const activePolicies = (state.activePolicies ?? [])
        .filter((p) => def.policyMitigators.includes(p.id))
        .map((p) => POLICY_MAP[p.id]?.name ?? p.id);

      const probabilityPct =
        cooldownYears > 0 || activeWeightTotal <= 0
          ? 0
          : Math.round((weight / activeWeightTotal) * 100);

      return {
        def,
        probabilityPct,
        reasons: reasons.slice(0, 3),
        livingHeroes,
        activePolicies,
        cooldownYears,
      };
    });
}

export function canTriggerDynamicDisaster(state: CityState, allowRegularEvents: boolean): boolean {
  if (!allowRegularEvents) return false;
  if (state.year < 16) return false;
  if (state.activeEvent || state.pendingEndingOffer || state.completedEndingId) return false;
  if ((state.eventCooldowns['__global'] ?? 0) > 2) return false;
  if ((state.activeScars?.length ?? 0) >= 2) return false;
  if (state.stats.stability <= 22) return false;

  // Don't pile onto imminent or recent foreign raids
  if (state.raidWarning && state.raidWarning.arrivalYear - state.year <= 2) return false;
  if (state.lastRaidYear > 0 && state.year - state.lastRaidYear <= 5) return false;

  const isFirst = !state.lastDisasterYear;
  const elapsed = state.year - (state.lastDisasterYear ?? 0);
  if (isFirst ? elapsed < 16 : elapsed < 18) return false;

  return true;
}

function findHeroMitigator(state: CityState, def: DisasterModuleDef): FigureInstance | undefined {
  const living = state.figures.filter((f) => f.alive);
  if (def.heroMitigators.figureIds?.length) {
    const exact = living.find((f) => def.heroMitigators.figureIds!.includes(f.figureId));
    if (exact) return exact;
  }
  if (def.heroMitigators.personalities?.length) {
    const byTag = living.find((f) => {
      const fDef = FIGURE_MAP[f.figureId];
      return fDef && def.heroMitigators.personalities!.some((t) => fDef.personalityTags.includes(t));
    });
    if (byTag) return byTag;
  }
  return undefined;
}

function findTargetBuilding(
  state: CityState,
  def: DisasterModuleDef,
  rng: RngFn,
): BuildingInstance | undefined {
  const destructible = state.buildings.filter((b) => b.kind !== 'campfire' && b.kind !== 'wonder');
  if (destructible.length === 0) return undefined;
  const preferred = destructible.filter((b) => def.targetBuildingKinds.includes(b.kind as never));
  const pool = preferred.length > 0 ? preferred : destructible;
  return pool[Math.floor(rng() * pool.length)];
}

function pickWeightedDisaster(entries: DisasterWeightEntry[], rng: RngFn): DisasterModuleDef | null {
  if (entries.length === 0) return null;
  const total = entries.reduce((sum, e) => sum + e.weight, 0);
  if (total <= 0) return entries[0].def;
  let roll = rng() * total;
  for (const e of entries) {
    roll -= e.weight;
    if (roll <= 0) return e.def;
  }
  return entries[entries.length - 1].def;
}

function boostNextTechNode(state: CityState, amount: number): string | null {
  const candidate = TECH_NODES.find(
    (n) =>
      !state.unlockedTechNodes.includes(n.id) &&
      n.prereqs.every((pre) => state.unlockedTechNodes.includes(pre)),
  );
  if (!candidate) return null;
  const nextPct = Math.min(99, Number(((state.techProgress[candidate.id] ?? 0) + amount).toFixed(1)));
  state.techProgress[candidate.id] = nextPct;
  return TECH_NODE_MAP[candidate.id]?.name ?? candidate.name;
}

export interface TriggerDisasterOptions {
  force?: boolean;
  forceCataclysm?: boolean;
  preferredId?: DisasterId;
  allowRegularEvents?: boolean;
}

export interface TriggerDisasterResult {
  disasterId: DisasterId;
  toast: ActiveToastBanner | null;
  modal: ActiveEventModal | null;
}

/**
 * Triggers an A2 modular dynamic disaster on `state` (mutates the cloned `next` state from tickYear).
 * Integrates city-structure weights, named building targeting, hero/policy saves, and B2 relation interlocks.
 */
export function triggerDynamicDisaster(
  state: CityState,
  rng: RngFn,
  options: TriggerDisasterOptions = {},
): TriggerDisasterResult | null {
  const allowRegular = options.allowRegularEvents !== false;
  if (!options.force) {
    if (!canTriggerDynamicDisaster(state, allowRegular)) return null;
    const elapsed = state.year - (state.lastDisasterYear ?? 0);
    const seedDisasterMult = getRunSeedDef(state.runSeedId)?.disasterChanceMult ?? 1;
    const chance = (0.11 + Math.min(0.14, Math.max(0, elapsed - 18) * 0.015)) * seedDisasterMult;
    if (elapsed < 28 && rng() >= chance) return null;
  }

  let def: DisasterModuleDef | null = null;
  if (options.preferredId) {
    def = DISASTER_MAP[options.preferredId] ?? null;
  } else {
    const weights = computeDisasterWeights(state);
    def = pickWeightedDisaster(weights, rng);
  }
  if (!def) return null;

  const targetBuilding = findTargetBuilding(state, def, rng);
  const targetName = targetBuilding?.name ?? `${state.cityName}街坊`;
  const targetTile = targetBuilding
    ? { gx: targetBuilding.gridX, gy: targetBuilding.gridY }
    : undefined;

  const hero = findHeroMitigator(state, def);
  const matchedPolicy = state.activePolicies.find((p) => def!.policyMitigators.includes(p.id));
  const policyDef = matchedPolicy ? POLICY_MAP[matchedPolicy.id] : undefined;

  const living = state.figures.filter((f) => f.alive);
  const livingByUid = new Map(living.map((f) => [f.uid, f]));

  // Check B2 relation interlocks
  const allyPair = state.relations.find(
    (r) => r.type === 'ally' && livingByUid.has(r.aUid) && livingByUid.has(r.bUid),
  );
  const mentorPair = state.relations.find(
    (r) => r.type === 'mentor' && livingByUid.has(r.aUid) && livingByUid.has(r.bUid),
  );
  const tenseRivalPair =
    state.stats.stability < 55
      ? state.relations.find(
          (r) =>
            r.type === 'rival' &&
            r.strength >= 70 &&
            livingByUid.has(r.aUid) &&
            livingByUid.has(r.bUid),
        )
      : undefined;

  // Update cooldowns & timers
  state.lastDisasterYear = state.year;
  state.disasterCooldowns = {
    ...(state.disasterCooldowns ?? {}),
    [def.id]: 36,
  };

  // Decide Great Cataclysm (30% once-per-era modal when year >= 24) vs Non-blocking Toast (70%)
  const canCataclysmHere =
    def.canBeCataclysm &&
    state.year >= 24 &&
    !state.eraCataclysmUsed?.[state.era];
  const isCataclysm =
    canCataclysmHere && (options.forceCataclysm || (!options.force && rng() < 0.3));

  if (isCataclysm) {
    state.eraCataclysmUsed = {
      ...(state.eraCataclysmUsed ?? {}),
      [state.era]: true,
    };
    state.eventCooldowns['__global'] = Math.max(state.eventCooldowns['__global'] ?? 0, 8);

    const modalText = def.cataclysmChronicle
      .replaceAll('{year}', String(state.year))
      .replaceAll('{city}', state.cityName)
      .replaceAll('{target}', targetName);

    const containProsLoss = hero ? 12 : 22 + state.era * 2;
    const containStabLoss = hero ? 1 : 5;
    const containPopLoss = hero ? 8 : 18;
    const containScarYears =
      !hero && def.scarId && (state.activeScars?.length ?? 0) < 2
        ? Math.max(3, (def.scarYears ?? 5) - 1)
        : 0;
    const containHint = hero
      ? `繁榮 -${containProsLoss} · 安定 -${containStabLoss} · 民口 -${containPopLoss} · ${hero.name}應急科技 +6（免創傷）`
      : `繁榮 -${containProsLoss} · 安定 -${containStabLoss} · 民口 -${containPopLoss}${
          containScarYears > 0 ? ` · 創傷 ${containScarYears} 年` : ''
        }`;

    const gambleWinTech = 14 + state.era * 2;
    const gambleFailPros = 20 + state.era * 3;
    const gambleFailScarYears = def.scarId ? (def.scarYears ?? 5) + 1 : 0;
    const gambleHint = `50% 科技 +${gambleWinTech}、安定 +4、繁榮 -6｜50% 繁榮 -${gambleFailPros}、安定 -12、民口 -26${
      gambleFailScarYears > 0 ? `、創傷 ${gambleFailScarYears} 年` : ''
    }`;

    const modal: ActiveEventModal = {
      eventId: `disaster_${def.id}`,
      title: def.cataclysmTitle,
      category: 'negative',
      rarity: 'SSR',
      isNegative: true,
      toastEffect: def.vfx,
      chronicleText: modalText,
      actorNames: hero ? [hero.name] : [],
      actorUids: hero ? [hero.uid] : [],
      targetBuildingId: targetBuilding?.id,
      choices: [
        {
          id: 'contain_disaster',
          label: hero ? `${def.cataclysmChoices.containLabel}（${hero.name}協防）` : def.cataclysmChoices.containLabel,
          hint: containHint,
          unlockBadge: hero ? `${def.heroMitigators.rescueIcon} ${hero.name}應急` : undefined,
          badgeTone: hero ? 'figure' : undefined,
          effect: {
            stats: hero
              ? { prosperity: -containProsLoss, stability: -containStabLoss, tech: 6 }
              : { prosperity: -containProsLoss, stability: -containStabLoss },
            citizenPopDelta: -containPopLoss,
            applyScar:
              containScarYears > 0 && def.scarId
                ? { id: def.scarId, years: containScarYears }
                : undefined,
            chronicleResult: hero
              ? `${hero.name}${def.heroMitigators.rescueVerb}！${def.cataclysmChoices.containResult}`
              : def.cataclysmChoices.containResult,
          },
        },
        {
          id: 'gamble_disaster',
          label: def.cataclysmChoices.gambleLabel,
          hint: gambleHint,
          effect: {
            gamble: [
              {
                weight: 50,
                outcomeBadge: '奇蹟化險為夷',
                stats: {
                  tech: gambleWinTech,
                  prosperity: -6,
                  stability: 4,
                },
                chronicleResult: def.cataclysmChoices.gambleSuccess,
              },
              {
                weight: 50,
                outcomeBadge: '雪上加霜',
                stats: {
                  prosperity: -gambleFailPros,
                  stability: -12,
                },
                citizenPopDelta: -26,
                applyScar:
                  gambleFailScarYears > 0 && def.scarId
                    ? { id: def.scarId, years: gambleFailScarYears }
                    : undefined,
                chronicleResult: def.cataclysmChoices.gambleFail,
              },
            ],
            chronicleResult: '全城屏息等待豪賭結果…',
          },
        },
      ],
    };

    state.logs.push({
      id: `log_${state.nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'chronicle',
      highlight: true,
      text: `🚨 ${def.cataclysmTitle}（波及：${targetName}）`,
    });

    return { disasterId: def.id, toast: null, modal };
  }

  // Non-blocking Toast disaster path (70% default)
  const rawProsLoss = Math.round(8 + state.era * 3.5);
  const rawStabLoss = 7 + Math.floor(rng() * 4); // 7..10
  const rawPopLoss = 15 + Math.floor(rng() * 16); // 15..30

  let dmgMult = 1.0;
  let rescueBadge: ActiveToastBanner['heroRescue'] | undefined;
  const notes: string[] = [];
  let savedBuilding = false;

  if (allyPair) {
    const a = livingByUid.get(allyPair.aUid)!;
    const b = livingByUid.get(allyPair.bUid)!;
    dmgMult = Math.min(dmgMult, 0.35);
    allyPair.strength = Math.min(100, allyPair.strength + 15);
    savedBuilding = true;
    rescueBadge = {
      figureUid: a.uid,
      icon: '🤝',
      badgeText: `${a.name}×${b.name} 聯手護城`,
    };
    notes.push(`🤝 ${a.name}與${b.name}默契搶險，損失大減 65%`);
  }

  if (hero) {
    dmgMult = Math.min(dmgMult, 0.4);
    savedBuilding = true;
    hero.contributionScore += 18;
    if (!rescueBadge) {
      rescueBadge = {
        figureUid: hero.uid,
        icon: def.heroMitigators.rescueIcon,
        badgeText: `${hero.name} 搶救`,
      };
    }
    const up = def.heroMitigators.upsideStats;
    state.stats.tech = Math.max(0, Number((state.stats.tech + (up.tech ?? 0)).toFixed(1)));
    state.stats.prosperity = Math.max(0, Number((state.stats.prosperity + (up.prosperity ?? 0)).toFixed(1)));
    state.stats.military = Math.max(0, Number((state.stats.military + (up.military ?? 0)).toFixed(1)));
    state.stats.stability = Math.max(10, Math.min(100, Number((state.stats.stability + (up.stability ?? 0)).toFixed(1))));
    notes.push(`${def.heroMitigators.rescueIcon} ${hero.name}即時應變，${def.heroMitigators.upsideHint}`);
  } else if (policyDef) {
    dmgMult = Math.min(dmgMult, 0.4);
    savedBuilding = true;
    notes.push(`${policyDef.icon}《${policyDef.name}》機制生效，災損大減 60%`);
  }

  // B2 Mentor breakthrough during disaster!
  if (mentorPair) {
    const mName = livingByUid.get(mentorPair.mentorUid ?? mentorPair.aUid)?.name ?? '名師';
    const nodeName = boostNextTechNode(state, 12);
    if (nodeName) {
      notes.push(`📖 ${mName}師徒臨危悟道，「${nodeName}」研發 +12%`);
    }
  }

  const prosLoss = Math.round(rawProsLoss * dmgMult);
  const stabLoss = Math.max(2, Math.round(rawStabLoss * dmgMult));
  const popLoss = Math.max(5, Math.round(rawPopLoss * dmgMult));

  state.stats.prosperity = Math.max(0, Number((state.stats.prosperity - prosLoss).toFixed(1)));
  state.stats.stability = Math.max(10, Number((state.stats.stability - stabLoss).toFixed(1)));
  state.citizenPop = Math.max(30, state.citizenPop - popLoss);

  let buildingNote = '';
  if (targetBuilding) {
    if (savedBuilding) {
      const saviorLabel = hero ? hero.name : policyDef ? `《${policyDef.name}》` : '盟友聯手';
      targetBuilding.savedNote = `${state.year}年 經${saviorLabel}搶救免毀`;
      buildingNote = `「${targetBuilding.name}」安然無恙`;
    } else if (!def.nonDestructive && state.buildings.length >= 4) {
      state.buildings = state.buildings.filter((b) => b.id !== targetBuilding.id);
      buildingNote = `毀損「${targetBuilding.name}」`;
    }
  }

  // B2 Rival interlock: blame vs truce
  if (tenseRivalPair) {
    const rA = livingByUid.get(tenseRivalPair.aUid)!;
    const rB = livingByUid.get(tenseRivalPair.bUid)!;
    if (rng() < 0.65) {
      state.stats.stability = Math.max(10, Number((state.stats.stability - 4).toFixed(1)));
      notes.push(`⚔️ ${rA.name}與${rB.name}互相甩鍋，安定額外 -4`);
    } else {
      tenseRivalPair.type = 'ally';
      tenseRivalPair.strength = 65;
      state.stats.stability = Math.min(100, Number((state.stats.stability + 6).toFixed(1)));
      notes.push(`🕊️ 共赴國難！${rA.name}與${rB.name}冰釋前嫌化敵為友（安定 +6）`);
    }
  }

  // 40% scar application when unmitigated (25% if mitigated)
  const scarChance = savedBuilding ? 0.2 : 0.4;
  let scarNote = '';
  if (
    def.scarId &&
    (state.activeScars?.length ?? 0) < 2 &&
    !(state.activeScars ?? []).some((s) => s.id === def!.scarId) &&
    rng() < scarChance
  ) {
    const sDef = CIV_SCAR_MAP[def.scarId];
    if (sDef) {
      const yrs = Math.max(3, Math.round((def.scarYears ?? sDef.defaultYears) * (savedBuilding ? 0.75 : 1)));
      state.activeScars = [
        ...(state.activeScars ?? []),
        {
          id: def.scarId,
          yearsLeft: yrs,
          sourceTitle: def.title,
          startedYear: state.year,
        },
      ];
      scarNote = `・創傷「${sDef.icon}${sDef.name}」${yrs}年`;
    }
  }

  const baseTpl =
    savedBuilding && hero
      ? def.heroSavedTemplates[Math.floor(rng() * def.heroSavedTemplates.length)]
      : def.toastTemplates[Math.floor(rng() * def.toastTemplates.length)];

  const narrative = baseTpl
    .replaceAll('{year}', String(state.year))
    .replaceAll('{city}', state.cityName)
    .replaceAll('{target}', targetName)
    .replaceAll('{hero}', hero?.name ?? '');

  const summaryParts = [`繁榮 -${prosLoss}`, `安定 -${stabLoss}`, `民口 -${popLoss}`];
  if (buildingNote) summaryParts.push(buildingNote);
  if (scarNote) summaryParts.push(scarNote.replace(/^・/, ''));
  if (notes.length > 0) summaryParts.push(notes[0]);

  const logParts = [`繁榮 -${prosLoss}`, `安定 -${stabLoss}`, `民口 -${popLoss}`];
  if (buildingNote) logParts.push(buildingNote);
  if (scarNote) logParts.push(scarNote.replace(/^・/, ''));
  if (notes.length > 0) logParts.push(...notes.slice(0, 2));

  state.eventCooldowns['__global'] = Math.max(state.eventCooldowns['__global'] ?? 0, 5);

  const toast: ActiveToastBanner = {
    id: `toast_${state.nextUid++}`,
    eventId: `disaster_${def.id}`,
    title: savedBuilding ? `${def.title}（已應變）` : def.title,
    text: narrative,
    summaryHint: summaryParts.join(' · '),
    effect: def.vfx,
    tone: 'disaster',
    targetBuildingId: targetBuilding?.id,
    targetTile,
    heroRescue: rescueBadge,
    year: state.year,
  };

  state.logs.push({
    id: `log_${state.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'chronicle',
    highlight: true,
    text: `🌩️ ${toast.title}：${logParts.join('、')}`,
  });

  return { disasterId: def.id, toast, modal: null };
}
