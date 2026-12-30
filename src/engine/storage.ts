import { DESTINY_EVENT_ID_SET } from '../data/destinyEvents';
import { REGIME_LABELS } from '../data/eras';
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
    unlockedDestinyIds: [],
    recentEventIds: [],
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

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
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
    const triggeredEventIds = sanitizeStringArray(parsed.triggeredEventIds).filter(
      isPersistableEventId,
    );
    // Backfill unlockedDestinyIds from any previously triggered iconic destiny events
    const unlockedDestinyIds = Array.from(
      new Set([
        ...sanitizeStringArray(parsed.unlockedDestinyIds),
        ...triggeredEventIds.filter((id) => DESTINY_EVENT_ID_SET.has(id)),
      ]),
    ).filter((id) => DESTINY_EVENT_ID_SET.has(id));

    return {
      version: 1,
      runsCompleted: sanitizeNonNegInt(parsed.runsCompleted, 0),
      highestEra,
      seenFigureIds: sanitizeStringArray(parsed.seenFigureIds),
      unlockedLegacyTags,
      triggeredEventIds,
      builtWonderIds: sanitizeStringArray(parsed.builtWonderIds),
      unlockedEndingIds: sanitizeStringArray(parsed.unlockedEndingIds),
      unlockedDestinyIds,
      recentEventIds: sanitizeStringArray(parsed.recentEventIds).slice(-24),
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

/**
 * Persists newly discovered iconic destiny events into MetaSave immediately mid-run
 * so Codex and future DraftModal runs remember them even before finishing the run.
 */
export function syncDestiniesToMeta(
  meta: MetaSave,
  triggeredEvents: string[],
  options: { persist?: boolean } = {},
): MetaSave {
  const existing = new Set(meta.unlockedDestinyIds ?? []);
  const newlyFound = triggeredEvents.filter(
    (id) => DESTINY_EVENT_ID_SET.has(id) && !existing.has(id),
  );
  if (newlyFound.length === 0) return meta;
  const updated: MetaSave = {
    ...meta,
    unlockedDestinyIds: [...(meta.unlockedDestinyIds ?? []), ...newlyFound],
    triggeredEventIds: Array.from(new Set([...meta.triggeredEventIds, ...newlyFound])),
  };
  if (options.persist !== false) {
    saveMetaSave(updated);
  }
  return updated;
}

export function recordRunToMeta(
  meta: MetaSave,
  state: CityState,
  endingId: string,
  options: { persist?: boolean } = {},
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

  const unlockedDestinyIds = uniq([
    ...(meta.unlockedDestinyIds ?? []),
    ...state.triggeredEvents.filter((id) => DESTINY_EVENT_ID_SET.has(id)),
  ]).filter((id) => DESTINY_EVENT_ID_SET.has(id));

  // Remember up to 18 generic (non-destiny) events from this run to softly down-weight on the next run
  const recentEventIds = uniq(
    state.triggeredEvents.filter(
      (id) => isPersistableEventId(id) && !DESTINY_EVENT_ID_SET.has(id),
    ),
  ).slice(-18);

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
    unlockedDestinyIds,
    recentEventIds,
    bestScore: Math.max(meta.bestScore, score),
  };

  if (options.persist !== false) {
    saveMetaSave(updated);
  }
  return updated;
}

export const ACTIVE_RUN_KEY = 'chronicle_town_active_run_v1';
export const ACTIVE_RUN_SCHEMA_VERSION = 4;

export interface SavedRunEnvelope {
  schemaVersion: number;
  savedAt: number;
  state: CityState;
}

function isValidCityState(candidate: unknown): candidate is CityState {
  if (!isPlainObject(candidate)) return false;
  const s = candidate as Partial<CityState>;
  if (typeof s.cityName !== 'string' || s.cityName.trim().length === 0) return false;
  if (typeof s.year !== 'number' || !Number.isFinite(s.year) || s.year < 1) return false;
  if (typeof s.era !== 'number' || !Number.isInteger(s.era) || s.era < 1 || s.era > 5) {
    return false;
  }
  if (
    typeof s.regime !== 'string' ||
    !Object.prototype.hasOwnProperty.call(REGIME_LABELS, s.regime)
  ) {
    return false;
  }
  if (!isPlainObject(s.stats)) return false;
  if (
    typeof s.stats.tech !== 'number' ||
    !Number.isFinite(s.stats.tech) ||
    typeof s.stats.prosperity !== 'number' ||
    !Number.isFinite(s.stats.prosperity) ||
    typeof s.stats.military !== 'number' ||
    !Number.isFinite(s.stats.military) ||
    typeof s.stats.stability !== 'number' ||
    !Number.isFinite(s.stats.stability)
  ) {
    return false;
  }
  if (
    typeof s.nextUid !== 'number' ||
    !Number.isFinite(s.nextUid) ||
    typeof s.draftCharges !== 'number' ||
    !Number.isFinite(s.draftCharges) ||
    typeof s.draftProgress !== 'number' ||
    !Number.isFinite(s.draftProgress)
  ) {
    return false;
  }
  if (
    !Array.isArray(s.figures) ||
    !Array.isArray(s.buildings) ||
    !Array.isArray(s.logs) ||
    !Array.isArray(s.civTags) ||
    !Array.isArray(s.relations) ||
    !Array.isArray(s.legacyMonuments) ||
    !Array.isArray(s.triggeredEvents) ||
    !Array.isArray(s.delayedEchoes) ||
    !Array.isArray(s.wondersBuilt) ||
    !Array.isArray(s.unlockedTechNodes) ||
    !Array.isArray(s.pendingEvents) ||
    !Array.isArray(s.dismissedEndings) ||
    !Array.isArray(s.appearedFigureIds)
  ) {
    return false;
  }
  if (
    !isPlainObject(s.eventCooldowns) ||
    !isPlainObject(s.techProgress) ||
    !isPlainObject(s.figureAppearCount) ||
    !isPlainObject(s.immortalCrossedEras)
  ) {
    return false;
  }
  if (s.completedEndingId) return false;
  return true;
}

export function clearActiveRun(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(ACTIVE_RUN_KEY);
  } catch {
    // Graceful fallback in private browsing / storage restricted modes
  }
}

export function saveActiveRun(state: CityState): void {
  if (state.completedEndingId) {
    clearActiveRun();
    return;
  }
  try {
    if (typeof localStorage === 'undefined') return;
    // Strip transient toast & dual-scene interaction so reloading never replays stale SFX
    const sanitizedState: CityState = {
      ...state,
      activeToast: null,
      activeInteraction: null,
    };
    const envelope: SavedRunEnvelope = {
      schemaVersion: ACTIVE_RUN_SCHEMA_VERSION,
      savedAt: Date.now(),
      state: sanitizedState,
    };
    localStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(envelope));
  } catch {
    // Graceful fallback in private browsing / quota exceeded
  }
}

export function loadActiveRun(): SavedRunEnvelope | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(ACTIVE_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedRunEnvelope>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.schemaVersion !== ACTIVE_RUN_SCHEMA_VERSION) return null;
    if (!isValidCityState(parsed.state)) return null;
    return {
      schemaVersion: ACTIVE_RUN_SCHEMA_VERSION,
      savedAt:
        typeof parsed.savedAt === 'number' && Number.isFinite(parsed.savedAt)
          ? parsed.savedAt
          : Date.now(),
      state: {
        ...parsed.state,
        activeToast: null,
        activeInteraction: null,
      },
    };
  } catch {
    return null;
  }
}

