import {
  DIPLOMATIC_CRISIS_EVENTS,
  DOMESTIC_UNREST_EVENTS,
  ERA_NEIGHBOR_NAMES,
} from '../data/crises';
import { FIGURE_MAP } from '../data/figures';
import { getCitizenMoraleValue } from './citizens';
import {
  advanceRaidWarningOrTrigger,
  computeDynamicRaidPower,
  ERA_RAID_PROFILES,
  RAID_WARNING_LEAD_YEARS,
} from './raids';
import type {
  ActiveEventModal,
  CityState,
  CrisisTrack,
  DiplomacyPosture,
  DiplomacyState,
  EventDef,
  FigureInstance,
  RngFn,
} from './types';

const HARSH_POLICY_IDS = new Set([
  'salt_iron_monopoly',
  'strict_sea_ban',
  'tariff_protection_wall',
]);

export function createDefaultDiplomacyState(): DiplomacyState {
  return {
    posture: 'friendly',
    blockadeYearsLeft: 0,
    lastCrisisYear: 0,
  };
}

export function getDiplomacyState(state: CityState): DiplomacyState {
  return state.diplomacy ?? createDefaultDiplomacyState();
}

export function getNeighborName(state: CityState): string {
  return ERA_NEIGHBOR_NAMES[state.era];
}

export function shiftDiplomacyPosture(
  current: DiplomacyPosture,
  shift: 'improve' | 'worsen' | 'hostile' | 'friendly',
): DiplomacyPosture {
  if (shift === 'friendly') return 'friendly';
  if (shift === 'hostile') return 'hostile';
  if (shift === 'improve') {
    if (current === 'hostile') return 'tense';
    return 'friendly';
  }
  // worsen
  if (current === 'friendly') return 'tense';
  return 'hostile';
}

/**
 * Yearly diplomatic upkeep: decrements active trade blockade countdown and applies gentle posture drift.
 */
