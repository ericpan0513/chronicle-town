import { describe, it, expect } from 'vitest';
import { FIGURES, FIGURE_MAP, LEGACY_TAG_DEFS } from '../../data/figures';
import {
  ALL_TRACKED_EVENTS,
  CURATED_EVENTS,
  ECHO_EVENT_MAP,
  NEGATIVE_EVENTS,
  V2_EVENTS,
} from '../../data/events';
import { applyEventChoice, buildEventModal, checkAndTriggerEvents } from '../events';
import { createInitialState, tickYear } from '../simulation';

function addLiving(state: ReturnType<typeof createInitialState>, figureId: string) {
  const def = FIGURE_MAP[figureId];
  state.figures.push({
    uid: `fig_${state.nextUid++}`,
    figureId,
    name: def.name,
    generation: 1,
    age: 26,
    maxLifespan: 70,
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
  });
}

describe('v2.0 Epic Expansion: 44 Figures, 24+ Events, Secret Choices, Boomerangs & Regimes', () => {
  it('expands roster to 44 unique figures (including Era 1 Shennong, 6 econ, 10 history) and 20 legacy tags', () => {
    expect(FIGURES).toHaveLength(44);
    expect(new Set(FIGURES.map((f) => f.id)).size).toBe(44);
    expect(Object.keys(LEGACY_TAG_DEFS)).toHaveLength(20);
    expect(FIGURE_MAP.shennong.nativeEra).toBe(1);
    for (const id of [
      'shang_yang',
      'wang_anshi',
      'lorenzo_medici',
      'adam_smith',
      'keynes',
      'henry_ford',
      'mozi',
      'alexander',
      'su_shi',
      'zheng_he',
      'joan_of_arc',
      'galileo',
      'lincoln',
      'tesla',
      'gandhi',
    ]) {
      expect(FIGURE_MAP[id]).toBeDefined();
    }
  });

  it('adds 24 new v2 events covering all 6 previously empty tech nodes plus 4 delayed boomerang echoes', () => {
    expect(V2_EVENTS).toHaveLength(24);
    expect(Object.keys(ECHO_EVENT_MAP).length).toBeGreaterThanOrEqual(4);
    const coveredNodes = new Set(
      ALL_TRACKED_EVENTS.map((e) => e.requiredTechNodeId).filter(Boolean),
    );
    for (const node of [
      'agriculture',
      'tribal_ritual',
      'silk_road_maritime',
      'enlightenment_constitution',
      'modern_public_health',
      'universal_computing',
    ]) {
      expect(coveredNodes.has(node as never)).toBe(true);
    }
  });

  it('dynamically unlocks conditional golden secret choices only when required figures/tags are present', () => {
    const frenchRev = CURATED_EVENTS.find((e) => e.id === 'french_revolution')!;
    const stateNoNapoleon = createInitialState({ rng: () => 0.5 });
    addLiving(stateNoNapoleon, 'louis_xvi');
    addLiving(stateNoNapoleon, 'robespierre');
    const modalPlain = buildEventModal(stateNoNapoleon, frenchRev, stateNoNapoleon.figures);
    expect(modalPlain.choices.length).toBe(3);
    expect(modalPlain.choices.some((c) => c.id === 'napoleon_brumaire')).toBe(false);

    addLiving(stateNoNapoleon, 'napoleon');
    const modalWithNapoleon = buildEventModal(stateNoNapoleon, frenchRev, stateNoNapoleon.figures);
    expect(modalWithNapoleon.choices.length).toBe(4);
    const secret = modalWithNapoleon.choices.find((c) => c.id === 'napoleon_brumaire');
    expect(secret?.unlockBadge).toContain('拿破崙');

    // Book burning purge unlocks cloud backup choice when Turing is alive!
    const purge = NEGATIVE_EVENTS.find((e) => e.id === 'book_burning_purge')!;
    const purgeState = createInitialState({ rng: () => 0.5 });
    addLiving(purgeState, 'qin_shihuang');
    addLiving(purgeState, 'confucius');
    expect(buildEventModal(purgeState, purge, purgeState.figures).choices.length).toBe(3);

    addLiving(purgeState, 'turing');
    const purgeWithTuring = buildEventModal(purgeState, purge, purgeState.figures);
    expect(purgeWithTuring.choices.some((c) => c.id === 'cloud_backup')).toBe(true);
  });

  it('schedules delayed historical boomerang echoes and triggers them when triggerYear arrives', () => {
    const jiaozi = V2_EVENTS.find((e) => e.id === 'jiaozi_hyperinflation')!;
    let state = createInitialState({ rng: () => 0.5 });
    state.year = 140;
    addLiving(state, 'wang_anshi');
    state.activeEvent = buildEventModal(state, jiaozi, state.figures);

    state = applyEventChoice(state, 'overprint_jiaozi', () => 0.5);
    expect(state.delayedEchoes).toHaveLength(1);
    expect(state.delayedEchoes[0].eventId).toBe('echo_jiaozi_collapse');
    expect(state.delayedEchoes[0].triggerYear).toBe(150);

    // Advance to year 150 -> echo triggers automatically!
    state.year = 149;
    state = tickYear(state, () => 0.99);
    expect(state.activeEvent?.eventId).toBe('echo_jiaozi_collapse');
    expect(state.delayedEchoes).toHaveLength(0);
  });

  it('applies distinct economic profiles across regimes and grants republic/commune immunity to book burning', () => {
    const merchant = createInitialState({ rng: () => 0.5 });
    merchant.regime = 'merchant_league';
    merchant.stats = { tech: 40, prosperity: 40, military: 20, stability: 70 };
    addLiving(merchant, 'adam_smith');

    const feudal = createInitialState({ rng: () => 0.5 });
    feudal.regime = 'feudal';
    feudal.stats = { tech: 40, prosperity: 40, military: 20, stability: 70 };
    addLiving(feudal, 'adam_smith');

    const nextMerchant = tickYear(merchant, () => 0.99);
    const nextFeudal = tickYear(feudal, () => 0.99);
    expect(nextMerchant.stats.prosperity).toBeGreaterThan(nextFeudal.stats.prosperity);
    expect(nextFeudal.stats.military).toBeGreaterThan(nextMerchant.stats.military);
    expect(nextMerchant.stats.tech).toBeGreaterThan(nextFeudal.stats.tech);

    // Republic is immune to book_burning_purge even after writing_chronicles!
    const repState = createInitialState({ rng: () => 0.5 });
    repState.regime = 'republic';
    repState.year = 25;
    repState.unlockedTechNodes = ['writing_chronicles'];
    addLiving(repState, 'qin_shihuang');
    addLiving(repState, 'confucius');
    const ev = checkAndTriggerEvents(repState, () => 0.01);
    expect(ev?.eventId).not.toBe('book_burning_purge');
  });

  it('enforces a global breathing cooldown after resolving an event so modals do not spam back-to-back', () => {
    const jiaozi = V2_EVENTS.find((e) => e.id === 'jiaozi_hyperinflation')!;
    let state = createInitialState({ rng: () => 0.5 });
    state.year = 40;
    state.unlockedTechNodes = ['movable_type_academy', 'agriculture', 'bronze_metallurgy'];
    addLiving(state, 'wang_anshi');
    addLiving(state, 'shennong');
    state.activeEvent = buildEventModal(state, jiaozi, state.figures);

    // Resolving an event starts a 10-year global breathing window
    state = applyEventChoice(state, 'silver_reserve_cap', () => 0.5);
    expect(state.eventCooldowns.__global).toBeGreaterThanOrEqual(8);
    expect(checkAndTriggerEvents(state, () => 0.001)).toBeNull();

    // After ticking 10 years, events become eligible again
    for (let i = 0; i < 10; i += 1) {
      state = tickYear(state, () => 0.99);
    }
    expect(state.eventCooldowns.__global).toBe(0);
    expect(checkAndTriggerEvents(state, () => 0.01)).not.toBeNull();
  });
});
