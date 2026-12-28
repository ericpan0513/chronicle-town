import { describe, it, expect, vi, afterEach } from 'vitest';
import { FIGURES, FIGURE_MAP } from '../../data/figures';
import { createInitialState, openNextDraft, resolveEndingOffer, tickYear } from '../simulation';
import { createDraftOffer, rerollDraft, selectDraftFigure, skipDraft } from '../gacha';
import { applyEventChoice, checkAndTriggerEvents } from '../events';
import { loadMetaSave, recordRunToMeta, saveMetaSave } from '../storage';

function makeSeededRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function addLivingFigure(
  state: ReturnType<typeof createInitialState>,
  figureId: string,
  overrides: Partial<ReturnType<typeof createInitialState>['figures'][number]> = {},
) {
  const def = FIGURE_MAP[figureId];
  state.figures.push({
    uid: `fig_${state.nextUid++}`,
    figureId,
    name: def.name,
    generation: 1,
    age: 22,
    maxLifespan: 60,
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: 2,
    gridY: 2,
    targetX: 2,
    targetY: 2,
    bubbleTimer: 0,
    contributionScore: 0,
    spawnYear: state.year,
    ...overrides,
  });
  if (!state.appearedFigureIds.includes(figureId)) {
    state.appearedFigureIds.push(figureId);
  }
}

