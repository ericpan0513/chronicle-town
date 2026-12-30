import { findMatchingDestiniesForFigure } from '../data/destinyEvents';
import { getEraDef } from '../data/eras';
import { FIGURES, FIGURE_MAP } from '../data/figures';
import { computeInitialLifespan, crystallizeOrRelayLegacy } from './lifespan';
import {
  GRID_CENTER,
  GRID_SIZE,
  type CityState,
  type DraftOffer,
  type DraftOption,
  type FigureDef,
  type FigureInstance,
  type RngFn,
} from './types';

export const DESTINY_PARTNER_WEIGHT_MULT = 1.8;

const GEN_NUMERALS = ['', '', '二世', '三世', '四世', '五世'];

function formatGenerationName(baseName: string, generation: number): string {
  if (generation <= 1) return baseName;
  const suffix = GEN_NUMERALS[generation] ?? `${generation}世`;
  return `${baseName}${suffix}`;
}

function weightedPickIndex(weights: number[], rng: RngFn): number {
  const total = weights.reduce((acc, w) => acc + w, 0);
  if (total <= 0) return 0;
  let roll = rng() * total;
  for (let i = 0; i < weights.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return i;
  }
  return weights.length - 1;
}

/**
 * Computes the hidden draft sampling weight for a candidate figure.
 * Silently applies a 1.8x boost if the candidate forms an untriggered iconic destiny pair
 * with any currently living figure (without revealing spoilers on DraftModal before discovery).
 */
export function computeDraftCandidateWeight(
  state: CityState,
  fig: FigureDef,
  aliveIds: Set<string>,
): number {
  const timeRiftBoost = state.startingPerkId === 'time_rift';
  const gap = Math.abs(fig.nativeEra - state.era);
  let w = 1.0;
  if (gap === 0) w = 4.5;
  else if (gap === 1) w = 2.8;
  else if (timeRiftBoost) w = 2.5; // boost cross-era chaos when Time Rift perk active
  else if (gap === 2) w = 0.75;
  else w = 0.35;

  const matchingDestinies = findMatchingDestiniesForFigure(
    fig.id,
    aliveIds,
    state.triggeredEvents,
  );
  if (matchingDestinies.length > 0) {
    w *= DESTINY_PARTNER_WEIGHT_MULT;
  }
  return w;
}

export function createDraftOffer(
  state: CityState,
  rng: RngFn,
  isEmergency = false,
): DraftOffer {
  const aliveIds = new Set(state.figures.filter((f) => f.alive).map((f) => f.figureId));
  const appearedSet = new Set(state.appearedFigureIds);

  // Prefer figures that haven't appeared yet in this run
  const freshPool = FIGURES.filter((f) => !appearedSet.has(f.id) && !aliveIds.has(f.id));
  // Fallback pool: deceased figures eligible for reincarnation (二世+)
  const recyclePool = FIGURES.filter((f) => appearedSet.has(f.id) && !aliveIds.has(f.id));

  const picked: DraftOption[] = [];
  const chosenIds = new Set<string>();

  const pickFrom = (pool: typeof FIGURES) => {
    const candidates = pool.filter((f) => !chosenIds.has(f.id));
    if (candidates.length === 0) return false;
    const weights = candidates.map((f) => computeDraftCandidateWeight(state, f, aliveIds));
    const idx = weightedPickIndex(weights, rng);
    const fig = candidates[idx];
    chosenIds.add(fig.id);
    const prevCount = state.figureAppearCount[fig.id] ?? 0;
    const generation = prevCount + 1;
    picked.push({
      figureId: fig.id,
      generation,
      displayName: formatGenerationName(fig.name, generation),
    });
    return true;
  };

  while (picked.length < 3) {
    if (!pickFrom(freshPool)) {
      if (!pickFrom(recyclePool)) break;
    }
  }

  return {
    options: picked,
    rerolledCount: 0,
    isEmergency,
  };
}

export function findFreeWalkTile(state: CityState, rng: RngFn): { x: number; y: number } {
  const blocked = new Set(
    state.buildings
      .filter((b) => b.kind !== 'campfire')
      .map((b) => `${b.gridX},${b.gridY}`),
  );
  const living = state.figures.filter((f) => f.alive);
  const occupied = new Set(living.map((f) => `${f.gridX},${f.gridY}`));
  const candidates: Array<{ x: number; y: number; minDist: number }> = [];
  for (let x = 0; x < GRID_SIZE; x += 1) {
    for (let y = 0; y < GRID_SIZE; y += 1) {
      const key = `${x},${y}`;
      if (!blocked.has(key) && !occupied.has(key)) {
        let minDist = 99;
        for (const f of living) {
          const d = Math.abs(x - f.gridX) + Math.abs(y - f.gridY);
          if (d < minDist) minDist = d;
        }
        candidates.push({ x, y, minDist });
      }
    }
  }
  if (candidates.length === 0) return { x: GRID_CENTER, y: GRID_CENTER };
  const spacious = candidates.filter((c) => c.minDist >= 2);
  const pool = spacious.length > 0 ? spacious : candidates;
  const pick = pool[Math.floor(rng() * pool.length)];
  return { x: pick.x, y: pick.y };
}

