import { describe, it, expect } from 'vitest';
import { NEGATIVE_EVENTS } from '../../data/events';
import { FIGURE_MAP } from '../../data/figures';
import { applyEventChoice, buildEventModal, checkAndTriggerEvents } from '../events';
import { createInitialState, tickYear } from '../simulation';

function addFigure(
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
    age: 30,
    maxLifespan: 65,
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
}

describe('Negative Events, Ruler Clashes & Nation Split', () => {
  it('triggers dedicated Wu Zetian vs Genghis Khan clash and splits the nation into divided regime', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.buildings.push(
      { id: 'h2', kind: 'housing', name: '茅草屋', eraBuilt: 1, gridX: 1, gridY: 1, builtYear: 2, popAnim: 1 },
      { id: 'h3', kind: 'housing', name: '茅草屋', eraBuilt: 1, gridX: 4, gridY: 4, builtYear: 3, popAnim: 1 },
    );
    state.stats.prosperity = 60;
    state.stats.stability = 70;
    addFigure(state, 'wu_zetian');
    addFigure(state, 'genghis_khan');

    const modal = checkAndTriggerEvents(state, () => 0.01);
    expect(modal?.eventId).toBe('empress_vs_khan');
    expect(modal?.isNegative).toBe(true);
    expect(modal?.unavoidable).toBe(true);
    expect(modal?.choices).toHaveLength(1);

    state.activeEvent = modal;
    const afterSplit = applyEventChoice(state, 'accept_split', () => 0.5);
    expect(afterSplit.regime).toBe('divided');
    expect(afterSplit.stats.prosperity).toBeLessThan(60);
    expect(afterSplit.stats.stability).toBeLessThan(70);
    expect(afterSplit.buildings.length).toBeLessThan(state.buildings.length);
  });

  it('allows any two rulers/ambitious warlords to fight a civil war that can eliminate a figure', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 20;
    state.stats.military = 30;
    state.stats.prosperity = 50;
    state.stats.stability = 60;
    addFigure(state, 'qin_shihuang');
    addFigure(state, 'caesar');

    const modal = checkAndTriggerEvents(state, () => 0.01);
    expect(modal?.eventId).toBe('empire_civil_war');
    state.activeEvent = modal;

    const afterWar = applyEventChoice(state, 'blood_war', () => 0.5);
    const deadCount = afterWar.figures.filter((f) => !f.alive).length;
    expect(deadCount).toBe(1);
    expect(afterWar.stats.stability).toBeLessThan(60);
  });

  it('book burning purge requires writing_chronicles + ambitious figure (never Gandhi or Stone Age) and rolls back techProgress', () => {
    // Stone Age without writing_chronicles cannot burn books
    const stoneAge = createInitialState({ rng: () => 0.5 });
    stoneAge.year = 18;
    addFigure(stoneAge, 'qin_shihuang');
    addFigure(stoneAge, 'confucius');
    expect(checkAndTriggerEvents(stoneAge, () => 0.01)?.eventId).not.toBe('book_burning_purge');

    // Peaceful Gandhi + Marx must NEVER trigger book burning even after writing exists!
    const gandhiState = createInitialState({ rng: () => 0.5 });
    gandhiState.year = 31;
    gandhiState.unlockedTechNodes = ['writing_chronicles'];
    addFigure(gandhiState, 'gandhi');
    addFigure(gandhiState, 'marx');
    expect(checkAndTriggerEvents(gandhiState, () => 0.01)?.eventId).not.toBe('book_burning_purge');

    // Ambitious Qin Shi Huang + Confucius after writing_chronicles triggers book burning
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 18;
    state.unlockedTechNodes = ['writing_chronicles'];
    state.stats.tech = 50;
    state.techProgress.city_state_law = 60;
    addFigure(state, 'qin_shihuang');
    addFigure(state, 'confucius');

    const modal = checkAndTriggerEvents(state, () => 0.01);
    expect(modal?.eventId).toBe('book_burning_purge');
    state.activeEvent = modal;

    const afterBurn = applyEventChoice(state, 'burn_books', () => 0.5);
    expect(afterBurn.stats.tech).toBeLessThan(50);
    expect(afterBurn.techProgress.city_state_law ?? 0).toBeLessThan(60);
  });

  it('plague outbreak slashes living figure lifespans and can kill elders', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 30;
    state.stats.prosperity = 50;
    state.stats.stability = 65;
    addFigure(state, 'li_bai', { age: 44, maxLifespan: 50 });
    addFigure(state, 'da_vinci', { age: 25, maxLifespan: 60 });
    addFigure(state, 'watt', { age: 25, maxLifespan: 60 });

    // Superseded static plague must not fire directly from checkAndTriggerEvents (moved to A2 disaster engine)
    expect(checkAndTriggerEvents(state, () => 0.01)?.eventId).not.toBe('black_plague_outbreak');
    const plagueDef = NEGATIVE_EVENTS.find((e) => e.id === 'black_plague_outbreak')!;
    const modal = buildEventModal(state, plagueDef, []);
    state.activeEvent = modal;

    const afterPlague = applyEventChoice(state, 'ignore_quarantine', () => 0.5);
    const libai = afterPlague.figures.find((f) => f.figureId === 'li_bai')!;
    const davinci = afterPlague.figures.find((f) => f.figureId === 'da_vinci')!;
    expect(libai.alive).toBe(false); // 44 >= (50 - 12 = 38) -> dies of plague!
    expect(davinci.maxLifespan).toBeLessThan(60);
  });

  it('divided regime applies ongoing tech/prosperity drag and stability decay each year', () => {
    const united = createInitialState({ rng: () => 0.5 });
    united.regime = 'monarchy';
    united.stats = { tech: 40, prosperity: 40, military: 20, stability: 60 };
    addFigure(united, 'confucius');

    const divided = createInitialState({ rng: () => 0.5 });
    divided.regime = 'divided';
    divided.stats = { tech: 40, prosperity: 40, military: 20, stability: 60 };
    addFigure(divided, 'confucius');

    const nextUnited = tickYear(united, () => 0.99);
    const nextDivided = tickYear(divided, () => 0.99);
    expect(nextDivided.stats.tech).toBeLessThan(nextUnited.stats.tech);
    expect(nextDivided.stats.stability).toBeLessThan(nextUnited.stats.stability);
  });
});