export function advanceDiplomacyYearly(state: CityState): void {
  const dip = { ...getDiplomacyState(state) };
  if (dip.blockadeYearsLeft > 0) {
    dip.blockadeYearsLeft = Math.max(0, dip.blockadeYearsLeft - 1);
    if (dip.blockadeYearsLeft === 0) {
      state.logs.push({
        id: `log_${state.nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'chronicle',
        highlight: true,
        text: `⛵ 貿易解封：與「${getNeighborName(state)}」的商路封鎖解除，港口貨殖恢復暢通！`,
      });
    }
  }
  // Long peace without crises slowly cools hostile -> tense after 22 years
  if (
    dip.posture === 'hostile' &&
    dip.blockadeYearsLeft === 0 &&
    !state.raidWarning &&
    state.year - Math.max(dip.lastCrisisYear, state.lastRaidYear ?? 0) >= 22
  ) {
    dip.posture = 'tense';
  }
  state.diplomacy = dip;
}

/**
 * Lights a 4-year Border Beacon immediately (e.g., when a diplomatic crisis breaks down into war or raid track wins).
 */
export function lightBorderBeaconNow(
  state: CityState,
  opts?: { enemyName?: string; reasonNote?: string },
): void {
  if (state.raidWarning) return;
  const power = computeDynamicRaidPower(state);
  const enemyName = opts?.enemyName ?? ERA_RAID_PROFILES[state.era].enemyName;
  state.raidWarning = {
    arrivalYear: state.year + RAID_WARNING_LEAD_YEARS,
    estimatedPower: power,
    enemyName,
  };
  state.logs.push({
    id: `log_${state.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'chronicle',
    highlight: true,
    text: opts?.reasonNote
      ? `🔥 ${opts.reasonNote}（預估戰力 ~${power}），預計 ${RAID_WARNING_LEAD_YEARS} 年後兵臨城下！`
      : `🔥 邊境烽火：哨探急報「${enemyName}」（預估戰力 ~${power}）正集結進逼，預計 ${RAID_WARNING_LEAD_YEARS} 年後兵臨城下！`,
  });
}

export interface CrisisTrackWeights {
  raid: number;
  diplomacy: number;
  unrest: number;
}

/**
 * Computes city-vulnerability-driven weights for the 3-Track Crisis Roulette:
 * - raid: wealthy undefended city or hostile diplomacy
 * - diplomacy: trade policies, sea ban, tense/hostile neighbors, rich commerce
 * - unrest: low citizen morale, harsh policies, active scars, high unrest pressure
 */
export function computeCrisisTrackWeights(state: CityState): CrisisTrackWeights {
  const dip = getDiplomacyState(state);
  const morale = getCitizenMoraleValue(state);
  const power = computeDynamicRaidPower(state);
  const milRatio = power > 0 ? state.stats.military / power : 1;
  const hasHarshPolicy = (state.activePolicies ?? []).some((p) => HARSH_POLICY_IDS.has(p.id));
  const hasTradePolicy = (state.activePolicies ?? []).some(
    (p) => p.id === 'free_trade_port' || p.id === 'tariff_protection_wall' || p.id === 'strict_sea_ban',
  );

  // 1. External Raid weight (spikes when wealthy & undefended or hostile diplomacy)
  let raid = 1.45;
  if (milRatio < 0.9 && state.stats.prosperity >= 40) raid += 1.4;
  if (dip.posture === 'hostile') raid += 1.8;
  else if (dip.posture === 'friendly') raid *= 0.72;
  if (state.raidWarning) raid = 0;

  // 2. Diplomatic Crisis weight
  let diplomacy = state.year >= 16 ? 1.2 : 0;
  if (dip.posture === 'tense') diplomacy += 0.9;
  if (dip.posture === 'hostile') diplomacy += 0.65;
  if (hasTradePolicy) diplomacy += 0.75;
  if (state.stats.prosperity >= 75) diplomacy += 0.45;
  if (state.regime === 'merchant_league') diplomacy += 0.6;

  // 3. Domestic Citizen Unrest weight (spikes sharply when morale drops or harsh policies press citizens)
  let unrest = 0;
  if (state.year >= 18) {
    if (morale < 25) unrest = 3.4;
    else if (morale < 42) unrest = 2.0;
    else if (morale < 56 && (hasHarshPolicy || (state.activeScars?.length ?? 0) > 0)) unrest = 1.1;
    else if (hasHarshPolicy && state.stats.stability < 65) unrest = 0.85;
    if ((state.citizenStrikeYears ?? 0) > 0) unrest += 0.95;
  }

  // Gentle anti-repeat damping so consecutive crises diversify tracks naturally
  if (state.lastCrisisTrack === 'raid') raid *= 0.65;
  if (state.lastCrisisTrack === 'diplomacy') diplomacy *= 0.65;
  if (state.lastCrisisTrack === 'unrest' && morale >= 25) unrest *= 0.6;

  return {
    raid: Math.max(0, Number(raid.toFixed(2))),
    diplomacy: Math.max(0, Number(diplomacy.toFixed(2))),
    unrest: Math.max(0, Number(unrest.toFixed(2))),
  };
}

function pickEligibleCrisisEvent(
  state: CityState,
  pool: EventDef[],
  rng: RngFn,
  buildModal: (state: CityState, ev: EventDef, actors: FigureInstance[]) => ActiveEventModal,
): ActiveEventModal | null {
  const living = state.figures.filter((f) => f.alive);
  const morale = getCitizenMoraleValue(state);
  const hasHarshPolicy = (state.activePolicies ?? []).some((p) => HARSH_POLICY_IDS.has(p.id));
  const electedLeader = state.electedLeaderUid
    ? living.find((f) => f.uid === state.electedLeaderUid) ?? null
    : null;

  const eligible = pool.filter((ev) => {
    if (ev.minEra && state.era < ev.minEra) return false;
    if (ev.maxEra && state.era > ev.maxEra) return false;
    if (ev.minYear && state.year < ev.minYear) return false;
    if ((state.eventCooldowns[ev.id] ?? 0) > 0) return false;

    if (ev.id === 'unrest_recall_elected_leader' && !electedLeader) return false;
    if (ev.id === 'unrest_repeal_harsh_law' && !hasHarshPolicy) return false;
    if (ev.id === 'unrest_civic_uprising' && morale >= 28) return false;
    return true;
  });

  if (eligible.length === 0) return null;
  const chosen = eligible[Math.floor(rng() * eligible.length)];

  // Cast actors matching preferred personalities accurately
  const actors: FigureInstance[] = [];
  if (chosen.id === 'unrest_recall_elected_leader' && electedLeader) {
    actors.push(electedLeader);
  } else if (chosen.actorCast?.preferredPersonalities && living.length > 0) {
    const prefs = chosen.actorCast.preferredPersonalities;
    const match = living.find((f) => {
      const def = FIGURE_MAP[f.figureId];
      return Boolean(def && prefs.some((tag) => def.personalityTags.includes(tag)));
    });
    if (match) actors.push(match);
  } else if (living.length > 0) {
    actors.push(living[0]);
  }

  return buildModal(state, chosen, actors);
}

/**
 * Unified 3-Track Crisis Roulette replacing clockwork raids.
 * 1) Always resolves an already-lit Border Beacon if due.
 * 2) Otherwise checks shared crisis cadence & breathing guardrails and picks between
 *    External Raid (beacon), Diplomatic Crisis (modal), or Domestic Citizen Unrest (modal).
 */
export function advanceThreeTrackCrisis(
  state: CityState,
  allowRegularEvents: boolean,
  rng: RngFn,
  buildModal: (state: CityState, ev: EventDef, actors: FigureInstance[]) => ActiveEventModal,
): ActiveEventModal | null {
  if (state.completedEndingId || state.activeEvent || state.pendingEndingOffer) {
    return null;
  }

  // Always update or resolve an active incoming Border Beacon first
  if (state.raidWarning) {
    return advanceRaidWarningOrTrigger(state, allowRegularEvents, rng);
  }

  if (!allowRegularEvents) return null;
  if (state.year < 18) return null;
  if ((state.eventCooldowns.__global ?? 0) > 3) return null;
  // Don't pile onto a very recent dynamic disaster
  if (state.lastDisasterYear && state.year - state.lastDisasterYear <= 4) return null;

  const lastCrisis = Math.max(
    state.lastCrisisYear ?? 0,
    state.lastRaidYear ?? 0,
    state.diplomacy?.lastCrisisYear ?? 0,
  );
  const elapsed = lastCrisis === 0 ? state.year : state.year - lastCrisis;
  const morale = getCitizenMoraleValue(state);
  const minGap = morale < 25 ? 8 : 11;
  if (lastCrisis > 0 && elapsed < minGap) return null;

  const triggerChance = elapsed >= 18 ? 0.6 : morale < 25 ? 0.38 : 0.28;
  if (rng() >= triggerChance) return null;

  const weights = computeCrisisTrackWeights(state);
  const total = weights.raid + weights.diplomacy + weights.unrest;
  if (total <= 0) return null;

  const roll = rng() * total;
  let pickedTrack: CrisisTrack = 'diplomacy';
  if (roll < weights.raid) {
    pickedTrack = 'raid';
  } else if (roll < weights.raid + weights.diplomacy) {
    pickedTrack = 'diplomacy';
  } else {
    pickedTrack = 'unrest';
  }

  if (pickedTrack === 'raid') {
    lightBorderBeaconNow(state);
    state.lastCrisisYear = state.year;
    state.lastCrisisTrack = 'raid';
    return null;
  }

  const pool = pickedTrack === 'diplomacy' ? DIPLOMATIC_CRISIS_EVENTS : DOMESTIC_UNREST_EVENTS;
  const modal = pickEligibleCrisisEvent(state, pool, rng, buildModal);
  if (modal) {
    state.lastCrisisYear = state.year;
    state.lastCrisisTrack = pickedTrack;
    if (pickedTrack === 'diplomacy') {
      state.diplomacy = {
        ...getDiplomacyState(state),
        lastCrisisYear: state.year,
      };
    }
    return modal;
  }

  return null;
}
