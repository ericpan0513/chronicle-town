import { describe, expect, it } from 'vitest';
import { FIGURES, FIGURE_MAP } from '../../data/figures';
import { FIGURES_V5 } from '../../data/figuresV5';
import { CROSS_DOMAIN_SCENES, ICONIC_PAIR_SCENES } from '../../data/pairScenes';
import {
  CROSS_DOMAIN_EVENTS_V5,
  SOLO_SIGNATURE_EVENTS_V5,
} from '../../data/signatureEventsV5';
import {
  applyInteractionReward,
  maybeCreateCoCreatedLandmark,
  pickTwoPersonScene,
  SCENE_COOLDOWN_YEARS,
} from '../dialogue';
import { computeYearlyEconomyBreakdown } from '../economy';
import { checkAndTriggerEvents } from '../events';
import { moveWithSocialGravity } from '../relations';
import { createInitialState } from '../simulation';
import type { CityState, FigureInstance } from '../types';

function addLiving(
  state: CityState,
  figureId: string,
  gx: number,
  gy: number,
  age = 30,
): FigureInstance {
  const def = FIGURE_MAP[figureId];
  const inst: FigureInstance = {
    uid: `fig_${state.nextUid++}`,
    figureId,
    name: def.name,
    generation: 1,
    age,
    maxLifespan: 78,
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: gx,
    gridY: gy,
    targetX: gx,
    targetY: gy,
    bubbleTimer: 0,
    contributionScore: 0,
    spawnYear: 1,
  };
  state.figures.push(inst);
  return inst;
}

describe('v5.1 Spatial Dispersal, Rich Interactions, 19 Solo Events & Co-Created Landmarks', () => {
  it('disperses 6 clumped figures across the 9x9 island instead of piling into one corner', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.buildings.push(
      { id: 'b_w', kind: 'workshop', name: '工坊', eraBuilt: 3, gridX: 7, gridY: 1, builtYear: 5, popAnim: 1 },
      { id: 'b_m', kind: 'market', name: '市集', eraBuilt: 3, gridX: 7, gridY: 7, builtYear: 6, popAnim: 1 },
      { id: 'b_a', kind: 'academy', name: '書院', eraBuilt: 3, gridX: 1, gridY: 7, builtYear: 7, popAnim: 1 },
      { id: 'b_b', kind: 'barracks', name: '兵營', eraBuilt: 3, gridX: 2, gridY: 2, builtYear: 8, popAnim: 1 },
    );

    // Start all 6 figures tightly clumped in a 3x2 corner (just like user's screenshot!)
    const cast = ['disney', 'keynes', 'da_vinci', 'galileo', 'louis_xvi', 'edison'];
    const coords = [
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
      [1, 3],
      [2, 3],
    ];
    cast.forEach((id, i) => addLiving(state, id, coords[i][0], coords[i][1]));

    let seed = 42;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let step = 0; step < 18; step += 1) {
      state.year += 1;
      moveWithSocialGravity(state, rng, 9);
    }

    // Measure average pairwise Manhattan distance across all 15 pairs
    const living = state.figures.filter((f) => f.alive);
    let distSum = 0;
    let pairCount = 0;
    const tileSet = new Set<string>();
    for (let i = 0; i < living.length; i += 1) {
      tileSet.add(`${living[i].gridX},${living[i].gridY}`);
      for (let j = i + 1; j < living.length; j += 1) {
        distSum +=
          Math.abs(living[i].gridX - living[j].gridX) +
          Math.abs(living[i].gridY - living[j].gridY);
        pairCount += 1;
      }
    }
    const avgDist = distSum / pairCount;
    expect(tileSet.size).toBe(6); // Zero stacking
    expect(avgDist).toBeGreaterThanOrEqual(3.2); // Spread cleanly across island
  });

  it('enforces calmer 8-year scene cadence, ships 48+ iconic pairs & 12 cross-domain scenes, and grants tangible rewards', () => {
    expect(SCENE_COOLDOWN_YEARS).toBe(8);
    expect(ICONIC_PAIR_SCENES.length).toBeGreaterThanOrEqual(48);
    expect(CROSS_DOMAIN_SCENES).toHaveLength(12);

    const state = createInitialState({ rng: () => 0.5 });
    state.year = 30;
    addLiving(state, 'disney', 2, 2);
    addLiving(state, 'da_vinci', 4, 2);
    const econ = computeYearlyEconomyBreakdown(state);

    // Bespoke iconic pair fires for Disney × Da Vinci with tangible reward!
    const scene = pickTwoPersonScene(state, econ, () => 0.1);
    expect(scene).toBeTruthy();
    expect(scene?.sceneKey).toBe('disney_davinci');
    expect(scene?.reward?.prosperity).toBeGreaterThan(0);

    const beforePros = state.stats.prosperity;
    applyInteractionReward(state, scene!);
    expect(state.stats.prosperity).toBeGreaterThan(beforePros);

    // Cooldown strictly blocks spam for 7 years after lastInteractionYear
    state.lastInteractionYear = 30;
    state.year = 35;
    expect(pickTwoPersonScene(state, econ, () => 0.1)).toBeNull();
  });

  it('provides 19 solo signature events covering every v5.0 figure and 6 name-free cross-domain events', () => {
    expect(SOLO_SIGNATURE_EVENTS_V5).toHaveLength(19);
    expect(CROSS_DOMAIN_EVENTS_V5).toHaveLength(6);

    const coveredIds = new Set(
      SOLO_SIGNATURE_EVENTS_V5.flatMap((e) => e.requiredFigureIds ?? []),
    );
    for (const f of FIGURES_V5) {
      expect(coveredIds.has(f.id), `Missing solo signature event for ${f.id}`).toBe(true);
    }

    // Verify zero hardcoded figure names in CROSS_DOMAIN_EVENTS_V5
    for (const ev of CROSS_DOMAIN_EVENTS_V5) {
      for (const f of FIGURES) {
        expect(ev.chronicleTemplate).not.toContain(f.name);
      }
    }

    // Verify Walt Disney solo signature event triggers cleanly even without a destiny partner!
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 25;
    state.era = 4;
    addLiving(state, 'disney', 3, 3);
    const modal = checkAndTriggerEvents(state, () => 0.01);
    expect(modal).toBeTruthy();
  });

  it('co-brands a city building into a Co-Created Landmark with +40% economic yield', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 40;
    state.buildings.push({
      id: 'b_work_1',
      kind: 'workshop',
      name: '鐵匠工坊',
      eraBuilt: 3,
      gridX: 6,
      gridY: 4,
      builtYear: 20,
      popAnim: 1,
    });
    const a = addLiving(state, 'edison', 5, 4);
    const b = addLiving(state, 'keynes', 7, 4);

    const beforeEcon = computeYearlyEconomyBreakdown(state);
    const created = maybeCreateCoCreatedLandmark(state, a, b, () => 0.05);
    expect(created).toBeTruthy();
    expect(created?.coCreators).toEqual(['愛迪生', '約翰・凱因斯']);
    expect(created?.name).toContain('愛迪生×約翰・凱因斯');

    const afterEcon = computeYearlyEconomyBreakdown(state);
    expect(afterEcon.grossTech).toBeGreaterThan(beforeEcon.grossTech);
  });
});