export function selectDraftFigure(
  state: CityState,
  figureId: string,
  rng: RngFn,
): CityState {
  if (!state.activeDraft) return state;
  const option = state.activeDraft.options.find((o) => o.figureId === figureId);
  if (!option) return state;
  const def = FIGURE_MAP[figureId];
  if (!def) return state;

  const eraDef = getEraDef(state.era);
  const livingCount = state.figures.filter((f) => f.alive).length;
  // If city is at pop cap, still allow replacing/overflowing by 1 during emergency, otherwise reject unless < cap
  if (livingCount >= eraDef.popCap && !state.activeDraft.isEmergency) {
    return skipDraft(state);
  }

  const perkLifespanBonus = state.startingPerkId === 'longevity_tea' ? 0.2 : 0;
  const maxLifespan = computeInitialLifespan(def, state.era, perkLifespanBonus);
  const tile = findFreeWalkTile(state, rng);
  const initialAge = 18 + Math.floor(rng() * 10);
  let nextUid = state.nextUid;

  const inst: FigureInstance = {
    uid: `fig_${nextUid++}`,
    figureId: def.id,
    name: option.displayName,
    generation: option.generation,
    age: initialAge,
    maxLifespan: Math.max(initialAge + 18, maxLifespan),
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: tile.x,
    gridY: tile.y,
    targetX: tile.x,
    targetY: tile.y,
    activeBubble: (def.casualBubbles[0] ?? '').replaceAll('{city}', state.cityName),
    bubbleTimer: 4,
    contributionScore: 0,
    spawnYear: state.year,
  };

  const appearedFigureIds = state.appearedFigureIds.includes(def.id)
    ? state.appearedFigureIds
    : [...state.appearedFigureIds, def.id];

  const figureAppearCount = {
    ...state.figureAppearCount,
    [def.id]: option.generation,
  };

  const eraGap = def.nativeEra - state.era;
  const arrivalNote =
    eraGap >= 2
      ? `${inst.name}穿越時空降臨${state.cityName}！看著周圍建築一臉困惑。`
      : eraGap <= -2
        ? `老祖宗${inst.name}來到現代${state.cityName}，當場震撼！`
        : `${inst.name}踏上${state.cityName}紙島，準備大展拳腳！`;

  return {
    ...state,
    nextUid: nextUid + 1,
    figures: [...state.figures, inst],
    appearedFigureIds,
    figureAppearCount,
    activeDraft: null,
    logs: [
      ...state.logs,
      {
        id: `log_${nextUid}`,
        year: state.year,
        era: state.era,
        kind: 'casual',
        text: arrivalNote,
      },
    ],
  };
}

export function skipDraft(state: CityState): CityState {
  if (!state.activeDraft) return state;
  const logUid = state.nextUid;
  return {
    ...state,
    nextUid: logUid + 1,
    activeDraft: null,
    stats: {
      ...state.stats,
      prosperity: state.stats.prosperity + 15,
      stability: Math.min(100, state.stats.stability + 15),
    },
    logs: [
      ...state.logs,
      {
        id: `log_${logUid}`,
        year: state.year,
        era: state.era,
        kind: 'casual',
        text: '本次暫不招募新人，改為發放市民加菜金（繁榮 +15、安定 +15）。',
      },
    ],
  };
}

export function cancelDraftWithRefund(state: CityState): CityState {
  if (!state.activeDraft) return state;
  return {
    ...state,
    activeDraft: null,
    draftCharges: state.draftCharges + 1,
  };
}

export function rerollDraft(state: CityState, rng: RngFn): CityState {
  if (!state.activeDraft) return state;
  const useFree = state.freeRerolls > 0;
  const cost = useFree ? 0 : 15;
  if (!useFree && state.stats.prosperity < cost) {
    return state;
  }
  const fresh = createDraftOffer(state, rng, state.activeDraft.isEmergency);
  fresh.rerolledCount = state.activeDraft.rerolledCount + 1;

  return {
    ...state,
    freeRerolls: useFree ? state.freeRerolls - 1 : state.freeRerolls,
    stats: {
      ...state.stats,
      prosperity: Math.max(0, state.stats.prosperity - cost),
    },
    activeDraft: fresh,
  };
}

/**
 * Allows 1-tap retirement of the oldest living non-immortal figure when the town is at popCap
 * during a Draft, passing on their legacy cleanly via mentor/monument relay.
 */
export function retireElderForDraft(state: CityState): CityState {
  const elders = state.figures
    .filter((f) => f.alive && !f.immortal)
    .sort((a, b) => b.age - a.age);
  if (elders.length === 0) return state;

  const target = elders[0];
  const nextFigures = state.figures.map((f) =>
    f.uid === target.uid
      ? {
          ...f,
          alive: false,
          deathYear: state.year,
          deathCause: '榮休讓賢',
        }
      : { ...f },
  );
  const nextState: CityState = {
    ...state,
    figures: nextFigures,
    legacyMonuments: state.legacyMonuments.map((m) => ({ ...m })),
    logs: [...state.logs],
    electedLeaderUid: state.electedLeaderUid === target.uid ? null : state.electedLeaderUid,
    activeInteraction:
      state.activeInteraction &&
      (state.activeInteraction.aUid === target.uid || state.activeInteraction.bUid === target.uid)
        ? null
        : state.activeInteraction,
  };

  const clonedTarget = nextState.figures.find((f) => f.uid === target.uid)!;
  const legacyLog = crystallizeOrRelayLegacy(nextState, clonedTarget);
  nextState.logs.push({
    ...legacyLog,
    text: `🕊️ ${clonedTarget.name}榮休讓賢！${legacyLog.text.replace(/^史載：/, '')}`,
  });

  return nextState;
}

