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

  it('triggers leaderless commune branch after 15 years without any ruler and flips to anarchy_commune', () => {
    let state = createInitialState({ rng: () => 0.5 });
    addNonRuler(state, 'li_bai'); // poet, not a ruler
    state.leaderlessYears = 14;

    state = tickYear(state, () => 0.99);
    expect(state.leaderlessYears).toBe(15);
    expect(state.activeEvent?.eventId).toBe('leaderless_commune_event');

    state = applyEventChoice(state, 'form_commune', () => 0.5);
    expect(state.regime).toBe('anarchy_commune');
  });

  it('offers opt-in hidden ending anarchy_utopia (無君更快活) after 35 thriving leaderless years', () => {
    expect(ENDING_MAP.anarchy_utopia).toBeDefined();
    let state = createInitialState({ rng: () => 0.5 });
    addNonRuler(state, 'confucius');
    state.leaderlessYears = 34;
    state.stats.stability = 70;
    state.stats.prosperity = 100;
    state.triggeredEvents.push('leaderless_commune_event');

    state = tickYear(state, () => 0.99);
    expect(state.pendingEndingOffer?.endingId).toBe('anarchy_utopia');
    expect(state.pendingEndingOffer?.title).toBe('無君更快活');
  });
});