describe('Simulation, Hybrid Events, Gacha & Storage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes Era 1 with 2 free drafts, starting buildings, and dual-slot Starting Legacies', () => {
    const state = createInitialState({
      cityName: '紙上長安',
      startingTabletTag: 'starship_dream',
      startingPerkId: 'extra_recruit',
      rng: makeSeededRng(1),
    });

    expect(state.era).toBe(1);
    expect(state.draftCharges).toBe(3); // 2 base + 1 extra_recruit perk
    expect(state.buildings.length).toBeGreaterThanOrEqual(2);
    expect(state.legacyMonuments).toHaveLength(1);
    expect(state.legacyMonuments[0].tagId).toBe('starship_dream');
  });

  it('triggers curated combos (An Lushan Rebellion & French Revolution flipping regime & unlocking tech)', () => {
    const state = createInitialState({ rng: makeSeededRng(7) });
    state.regime = 'monarchy';
    state.stats.stability = 40;
    state.unlockedTechNodes = ['iron_and_waterwheel'];
    addLivingFigure(state, 'tang_xuanzong');
    addLivingFigure(state, 'an_lushan');

    const ev1 = checkAndTriggerEvents(state, () => 0.01);
    expect(ev1?.eventId).toBe('an_lushan_rebellion');

    // Stone Age Jobs MUST NOT trigger modern Glass Cube keynote before electricity_semiconductors!
    const stoneState = createInitialState({ rng: makeSeededRng(77) });
    addLivingFigure(stoneState, 'jobs');
    expect(checkAndTriggerEvents(stoneState, () => 0.01)).toBeNull();

    // French revolution flips monarchy -> republic AND breaks through enlightenment_constitution!
    const state2 = createInitialState({ rng: makeSeededRng(8) });
    state2.regime = 'monarchy';
    state2.stats.stability = 40;
    state2.unlockedTechNodes = ['movable_type_academy'];
    addLivingFigure(state2, 'louis_xvi');
    addLivingFigure(state2, 'robespierre');

    const ev2 = checkAndTriggerEvents(state2, () => 0.01);
    expect(ev2?.eventId).toBe('french_revolution');
    state2.activeEvent = ev2;
    const afterRev = applyEventChoice(state2, 'declare_republic', () => 0.5);
    expect(afterRev.regime).toBe('republic');
    expect(afterRev.regimeFlipCount).toBe(1);
    expect(afterRev.wondersBuilt).toContain('liberty_plaza');
    expect(afterRev.unlockedTechNodes).toContain('enlightenment_constitution');
  });

  it('triggers emergent alt-history revolution dynamically using tags & half-weight monuments', () => {
    const state = createInitialState({
      startingTabletTag: 'enlightenment_revolution',
      rng: makeSeededRng(9),
    });
    state.regime = 'monarchy';
    state.stats.stability = 25;
    addLivingFigure(state, 'napoleon'); // has enlightenment_revolution tag, not Louis XVI

    const ev = checkAndTriggerEvents(state, () => 0.01);
    expect(ev?.eventId).toBe('emergent_revolution');
    expect(ev?.chronicleText).toContain('拿破崙');
  });

  it('[Review Focus #1] recovers from 0 living population via 8-year interregnum folk hero draft without stalling', () => {
    let state = createInitialState({ rng: makeSeededRng(10) });
    state.draftCharges = 0;
    state.draftProgress = 0;
    addLivingFigure(state, 'li_bai', { age: 47, maxLifespan: 48 });

    // Li Bai dies on tick 1 -> enters empty-city interregnum, and after 8 empty years guarantees a free draft
    for (let i = 0; i < 8; i += 1) {
      state.draftProgress = 0;
      state = tickYear(state, makeSeededRng(11 + i));
    }
    expect(state.figures.filter((f) => f.alive)).toHaveLength(0);
    expect(state.emptyTownYears).toBe(8);
    expect(state.draftCharges).toBeGreaterThanOrEqual(1);
    expect(state.logs.some((l) => l.text.includes('民間'))).toBe(true);
  });

  it('[Review Focus #2] recycles deceased figures as 二世 when all 28 figures have appeared', () => {
    const state = createInitialState({ rng: makeSeededRng(12) });
    state.appearedFigureIds = FIGURES.map((f) => f.id);
    for (const f of FIGURES) {
      state.figureAppearCount[f.id] = 1;
    }
    // Only 1 figure alive, 27 deceased
    addLivingFigure(state, 'musk');

    const offer = createDraftOffer(state, makeSeededRng(13));
    expect(offer.options).toHaveLength(3);
    expect(new Set(offer.options.map((o) => o.figureId)).size).toBe(3);
    expect(offer.options.every((o) => o.figureId !== 'musk')).toBe(true);
    expect(offer.options.every((o) => o.generation === 2 && o.displayName.endsWith('二世'))).toBe(
      true,
    );
  });

  it('[Review Focus #3] gracefully falls back to default MetaSave when LocalStorage is corrupted or throws', () => {
    const fakeStorage = {
      getItem: () => '{not valid json!!!',
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
    };
    vi.stubGlobal('localStorage', fakeStorage);

    const loaded = loadMetaSave();
    expect(loaded.runsCompleted).toBe(0);
    expect(loaded.seenFigureIds).toEqual([]);
    expect(() => saveMetaSave(loaded)).not.toThrow();

    const state = createInitialState({ rng: makeSeededRng(14) });
    addLivingFigure(state, 'musk');
    const updated = recordRunToMeta(loaded, state, 'starship_ascension');
    expect(updated.runsCompleted).toBe(1);
    expect(updated.seenFigureIds).toContain('musk');
    expect(updated.unlockedEndingIds).toContain('starship_ascension');
  });

  it('[Review Focus #4] offers opt-in hidden ending and does not re-trigger after dismissal', () => {
    const state = createInitialState({ rng: makeSeededRng(15) });
    addLivingFigure(state, 'robespierre');
    state.regimeFlipCount = 3;

    const after1 = tickYear(state, makeSeededRng(16));
    expect(after1.pendingEndingOffer?.endingId).toBe('revolution_perpetual');
    expect(after1.completedEndingId).toBeNull();

    const resumed = resolveEndingOffer(after1, false);
    expect(resumed.pendingEndingOffer).toBeNull();
    expect(resumed.dismissedEndings).toContain('revolution_perpetual');

    const after2 = tickYear(resumed, makeSeededRng(17));
    expect(after2.pendingEndingOffer).toBeNull();
  });

  it('[Review Focus #5] guards double-tap drafts and triggers Stability-0 crisis once before collapse', () => {
    const rng = makeSeededRng(20);
    let state = createInitialState({ rng });
    state = openNextDraft(state, rng);
    const chargesAfterFirst = state.draftCharges;
    expect(state.activeDraft).not.toBeNull();

    // Double-tap while activeDraft is open must be a no-op
    state = openNextDraft(state, rng);
    expect(state.draftCharges).toBe(chargesAfterFirst);

    // Reroll & skip work cleanly
    state.stats.prosperity = 30;
    state = rerollDraft(state, rng);
    expect(state.activeDraft?.rerolledCount).toBe(1);
    state = skipDraft(state);
    expect(state.activeDraft).toBeNull();

    // First Stability=0 triggers one-time crisis modal, second triggers dynasty_collapse
    addLivingFigure(state, 'caesar');
    state.stats.stability = 0;
    state.stats.prosperity = 50;
    state = tickYear(state, rng);
    expect(state.activeEvent?.eventId).toBe('stability_crisis_rescue');
    expect(state.stabilityCrisisUsed).toBe(true);
    expect(state.completedEndingId).toBeNull();

    state = applyEventChoice(state, 'emergency_relief', rng);
    expect(state.stats.stability).toBeGreaterThan(0);

    // Second Stability=0 ends in dynasty_collapse
    state.stats.stability = 0;
    state = tickYear(state, rng);
    expect(state.completedEndingId).toBe('dynasty_collapse');
  });

  it('completes a full deterministic 420-year headless run progressing through the tech tree without NaN or exceptions', () => {
    const rng = makeSeededRng(99);
    let state = createInitialState({ cityName: '自動試玩城', rng });

    for (let step = 0; step < 430 && !state.completedEndingId; step += 1) {
      if (state.activeEvent) {
        state = applyEventChoice(state, state.activeEvent.choices[0].id, rng);
      }
      if (state.pendingEndingOffer) {
        state = resolveEndingOffer(state, false);
      }
      if (state.draftCharges > 0 && !state.activeDraft) {
        state = openNextDraft(state, rng);
        if (state.activeDraft) {
          state = selectDraftFigure(state, state.activeDraft.options[0].figureId, rng);
        }
      }
      state = tickYear(state, rng);
      expect(Number.isNaN(state.stats.tech)).toBe(false);
      expect(Number.isNaN(state.stats.stability)).toBe(false);
    }

    expect(state.completedEndingId).not.toBeNull();
    expect(state.era).toBeGreaterThanOrEqual(2);
    expect(state.unlockedTechNodes.length).toBeGreaterThanOrEqual(4);
    expect(state.logs.length).toBeGreaterThan(10);
  });
});
