import { describe, expect, it } from 'vitest';
import { NEGATIVE_EVENTS, POLICY_RECKONING_EVENTS, V2_EVENTS } from '../../data/events';
import { FIGURE_MAP } from '../../data/figures';
import { POLICY_ENTRENCH_YEARS } from '../../data/policies';
import { TECH_NODE_MAP } from '../../data/techTree';
import { applyEventChoice, buildEventModal, checkAndTriggerEvents } from '../events';
import { computeGovernanceModifiers } from '../governance';
import { createInitialState, tickYear } from '../simulation';
import { evaluateTechNode } from '../techTree';

function addLiving(state: ReturnType<typeof createInitialState>, figureId: string) {
  const def = FIGURE_MAP[figureId];
  state.figures.push({
    uid: `fig_${state.nextUid++}`,
    figureId,
    name: def.name,
    generation: 1,
    age: 26,
    maxLifespan: 80,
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

describe('v2.3 Active Social Ethos (civTags) & Long-Term Ancestral Policies', () => {
  it('applies real dual-edged effects to superstitious vs enlightened and mutually dispels opposites', () => {
    const sup = createInitialState({ rng: () => 0.5 });
    sup.year = 15;
    sup.stats = { tech: 30, prosperity: 30, military: 20, stability: 60 };
    sup.civTags = ['superstitious'];
    addLiving(sup, 'confucius');

    const enl = createInitialState({ rng: () => 0.5 });
    enl.year = 15;
    enl.stats = { tech: 30, prosperity: 30, military: 20, stability: 60 };
    enl.civTags = ['enlightened'];
    addLiving(enl, 'confucius');

    // Tech tree research is slower under superstitious than enlightened
    const supEval = evaluateTechNode(sup, TECH_NODE_MAP.fire_and_tools);
    const enlEval = evaluateTechNode(enl, TECH_NODE_MAP.fire_and_tools);
    expect(supEval.status).toBe('researching');
    expect(supEval.speedMultiplier).toBeLessThan(enlEval.speedMultiplier);

    // Tocqueville paradox: enlightened under monarchy has lower stability delta than under republic
    enl.regime = 'monarchy';
    const monGov = computeGovernanceModifiers(enl);
    enl.regime = 'republic';
    const repGov = computeGovernanceModifiers(enl);
    expect(monGov.stabilityDelta).toBeLessThan(repGov.stabilityDelta);

    // Mutual exclusion: gaining enlightened via event dispels superstitious and logs it!
    const witchHunt = POLICY_RECKONING_EVENTS.find((e) => e.id === 'witch_hunt_inquisition')!;
    addLiving(sup, 'galileo');
    sup.activeEvent = buildEventModal(sup, witchHunt, [sup.figures[1]]);
    const afterDisenchant = applyEventChoice(sup, 'public_experiment_disenchant', () => 0.5);
    expect(afterDisenchant.civTags).toContain('enlightened');
    expect(afterDisenchant.civTags).not.toContain('superstitious');
    expect(afterDisenchant.logs.some((l) => l.text.includes('民風更迭') && l.text.includes('迷信'))).toBe(
      true,
    );
  });

  it('enforces same-category policy replacement, 3-slot cap, and 25-year ancestral entrenchment', () => {
    const grain = V2_EVENTS.find((e) => e.id === 'surplus_grain_property')!;
    const sea = V2_EVENTS.find((e) => e.id === 'maritime_ban_vs_open_port')!;
    const jiaozi = V2_EVENTS.find((e) => e.id === 'jiaozi_hyperinflation')!;
    const strike = V2_EVENTS.find((e) => e.id === 'sweatshop_general_strike')!;

    let state = createInitialState({ rng: () => 0.5 });
    state.year = 20;
    addLiving(state, 'shennong');

    // 1. Enact private_land_deed (property)
    state.activeEvent = buildEventModal(state, grain, state.figures);
    state = applyEventChoice(state, 'private_property', () => 0.5);
    expect(state.activePolicies.map((p) => p.id)).toEqual(['private_land_deed']);

    // 2. Enacting public_granary_ration (same property category) replaces private_land_deed cleanly!
    state.activeEvent = buildEventModal(state, grain, state.figures);
    const granaryChoice = state.activeEvent.choices.find((c) => c.id === 'public_granary')!;
    expect(granaryChoice.hint).toContain('將取代現行《耕者私有田契》');
    state = applyEventChoice(state, 'public_granary', () => 0.5);
    expect(state.activePolicies.map((p) => p.id)).toEqual(['public_granary_ration']);

    // 3. Fill up to 3 policies across categories, then add a 4th -> FIFO replaces oldest (cap = 3)
    state.activeEvent = buildEventModal(state, sea, state.figures);
    state = applyEventChoice(state, 'strict_sea_ban', () => 0.5);
    state.activeEvent = buildEventModal(state, jiaozi, state.figures);
    state = applyEventChoice(state, 'silver_reserve_cap', () => 0.5);
    expect(state.activePolicies.map((p) => p.id)).toEqual([
      'public_granary_ration',
      'strict_sea_ban',
      'silver_reserve_standard',
    ]);

    state.activeEvent = buildEventModal(state, strike, state.figures);
    state = applyEventChoice(state, 'eight_hour_law', () => 0.5);
    expect(state.activePolicies).toHaveLength(3);
    expect(state.activePolicies.map((p) => p.id)).toEqual([
      'strict_sea_ban',
      'silver_reserve_standard',
      'eight_hour_labor_law',
    ]);

    // 4. Advance 25 years -> policies become entrenched ancestral laws (百年祖制) and unlock ancestral_law_impeachment
    state.year = 20 + POLICY_ENTRENCH_YEARS - 1;
    state.era = 3;
    state = tickYear(state, () => 0.99);
    expect(state.activePolicies.every((p) => p.entrenched)).toBe(true);
    expect(state.logs.some((l) => l.text.includes('百年祖制'))).toBe(true);

    state.eventCooldowns = {};
    const impeachment = POLICY_RECKONING_EVENTS.find((e) => e.id === 'ancestral_law_impeachment')!;
    // Force only impeachment eligible by clearing other pools? Directly verify checkAndTriggerEvents can see it or test via buildEventModal + applyEventChoice
    state.activeEvent = buildEventModal(state, impeachment, state.figures);
    const afterRepeal = applyEventChoice(state, 'iron_reform_repeal', () => 0.5);
    expect(afterRepeal.activePolicies.some((p) => p.id === 'strict_sea_ban')).toBe(false);
    expect(afterRepeal.activeScars.some((s) => s.id === 'factional_paranoia')).toBe(true);
  });

  it('unlocks cross-era policy branches on Black Ships, Great Depression, Famine, and Witch Hunt', () => {
    const blackShips = V2_EVENTS.find((e) => e.id === 'black_ships_opening')!;
    const depression = V2_EVENTS.find((e) => e.id === 'great_depression_1929')!;
    const famine = NEGATIVE_EVENTS.find((e) => e.id === 'early_famine_drought')!;

    // A) Sea Ban -> Black Ships unlocks Meiji repeal choice (repeals strict_sea_ban, enacts free_trade_port)
    let seaBanState = createInitialState({ rng: () => 0.5 });
    seaBanState.activePolicies = [
      { id: 'strict_sea_ban', enactedYear: 60, enactedEra: 3, sourceTitle: '海禁' },
    ];
    seaBanState.activeEvent = buildEventModal(seaBanState, blackShips, []);
    expect(seaBanState.activeEvent.choices.some((c) => c.id === 'repeal_sea_ban_meiji')).toBe(true);
    seaBanState = applyEventChoice(seaBanState, 'repeal_sea_ban_meiji', () => 0.5);
    expect(seaBanState.activePolicies.map((p) => p.id)).toEqual(['free_trade_port']);
    expect(seaBanState.civTags).toContain('enlightened');

    // B) Free Trade Port -> Black Ships unlocks equal treaty (zero humiliation!)
    const freePortState = createInitialState({ rng: () => 0.5 });
    freePortState.activePolicies = [
      { id: 'free_trade_port', enactedYear: 60, enactedEra: 3, sourceTitle: '開港' },
    ];
    const fpModal = buildEventModal(freePortState, blackShips, []);
    expect(fpModal.choices.some((c) => c.id === 'free_port_equal_treaty')).toBe(true);

    // C) Silver Reserve Standard -> Great Depression unlocks break_silver_fetters
    let silverState = createInitialState({ rng: () => 0.5 });
    silverState.activePolicies = [
      { id: 'silver_reserve_standard', enactedYear: 80, enactedEra: 3, sourceTitle: '交子風暴' },
    ];
    silverState.activeEvent = buildEventModal(silverState, depression, []);
    expect(silverState.activeEvent.choices.some((c) => c.id === 'break_silver_fetters')).toBe(true);
    silverState = applyEventChoice(silverState, 'break_silver_fetters', () => 0.5);
    expect(silverState.activePolicies).toHaveLength(0);

    // D) Public Granary -> Early Famine unlocks open_ancestral_granary
    const granaryState = createInitialState({ rng: () => 0.5 });
    granaryState.activePolicies = [
      { id: 'public_granary_ration', enactedYear: 10, enactedEra: 1, sourceTitle: '餘糧歸誰' },
    ];
    const famModal = buildEventModal(granaryState, famine, []);
    expect(famModal.choices.some((c) => c.id === 'open_ancestral_granary')).toBe(true);

    // E) Superstitious ethos triggers witch_hunt_inquisition when a scientist is present in Era 2+
    const witchState = createInitialState({ rng: () => 0.5 });
    witchState.era = 2;
    witchState.year = 5;
    witchState.civTags = ['superstitious'];
    addLiving(witchState, 'galileo');
    const triggered = checkAndTriggerEvents(witchState, () => 0.01);
    expect(triggered?.eventId).toBe('witch_hunt_inquisition');
  });
});
