import { ENDING_MAP } from '../data/endings';
import { getEraDef, RANDOM_CITY_NAMES } from '../data/eras';
import {
  CITY_ELECTION_EVENT,
  FORCED_IMPERIAL_COUP_EVENT,
  IMPERIAL_AUTOCRAT_IDS,
  LEADERLESS_COMMUNE_EVENT,
  MONUMENT_CULT_EVENT,
  STRONGMAN_RESTORATION_CRISIS_EVENT,
} from '../data/events';
import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { POLICY_ENTRENCH_YEARS, POLICY_MAP } from '../data/policies';
import { getRunSeedDef } from '../data/runSeeds';
import { CIV_SCAR_MAP, getScarHealersInCity } from '../data/scars';
import { TECH_NODES } from '../data/techTree';
import {
  applyEventChoice,
  buildEventModal,
  checkAndTriggerEvents,
  checkDueEchoEvent,
  createCrisisModal,
  findFreeBuildTile,
} from './events';
import {
  advanceCitizenMorale,
  advanceCitizenPopulation,
  buildCityElectionModal,
  canTriggerCityElection,
  maybeTriggerCitizenSpark,
} from './citizens';
import {
  advanceDiplomacyYearly,
  advanceThreeTrackCrisis,
  createDefaultDiplomacyState,
} from './crises';
import {
  applyInteractionReward,
  maybeCreateCoCreatedLandmark,
  pickDynamicBubble,
  pickTwoPersonScene,
} from './dialogue';
import { triggerDynamicDisaster } from './disasters';
import {
  computeYearlyEconomyBreakdown,
  ERA_MIL_OBSOLESCENCE_FLOOR,
} from './economy';
import { describeEndingCondition } from './endingReview';
import { createDraftOffer } from './gacha';
import { advanceLifespans } from './lifespan';
import { evaluateEraMismatch, type MismatchEvaluation } from './mismatch';
import { advanceRaidWarningOrTrigger } from './raids';
import { moveWithSocialGravity, updateRelations } from './relations';
import { advanceTechTree } from './techTree';
import {
  GRID_CENTER,
  GRID_SIZE,
  type ActiveEventModal,
  type BuildingInstance,
  type BuildingKind,
  type CityState,
  type EraId,
  type LegacyTagId,
  type RngFn,
  type RunSeedId,
} from './types';

export interface CreateInitialOptions {
  cityName?: string;
  startingTabletTag?: LegacyTagId | null;
  startingPerkId?: string | null;
  runSeedId?: RunSeedId | null;
  recentGenericEventIds?: string[];
  rng?: RngFn;
}

const GENERIC_BUILDING_NAMES: Record<EraId, Record<Exclude<BuildingKind, 'campfire' | 'wonder'>, string>> = {
  1: { housing: '茅草屋', workshop: '打石工坊', market: '以物易物攤', barracks: '木柵哨塔', academy: '營火講壇' },
  2: { housing: '夯土民居', workshop: '青銅鑄坊', market: '古道市集', barracks: '青銅兵營', academy: '竹簡書院' },
  3: { housing: '飛簷宅邸', workshop: '鐵匠工坊', market: '繁華酒肆', barracks: '石堡衛所', academy: '翰林學堂' },
  4: { housing: '紅磚聯排', workshop: '蒸汽廠房', market: '證券商會', barracks: '砲兵要塞', academy: '皇家學會' },
  5: { housing: '極簡公寓', workshop: '超導實驗室', market: '金融塔樓', barracks: '軌道防禦站', academy: '未來研究院' },
};

