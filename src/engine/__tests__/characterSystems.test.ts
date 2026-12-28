import { describe, it, expect } from 'vitest';
import type { CityState, FigureInstance } from '../types';
import { FIGURE_MAP } from '../../data/figures';
import { evaluateEraMismatch, getEraGap } from '../mismatch';
import { advanceLifespans, computeInitialLifespan } from '../lifespan';
import { findBestApprentice, updateRelations } from '../relations';

function makeTestState(overrides: Partial<CityState> = {}): CityState {
  return {
    cityName: '測試長安',
    year: 10,
    era: 1,
    stats: { tech: 10, prosperity: 20, military: 10, stability: 60 },
    regime: 'tribal',
    civTags: [],
    regimeFlipCount: 0,
    figures: [],
    appearedFigureIds: [],
    figureAppearCount: {},
    buildings: [],
    relations: [],
    legacyMonuments: [],
    triggeredEvents: [],
    eventCooldowns: {},
    delayedEchoes: [],
    activeScars: [],
    activePolicies: [],
    wondersBuilt: [],
    unlockedTechNodes: [],
    techProgress: {},
    logs: [],
    draftCharges: 0,
    draftProgress: 0,
    freeRerolls: 0,
    activeDraft: null,
    activeEvent: null,
    pendingEvents: [],
    pendingEndingOffer: null,
    dismissedEndings: [],
    completedEndingId: null,
    stabilityCrisisUsed: false,
    startingTabletTag: null,
    startingPerkId: null,
    immortalCrossedEras: {},
    poetryStreakYears: 0,
    emptyTownYears: 0,
    leaderlessYears: 0,
    citizenPop: 120,
    electedLeaderUid: null,
    lastElectionYear: 0,
    lastCitizenSparkYear: 0,
    lastRaidYear: 0,
    raidDefeats: 0,
    nextUid: 100,
    ...overrides,
  };
}

function makeFigure(
  uid: string,
  figureId: string,
  overrides: Partial<FigureInstance> = {},
): FigureInstance {
  const def = FIGURE_MAP[figureId];
  return {
    uid,
    figureId,
    name: def.name,
    generation: 1,
    age: 20,
    maxLifespan: 50,
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: 3,
    gridY: 3,
    targetX: 3,
    targetY: 3,
    bubbleTimer: 0,
    contributionScore: 0,
    spawnYear: 1,
    ...overrides,
  };
}

describe('Cross-Era Mismatch Engine', () => {
  it('applies 1.45x tech boost and triggers friction for Stone Age Musk (eraGap=4)', () => {
    const musk = makeFigure('f1', 'musk');
    const state = makeTestState({ era: 1, figures: [musk] });
    expect(getEraGap(FIGURE_MAP.musk, 1)).toBe(4);

    const lowRoll = evaluateEraMismatch(musk, state, () => 0.01);
    expect(lowRoll.techMultiplier).toBe(1.45);
    expect(lowRoll.triggerFriction).toBe(true);
    expect(lowRoll.reverseShock).toBe(false);

    const highRoll = evaluateEraMismatch(musk, state, () => 0.99);
    expect(highRoll.techMultiplier).toBe(1.45);
    expect(highRoll.triggerFriction).toBe(false);

    // Non-shock-prone Era 3 poet (Li Bai) in Era 1 gets 1.45x boost without witchcraft friction
    const liBai = makeFigure('f_lb', 'li_bai');
    const lbState = makeTestState({ era: 1, figures: [liBai] });
    const lbEval = evaluateEraMismatch(liBai, lbState, () => 0.001);
    expect(lbEval.techMultiplier).toBe(1.45);
    expect(lbEval.triggerFriction).toBe(false);
  });

  it('triggers reverse culture shock when Qin Shi Huang lives in Era 5', () => {
    const qin = makeFigure('f2', 'qin_shihuang');
    const state = makeTestState({ era: 5, figures: [qin] });
    expect(getEraGap(FIGURE_MAP.qin_shihuang, 5)).toBe(-3);

    const res = evaluateEraMismatch(qin, state, () => 0.5);
    expect(res.reverseShock).toBe(true);
    expect(res.techMultiplier).toBe(1);
  });
});

