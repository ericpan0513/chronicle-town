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
    addLiving(merchant, 'cao_cao');

    const feudal = createInitialState({ rng: () => 0.5 });
    feudal.regime = 'feudal';
    feudal.stats = { tech: 40, prosperity: 40, military: 20, stability: 70 };
    addLiving(feudal, 'adam_smith');
    addLiving(feudal, 'cao_cao');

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

    // Resolving an event starts a 7-year global breathing window in v3.0
    state = applyEventChoice(state, 'silver_reserve_cap', () => 0.5);
    expect(state.eventCooldowns.__global).toBe(7);
    expect(checkAndTriggerEvents(state, () => 0.001)).toBeNull();

    // After ticking 12 years, regular events become eligible again
    for (let i = 0; i < 12; i += 1) {
      state = tickYear(state, () => 0.99);
    }
    expect(state.eventCooldowns.__global).toBe(0);
    expect(checkAndTriggerEvents(state, () => 0.01)).not.toBeNull();
  });

  it('prevents persona breaks (Einstein oracle, Gandhi assassin, Confucius bubble, Zhuge Liang coup) and injects {specialist} choices', () => {
    // 1. Einstein must NEVER preach megalith oracle; instead gets physics debunk choice!
    const oracleState = createInitialState({ rng: () => 0.5 });
    oracleState.unlockedTechNodes = ['tribal_ritual'];
    oracleState.eventCooldowns.shell_currency_barter = 99;
    addLiving(oracleState, 'einstein');
    const oracleModal = checkAndTriggerEvents(oracleState, () => 0.01);
    expect(oracleModal?.eventId).toBe('megalith_oracle_trial');
    expect(oracleModal?.chronicleText).toContain('巨石壇大祭司');
    expect(oracleModal?.chronicleText).not.toContain('愛因斯坦獨登');
    expect(oracleModal?.actorNames).toEqual([]);
    const sciChoice = oracleModal?.choices.find((c) => c.id === 'scientist_acoustic_debunk');
    expect(sciChoice?.unlockBadge).toContain('愛因斯坦');
    expect(sciChoice?.label).toContain('愛因斯坦');

    // 1b. Hua Tuo must NEVER lecture on acoustics/physics; instead gets bespoke medical diagnosis choice!
    const huaTuoState = createInitialState({ rng: () => 0.5 });
    huaTuoState.unlockedTechNodes = ['tribal_ritual'];
    huaTuoState.eventCooldowns.shell_currency_barter = 99;
    addLiving(huaTuoState, 'hua_tuo');
    const htModal = checkAndTriggerEvents(huaTuoState, () => 0.01);
    expect(htModal?.eventId).toBe('megalith_oracle_trial');
    expect(htModal?.choices.some((c) => c.id === 'scientist_acoustic_debunk')).toBe(false);
    const medChoice = htModal?.choices.find((c) => c.id === 'medical_hallucination_debunk');
    expect(medChoice?.unlockBadge).toContain('華佗');
    expect(medChoice?.label).toContain('把脈');

    // 2. Peaceful Gandhi rivaling a ruler must NEVER trigger assassination_ides!
    const assassinState = createInitialState({ rng: () => 0.5 });
    assassinState.year = 20;
    addLiving(assassinState, 'caesar');
    addLiving(assassinState, 'gandhi');
    assassinState.relations.push({
      id: 'rel_cg',
      aUid: assassinState.figures[0].uid,
      bUid: assassinState.figures[1].uid,
      type: 'rival',
      strength: 80,
      formedYear: 5,
    });
    expect(checkAndTriggerEvents(assassinState, () => 0.01)?.eventId).not.toBe('assassination_ides');

    // 3. Loyal Zhuge Liang / anti-war Mozi must NEVER trigger emergent_warlord_coup!
    const coupState = createInitialState({ rng: () => 0.5 });
    coupState.stats.military = 80;
    coupState.stats.stability = 30;
    addLiving(coupState, 'zhuge_liang');
    addLiving(coupState, 'mozi');
    expect(checkAndTriggerEvents(coupState, () => 0.01)?.eventId).not.toBe('emergent_warlord_coup');
  });

  it('delivers toastOnly environmental disasters (earthquake) as non-blocking banners instead of modal popups', () => {
    let state = createInitialState({ rng: () => 0.5 });
    state.year = 30;
    state.stats.prosperity = 50;
    state.stats.stability = 70;
    addLiving(state, 'confucius');
    // Force only meteor_earthquake to be eligible in negative pool by setting cooldown on early_famine_drought
    state.eventCooldowns.early_famine_drought = 99;

    state = tickYear(state, () => 0.01);
    expect(state.activeEvent).toBeNull();
    expect(state.activeToast?.eventId).toBe('meteor_earthquake');
    expect(state.activeToast?.effect).toBe('quake');
    expect(state.stats.prosperity).toBeLessThan(50);
    // Toast-only earthquake also inflicts the 6-year quake_ruins dual-edged scar
    expect(state.activeScars.some((s) => s.id === 'quake_ruins')).toBe(true);
  });

  it('inflicts dual-edged historical scars with upside+penalty, enforces max-2 cap, and heals 2x faster with matching specialists', () => {
    // 1. Cultural rupture from book_burning_purge slows tech & techTree while raising stability
    const purge = NEGATIVE_EVENTS.find((e) => e.id === 'book_burning_purge')!;
    let scarred = createInitialState({ rng: () => 0.5 });
    scarred.year = 30;
    scarred.stats = { tech: 60, prosperity: 60, military: 30, stability: 50 };
    addLiving(scarred, 'qin_shihuang');
    scarred.activeEvent = buildEventModal(scarred, purge, scarred.figures);
    scarred = applyEventChoice(scarred, 'burn_books', () => 0.5);
    expect(scarred.activeScars).toHaveLength(1);
    expect(scarred.activeScars[0].id).toBe('cultural_rupture');
    expect(scarred.activeScars[0].yearsLeft).toBe(11);

    // Compare 1-year output with vs without cultural_rupture (Qin alone has no healer tag for cultural_rupture)
    const baseline = createInitialState({ rng: () => 0.5 });
    baseline.year = 30;
    baseline.stats = { ...scarred.stats };
    addLiving(baseline, 'qin_shihuang');

    const scarredNext = tickYear(scarred, () => 0.99);
    const baselineNext = tickYear(baseline, () => 0.99);
    // Tech output is penalized by 0.62x, while stability gets +0.25/yr upside
    expect(scarredNext.stats.tech).toBeLessThan(baselineNext.stats.tech);
    expect(scarredNext.stats.stability).toBeGreaterThan(baselineNext.stats.stability);
    // Without a matching scholar/poet healer, yearsLeft decrements by 1
    expect(scarredNext.activeScars[0].yearsLeft).toBe(10);

    // 2. Adding a matching healer (Confucius) accelerates healing to 2x (-2 years per tick) and clears cleanly
    addLiving(scarredNext, 'confucius');
    const healedStep = tickYear(scarredNext, () => 0.99);
    expect(healedStep.activeScars[0].yearsLeft).toBe(8);

    // Run 4 more years with Confucius -> 8 -> 6 -> 4 -> 2 -> 0 (healed + chronicle log!)
    let cur = healedStep;
    for (let i = 0; i < 4; i += 1) {
      cur = tickYear(cur, () => 0.99);
    }
    expect(cur.activeScars).toHaveLength(0);
    expect(
      cur.logs.some(
        (l) => l.text.includes('文化斷層') && l.text.includes('孔子') && l.text.includes('終於痊癒'),
      ),
    ).toBe(true);

    // 3. Anti-death-spiral cap: v3.0 allows up to 3 simultaneous scars before oldest is replaced
    const plague = NEGATIVE_EVENTS.find((e) => e.id === 'black_plague_outbreak')!;
    const crash = NEGATIVE_EVENTS.find((e) => e.id === 'financial_bubble_crash')!;
    const quake = NEGATIVE_EVENTS.find((e) => e.choices.some((c) => c.id === 'endure_quake'))!;
    let capped = createInitialState({ rng: () => 0.5 });
    addLiving(capped, 'qin_shihuang');
    capped.activeEvent = buildEventModal(capped, purge, capped.figures);
    capped = applyEventChoice(capped, 'burn_books', () => 0.5);
    capped.activeEvent = buildEventModal(capped, plague, []);
    capped = applyEventChoice(capped, 'ignore_quarantine', () => 0.5);
    capped.activeEvent = buildEventModal(capped, crash, []);
    capped = applyEventChoice(capped, 'print_money', () => 0.5);
    expect(capped.activeScars).toHaveLength(3);
    capped.activeEvent = buildEventModal(capped, quake, []);
    capped = applyEventChoice(capped, 'endure_quake', () => 0.5);
    expect(capped.activeScars).toHaveLength(3);
    expect(capped.activeScars.map((s) => s.id)).toEqual([
      'plague_shadow',
      'credit_collapse',
      'quake_ruins',
    ]);
  });
});