export function createInitialState(options: CreateInitialOptions = {}): CityState {
  const rng = options.rng ?? Math.random;
  const cityName =
    options.cityName?.trim() ||
    RANDOM_CITY_NAMES[Math.floor(rng() * RANDOM_CITY_NAMES.length)];

  const perk = options.startingPerkId ?? null;
  const startingTabletTag = options.startingTabletTag ?? null;
  const runSeedId = options.runSeedId ?? null;
  const runSeed = getRunSeedDef(runSeedId);
  const recentGenericEventIds = options.recentGenericEventIds ?? [];

  const extraDrafts = (perk === 'extra_recruit' ? 1 : 0) + (runSeed?.startingDraftChargesDelta ?? 0);
  const startTech = Math.max(0, runSeed?.startingStats?.tech ?? 0);
  const startProsperity = Math.max(
    0,
    (perk === 'golden_treasury' ? 45 : 15) + (runSeed?.startingStats?.prosperity ?? 0),
  );
  const startMilitary = Math.max(0, 10 + (runSeed?.startingStats?.military ?? 0));
  const startStability = Math.max(
    25,
    Math.min(95, (perk === 'golden_treasury' ? 80 : 65) + (runSeed?.startingStats?.stability ?? 0)),
  );
  const startCitizens = Math.max(60, 120 + (runSeed?.startingCitizenDelta ?? 0));
  const startMorale = Math.max(30, Math.min(95, 64 + (runSeed?.startingMoraleDelta ?? 0)));
  const startDiplomacy = createDefaultDiplomacyState();
  if (runSeed?.startingDiplomacyPosture) {
    startDiplomacy.posture = runSeed.startingDiplomacyPosture;
  }
  const freeRerolls = perk === 'lucky_dice' ? 2 : 0;

  const legacyMonuments = startingTabletTag
    ? [
        {
          id: 'mon_start',
          tagId: startingTabletTag,
          founderName: '前世遺碑',
          year: 1,
          inscription: `開局石碑・${LEGACY_TAG_DEFS[startingTabletTag].name}`,
          isStartingTablet: true,
        },
      ]
    : [];

  const buildings: BuildingInstance[] = [
    {
      id: 'bld_campfire',
      kind: 'campfire',
      name: '始祖營火',
      eraBuilt: 1,
      gridX: GRID_CENTER,
      gridY: GRID_CENTER,
      builtYear: 1,
      popAnim: 1,
    },
    {
      id: 'bld_hut_1',
      kind: 'housing',
      name: '茅草屋',
      eraBuilt: 1,
      gridX: GRID_CENTER - 1,
      gridY: GRID_CENTER - 1,
      builtYear: 1,
      popAnim: 1,
    },
  ];

  const seedChronicleClause = runSeed
    ? `開局風雲【${runSeed.icon}${runSeed.name}】籠罩四野（${runSeed.buffText}）！`
    : '';

  return {
    cityName,
    year: 1,
    era: 1,
    stats: {
      tech: startTech,
      prosperity: startProsperity,
      military: startMilitary,
      stability: startStability,
    },
    regime: 'tribal',
    civTags: [],
    regimeFlipCount: 0,
    figures: [],
    appearedFigureIds: [],
    figureAppearCount: {},
    buildings,
    relations: [],
    legacyMonuments,
    triggeredEvents: [],
    eventCooldowns: {},
    delayedEchoes: [],
    activeScars: [],
    activePolicies: [],
    wondersBuilt: [],
    unlockedTechNodes: [],
    techProgress: {},
    logs: [
      {
        id: 'log_0',
        year: 1,
        era: 1,
        kind: 'chronicle',
        highlight: true,
        text: `史載：紀元元年，${cityName}於古地圖紙面拔地而起，尚處蠻荒，等待跨時代奇人點亮火種！${seedChronicleClause}`,
      },
    ],
    draftCharges: 2 + extraDrafts,
    draftProgress: 0,
    freeRerolls,
    activeDraft: null,
    activeEvent: null,
    pendingEvents: [],
    pendingEndingOffer: null,
    dismissedEndings: [],
    completedEndingId: null,
    endingCause: null,
    stabilityCrisisUsed: false,
    startingTabletTag,
    startingPerkId: perk,
    runSeedId,
    recentGenericEventIds,
    immortalCrossedEras: {},
    poetryStreakYears: 0,
    emptyTownYears: 0,
    leaderlessYears: 0,
    citizenPop: startCitizens,
    citizenMorale: startMorale,
    lastCitizenPopDelta: 0,
    citizenBoomYears: 0,
    citizenStrikeYears: 0,
    electedLeaderUid: null,
    lastElectionYear: 0,
    lastCitizenSparkYear: 0,
    lastRaidYear: 0,
    raidDefeats: 0,
    raidWarning: null,
    diplomacy: startDiplomacy,
    lastCrisisYear: 0,
    lastCrisisTrack: null,
    lastDisasterYear: 0,
    disasterCooldowns: {},
    eraCataclysmUsed: {},
    activeInteraction: null,
    lastInteractionYear: 0,
    recentSceneKeys: [],
    nextUid: 10,
  };
}

export function openNextDraft(state: CityState, rng: RngFn = Math.random): CityState {
  // Guard against double-tap, concurrent event/ending modals, or empty charges
  if (
    state.activeDraft ||
    state.activeEvent ||
    state.pendingEndingOffer ||
    state.draftCharges <= 0 ||
    state.completedEndingId
  ) {
    return state;
  }
  const livingCount = state.figures.filter((f) => f.alive).length;
  const offer = createDraftOffer(state, rng, livingCount === 0);
  return {
    ...state,
    draftCharges: state.draftCharges - 1,
    activeDraft: offer,
  };
}

export function resolveEndingOffer(state: CityState, accept: boolean): CityState {
  if (!state.pendingEndingOffer) return state;
  const endingId = state.pendingEndingOffer.endingId;
  if (accept) {
    return {
      ...state,
      pendingEndingOffer: null,
      raidWarning: null,
      completedEndingId: endingId,
      endingCause: describeEndingCondition(state, endingId),
    };
  }
  const logUid = state.nextUid;
  return {
    ...state,
    nextUid: logUid + 1,
    pendingEndingOffer: null,
    dismissedEndings: [...state.dismissedEndings, endingId],
    logs: [
      ...state.logs,
      {
        id: `log_${logUid}`,
        year: state.year,
        era: state.era,
        kind: 'casual',
        text: `玩家決定先不收官「${state.pendingEndingOffer.title}」，繼續把歷史玩更歪！`,
      },
    ],
  };
}

function enqueueOrActivateEvent(state: CityState, modal: ActiveEventModal): void {
  if (!state.activeEvent) {
    state.activeEvent = modal;
  } else {
    state.pendingEvents.push(modal);
  }
}

