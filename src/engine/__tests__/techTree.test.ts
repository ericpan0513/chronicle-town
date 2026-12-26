import { describe, it, expect } from 'vitest';
import { TECH_NODES, TECH_NODE_MAP } from '../../data/techTree';
import { advanceTechTree, unlockTechNodeImmediately } from '../techTree';
import { createInitialState, tickYear } from '../simulation';
import { FIGURE_MAP } from '../../data/figures';

describe('15-Node Civilization Development Tree', () => {
  it('defines exact 15 tech nodes (3 per era across 5 eras) with valid prerequisite graph', () => {
    expect(TECH_NODES).toHaveLength(15);
    const byEra = new Map<number, number>();
    for (const node of TECH_NODES) {
      byEra.set(node.era, (byEra.get(node.era) ?? 0) + 1);
      for (const pre of node.prereqs) {
        expect(TECH_NODE_MAP[pre]).toBeDefined();
      }
    }
    expect([1, 2, 3, 4, 5].map((e) => byEra.get(e))).toEqual([3, 3, 3, 3, 3]);
  });

  it('blocks Era 2 gate (bronze_metallurgy) before minYear=45 or missing Era 1 prerequisites', () => {
    const state = createInitialState({ rng: () => 0.5 });
    const confucius = FIGURE_MAP.confucius;
    state.figures.push({
      uid: 'f_confucius',
      figureId: 'confucius',
      name: confucius.name,
      generation: 1,
      age: 30,
      maxLifespan: 70,
      immortal: false,
      alive: true,
      nativeTag: confucius.nativeTag,
      gridX: 2,
      gridY: 2,
      targetX: 2,
      targetY: 2,
      bubbleTimer: 0,
      contributionScore: 0,
      spawnYear: 1,
    });
    // Even if tech is huge at year 15, cannot unlock bronze_metallurgy without prereqs & year >= 45
    state.stats.tech = 200;
    state.year = 15;
    state.unlockedTechNodes = ['fire_and_tools', 'agriculture', 'tribal_ritual'];

    const resEarly = advanceTechTree(state);
    expect(resEarly.newlyUnlocked).not.toContain('bronze_metallurgy');
    expect(state.unlockedTechNodes).not.toContain('bronze_metallurgy');

    // Once year >= 45 and prereqs & tech >= 60 met, progress accumulates and unlocks after base research years
    state.year = 46;
    for (let i = 0; i < 15; i += 1) {
      advanceTechTree(state);
    }
    expect(state.unlockedTechNodes).toContain('bronze_metallurgy');
  });

  it('stalls research and decays stability on an empty island with zero figures & zero monuments, and penalizes monarchies without a ruler', () => {
    // 1. Empty island (0 figures, 0 monuments) -> research stalled (0 progress) & stability decays
    let empty = createInitialState({ rng: () => 0.5 });
    empty.stats.tech = 20;
    empty.year = 5;
    const beforeStab = empty.stats.stability;
    empty = tickYear(empty, () => 0.99);
    expect(empty.techProgress.fire_and_tools ?? 0).toBe(0);
    expect(empty.stats.stability).toBeLessThan(beforeStab);

    // 2. Monarchy without a living ruler loses stability vs Monarchy with a living ruler
    const withRuler = createInitialState({ rng: () => 0.5 });
    withRuler.regime = 'monarchy';
    withRuler.stats = { tech: 40, prosperity: 40, military: 20, stability: 70 };
    const qin = FIGURE_MAP.qin_shihuang;
    withRuler.figures.push({
      uid: 'f_qin',
      figureId: 'qin_shihuang',
      name: qin.name,
      generation: 1,
      age: 30,
      maxLifespan: 70,
      immortal: false,
      alive: true,
      nativeTag: qin.nativeTag,
      gridX: 2,
      gridY: 2,
      targetX: 2,
      targetY: 2,
      bubbleTimer: 0,
      contributionScore: 0,
      spawnYear: 1,
    });

    const noRuler = createInitialState({ rng: () => 0.5 });
    noRuler.regime = 'monarchy';
    noRuler.stats = { tech: 40, prosperity: 40, military: 20, stability: 70 };
    const poet = FIGURE_MAP.li_bai; // same-ish stability stat (5 vs qin's 7) -> check military & stability drag
    noRuler.figures.push({
      uid: 'f_poet',
      figureId: 'li_bai',
      name: poet.name,
      generation: 1,
      age: 30,
      maxLifespan: 70,
      immortal: false,
      alive: true,
      nativeTag: poet.nativeTag,
      gridX: 2,
      gridY: 2,
      targetX: 2,
      targetY: 2,
      bubbleTimer: 0,
      contributionScore: 0,
      spawnYear: 1,
    });

    const nextWithRuler = tickYear(withRuler, () => 0.99);
    const nextNoRuler = tickYear(noRuler, () => 0.99);
    expect(nextNoRuler.stats.stability).toBeLessThan(nextWithRuler.stats.stability);
  });

  it('accelerates node research when matching specialist figures or legacy monuments exist', () => {
    const plain = createInitialState({ rng: () => 0.5 });
    plain.stats.tech = 20;
    plain.year = 5;
    const poet = FIGURE_MAP.li_bai;
    plain.figures.push({
      uid: 'f_plain',
      figureId: 'li_bai',
      name: poet.name,
      generation: 1,
      age: 25,
      maxLifespan: 50,
      immortal: false,
      alive: true,
      nativeTag: poet.nativeTag,
      gridX: 2,
      gridY: 2,
      targetX: 2,
      targetY: 2,
      bubbleTimer: 0,
      contributionScore: 0,
      spawnYear: 1,
    });

    const boosted = createInitialState({ rng: () => 0.5 });
    boosted.stats.tech = 20;
    boosted.year = 5;
    const musk = FIGURE_MAP.musk;
    boosted.figures.push({
      uid: 'f_musk',
      figureId: 'musk',
      name: musk.name,
      generation: 1,
      age: 25,
      maxLifespan: 50,
      immortal: false,
      alive: true,
      nativeTag: musk.nativeTag,
      gridX: 2,
      gridY: 2,
      targetX: 2,
      targetY: 2,
      bubbleTimer: 0,
      contributionScore: 0,
      spawnYear: 1,
    });

    advanceTechTree(plain);
    advanceTechTree(boosted);
    expect(boosted.techProgress.fire_and_tools ?? 0).toBeGreaterThan(
      plain.techProgress.fire_and_tools ?? 0,
    );
  });

  it('supports instant breakthrough unlock from major historical events', () => {
    const state = createInitialState({ rng: () => 0.5 });
    const log = unlockTechNodeImmediately(state, 'enlightenment_constitution', '法國大革命');
    expect(state.unlockedTechNodes).toContain('enlightenment_constitution');
    expect(state.techProgress.enlightenment_constitution).toBe(100);
    expect(log?.text).toContain('憲政與啟蒙思潮');
  });
});