describe('Lifespan & Multi-Generation Legacy Tag Relay', () => {
  it('relays Musk starship_dream across 3 generations (Musk -> Da Vinci -> Newton)', () => {
    const musk = makeFigure('f1', 'musk', { age: 49, maxLifespan: 50 });
    const davinci = makeFigure('f2', 'da_vinci', { age: 25, maxLifespan: 70 });
    const newton = makeFigure('f3', 'newton', { age: 18, maxLifespan: 80 });

    const state = makeTestState({
      era: 1,
      figures: [musk, davinci, newton],
      relations: [
        { id: 'r1', aUid: 'f1', bUid: 'f2', type: 'mentor', mentorUid: 'f1', strength: 80, formedYear: 5 },
      ],
    });

    // Musk dies -> passes starship_dream to Da Vinci (no monument created)
    const step1 = advanceLifespans(state, () => 0.5);
    expect(step1.died.map((d) => d.uid)).toEqual(['f1']);
    expect(musk.alive).toBe(false);
    expect(davinci.inheritedTag).toBe('starship_dream');
    expect(state.legacyMonuments).toHaveLength(0);

    // Da Vinci mentors Newton, then dies -> passes higher-tier inherited starship_dream to Newton
    state.relations.push({
      id: 'r2',
      aUid: 'f2',
      bUid: 'f3',
      type: 'mentor',
      mentorUid: 'f2',
      strength: 85,
      formedYear: 15,
    });
    davinci.age = 69;
    const step2 = advanceLifespans(state, () => 0.5);
    expect(step2.died.map((d) => d.uid)).toEqual(['f2']);
    expect(newton.inheritedTag).toBe('starship_dream');
    expect(state.legacyMonuments).toHaveLength(0);
  });

  it('crystallizes tag into City Monument when dying without apprentice and caps at 5 (FIFO)', () => {
    const existing = [1, 2, 3, 4, 5].map((n) => ({
      id: `m${n}`,
      tagId: 'confucian_order' as const,
      founderName: `先賢${n}`,
      year: n,
      inscription: '碑文',
    }));
    const libai = makeFigure('f9', 'li_bai', { age: 49, maxLifespan: 50 });
    const state = makeTestState({
      figures: [libai],
      legacyMonuments: existing,
    });

    advanceLifespans(state, () => 0.5);
    expect(libai.alive).toBe(false);
    expect(state.legacyMonuments).toHaveLength(5);
    expect(state.legacyMonuments[0].id).toBe('m2');
    expect(state.legacyMonuments[4].tagId).toBe('poetic_spirit');
  });

  it('prevents immortal figures from dying of old age and computes perk lifespan bonus', () => {
    const qin = makeFigure('f1', 'qin_shihuang', { age: 120, maxLifespan: 50, immortal: true });
    const state = makeTestState({ figures: [qin] });
    const res = advanceLifespans(state, () => 0.5);
    expect(res.died).toHaveLength(0);
    expect(qin.alive).toBe(true);
    expect(qin.age).toBe(121);

    const base = computeInitialLifespan(FIGURE_MAP.musk, 1, 0);
    const boosted = computeInitialLifespan(FIGURE_MAP.musk, 1, 0.2);
    expect(boosted).toBeGreaterThan(base);
  });
});

describe('Relationship Graph Evolution', () => {
  it('forms mentor relation between adjacent figures with age gap >= 10 and finds best apprentice', () => {
    const elder = makeFigure('f1', 'confucius', { age: 45, gridX: 2, gridY: 2 });
    const young = makeFigure('f2', 'da_vinci', { age: 20, gridX: 2, gridY: 3 });
    const state = makeTestState({ figures: [elder, young] });

    const res = updateRelations(state, () => 0.05);
    expect(res.newRelations).toHaveLength(1);
    expect(res.newRelations[0].type).toBe('mentor');
    expect(res.newRelations[0].mentorUid).toBe('f1');
    expect(findBestApprentice(state, 'f1')?.uid).toBe('f2');
  });

  it('forms rival relation between adjacent conflicting personalities (ruler vs revolutionary)', () => {
    const king = makeFigure('f1', 'louis_xvi', { age: 30, gridX: 4, gridY: 4 });
    const rev = makeFigure('f2', 'robespierre', { age: 29, gridX: 4, gridY: 5 });
    const state = makeTestState({ figures: [king, rev] });

    const res = updateRelations(state, () => 0.05);
    expect(res.newRelations).toHaveLength(1);
    expect(res.newRelations[0].type).toBe('rival');
  });
});
