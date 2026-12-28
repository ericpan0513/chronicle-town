import { ENDING_MAP } from '../data/endings';
import { getEraDef, RANDOM_CITY_NAMES } from '../data/eras';
import {
  CITY_ELECTION_EVENT,
  FORCED_IMPERIAL_COUP_EVENT,
  IMPERIAL_AUTOCRAT_IDS,
  LEADERLESS_COMMUNE_EVENT,
  MONUMENT_CULT_EVENT,
  STRONGMAN_RESTORATION_CRISIS_EVENT,
  WONDER_MAP,
} from '../data/events';
import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { POLICY_ENTRENCH_YEARS, POLICY_MAP } from '../data/policies';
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
  advanceCitizenPopulation,
  buildCityElectionModal,
  canTriggerCityElection,
  maybeTriggerCitizenSpark,
} from './citizens';
import { createDraftOffer } from './gacha';
import { computeGovernanceModifiers } from './governance';
import { advanceLifespans } from './lifespan';
import { evaluateEraMismatch } from './mismatch';
import { buildForeignRaidModal, canTriggerForeignRaid } from './raids';
import { getHybridInheritedBubble, getWonderRelayMultiplier } from './relay';
import { updateRelations } from './relations';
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
} from './types';

export interface CreateInitialOptions {
  cityName?: string;
  startingTabletTag?: LegacyTagId | null;
  startingPerkId?: string | null;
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

  const extraDrafts = perk === 'extra_recruit' ? 1 : 0;
  const startProsperity = perk === 'golden_treasury' ? 45 : 15;
  const startStability = perk === 'golden_treasury' ? 80 : 65;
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

