import { describe, expect, it } from 'vitest';
import { DISASTER_MODULES } from '../../data/disasters';
import { FIGURE_MAP } from '../../data/figures';
import { pickTwoPersonScene } from '../dialogue';
import {
  canTriggerDynamicDisaster,
  computeDisasterWeights,
  triggerDynamicDisaster,
} from '../disasters';
import { computeYearlyEconomyBreakdown } from '../economy';
import { createDraftOffer, retireElderForDraft } from '../gacha';
import {
  computeRelationSynergies,
  moveWithSocialGravity,
} from '../relations';
import { createInitialState } from '../simulation';
import type { CityState, FigureInstance } from '../types';

function addLiving(
  state: CityState,
  figureId: string,
  x = 4,
  y = 4,
  age = 28,
): FigureInstance {
  const def = FIGURE_MAP[figureId]!;
  const fig: FigureInstance = {
    uid: `fig_${state.nextUid++}`,
    figureId,
    name: def.name,
    generation: 1,
    age,
    maxLifespan: 70,
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: x,
    gridY: y,
    targetX: x,
    targetY: y,
    bubbleTimer: 0,
    contributionScore: 0,
    spawnYear: state.year,
  };
  state.figures.push(fig);
  return fig;
}

describe('v4.0 A2 Dynamic Disasters & B2 Dual-Scene Interactions', () => {
  it('weights disaster modules by era, tech, regime, policies, and building structure', () => {
    expect(DISASTER_MODULES).toHaveLength(9);

    const early = createInitialState({ rng: () => 0.5 });
    early.year = 30;
    early.era = 2;
    const earlyWeights = computeDisasterWeights(early);
    expect(earlyWeights.some((e) => e.def.id === 'industrial_smog_choke')).toBe(false);
    expect(earlyWeights.some((e) => e.def.id === 'carrington_solar_emp')).toBe(false);

    const baseFire = earlyWeights.find((e) => e.def.id === 'wildfire_conflagration')!.weight;
    early.buildings.push(
      { id: 'w1', kind: 'workshop', name: '青銅鑄坊', eraBuilt: 2, gridX: 2, gridY: 2, builtYear: 20, popAnim: 1 },
      { id: 'w2', kind: 'workshop', name: '青銅鑄坊2', eraBuilt: 2, gridX: 3, gridY: 2, builtYear: 22, popAnim: 1 },
    );
    const moreFire = computeDisasterWeights(early).find((e) => e.def.id === 'wildfire_conflagration')!.weight;
    expect(moreFire).toBeGreaterThan(baseFire);

    const modern = createInitialState({ rng: () => 0.5 });
    modern.year = 230;
    modern.era = 5;
    modern.unlockedTechNodes.push('steam_power', 'electricity_semiconductors', 'modern_public_health');
    const modWeights = computeDisasterWeights(modern);
    expect(modWeights.some((e) => e.def.id === 'carrington_solar_emp')).toBe(true);
    expect(modWeights.some((e) => e.def.id === 'industrial_smog_choke')).toBe(true);
    expect(modWeights.some((e) => e.def.id === 'black_plague_pestilence')).toBe(false);
  });

  it('enforces hero rescue, policy mitigation, savedNote, and B2 ally/mentor/rival disaster interlocks', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 35;
    state.era = 2;
    state.stats = { tech: 40, prosperity: 80, military: 30, stability: 48 };
    state.buildings.push({
      id: 'bld_ws',
      kind: 'workshop',
      name: '青銅鑄坊',
      eraBuilt: 2,
      gridX: 2,
      gridY: 3,
      builtYear: 12,
      popAnim: 1,
    });
    const mozi = addLiving(state, 'mozi', 3, 3);
    const zhuge = addLiving(state, 'zhuge_liang', 3, 4);
    const conf = addLiving(state, 'confucius', 5, 5);
    const cao = addLiving(state, 'cao_cao', 6, 5);

    // Add ally, mentor, and tense rival (strength >= 70, stab < 55)
    state.relations.push(
      { id: 'r1', aUid: mozi.uid, bUid: zhuge.uid, type: 'ally', strength: 60, formedYear: 20 },
      { id: 'r2', aUid: zhuge.uid, bUid: conf.uid, type: 'mentor', strength: 55, formedYear: 22, mentorUid: zhuge.uid },
      { id: 'r3', aUid: cao.uid, bUid: zhuge.uid, type: 'rival', strength: 75, formedYear: 24 },
    );

    const res = triggerDynamicDisaster(state, () => 0.05, {
      force: true,
      preferredId: 'wildfire_conflagration',
    });
    expect(res?.toast).toBeTruthy();
    expect(res?.toast?.effect).toBe('wildfire');
    expect(res?.toast?.heroRescue).toBeDefined();
    expect(res?.toast?.targetBuildingId).toBeDefined();
    const savedBld = state.buildings.find((b) => b.id === res?.toast?.targetBuildingId);
    expect(savedBld?.savedNote).toBeDefined();
    // Ally strength boosted by +15
    expect(state.relations.find((r) => r.id === 'r1')?.strength).toBe(75);
    // Mentor progressed a tech node
    expect(Object.values(state.techProgress).some((v) => (v ?? 0) >= 12)).toBe(true);
    // Tech gained from hero rescue upside
    expect(state.stats.tech).toBeGreaterThan(40);
  });

  it('guards once-per-era Great Cataclysm modal and raid/stability breathing rules', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 30;
    state.era = 2;
    state.stats.stability = 60;
    expect(canTriggerDynamicDisaster(state, true)).toBe(true);

    // Raid within 2 years blocks dynamic disaster
    state.raidWarning = { arrivalYear: 32, estimatedPower: 40, enemyName: '測試敵軍' };
    expect(canTriggerDynamicDisaster(state, true)).toBe(false);
    state.raidWarning = null;

    // Force cataclysm once in Era 2
    const c1 = triggerDynamicDisaster(state, () => 0.1, {
      force: true,
      forceCataclysm: true,
      preferredId: 'tectonic_megaquake',
    });
    expect(c1?.modal).toBeTruthy();
    expect(state.eraCataclysmUsed?.[2]).toBe(true);

    // Second attempt in same Era 2 must downgrade to toast
    const c2 = triggerDynamicDisaster(state, () => 0.1, {
      force: true,
      forceCataclysm: true,
      preferredId: 'scorching_drought_famine',
    });
    expect(c2?.modal).toBeNull();
    expect(c2?.toast).toBeTruthy();
  });

  it('caps live B2 relation synergies accurately (3 allies, 2 mentors, 3 rivals)', () => {
    const state = createInitialState({ rng: () => 0.5 });
    const ids = ['qin_shihuang', 'confucius', 'laozi', 'zhuge_liang', 'cao_cao', 'li_bai'];
    const figs = ids.map((id, i) => addLiving(state, id, i % 9, 4));
    for (let i = 0; i < 4; i += 1) {
      state.relations.push({ id: `a_${i}`, aUid: figs[0].uid, bUid: figs[i + 1].uid, type: 'ally', strength: 60, formedYear: 5 });
      state.relations.push({ id: `m_${i}`, aUid: figs[1].uid, bUid: figs[i + 2]?.uid ?? figs[0].uid, type: 'mentor', strength: 60, formedYear: 5, mentorUid: figs[1].uid });
      state.relations.push({ id: `r_${i}`, aUid: figs[2].uid, bUid: figs[i + 3]?.uid ?? figs[0].uid, type: 'rival', strength: 60, formedYear: 5 });
    }
    const syn = computeRelationSynergies(state);
    expect(syn.cappedAlly).toBe(3);
    expect(syn.cappedMentor).toBe(2);
    expect(syn.cappedRival).toBe(3);
    expect(syn.techTreeSpeedBonus).toBe(0.08);
    expect(syn.prosperityDelta).toBeCloseTo(0.84, 2);
  });

  it('moves figures via building affinity & repulsion without stacking and respects sceneLockTicks', () => {
    const state = createInitialState({ rng: () => 0.5 });
    const a = addLiving(state, 'confucius', 3, 4);
    const b = addLiving(state, 'mozi', 4, 4); // crowded adjacent (dist = 1)
    state.relations.push({ id: 'rel_1', aUid: a.uid, bUid: b.uid, type: 'ally', strength: 80, formedYear: 2 });

    // Locked actor must not move, while crowded neighbor actively disperses away (dist >= 2)
    a.sceneLockTicks = 2;
    moveWithSocialGravity(state, () => 0.1, 9);
    expect([a.gridX, a.gridY]).toEqual([3, 4]);
    const newDist = Math.abs(a.gridX - b.gridX) + Math.abs(a.gridY - b.gridY);
    expect(newDist).toBeGreaterThanOrEqual(2);

    // Unlocked actors never overlap same tile
    a.sceneLockTicks = 0;
    moveWithSocialGravity(state, () => 0.1, 9);
    expect(`${a.gridX},${a.gridY}`).not.toBe(`${b.gridX},${b.gridY}`);
  });

  it('enforces living-only actors and mentor->apprentice speaking order in pickTwoPersonScene', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 20;
    const mentor = addLiving(state, 'einstein', 4, 4, 52);
    const apprentice = addLiving(state, 'newton', 4, 5, 25);
    state.relations.push({
      id: 'rel_m',
      aUid: apprentice.uid,
      bUid: mentor.uid,
      type: 'mentor',
      strength: 70,
      formedYear: 10,
      mentorUid: mentor.uid,
    });
    const econ = computeYearlyEconomyBreakdown(state);
    const scene = pickTwoPersonScene(state, econ, () => 0.8);
    expect(scene).toBeTruthy();
    expect(scene?.aUid).toBe(mentor.uid);
    expect(scene?.bUid).toBe(apprentice.uid);

    // Dead partner yields null
    apprentice.alive = false;
    expect(pickTwoPersonScene(state, econ, () => 0.8)).toBeNull();
  });

  it('retires oldest non-immortal figure cleanly via retireElderForDraft while preserving legacy', () => {
    const state = createInitialState({ rng: () => 0.5 });
    const elder = addLiving(state, 'confucius', 3, 3, 62);
    addLiving(state, 'li_bai', 5, 5, 24);
    state.activeDraft = createDraftOffer(state, () => 0.2);

    const next = retireElderForDraft(state);
    expect(next.figures.find((f) => f.uid === elder.uid)?.alive).toBe(false);
    expect(next.figures.find((f) => f.uid === elder.uid)?.deathCause).toBe('榮休讓賢');
    expect(next.legacyMonuments.length).toBeGreaterThanOrEqual(1);
    expect(next.logs[next.logs.length - 1].text).toContain('榮休讓賢');
  });
});
