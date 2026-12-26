import type { CityState, EraId, LegacyTagId, MetaSave } from './types';

export const META_STORAGE_KEY = 'chronicle_town_meta_v1';

export function createDefaultMetaSave(): MetaSave {
  return {
    version: 1,
    runsCompleted: 0,
    highestEra: 1,
    seenFigureIds: [],
    unlockedLegacyTags: [],
    triggeredEventIds: [],
    builtWonderIds: [],
    unlockedEndingIds: [],
    bestScore: 0,
  };
}

export function loadMetaSave(): MetaSave {
  try {
    if (typeof localStorage === 'undefined') return createDefaultMetaSave();
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return createDefaultMetaSave();
    const parsed = JSON.parse(raw) as Partial<MetaSave>;
    if (!parsed || typeof parsed !== 'object') return createDefaultMetaSave();
    return {
      version: 1,
      runsCompleted: typeof parsed.runsCompleted === 'number' ? parsed.runsCompleted : 0,
      highestEra: (typeof parsed.highestEra === 'number'
        ? Math.max(1, Math.min(5, parsed.highestEra))
        : 1) as EraId,
      seenFigureIds: Array.isArray(parsed.seenFigureIds) ? parsed.seenFigureIds : [],
      unlockedLegacyTags: Array.isArray(parsed.unlockedLegacyTags)
        ? (parsed.unlockedLegacyTags as LegacyTagId[])
        : [],
      triggeredEventIds: Array.isArray(parsed.triggeredEventIds)
        ? parsed.triggeredEventIds
        : [],
      builtWonderIds: Array.isArray(parsed.builtWonderIds) ? parsed.builtWonderIds : [],
      unlockedEndingIds: Array.isArray(parsed.unlockedEndingIds)
        ? parsed.unlockedEndingIds
        : [],
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
    };
  } catch {
    return createDefaultMetaSave();
  }
}

export function saveMetaSave(meta: MetaSave): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Graceful fallback in private browsing / quota exceeded
  }
}

export function computeRunScore(state: CityState): number {
  return Math.round(
    state.stats.tech * 2 +
      state.stats.prosperity * 1.5 +
      state.stats.military +
      state.wondersBuilt.length * 120 +
      state.triggeredEvents.length * 80 +
      state.era * 150,
  );
}

export function recordRunToMeta(
  meta: MetaSave,
  state: CityState,
  endingId: string,
): MetaSave {
  const uniq = <T,>(arr: T[]): T[] => Array.from(new Set(arr));

  const seenFigureIds = uniq([
    ...meta.seenFigureIds,
    ...state.appearedFigureIds,
    ...state.figures.map((f) => f.figureId),
  ]);

  const unlockedLegacyTags = uniq<LegacyTagId>([
    ...meta.unlockedLegacyTags,
    ...state.figures.map((f) => f.nativeTag),
    ...state.legacyMonuments.map((m) => m.tagId),
  ]);

  const triggeredEventIds = uniq([...meta.triggeredEventIds, ...state.triggeredEvents]);
  const builtWonderIds = uniq([...meta.builtWonderIds, ...state.wondersBuilt]);
  const unlockedEndingIds = uniq([...meta.unlockedEndingIds, endingId]);
  const score = computeRunScore(state);

  const updated: MetaSave = {
    version: 1,
    runsCompleted: meta.runsCompleted + 1,
    highestEra: Math.max(meta.highestEra, state.era) as EraId,
    seenFigureIds,
    unlockedLegacyTags,
    triggeredEventIds,
    builtWonderIds,
    unlockedEndingIds,
    bestScore: Math.max(meta.bestScore, score),
  };

  saveMetaSave(updated);
  return updated;
}