  return {
    cityName,
    year: 1,
    era: 1,
    stats: {
      tech: 0,
      prosperity: startProsperity,
      military: 10,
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
        text: `史載：紀元元年，${cityName}於古地圖紙面拔地而起，尚處蠻荒，等待跨時代奇人點亮火種！`,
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
    stabilityCrisisUsed: false,
    startingTabletTag,
    startingPerkId: perk,
    immortalCrossedEras: {},
    poetryStreakYears: 0,
    emptyTownYears: 0,
    leaderlessYears: 0,
    citizenPop: 120,
    electedLeaderUid: null,
    lastElectionYear: 0,
    lastCitizenSparkYear: 0,
    lastRaidYear: 0,
    raidDefeats: 0,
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
      completedEndingId: endingId,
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
  let chosen: Exclude<BuildingKind, 'campfire' | 'wonder'> = 'housing';
  if (def) {
    if (def.stats.tech >= 8) chosen = 'workshop';
    else if (def.stats.prosperity >= 8) chosen = 'market';
    else if (def.stats.military >= 8) chosen = 'barracks';
    else if (def.stats.stability >= 8) chosen = 'academy';
    else chosen = kinds[Math.floor(rng() * kinds.length)];
  }

  const name = GENERIC_BUILDING_NAMES[state.era][chosen];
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
  };

  // Decrement event cooldowns
  for (const key of Object.keys(next.eventCooldowns)) {
    next.eventCooldowns[key] = Math.max(0, next.eventCooldowns[key] - 1);
  }

  const living = next.figures.filter((f) => f.alive);

  // 1. Move living figures slightly on the 7x7 island & update bubbles
  let techGain = living.length > 0 ? 0.6 : 0;
  let prosperityGain = living.length > 0 ? 0.5 : 0.05;
  let militaryGain = living.length > 0 ? 0.15 : 0;
  let stabilityDelta = living.length > 0 ? 0.1 : -0.65;

  for (const fig of living) {
    const def = FIGURE_MAP[fig.figureId];
    if (!def) continue;

    // Random walk 1 step occasionally so adjacent relations naturally evolve
    if (rng() < 0.65) {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      const [dx, dy] = dirs[Math.floor(rng() * dirs.length)];
      const nx = Math.max(0, Math.min(GRID_SIZE - 1, fig.gridX + dx));
      const ny = Math.max(0, Math.min(GRID_SIZE - 1, fig.gridY + dy));
      fig.gridX = nx;
      fig.gridY = ny;
      fig.targetX = nx;
      fig.targetY = ny;
    }

    const mismatch = evaluateEraMismatch(fig, next, rng);
    const wonderCrafterMult = next.startingPerkId === 'wonder_crafter' ? 1.18 : 1;

    const fTech = def.stats.tech * 0.28 * mismatch.techMultiplier * wonderCrafterMult;
    const fPros = def.stats.prosperity * 0.24;
    const fMil = def.stats.military * 0.14;
    const fStab = (def.stats.stability - 5.2) * 0.15 - mismatch.stabilityDrag;

    techGain += fTech;
    prosperityGain += fPros;
    militaryGain += fMil;
    stabilityDelta += fStab;
    fig.contributionScore += fTech + fPros;

    // Update speech bubble
    fig.bubbleTimer = Math.max(0, fig.bubbleTimer - 1);
    if (fig.bubbleTimer === 0 && rng() < 0.22) {
      const hybridBubble =
        fig.inheritedTag && rng() < 0.4 ? getHybridInheritedBubble(fig, rng) : null;
      if (fig.maxLifespan - fig.age <= 10 && !fig.immortal) {
        fig.activeBubble = '歲月不饒人，該找個徒弟傳承遺志了…';
      } else if (hybridBubble) {
        fig.activeBubble = hybridBubble;
      } else if (mismatch.bubble && rng() < 0.55) {
        fig.activeBubble = mismatch.bubble;
      } else {
        fig.activeBubble =
          def.casualBubbles[Math.floor(rng() * def.casualBubbles.length)];
      }
      fig.bubbleTimer = 4;
    }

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

  // 2. Building, Wonder, Relation & Monument passive yields
  for (const b of next.buildings) {
    if (b.kind === 'workshop') techGain += 0.55;
    if (b.kind === 'market') prosperityGain += 0.55;
    if (b.kind === 'barracks') militaryGain += 0.45;
    if (b.kind === 'academy') stabilityDelta += 0.25;
    if (b.kind === 'wonder' && b.wonderId) {
      const wDef = WONDER_MAP[b.wonderId];
      if (wDef) {
        const relayMult = getWonderRelayMultiplier(b);
        techGain += (wDef.statBonus.tech ?? 0) * 0.35 * relayMult;
        prosperityGain += (wDef.statBonus.prosperity ?? 0) * 0.35 * relayMult;
        militaryGain += (wDef.statBonus.military ?? 0) * 0.25 * relayMult;
        stabilityDelta += (wDef.statBonus.stability ?? 0) * 0.15 * relayMult;
      }
    }
  }

  for (const mon of next.legacyMonuments) {
    const tDef = LEGACY_TAG_DEFS[mon.tagId];
    if (!tDef) continue;
    techGain += (tDef.statBonus.tech ?? 0) * 0.25;
    prosperityGain += (tDef.statBonus.prosperity ?? 0) * 0.25;
    militaryGain += (tDef.statBonus.military ?? 0) * 0.18;
    stabilityDelta += (tDef.statBonus.stability ?? 0) * 0.12;
  }

  // Living rivals boost drama (tech/mil) while slightly stressing stability
  const livingUids = new Set(living.map((f) => f.uid));
  const activeRivals = next.relations.filter(
    (r) => r.type === 'rival' && livingUids.has(r.aUid) && livingUids.has(r.bUid),
  ).length;
  stabilityDelta -= activeRivals * 0.25;
  militaryGain += activeRivals * 0.2;

  // Unified institutional + ethos + policies additive layer (clamped [0.55, 1.85])
  const gov = computeGovernanceModifiers(next);
  let techMult = gov.techMult;
  let prosMult = gov.prosperityMult;
  let milMult = gov.militaryMult;
  stabilityDelta += gov.totalStabilityDelta;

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

  // Realistic governance & population penalties:
  // A) Empty island (0 living figures) stagnates severely unless organized as an Anarchy Commune
  if (living.length === 0) {
    if (next.regime === 'anarchy_commune') {
      techMult *= 0.35;
      prosMult *= 0.65;
      milMult *= 0.25;
      stabilityDelta = Math.max(stabilityDelta, 0);
    } else {
      techMult *= 0.25;
      prosMult *= 0.25;
      milMult *= 0.15;
    }
  } else {
    // B) Autocratic/feudal regimes without a legitimate leader suffer a power-vacuum drag
    const hasLivingRulerNow = living.some((f) =>
      FIGURE_MAP[f.figureId]?.personalityTags.includes('ruler'),
    );
    const hasLivingWarlordNow =
      hasLivingRulerNow ||
      living.some((f) => FIGURE_MAP[f.figureId]?.personalityTags.includes('general'));
    if (next.regime === 'monarchy' && !hasLivingRulerNow) {
      stabilityDelta -= 0.45;
      milMult *= 0.82;
      prosMult *= 0.88;
    } else if (next.regime === 'feudal' && !hasLivingWarlordNow) {
      stabilityDelta -= 0.35;
      milMult *= 0.9;
      prosMult *= 0.9;
    }
  }

  // Apply active dual-edged Historical Scars (文明創傷) with 0.45x safety floor
  let scarTechMult = 1;
  let scarProsMult = 1;
  let scarMilMult = 1;
  let scarDraftMult = 1;
  const remainingScars: typeof next.activeScars = [];

  for (const scar of next.activeScars) {
    const sDef = CIV_SCAR_MAP[scar.id];
    if (!sDef) continue;
    if (sDef.techMult) scarTechMult *= sDef.techMult;
    if (sDef.prosperityMult) scarProsMult *= sDef.prosperityMult;
    if (sDef.militaryMult) scarMilMult *= sDef.militaryMult;
    if (sDef.stabilityDelta) stabilityDelta += sDef.stabilityDelta;
    if (sDef.draftChargeMult) scarDraftMult *= sDef.draftChargeMult;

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

  // Final living-town multiplier & stability guardrails (prevent runaway explosion or softlock)
  const clampMult = (v: number) =>
    living.length > 0 ? Math.max(0.35, Math.min(2.0, v)) : Math.max(0.15, Math.min(2.0, v));

  techGain *= clampMult(techMult * Math.max(0.38, scarTechMult));
  prosperityGain *= clampMult(prosMult * Math.max(0.38, scarProsMult) * gov.citizenVitalityMult);
  militaryGain *= clampMult(milMult * Math.max(0.38, scarMilMult));

  if (living.length > 0) {
    stabilityDelta = Math.max(-1.6, Math.min(1.8, stabilityDelta));
  }

  // Apply stat changes
  next.stats.tech = Math.max(0, Number((next.stats.tech + techGain).toFixed(1)));
  next.stats.prosperity = Math.max(0, Number((next.stats.prosperity + prosperityGain).toFixed(1)));
  next.stats.military = Math.max(0, Number((next.stats.military + militaryGain).toFixed(1)));
  next.stats.stability = Math.max(
    0,
    Math.min(100, Number((next.stats.stability + stabilityDelta).toFixed(1))),
  );
  next.citizenPop = advanceCitizenPopulation(next);

  // 3. Autonomous building construction & grassroots citizen sparks
  maybeBuildAutonomousBuilding(next, rng);
  maybeTriggerCitizenSpark(next, rng);

  // 4. Draft charge accumulation (~every 15-18 years accelerated by prosperity + policies/ethos)
  const combinedDraftMult = Math.max(0.6, Math.min(1.5, gov.draftChargeMult * Math.max(0.5, scarDraftMult)));
  const chargeStep = (5.6 + Math.min(3.5, next.stats.prosperity * 0.025)) * combinedDraftMult;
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
    // Upgrade generic building labels for new era
    for (const b of next.buildings) {
      if (b.kind !== 'campfire' && b.kind !== 'wonder') {
        b.name = GENERIC_BUILDING_NAMES[next.era][b.kind];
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
      text: `史載：${next.cityName}正式跨入「${nextEraDef.name}」！城內屋宇翻頁升級，並獲贈免費招募 1 次！`,
    });
  }

  // 6. Relations & Lifespans
  const relRes = updateRelations(next, rng);
  next.logs.push(...relRes.logs);

  const lifeRes = advanceLifespans(next, rng);
  next.logs.push(...lifeRes.inheritedLogs);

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
      next.completedEndingId = 'dynasty_collapse';
      return next;
    }
  }

