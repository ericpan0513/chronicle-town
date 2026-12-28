import { describe, it, expect } from 'vitest';
import { FIGURE_MAP } from '../../data/figures';
import { pickDynamicBubble } from '../dialogue';
import { computeYearlyEconomyBreakdown, ERA_TECH_SOFT_CAP } from '../economy';
import { evaluateEraMismatch } from '../mismatch';
import {
  advanceRaidWarningOrTrigger,
  buildForeignRaidModal,
  computeDynamicRaidPower,
  RAID_WARNING_LEAD_YEARS,
} from '../raids';
import { createInitialState } from '../simulation';
import type { CityState } from '../types';

function spawnFig(state: CityState, figureId: string) {
  const def = FIGURE_MAP[figureId];
  const uid = `fig_${state.nextUid++}`;
  state.figures.push({
    uid,
    figureId,
    name: def.name,
    generation: 1,
    age: 30,
    maxLifespan: 80,
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: 4,
    gridY: 4,
    targetX: 4,
    targetY: 4,
    bubbleTimer: 0,
    contributionScore: 0,
    spawnYear: state.year,
  });
  return uid;
}

describe('v3.1 Proposal B Economy, Dynamic Raids & 3-Layer Dynamic Dialogue', () => {
  it('applies era tech soft-cap, guns-vs-butter prosperity deficit, military decay, and stability entropy', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.era = 1;
    s.stats.tech = ERA_TECH_SOFT_CAP[1] + 20; // over soft cap (80)
    s.stats.military = 165; // far above free garrison (33) -> heavy military upkeep & decay
    s.stats.prosperity = 80;
    s.stats.stability = 88;
    s.activeScars = [{ id: 'war_ravaged', yearsLeft: 8, sourceTitle: '戰火', startedYear: 1 }];
    spawnFig(s, 'confucius'); // peaceful scholar (mil 3 -> 0 mil contribution)
    spawnFig(s, 'laozi');
    spawnFig(s, 'li_bai');
    spawnFig(s, 'yang_guifei');

    const econ = computeYearlyEconomyBreakdown(s);
    expect(econ.techSoftCapActive).toBe(true);
    expect(econ.netTech).toBeCloseTo(econ.grossTech * 0.28, 3);
    expect(econ.militaryUpkeep).toBeGreaterThan(2.5);
    expect(econ.netProsperity).toBeLessThan(0); // genuine fiscal deficit under over-militarization!
    expect(econ.milDecay).toBeGreaterThan(2.5);
    expect(econ.netMilitary).toBeLessThan(0); // peacetime readiness decays without generals/barracks!
    expect(econ.sizeEntropy).toBeGreaterThan(0);
    expect(econ.hubrisDrag).toBeGreaterThan(0);

    // Crisis elasticity halves entropy when stability < 30
    const sLow = { ...s, stats: { ...s.stats, stability: 22 } };
    const econLow = computeYearlyEconomyBreakdown(sLow);
    expect(econLow.sizeEntropy).toBeCloseTo(econ.sizeEntropy * 0.5, 3);
  });

  it('scales raid power dynamically with prosperity, runs 4-year Border Beacon, and prevents 0-military general cheese', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.era = 3;
    s.year = 120;
    s.stats.prosperity = 100;
    const basePwr = computeDynamicRaidPower(s);

    s.stats.prosperity = 300;
    const richPwr = computeDynamicRaidPower(s);
    expect(richPwr).toBeGreaterThan(basePwr); // richer city draws heavier raid!

    // Era 1 raid power capped at 22
    const e1 = createInitialState({ rng: () => 0.5 });
    e1.era = 1;
    e1.year = 40;
    e1.stats.prosperity = 300;
    expect(computeDynamicRaidPower(e1)).toBeLessThanOrEqual(22);

    // 4-year Border Beacon lifecycle
    const beaconState = createInitialState({ rng: () => 0.5 });
    beaconState.year = 24;
    beaconState.era = 1;
    const firstTick = advanceRaidWarningOrTrigger(beaconState, true, () => 0.1);
    expect(firstTick).toBeNull();
    expect(beaconState.raidWarning).toBeTruthy();
    expect(beaconState.raidWarning!.arrivalYear).toBe(24 + RAID_WARNING_LEAD_YEARS);

    beaconState.year = 28;
    const arrivedModal = advanceRaidWarningOrTrigger(beaconState, true, () => 0.5);
    expect(arrivedModal?.eventId).toBe('foreign_raid_event');
    expect(beaconState.raidWarning).toBeNull();

    // 0-military general counterattack is NO LONGER an invincible 75% win!
    const zeroMil = createInitialState({ rng: () => 0.5 });
    zeroMil.era = 3;
    zeroMil.year = 130;
    zeroMil.stats.military = 0;
    zeroMil.stats.prosperity = 180;
    spawnFig(zeroMil, 'napoleon');
    const modal = buildForeignRaidModal(zeroMil);
    const genChoice = modal.choices.find((c) => c.id === 'raid_general_ambush')!;
    expect(genChoice).toBeDefined();
    expect(genChoice.hint).toContain('巧婦難為無米之炊');
    expect(genChoice.effect.gamble![0].weight).toBe(30); // 30% scrape-by, 70% defeat!
    expect(genChoice.effect.gamble![1].raidDefeatDelta).toBe(1);
  });

  it('prevents Wang Anshi from mentioning absent Tang Xuanzong, unlocks pairBanter when present, and reacts to raidWarning', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.era = 3;
    s.year = 110;
    const waUid = spawnFig(s, 'wang_anshi');
    const wa = s.figures.find((f) => f.uid === waUid)!;
    const mismatch = evaluateEraMismatch(wa, s, () => 0.99);
    const econ = computeYearlyEconomyBreakdown(s);

    // Without Tang Xuanzong or Adam Smith, Wang Anshi NEVER mentions them across 40 rolls
    for (let i = 0; i < 40; i += 1) {
      const line = pickDynamicBubble(wa, s, mismatch, econ, () => (i * 0.023) % 1);
      expect(line).not.toContain('唐玄宗');
      expect(line).not.toContain('亞當');
    }

    // With Tang Xuanzong alive in the city, pairBanter can fire cleanly!
    spawnFig(s, 'tang_xuanzong');
    const seenWithTang = new Set<string>();
    for (let i = 0; i < 30; i += 1) {
      seenWithTang.add(pickDynamicBubble(wa, s, mismatch, econ, () => (i * 0.031) % 1));
    }
    expect([...seenWithTang].some((line) => line.includes('唐玄宗'))).toBe(true);

    // With active raidWarning, a living general dynamically shouts about the incoming raid!
    const gState = createInitialState({ rng: () => 0.5 });
    gState.year = 30;
    gState.raidWarning = { arrivalYear: 33, estimatedPower: 26, enemyName: '蠻族掠奪隊' };
    const napUid = spawnFig(gState, 'napoleon');
    const nap = gState.figures.find((f) => f.uid === napUid)!;
    const gMismatch = evaluateEraMismatch(nap, gState, () => 0.99);
    const gEcon = computeYearlyEconomyBreakdown(gState);
    const alertLine = pickDynamicBubble(nap, gState, { ...gMismatch, bubble: undefined }, gEcon, () => 0.1);
    expect(alertLine).toContain('蠻族掠奪隊');
  });
});
