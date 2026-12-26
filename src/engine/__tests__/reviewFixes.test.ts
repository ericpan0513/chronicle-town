import { describe, it, expect, vi, afterEach } from 'vitest';
import { FIGURE_MAP } from '../../data/figures';
import { applyEventChoice } from '../events';
import { cancelDraftWithRefund, selectDraftFigure } from '../gacha';
import { createInitialState, openNextDraft, tickYear } from '../simulation';
import { loadMetaSave, recordRunToMeta } from '../storage';
import type { ActiveEventModal } from '../types';

describe('Code Review Regression Fixes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('[Important #1] loadMetaSave filters invalid/stale legacy tags and sanitizes non-finite numbers', () => {
    vi.stubGlobal('localStorage', {
      getItem: () =>
        JSON.stringify({
          runsCompleted: -5,
          highestEra: 99.7,
          bestScore: NaN,
          unlockedLegacyTags: ['starship_dream', 'stale_deleted_tag', 123],
          seenFigureIds: ['musk', 42],
        }),
      setItem: () => {},
    });

    const meta = loadMetaSave();
    expect(meta.runsCompleted).toBe(0);
    expect(meta.highestEra).toBe(5);
    expect(meta.bestScore).toBe(0);
    expect(meta.unlockedLegacyTags).toEqual(['starship_dream']);
    expect(meta.seenFigureIds).toEqual(['musk']);
  });

  it('[Important #2] applyEventChoice and selectDraftFigure do not mutate previous state legacyMonuments or nextUid', () => {
    const state = createInitialState({ rng: () => 0.5 });
    const qinDef = FIGURE_MAP.qin_shihuang;
    state.figures.push({
      uid: 'fig_qin',
      figureId: 'qin_shihuang',
      name: qinDef.name,
      generation: 1,
      age: 35,
      maxLifespan: 50,
      immortal: false,
      alive: true,
      nativeTag: qinDef.nativeTag,
      gridX: 2,
      gridY: 2,
      targetX: 2,
      targetY: 2,
      bubbleTimer: 0,
      contributionScore: 0,
      spawnYear: 1,
    });
    const modal: ActiveEventModal = {
      eventId: 'qin_immortal_elixir',
      title: '秦皇求仙',
      category: 'curated',
      rarity: 'SSR',
      chronicleText: '測試',
      actorNames: ['秦始皇'],
      actorUids: ['fig_qin'],
      choices: [
        {
          id: 'drink_elixir',
          label: '喝',
          hint: '賭',
          effect: { alchemyGamble: true, chronicleResult: '結果' },
        },
      ],
    };
    state.activeEvent = modal;
    const prevMonCount = state.legacyMonuments.length;
    const prevNextUid = state.nextUid;

    // rng = 0.9 triggers death -> crystallizes monument
    const next = applyEventChoice(state, 'drink_elixir', () => 0.9);
    expect(next.legacyMonuments.length).toBe(prevMonCount + 1);
    expect(state.legacyMonuments.length).toBe(prevMonCount);
    expect(state.nextUid).toBe(prevNextUid);

    // selectDraftFigure purity check
    const draftedState = openNextDraft(next, () => 0.2);
    const uidBeforeSelect = draftedState.nextUid;
    const chosen = selectDraftFigure(
      draftedState,
      draftedState.activeDraft!.options[0].figureId,
      () => 0.2,
    );
    expect(draftedState.nextUid).toBe(uidBeforeSelect);
    expect(chosen.nextUid).toBeGreaterThan(uidBeforeSelect);
  });

  it('[Important #3] dead rivals do not drain city stability', () => {
    const base = createInitialState({ rng: () => 0.5 });
    base.stats.stability = 50;

    const withDeadRivals = createInitialState({ rng: () => 0.5 });
    withDeadRivals.stats.stability = 50;
    withDeadRivals.figures.push(
      {
        uid: 'dead_a',
        figureId: 'cao_cao',
        name: '曹操',
        generation: 1,
        age: 60,
        maxLifespan: 60,
        immortal: false,
        alive: false,
        nativeTag: 'grand_strategy',
        gridX: 1,
        gridY: 1,
        targetX: 1,
        targetY: 1,
        bubbleTimer: 0,
        contributionScore: 0,
        spawnYear: 1,
      },
      {
        uid: 'dead_b',
        figureId: 'zhuge_liang',
        name: '諸葛亮',
        generation: 1,
        age: 60,
        maxLifespan: 60,
        immortal: false,
        alive: false,
        nativeTag: 'grand_strategy',
        gridX: 1,
        gridY: 2,
        targetX: 1,
        targetY: 2,
        bubbleTimer: 0,
        contributionScore: 0,
        spawnYear: 1,
      },
    );
    withDeadRivals.relations.push({
      id: 'rel_dead',
      aUid: 'dead_a',
      bUid: 'dead_b',
      type: 'rival',
      strength: 80,
      formedYear: 2,
    });

    const nextBase = tickYear(base, () => 0.99);
    const nextDead = tickYear(withDeadRivals, () => 0.99);
    expect(nextDead.stats.stability).toBe(nextBase.stats.stability);
  });

  it('[Important #4] openNextDraft guards against activeEvent/pendingEndingOffer and cancelDraftWithRefund restores charge', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.activeEvent = {
      eventId: 'ev1',
      title: '事件',
      category: 'curated',
      rarity: 'SR',
      chronicleText: '測試',
      actorNames: [],
      actorUids: [],
      choices: [],
    };
    const chargesBefore = state.draftCharges;
    const blocked = openNextDraft(state, () => 0.5);
    expect(blocked.activeDraft).toBeNull();
    expect(blocked.draftCharges).toBe(chargesBefore);

    state.activeEvent = null;
    const opened = openNextDraft(state, () => 0.5);
    expect(opened.draftCharges).toBe(chargesBefore - 1);
    const refunded = cancelDraftWithRefund(opened);
    expect(refunded.activeDraft).toBeNull();
    expect(refunded.draftCharges).toBe(chargesBefore);
  });

  it('[Important #6] recordRunToMeta excludes ephemeral per-year friction_* event IDs', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.triggeredEvents = ['stone_age_falcon', 'friction_fig_10_12', 'friction_fig_10_40'];
    const meta = recordRunToMeta(loadMetaSave(), state, 'starship_ascension');
    expect(meta.triggeredEventIds).toContain('stone_age_falcon');
    expect(meta.triggeredEventIds.some((id) => id.startsWith('friction_'))).toBe(false);
  });
});