  // 9. Delayed Historical Boomerang Echoes, Hybrid Historical Events & Foreign Military Raids
  if (!next.activeEvent && !next.pendingEndingOffer) {
    const dueEcho = checkDueEchoEvent(next);
    if (dueEcho) {
      next.delayedEchoes = next.delayedEchoes.filter((e) => e.id !== dueEcho.echoId);
      enqueueOrActivateEvent(next, dueEcho.modal);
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
              year: next.year,
            },
          });
        } else {
          enqueueOrActivateEvent(next, triggered);
        }
      } else if (canTriggerForeignRaid(next, options?.allowRegularEvents !== false, rng)) {
        enqueueOrActivateEvent(next, buildForeignRaidModal(next));
      }
    }
  }

  // 10. Ending checks
  // 10a. Poetry streak tracking for Poetic Utopia hidden ending
  const hasPoetic =
    next.civTags.includes('poetic') ||
    next.wondersBuilt.includes('guanghan_pavilion') ||
    next.figures.some((f) => f.alive && f.nativeTag === 'poetic_spirit');
  if (hasPoetic && next.stats.prosperity >= 150) {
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
    next.completedEndingId = next.year <= 315 ? 'singularity_leap' : 'starship_ascension';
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
    if (next.poetryStreakYears >= 25 && next.era <= 4 && offerHidden('poetic_utopia')) {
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
    next.completedEndingId = 'chronicle_epilogue';
    return next;
  }

  // Keep log history bounded cleanly for mobile performance while preserving all chronicle highlights
  if (next.logs.length > 140) {
    const highlights = next.logs.filter((l) => l.highlight || l.kind !== 'casual');
    const recentCasual = next.logs.filter((l) => !l.highlight && l.kind === 'casual').slice(-40);
    next.logs = [...highlights, ...recentCasual].sort((a, b) => a.year - b.year);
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
