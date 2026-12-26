import { LEGACY_TAG_DEFS } from '../data/figures';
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

function sanitizeNonNegInt(val: unknown, fallback = 0): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(0, Math.trunc(val));
}

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string');
}

export function isPersistableEventId(id: string): boolean {
  return !id.startsWith('friction_');
}

export function loadMetaSave(): MetaSave {
  try {
    if (typeof localStorage === 'undefined') return createDefaultMetaSave();
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return createDefaultMetaSave();
    const parsed = JSON.parse(raw) as Partial<MetaSave>;
    if (!parsed || typeof parsed !== 'object') return createDefaultMetaSave();

    const rawEra =
      typeof parsed.highestEra === 'number' && Number.isFinite(parsed.highestEra)
        ? Math.trunc(parsed.highestEra)
        : 1;
    const highestEra = Math.max(1, Math.min(5, rawEra)) as EraId;

    const unlockedLegacyTags = sanitizeStringArray(parsed.unlockedLegacyTags).filter(
      (id): id is LegacyTagId => Object.prototype.hasOwnProperty.call(LEGACY_TAG_DEFS, id),
    );

    return {
      version: 1,
      runsCompleted: sanitizeNonNegInt(parsed.runsCompleted, 0),
      highestEra,
      seenFigureIds: sanitizeStringArray(parsed.seenFigureIds),
      unlockedLegacyTags,
      triggeredEventIds: sanitizeStringArray(parsed.triggeredEventIds).filter(
        isPersistableEventId,
      ),
      builtWonderIds: sanitizeStringArray(parsed.builtWonderIds),
      unlockedEndingIds: sanitizeStringArray(parsed.unlockedEndingIds),
      bestScore: sanitizeNonNegInt(parsed.bestScore, 0),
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
      state.triggeredEvents.filter(isPersistableEventId).length * 80 +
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
  ]).filter((id) => Object.prototype.hasOwnProperty.call(LEGACY_TAG_DEFS, id));

  const triggeredEventIds = uniq([
    ...meta.triggeredEventIds,
    ...state.triggeredEvents,
  ]).filter(isPersistableEventId);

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
