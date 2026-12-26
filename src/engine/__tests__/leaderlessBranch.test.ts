import { describe, it, expect } from 'vitest';
import { ENDING_MAP } from '../../data/endings';
import { FIGURE_MAP } from '../../data/figures';
import { applyEventChoice } from '../events';
import { createInitialState, tickYear } from '../simulation';

function addNonRuler(state: ReturnType<typeof createInitialState>, figureId: string) {
  const def = FIGURE_MAP[figureId];
  state.figures.push({
    uid: `fig_${state.nextUid++}`,
    figureId,
    name: def.name,
    generation: 1,
    age: 20,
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

describe('Leaderless Era & Empty-City Interregnum Branch', () => {
  it('enters a real 8-year empty-city interregnum, triggers monument cult at year 5, and grants folk hero draft at year 8', () => {
    let state = createInitialState({
      startingTabletTag: 'starship_dream',
      rng: () => 0.5,
    });
    state.draftCharges = 0;
    state.draftProgress = 0;

    // Years 1-4: empty town accumulates emptyTownYears without instant free draft
    for (let i = 0; i < 4; i += 1) {
      state = tickYear(state, () => 0.99);
      state.draftProgress = 0; // simulate no passive draft ready yet
    }
    expect(state.emptyTownYears).toBe(4);
    expect(state.draftCharges).toBe(0);

    // Year 5 with a monument triggers monument_cult_interregnum!
    state = tickYear(state, () => 0.5);
    expect(state.emptyTownYears).toBe(5);
    expect(state.activeEvent?.eventId).toBe('monument_cult_interregnum');
    state = applyEventChoice(state, 'found_monument_cult', () => 0.5);
    expect(state.civTags).toContain('superstitious');

    // Years 6-8: at emptyTownYears === 8, folk hero emerges with guaranteed free draft!
    for (let i = 0; i < 3; i += 1) {
      state.draftProgress = 0;
      state = tickYear(state, () => 0.99);
    }
    expect(state.emptyTownYears).toBe(8);
    expect(state.draftCharges).toBeGreaterThanOrEqual(1);
    expect(state.logs.some((l) => l.text.includes('民間'))).toBe(true);
  });

  it('does not count leaderless years in Era 1 tribal, triggers commune at 30 years in Era 2+, and flips to anarchy_commune', () => {
    let era1 = createInitialState({ rng: () => 0.5 });
    addNonRuler(era1, 'shennong');
    era1 = tickYear(era1, () => 0.99);
    expect(era1.leaderlessYears).toBe(0);

    let state = createInitialState({ rng: () => 0.5 });
    state.era = 2;
    addNonRuler(state, 'li_bai'); // poet, not a ruler
    state.leaderlessYears = 29;

    state = tickYear(state, () => 0.99);
    expect(state.leaderlessYears).toBe(30);
    expect(state.activeEvent?.eventId).toBe('leaderless_commune_event');

    state = applyEventChoice(state, 'form_commune', () => 0.5);
    expect(state.regime).toBe('anarchy_commune');
  });

  it('requires anarchy_commune regime, Era 3+, 65 leaderless years, and high prosperity/stability for anarchy_utopia', () => {
    expect(ENDING_MAP.anarchy_utopia).toBeDefined();
    let state = createInitialState({ rng: () => 0.5 });
    state.era = 3;
    addNonRuler(state, 'confucius');
    state.leaderlessYears = 64;
    state.stats.stability = 75;
    state.stats.prosperity = 200;
    state.triggeredEvents.push('leaderless_commune_event');

    // Still tribal -> must NOT offer anarchy_utopia!
    const notCommune = tickYear(state, () => 0.99);
    expect(notCommune.pendingEndingOffer).toBeNull();

    // As anarchy_commune in Era 3+ -> unlocks opt-in hidden ending!
    state.regime = 'anarchy_commune';
    state = tickYear(state, () => 0.99);
    expect(state.pendingEndingOffer?.endingId).toBe('anarchy_utopia');
    expect(state.pendingEndingOffer?.title).toBe('無君更快活');
  });

  it('triggers Strongman Restoration Crisis (Option 1) when an autocrat stays 5+ years in stable anarchy_commune, with bespoke counter-choices', () => {
    let state = createInitialState({ rng: () => 0.5 });
    state.era = 2;
    state.year = 20;
    state.regime = 'anarchy_commune';
    state.stats.stability = 75;
    addNonRuler(state, 'qin_shihuang');
    state.figures[0].spawnYear = 16; // tenure will be 5 at year 21
    addNonRuler(state, 'lincoln');
    addNonRuler(state, 'gandhi');

    state = tickYear(state, () => 0.99, { allowRegularEvents: false });
    expect(state.activeEvent?.eventId).toBe('strongman_restoration_crisis');
    expect(state.activeEvent?.unavoidable).toBeFalsy();
    expect(state.activeEvent?.actorNames[0]).toBe('秦始皇');
    expect(state.activeEvent?.choices.some((c) => c.id === 'constitutional_compromise')).toBe(true);
    expect(state.activeEvent?.choices.some((c) => c.id === 'nonviolent_sit_in')).toBe(true);

    // Branch A: Crown strongman -> monarchy
    const crowned = applyEventChoice(state, 'crown_strongman', () => 0.5);
    expect(crowned.regime).toBe('monarchy');
    expect(crowned.civTags).toContain('martial');

    // Branch B: Militia exile -> stays anarchy_commune, removes Qin Shi Huang with exile epitaph & scar
    const exiled = applyEventChoice(state, 'militia_exile_strongman', () => 0.5);
    expect(exiled.regime).toBe('anarchy_commune');
    const qinAfterExile = exiled.figures.find((f) => f.figureId === 'qin_shihuang')!;
    expect(qinAfterExile.alive).toBe(false);
    expect(qinAfterExile.deathCause).toBe('遭公社民兵罷免流放');
    expect(exiled.activeScars.some((s) => s.id === 'factional_paranoia')).toBe(true);

    // Branch C: Lincoln constitutional compromise -> republic peacefully
    const republic = applyEventChoice(state, 'constitutional_compromise', () => 0.5);
    expect(republic.regime).toBe('republic');
    expect(republic.figures.find((f) => f.figureId === 'qin_shihuang')?.alive).toBe(true);

    // Branch D: Gandhi nonviolent sit-in -> keeps anarchy_commune AND keeps autocrat alive
    const peaceful = applyEventChoice(state, 'nonviolent_sit_in', () => 0.5);
    expect(peaceful.regime).toBe('anarchy_commune');
    expect(peaceful.figures.find((f) => f.figureId === 'qin_shihuang')?.alive).toBe(true);
  });

  it('triggers unavoidable Forced Imperial Coup (Option 2) under low stability or 2+ autocrats in commune / unstable republic', () => {
    // Case 1: Low stability (< 40) in anarchy_commune with Napoleon (4+ years)
    let lowStabCommune = createInitialState({ rng: () => 0.5 });
    lowStabCommune.era = 3;
    lowStabCommune.year = 30;
    lowStabCommune.regime = 'anarchy_commune';
    lowStabCommune.stats.stability = 30;
    addNonRuler(lowStabCommune, 'napoleon');
    lowStabCommune.figures[0].spawnYear = 27; // tenure = 4 at year 31

    lowStabCommune = tickYear(lowStabCommune, () => 0.99, { allowRegularEvents: false });
    expect(lowStabCommune.activeEvent?.eventId).toBe('forced_imperial_coup');
    expect(lowStabCommune.activeEvent?.unavoidable).toBe(true);
    expect(lowStabCommune.activeEvent?.choices).toHaveLength(1);
    const afterCoup = applyEventChoice(lowStabCommune, 'accept_imperial_coup', () => 0.5);
    expect(afterCoup.regime).toBe('monarchy');
    expect(afterCoup.activeScars.some((s) => s.id === 'factional_paranoia')).toBe(true);

    // Case 2: 2+ autocrats in high-stability anarchy_commune overwhelm commune militia
    let twoAutocrats = createInitialState({ rng: () => 0.5 });
    twoAutocrats.era = 3;
    twoAutocrats.year = 40;
    twoAutocrats.regime = 'anarchy_commune';
    twoAutocrats.stats.stability = 85;
    addNonRuler(twoAutocrats, 'qin_shihuang');
    twoAutocrats.figures[0].spawnYear = 37;
    addNonRuler(twoAutocrats, 'caesar');
    twoAutocrats.figures[1].spawnYear = 39;

    twoAutocrats = tickYear(twoAutocrats, () => 0.99, { allowRegularEvents: false });
    expect(twoAutocrats.activeEvent?.eventId).toBe('forced_imperial_coup');
    expect(twoAutocrats.activeEvent?.unavoidable).toBe(true);

    // Case 3: Unstable republic (< 40 stability) with Caesar crossing the Rubicon
    let unstableRep = createInitialState({ rng: () => 0.5 });
    unstableRep.era = 3;
    unstableRep.year = 50;
    unstableRep.regime = 'republic';
    unstableRep.stats.stability = 28;
    addNonRuler(unstableRep, 'caesar');
    unstableRep.figures[0].spawnYear = 47;

    unstableRep = tickYear(unstableRep, () => 0.99, { allowRegularEvents: false });
    expect(unstableRep.activeEvent?.eventId).toBe('forced_imperial_coup');
    expect(unstableRep.activeEvent?.actorNames[0]).toBe('凱撒大帝');
  });

  it('never triggers imperial restoration or forced coup for democratic/non-autocrat rulers like Lincoln or Medici', () => {
    let state = createInitialState({ rng: () => 0.5 });
    state.era = 3;
    state.year = 40;
    state.regime = 'anarchy_commune';
    state.stats.stability = 25;
    addNonRuler(state, 'lincoln');
    state.figures[0].spawnYear = 25;
    addNonRuler(state, 'lorenzo_medici');
    state.figures[1].spawnYear = 25;
    addNonRuler(state, 'gandhi');
    state.figures[2].spawnYear = 25;

    state = tickYear(state, () => 0.99, { allowRegularEvents: false });
    expect(state.activeEvent?.eventId).not.toBe('forced_imperial_coup');
    expect(state.activeEvent?.eventId).not.toBe('strongman_restoration_crisis');
  });
});