function maybeBuildAutonomousBuilding(state: CityState, rng: RngFn): void {
  const maxBuildings = 6 + state.era * 4;
  if (state.buildings.length >= maxBuildings) return;
  const living = state.figures.filter((f) => f.alive);
  if (living.length === 0) return;

  if (rng() > 0.14) return;
  const tile = findFreeBuildTile(state, rng);
  if (!tile) return;

  const builder = living[Math.floor(rng() * living.length)];
  const def = FIGURE_MAP[builder.figureId];
  const kinds: Array<Exclude<BuildingKind, 'campfire' | 'wonder'>> = [
    'housing',
    'workshop',
    'market',
    'barracks',
    'academy',
  ];
  const counts = Object.fromEntries(
    kinds.map((k) => [k, state.buildings.filter((b) => b.kind === k).length]),
  ) as Record<Exclude<BuildingKind, 'campfire' | 'wonder'>, number>;

  const weights = kinds.map((k) => {
    let w = 1.0;
    if (def) {
      if (k === 'workshop') w += def.stats.tech * 0.28;
      if (k === 'market') w += def.stats.prosperity * 0.28;
      if (k === 'barracks') w += def.stats.military * 0.3;
      if (k === 'academy') w += def.stats.stability * 0.26;
      if (k === 'housing') w += 1.2;
    }
    // Scarcity catch-up prevents workshop monoculture and keeps barracks/academy growing
    w /= 1 + counts[k] * 0.55;
    if (k === 'barracks' && state.raidWarning) w += 2.2;
    if (k === 'academy' && state.stats.stability < 48) w += 1.6;
    return w;
  });
  const totalW = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * totalW;
  let chosen: Exclude<BuildingKind, 'campfire' | 'wonder'> = 'housing';
  for (let i = 0; i < kinds.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) {
      chosen = kinds[i];
      break;
    }
  }

  const baseName = GENERIC_BUILDING_NAMES[state.era][chosen];
  const name = `${builder.name}・${baseName}`;
  state.buildings.push({
    id: `bld_${state.nextUid++}`,
    kind: chosen,
    name,
    eraBuilt: state.era,
    gridX: tile.x,
    gridY: tile.y,
    builtYear: state.year,
    builderName: builder.name,
    popAnim: 0,
  });
  builder.contributionScore += 15;
  state.logs.push({
    id: `log_${state.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'casual',
    text: `${builder.name}順手在空地蓋了一座「${name}」！`,
  });
}

export interface TickYearOptions {
  allowRegularEvents?: boolean;
}

export function tickYear(
  state: CityState,
  rng: RngFn = Math.random,
  options?: TickYearOptions,
): CityState {
  if (state.completedEndingId) return state;

  // Clone mutable top-level structures cleanly
  const next: CityState = {
    ...state,
    year: state.year + 1,
    activeToast: null,
    stats: { ...state.stats },
    civTags: [...state.civTags],
    figures: state.figures.map((f) => ({ ...f })),
    buildings: state.buildings.map((b) => ({
      ...b,
      relayHistory: b.relayHistory ? [...b.relayHistory] : undefined,
    })),
    relations: state.relations.map((r) => ({ ...r })),
    legacyMonuments: state.legacyMonuments.map((m) => ({ ...m })),
    triggeredEvents: [...state.triggeredEvents],
    eventCooldowns: { ...state.eventCooldowns },
    delayedEchoes: state.delayedEchoes.map((e) => ({ ...e })),
    activeScars: (state.activeScars ?? []).map((s) => ({ ...s })),
    activePolicies: (state.activePolicies ?? []).map((p) => ({ ...p })),
    wondersBuilt: [...state.wondersBuilt],
    unlockedTechNodes: [...state.unlockedTechNodes],
    techProgress: { ...state.techProgress },
    logs: [...state.logs],
    pendingEvents: [...state.pendingEvents],
    dismissedEndings: [...state.dismissedEndings],
    immortalCrossedEras: { ...state.immortalCrossedEras },
    raidWarning: state.raidWarning ? { ...state.raidWarning } : null,
    disasterCooldowns: { ...(state.disasterCooldowns ?? {}) },
    eraCataclysmUsed: { ...(state.eraCataclysmUsed ?? {}) },
    activeInteraction: state.activeInteraction ? { ...state.activeInteraction } : null,
    recentSceneKeys: [...(state.recentSceneKeys ?? [])],
  };

  // Decrement event & disaster cooldowns
  for (const key of Object.keys(next.eventCooldowns)) {
    next.eventCooldowns[key] = Math.max(0, next.eventCooldowns[key] - 1);
  }
  if (next.disasterCooldowns) {
    for (const key of Object.keys(next.disasterCooldowns) as Array<keyof typeof next.disasterCooldowns>) {
      const val = next.disasterCooldowns[key] ?? 0;
      next.disasterCooldowns[key] = Math.max(0, val - 1);
    }
  }

  const living = next.figures.filter((f) => f.alive);

  // 1. Move living figures with B2 social gravity (no stacking, respects sceneLockTicks)
  for (const fig of living) {
    if (fig.sceneLockTicks && fig.sceneLockTicks > 0) {
      fig.sceneLockTicks = Math.max(0, fig.sceneLockTicks - 1);
    }
  }
  moveWithSocialGravity(next, rng, GRID_SIZE);

  // Evaluate cross-era mismatch
  const mismatchMap = new Map<string, MismatchEvaluation>();
  for (const fig of living) {
    const def = FIGURE_MAP[fig.figureId];
    if (!def) continue;

    const mismatch = evaluateEraMismatch(fig, next, rng);
    mismatchMap.set(fig.uid, mismatch);

    // Cross-era cultural shock renders as a lively speech bubble + ticker log (ZERO repetitive witchcraft popup!)
    const figFrictionKey = `__friction_${fig.uid}`;
    if (mismatch.triggerFriction && (next.eventCooldowns[figFrictionKey] ?? 0) <= 0) {
      next.eventCooldowns[figFrictionKey] = 999;
      fig.activeBubble = def.frictionQuip;
      fig.bubbleTimer = 6;
      next.logs.push({
        id: `log_${next.nextUid++}`,
        year: next.year,
        era: next.era,
        kind: 'casual',
        text: `⚡ 跨時代奇聞：${fig.name}高呼「${def.frictionQuip}」，把街坊長老嚇得目瞪口呆！`,
      });
    }
  }

  // 2. Unified Yearly Economy Breakdown (Single Source of Truth shared with TopHud & GovernanceModal)
  const economy = computeYearlyEconomyBreakdown(next, mismatchMap);

  // 2b. v5.1 Two-Person Mini-Scene Theatre lifecycle (8-year calm cadence, tangible rewards & co-created landmarks!)
  if (next.activeInteraction) {
    const aliveA = living.some((f) => f.uid === next.activeInteraction!.aUid);
    const aliveB = living.some((f) => f.uid === next.activeInteraction!.bUid);
    if (!aliveA || !aliveB || next.activeInteraction.yearsLeft <= 1) {
      const doneA = living.find((f) => f.uid === next.activeInteraction!.aUid);
      const doneB = living.find((f) => f.uid === next.activeInteraction!.bUid);
      if (doneA) doneA.sceneLockTicks = 0;
      if (doneB) doneB.sceneLockTicks = 0;
      next.activeInteraction = null;
    } else {
      next.activeInteraction.yearsLeft -= 1;
    }
  }
  if (!next.activeInteraction && living.length >= 2 && rng() < 0.36) {
    const scene = pickTwoPersonScene(next, economy, rng);
    if (scene) {
      next.activeInteraction = scene;
      next.lastInteractionYear = next.year;
      next.recentSceneKeys = [...(next.recentSceneKeys ?? []), scene.sceneKey].slice(-18);
      next.nextUid += 1;
      applyInteractionReward(next, scene);
      const figA = living.find((f) => f.uid === scene.aUid);
      const figB = living.find((f) => f.uid === scene.bUid);
      if (figA) {
        figA.sceneLockTicks = 2;
        figA.activeBubble = undefined;
        figA.bubbleTimer = 3;
        figA.contributionScore += 8;
      }
      if (figB) {
        figB.sceneLockTicks = 2;
        figB.activeBubble = undefined;
        figB.bubbleTimer = 3;
        figB.contributionScore += 8;
      }
      next.logs.push({
        id: `log_${next.nextUid++}`,
        year: next.year,
        era: next.era,
        kind: 'relation',
        text: `${scene.deltaLabel ?? '💬 對戲'}：${scene.aName}「${scene.lineA}」↔ ${scene.bName}「${scene.lineB}」`,
      });
      // High-chemistry collaborative scenes can co-brand a city building into a boosted Co-Created Landmark!
      if (
        figA &&
        figB &&
        (scene.mood === 'ally' || scene.mood === 'mentor' || scene.isSparkClickable)
      ) {
        maybeCreateCoCreatedLandmark(next, figA, figB, rng);
      }
    }
  }

  for (const fig of living) {
    fig.contributionScore += economy.figureContributions[fig.uid] ?? 0;

    // Update 3-layer dynamic speech bubble (skip figures currently locked in a B2 dual scene)
    fig.bubbleTimer = Math.max(0, fig.bubbleTimer - 1);
    const inScene =
      next.activeInteraction &&
      (next.activeInteraction.aUid === fig.uid || next.activeInteraction.bUid === fig.uid);
    if (!inScene && fig.bubbleTimer === 0 && rng() < 0.24) {
      const mismatch = mismatchMap.get(fig.uid) ?? evaluateEraMismatch(fig, next, () => 0.99);
      fig.activeBubble = pickDynamicBubble(fig, next, mismatch, economy, rng);
      fig.bubbleTimer = 4;
    }
  }

  // Entrench long-standing policies (>= 25 years) into ancestral laws (百年祖制)
  for (const pol of next.activePolicies) {
    if (!pol.entrenched && next.year - pol.enactedYear >= POLICY_ENTRENCH_YEARS) {
      pol.entrenched = true;
      const pDef = POLICY_MAP[pol.id];
      if (pDef) {
        next.logs.push({
          id: `log_${next.nextUid++}`,
          year: next.year,
          era: next.era,
          kind: 'chronicle',
          highlight: true,
          text: `📜 史載：《${pDef.icon} ${pDef.name}》施行已滿 ${POLICY_ENTRENCH_YEARS} 載，漸成${next.cityName}根深蒂固之「百年祖制」！`,
        });
      }
    }
  }

  // Advance healing timers on active Historical Scars (modifiers were already applied in economy breakdown)
  const remainingScars: typeof next.activeScars = [];
  for (const scar of next.activeScars) {
    const sDef = CIV_SCAR_MAP[scar.id];
    if (!sDef) continue;
    const healers = getScarHealersInCity(next, scar.id);
    const healStep = healers.length > 0 ? 2 : 1;
    const nextLeft = scar.yearsLeft - healStep;
    if (nextLeft > 0) {
      remainingScars.push({ ...scar, yearsLeft: nextLeft });
    } else {
      const healerNote =
        healers.length > 0 ? `在${healers[0]}等名家對症調治下` : '歷經多年休養生息';
      next.logs.push({
        id: `log_${next.nextUid++}`,
        year: next.year,
        era: next.era,
        kind: 'chronicle',
        highlight: true,
        text: `✨ 史載：文明創傷「${sDef.icon} ${sDef.name}」${healerNote}終於痊癒，${next.cityName}重煥生機！`,
      });
    }
  }
  next.activeScars = remainingScars;

  // Apply stat changes from unified economy breakdown
  next.stats.tech = Math.max(0, Number((next.stats.tech + economy.netTech).toFixed(1)));
  next.stats.prosperity = Math.max(
    0,
    Number((next.stats.prosperity + economy.netProsperity).toFixed(1)),
  );
  next.stats.military = Math.max(
    0,
    Number((next.stats.military + economy.netMilitary).toFixed(1)),
  );
  next.stats.stability = Math.max(
    0,
    Math.min(100, Number((next.stats.stability + economy.netStability).toFixed(1))),
  );
  const prevCitizenPop = Number.isFinite(next.citizenPop) ? next.citizenPop : 120;
  next.citizenPop = advanceCitizenPopulation(next);
  next.lastCitizenPopDelta = next.citizenPop - prevCitizenPop;
  advanceCitizenMorale(next, rng);
  advanceDiplomacyYearly(next);

  // 3. Autonomous building construction & grassroots citizen sparks
  maybeBuildAutonomousBuilding(next, rng);
  maybeTriggerCitizenSpark(next, rng);

  // 4. Draft charge accumulation (~every 15-18 years calibrated to Proposal B prosperity curve)
  const chargeStep =
    (5.6 + Math.min(3.0, next.stats.prosperity * 0.015)) * economy.combinedDraftMult;
  next.draftProgress += chargeStep;
  if (next.draftProgress >= 100) {
    next.draftProgress -= 100;
    next.draftCharges += 1;
  }

  // 5. Civilization Development Tree progression & Era Gate check
  const techRes = advanceTechTree(next);
  next.logs.push(...techRes.logs);

  if (techRes.advancedToEra && techRes.advancedToEra > next.era) {
    const newEra = techRes.advancedToEra;
    const nextEraDef = getEraDef(newEra);
    next.era = newEra;
    next.draftCharges += 1;

    // Cross-era military equipment obsolescence (-18% with safe era floor)
    const oldMil = next.stats.military;
    const floorMil = ERA_MIL_OBSOLESCENCE_FLOOR[newEra];
    if (oldMil > floorMil) {
      next.stats.military = Math.max(floorMil, Number((oldMil * 0.82).toFixed(1)));
    }

    // Upgrade generic building labels for new era while preserving builder attribution & co-created landmarks
    for (const b of next.buildings) {
      if (b.kind !== 'campfire' && b.kind !== 'wonder') {
        if (!b.coCreatedTitle) {
          const baseName = GENERIC_BUILDING_NAMES[next.era][b.kind];
          b.name = b.builderName ? `${b.builderName}・${baseName}` : baseName;
        }
        b.eraBuilt = next.era;
        b.popAnim = 0;
      }
    }
    // Track immortal era crossings
    for (const fig of next.figures) {
      if (fig.alive && fig.immortal) {
        next.immortalCrossedEras[fig.uid] = (next.immortalCrossedEras[fig.uid] ?? 0) + 1;
      }
    }
    if (next.era === 2 && next.regime === 'tribal') {
      next.regime = 'monarchy';
    }
    next.logs.push({
      id: `log_${next.nextUid++}`,
      year: next.year,
      era: next.era,
      kind: 'era',
      highlight: true,
      text: `史載：${next.cityName}正式跨入「${nextEraDef.name}」！屋宇翻頁升級、舊式兵備折舊 18% 亟待換裝，並獲贈免費招募 1 次！`,
    });
    next.activeToast = {
      id: `toast_${next.nextUid++}`,
      eventId: `era_${next.era}`,
      title: `📖 跨入「${nextEraDef.name}」`,
      text: `屋宇翻頁升級、人口上限擴充至 ${nextEraDef.popCap}，並獲贈免費招募 1 次！`,
      summaryHint: '舊式兵備折舊 18% 亟待換裝 · 科技軟上限同步解放',
      tone: 'era',
      year: next.year,
    };
  }

  // 6. Relations & Lifespans
  const relRes = updateRelations(next, rng);
  next.logs.push(...relRes.logs);

  const lifeRes = advanceLifespans(next, rng);
  next.logs.push(...lifeRes.inheritedLogs);

  if (lifeRes.died.length > 0) {
    // Circuit-break active B2 mini-scene if either actor died
    if (next.activeInteraction) {
      const deadUids = new Set(lifeRes.died.map((d) => d.uid));
      if (
        deadUids.has(next.activeInteraction.aUid) ||
        deadUids.has(next.activeInteraction.bUid)
      ) {
        next.activeInteraction = null;
      }
    }
    if (!next.activeToast) {
      const firstDead = lifeRes.died[0];
      const latestLog = lifeRes.inheritedLogs[0]?.text ?? `${firstDead.name}辭世。`;
      next.activeToast = {
        id: `toast_${next.nextUid++}`,
        eventId: `death_${firstDead.uid}`,
        title: `🕯️ ${firstDead.name} 謝幕`,
        text: latestLog.replace(/^史載：/, ''),
        summaryHint: lifeRes.died.length > 1 ? `同年另有 ${lifeRes.died.length - 1} 位先賢辭世` : '遺澤化作傳承火種與遺碑',
        tone: 'death',
        year: next.year,
      };
    }
  }

  // Clear elected leader mandate if the elected figure passed away this year
  if (next.electedLeaderUid) {
    const electedFig = next.figures.find((f) => f.uid === next.electedLeaderUid);
    if (!electedFig || !electedFig.alive) {
      next.electedLeaderUid = null;
      if (electedFig) {
        next.logs.push({
          id: `log_${next.nextUid++}`,
          year: next.year,
          era: next.era,
          kind: 'chronicle',
          highlight: true,
          text: `🏛️ 史載：民選領袖${electedFig.name}任滿辭世，${next.cityName}萬民焚香懷念其德政！`,
        });
      }
    }
  }

  // 7. Empty-City Interregnum (8-year vacuum with Monument Cult at year 5 & folk hero at year 8) + Leaderless Era tracking
  const livingAfterDeath = next.figures.filter((f) => f.alive);
  if (livingAfterDeath.length === 0) {
    next.emptyTownYears += 1;
    if (next.emptyTownYears === 1) {
      next.logs.push({
        id: `log_${next.nextUid++}`,
        year: next.year,
        era: next.era,
        kind: 'chronicle',
        highlight: true,
        text: `史載：${next.cityName}諸賢暫歇，紙島步入「無賢空窗期」，百姓唯靠先賢遺碑與舊業自行度日…`,
      });
    }
    if (
      next.emptyTownYears === 5 &&
      next.legacyMonuments.length > 0 &&
      !next.activeEvent &&
      (next.eventCooldowns[MONUMENT_CULT_EVENT.id] ?? 0) <= 0
    ) {
      const tablet = next.legacyMonuments[next.legacyMonuments.length - 1];
      const fakeActor = {
        uid: tablet.id,
        figureId: '',
        name: tablet.inscription,
        generation: 1,
        age: 0,
        maxLifespan: 0,
        immortal: false,
        alive: false,
        nativeTag: tablet.tagId,
        gridX: 0,
        gridY: 0,
        targetX: 0,
        targetY: 0,
        bubbleTimer: 0,
        contributionScore: 0,
        spawnYear: tablet.year,
      };
      enqueueOrActivateEvent(next, buildEventModal(next, MONUMENT_CULT_EVENT, [fakeActor]));
    }
    // Guaranteed grassroots folk hero every 8 empty years if no draft is available so city never stalls
    if (
      next.emptyTownYears >= 8 &&
      next.emptyTownYears % 8 === 0 &&
      next.draftCharges === 0 &&
      !next.activeDraft
    ) {
      next.draftCharges = 1;
      next.draftProgress = 0;
      next.logs.push({
        id: `log_${next.nextUid++}`,
        year: next.year,
        era: next.era,
        kind: 'chronicle',
        highlight: true,
        text: `史載：空窗八載，民間草莽終於孕育出新一代奇才，獲贈免費招募 1 次！`,
      });
    }
  } else {
    next.emptyTownYears = 0;
  }

  const hasLivingRuler = livingAfterDeath.some(
    (f) =>
      FIGURE_MAP[f.figureId]?.personalityTags.includes('ruler') ||
      IMPERIAL_AUTOCRAT_IDS.includes(f.figureId),
  );
  if (hasLivingRuler) {
    next.leaderlessYears = 0;
  } else if (
    (next.era >= 2 || next.regime !== 'tribal') &&
    (livingAfterDeath.length > 0 || next.regime === 'anarchy_commune')
  ) {
    next.leaderlessYears += 1;
    if (
      next.leaderlessYears >= 30 &&
      next.era >= 2 &&
      !next.triggeredEvents.includes(LEADERLESS_COMMUNE_EVENT.id) &&
      !next.activeEvent
    ) {
      enqueueOrActivateEvent(next, buildEventModal(next, LEADERLESS_COMMUNE_EVENT, []));
    }
  }

  // 7b. Strongman Imperial Restoration (Option 1 interactive crisis) & Forced Coup (Option 2 unavoidable Rubicon/Brumaire)
  if (next.stats.stability > 0 && !next.activeEvent && !next.pendingEndingOffer) {
    const livingAutocrats = livingAfterDeath
      .filter((f) => IMPERIAL_AUTOCRAT_IDS.includes(f.figureId))
      .sort((a, b) => {
        if (a.spawnYear !== b.spawnYear) return a.spawnYear - b.spawnYear;
        const milA = FIGURE_MAP[a.figureId]?.stats.military ?? 0;
        const milB = FIGURE_MAP[b.figureId]?.stats.military ?? 0;
        return milB - milA;
      });

    if (livingAutocrats.length > 0) {
      const leadAutocrat = livingAutocrats[0];
      const tenure = next.year - leadAutocrat.spawnYear;
      const forcedCoupCondition =
        (next.regime === 'anarchy_commune' &&
          (next.stats.stability < 40 || livingAutocrats.length >= 2)) ||
        (next.regime === 'republic' && next.stats.stability < 40);

      if (
        forcedCoupCondition &&
        tenure >= 4 &&
        (next.eventCooldowns[FORCED_IMPERIAL_COUP_EVENT.id] ?? 0) <= 0
      ) {
        enqueueOrActivateEvent(
          next,
          buildEventModal(next, FORCED_IMPERIAL_COUP_EVENT, livingAutocrats.slice(0, 2)),
        );
      } else if (
        next.regime === 'anarchy_commune' &&
        next.stats.stability >= 40 &&
        tenure >= 5 &&
        (next.eventCooldowns[STRONGMAN_RESTORATION_CRISIS_EVENT.id] ?? 0) <= 0
      ) {
        enqueueOrActivateEvent(
          next,
          buildEventModal(next, STRONGMAN_RESTORATION_CRISIS_EVENT, [leadAutocrat]),
        );
      }
    }
  }

  // 7c. Civic Elections (respects global breathing window & allowRegularEvents)
  if (canTriggerCityElection(next, options?.allowRegularEvents !== false)) {
    const electionModal = buildCityElectionModal(next, CITY_ELECTION_EVENT, buildEventModal);
    if (electionModal) {
      enqueueOrActivateEvent(next, electionModal);
    }
  }

  // 8. [Review Focus #5] Stability = 0 one-time crisis rescue (only if treasury or army can still respond) vs Dynasty Collapse
  if (state.stats.stability <= 0 || next.stats.stability <= 0) {
    next.stats.stability = 0;
    const canMountRescue = next.stats.prosperity >= 40 || next.stats.military >= 25;
    if (!next.stabilityCrisisUsed && canMountRescue) {
      next.stabilityCrisisUsed = true;
      enqueueOrActivateEvent(next, createCrisisModal(next));
    } else {
      next.raidWarning = null;
      next.completedEndingId = 'dynasty_collapse';
      const cause = describeEndingCondition(next, 'dynasty_collapse');
      next.endingCause = cause;
      next.logs.push({
        id: `log_${next.nextUid++}`,
        year: next.year,
        era: next.era,
        kind: 'chronicle',
        highlight: true,
        text: `🔥 終局：${cause.headline}（${cause.conditionMet}）`,
      });
      return next;
    }
  }

  // 9. Delayed Historical Boomerang Echoes, Due Border Beacon Raids & Hybrid Historical Events
  if (!next.activeEvent && !next.pendingEndingOffer) {
    const dueEcho = checkDueEchoEvent(next);
    if (dueEcho) {
      next.delayedEchoes = next.delayedEchoes.filter((e) => e.id !== dueEcho.echoId);
      enqueueOrActivateEvent(next, dueEcho.modal);
    } else if (next.raidWarning && next.year >= next.raidWarning.arrivalYear) {
      const dueRaid = advanceRaidWarningOrTrigger(
        next,
        options?.allowRegularEvents !== false,
        rng,
      );
      if (dueRaid) {
        enqueueOrActivateEvent(next, dueRaid);
      }
    } else {
      const triggered = checkAndTriggerEvents(next, rng, {
        onlyIconicDuos: options?.allowRegularEvents === false,
      });
      if (triggered) {
        if (triggered.toastOnly && triggered.choices.length > 0) {
          const resolved = applyEventChoice(
            { ...next, activeEvent: triggered },
            triggered.choices[0].id,
            rng,
          );
          Object.assign(next, resolved, {
            activeToast: {
              id: `toast_${resolved.nextUid++}`,
              eventId: triggered.eventId,
              title: triggered.title,
              text: triggered.chronicleText,
              summaryHint: triggered.choices[0].hint,
              effect: triggered.toastEffect,
              tone: 'disaster',
              year: next.year,
            },
          });
        } else {
          enqueueOrActivateEvent(next, triggered);
        }
      } else {
        const disasterRes = !next.activeToast
          ? triggerDynamicDisaster(next, rng, {
              allowRegularEvents: options?.allowRegularEvents !== false,
            })
          : null;
        if (disasterRes) {
          if (disasterRes.modal) {
            enqueueOrActivateEvent(next, disasterRes.modal);
          } else if (disasterRes.toast) {
            next.activeToast = disasterRes.toast;
          }
        } else {
          const crisisModal = advanceThreeTrackCrisis(
            next,
            options?.allowRegularEvents !== false,
            rng,
            buildEventModal,
          );
          if (crisisModal) {
            enqueueOrActivateEvent(next, crisisModal);
          }
        }
      }
    }
  }

  // 10. Ending checks
  // 10a. Poetry streak tracking for Poetic Utopia hidden ending (Era 3-4, prosperous & stable, requires BOTH living poet AND poetic ethos/wonder)
  const hasLivingPoet = next.figures.some(
    (f) =>
      f.alive &&
      (f.nativeTag === 'poetic_spirit' ||
        FIGURE_MAP[f.figureId]?.personalityTags.includes('poet')),
  );
  const hasPoeticInstitution =
    next.civTags.includes('poetic') || next.wondersBuilt.includes('guanghan_pavilion');
  if (
    next.era >= 3 &&
    next.era <= 4 &&
    hasLivingPoet &&
    hasPoeticInstitution &&
    next.stats.prosperity >= 220 &&
    next.stats.stability >= 65
  ) {
    next.poetryStreakYears += 1;
  }

  // 10b. Standard / Speedrun Era 5 Victory (requires Starship Pad OR both Era 5 pillar nodes unlocked + high tech)
  const bothEra5Pillars =
    next.unlockedTechNodes.includes('universal_computing') &&
    next.unlockedTechNodes.includes('liquid_rocketry');
  if (
    next.era === 5 &&
    (next.wondersBuilt.includes('starship_pad') || (bothEra5Pillars && next.stats.tech >= 600))
  ) {
    const winId = next.year <= 315 ? 'singularity_leap' : 'starship_ascension';
    next.raidWarning = null;
    next.completedEndingId = winId;
    next.endingCause = describeEndingCondition(next, winId);
    return next;
  }

  // 10c. [Review Focus #4] Mid-run Hidden Endings (opt-in offer, never forced)
  if (!next.pendingEndingOffer && !next.activeEvent) {
    const offerHidden = (endingId: string) => {
      if (next.dismissedEndings.includes(endingId)) return false;
      const def = ENDING_MAP[endingId];
      if (!def) return false;
      next.pendingEndingOffer = {
        endingId: def.id,
        title: def.title,
        subtitle: def.subtitle,
        chronicleEpilogue: def.chronicleEpilogue,
      };
      return true;
    };

    if (next.regimeFlipCount >= 3 && offerHidden('revolution_perpetual')) {
      return next;
    }
    if (
      next.poetryStreakYears >= 25 &&
      next.era >= 3 &&
      next.era <= 4 &&
      offerHidden('poetic_utopia')
    ) {
      return next;
    }
    const has3EraImmortal = Object.values(next.immortalCrossedEras).some((c) => c >= 3);
    if (has3EraImmortal && next.regime === 'monarchy' && offerHidden('immortal_empire')) {
      return next;
    }
    if (
      next.regime === 'anarchy_commune' &&
      next.era >= 3 &&
      next.leaderlessYears >= 65 &&
      next.stats.stability >= 70 &&
      next.stats.prosperity >= 180 &&
      offerHidden('anarchy_utopia')
    ) {
      return next;
    }
  }

  // 10d. Soft Year 420 fallback ending
  if (next.year >= 420) {
    next.raidWarning = null;
    next.completedEndingId = 'chronicle_epilogue';
    next.endingCause = describeEndingCondition(next, 'chronicle_epilogue');
    return next;
  }

  // Keep log history bounded cleanly for mobile performance & lean localStorage auto-saves
  if (next.logs.length > 140) {
    const coreChronicle = next.logs.filter(
      (l) => l.kind !== 'casual' && l.kind !== 'relation',
    );
    const recentRelations = next.logs.filter((l) => l.kind === 'relation').slice(-30);
    const recentCasual = next.logs.filter((l) => l.kind === 'casual').slice(-40);
    next.logs = [...coreChronicle, ...recentRelations, ...recentCasual].sort(
      (a, b) => a.year - b.year,
    );
  }

  return next;
}

export function getEraProgressRatio(state: CityState): number {
  // Progress across the 3 nodes of the current era + next era's gate node
  const currentEraNodes = TECH_NODES.filter((n) => n.era === state.era);
  const nextGate = TECH_NODES.find((n) => n.advancesToEra === state.era + 1);
  const tracked = nextGate ? [...currentEraNodes, nextGate] : currentEraNodes;
  if (tracked.length === 0) return 1;

  const totalPct = tracked.reduce((sum, n) => {
    if (state.unlockedTechNodes.includes(n.id)) return sum + 100;
    return sum + (state.techProgress[n.id] ?? 0);
  }, 0);
  return Math.min(1, Math.max(0, totalPct / (tracked.length * 100)));
}
