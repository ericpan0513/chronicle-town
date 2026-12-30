import { describe, expect, it } from 'vitest';
import {
  DESTINY_EVENTS,
  DESTINY_REGISTRY,
  PERSONALITY_CLASH_EVENTS,
} from '../../data/destinyEvents';
import { ALL_TRACKED_EVENTS, EMERGENT_EVENTS } from '../../data/events';
import { FIGURES, FIGURE_MAP, getFigureHistoricalBio } from '../../data/figures';
import { FIGURES_V5 } from '../../data/figuresV5';
import { RUN_SEEDS, pickRandomRunSeed } from '../../data/runSeeds';
import { TECH_NODE_MAP } from '../../data/techTree';
import { computeYearlyEconomyBreakdown } from '../economy';
import { adjustEventChance, checkAndTriggerEvents } from '../events';
import { computeDraftCandidateWeight, DESTINY_PARTNER_WEIGHT_MULT } from '../gacha';
import { createInitialState } from '../simulation';
import {
  createDefaultMetaSave,
  recordRunToMeta,
  syncDestiniesToMeta,
} from '../storage';
import { evaluateTechNode } from '../techTree';
import { computeSmartBadges } from '../../ui/DraftModal';
import type { CityState, FigureInstance } from '../types';

function makeLivingFigure(figureId: string, uid: string): FigureInstance {
  const def = FIGURE_MAP[figureId];
  return {
    uid,
    figureId,
    name: def.name,
    generation: 1,
    age: 30,
    maxLifespan: 78,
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
  };
}

describe('v5.0 Phase 2 — 19 Figures, 24 Destinies, Hidden Gacha, Run Seeds & Anti-Repetition', () => {
  it('registers all 19 Phase 2 household-name figures (total 63) with historical bios & trait summaries', () => {
    expect(FIGURES_V5).toHaveLength(19);
    expect(FIGURES).toHaveLength(63);
    for (const f of FIGURES_V5) {
      expect(FIGURE_MAP[f.id]).toBeDefined();
      expect(f.historicalBio && f.historicalBio.length >= 25).toBe(true);
      expect(f.traitSummary && f.traitSummary.length >= 8).toBe(true);
    }
    for (const f of FIGURES) {
      expect(getFigureHistoricalBio(f).length).toBeGreaterThan(10);
    }
  });

  it('registers 24 iconic 2-figure destinies in DESTINY_REGISTRY with valid figureIds & tracked events', () => {
    expect(DESTINY_EVENTS).toHaveLength(18);
    expect(DESTINY_REGISTRY).toHaveLength(24);
    const trackedMap = new Map(ALL_TRACKED_EVENTS.map((e) => [e.id, e]));

    for (const entry of DESTINY_REGISTRY) {
      const [idA, idB] = entry.figureIds;
      expect(FIGURE_MAP[idA], `missing figure ${idA}`).toBeDefined();
      expect(FIGURE_MAP[idB], `missing figure ${idB}`).toBeDefined();
      const ev = trackedMap.get(entry.eventId);
      expect(ev, `missing event ${entry.eventId}`).toBeDefined();
      expect(ev?.requiredFigureIds).toContain(idA);
      expect(ev?.requiredFigureIds).toContain(idB);
    }
  });

  it('triggers each of the 18 new destiny events when its pair is alive', () => {
    for (const ev of DESTINY_EVENTS) {
      const [idA, idB] = ev.requiredFigureIds!;
      const state = createInitialState({ rng: () => 0.5 });
      state.era = 5;
      state.year = 60;
      state.figures = [makeLivingFigure(idA, 'fig_a'), makeLivingFigure(idB, 'fig_b')];
      // Deterministic rng=0.01 ensures eligibleDuos fires immediately
      const modal = checkAndTriggerEvents(state, () => 0.01, { onlyIconicDuos: true });
      expect(modal?.eventId).toBe(ev.id);
    }
  });

  it('validates 4 cross-personality clash events have no hardcoded figure names and trigger cleanly', () => {
    expect(PERSONALITY_CLASH_EVENTS).toHaveLength(4);
    const allNames = FIGURES.map((f) => f.name);
    for (const ev of PERSONALITY_CLASH_EVENTS) {
      for (const name of allNames) {
        expect(ev.chronicleTemplate).not.toContain(name);
      }
      expect(ev.requirePersonalityPair).toBeDefined();
    }

    const state = createInitialState({ rng: () => 0.5 });
    state.era = 3;
    state.year = 30;
    state.stats.stability = 80;
    // Buffett (merchant) + Che Guevara (revolutionary) -> matches clash_merchant_vs_revolutionary
    state.figures = [
      makeLivingFigure('buffett', 'fig_1'),
      makeLivingFigure('che_guevara', 'fig_2'),
    ];
    // Mark all other events triggered & cooled down except our clash so we isolate it cleanly
    for (const ev of [...ALL_TRACKED_EVENTS, ...EMERGENT_EVENTS]) {
      if (ev.id !== 'clash_merchant_vs_revolutionary') {
        state.triggeredEvents.push(ev.id);
        state.eventCooldowns[ev.id] = 99;
      }
    }
    const modal = checkAndTriggerEvents(state, () => 0.01);
    expect(modal?.eventId).toBe('clash_merchant_vs_revolutionary');
  });

  it('applies silent 1.8x destiny partner weight in gacha and hides undiscovered badges on DraftModal', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.era = 5;
    state.figures = [makeLivingFigure('jensen_huang', 'fig_1')];
    const aliveIds = new Set(['jensen_huang']);

    const morris = FIGURE_MAP['morris_chang']; // Era 5 destiny partner
    const billGates = FIGURE_MAP['bill_gates']; // Era 5 non-partner with jensen_huang
    const wMorris = computeDraftCandidateWeight(state, morris, aliveIds);
    const wBillGates = computeDraftCandidateWeight(state, billGates, aliveIds);
    expect(wMorris).toBeCloseTo(wBillGates * DESTINY_PARTNER_WEIGHT_MULT, 5);

    // Zero spoiler before discovery!
    const emptyMeta = createDefaultMetaSave();
    const hiddenBadges = computeSmartBadges(state, morris, emptyMeta);
    expect(hiddenBadges.some((b) => b.tone === 'duo')).toBe(false);

    // After unlocking destiny in MetaSave, DraftModal reveals known destiny badge!
    const unlockedMeta = syncDestiniesToMeta(
      emptyMeta,
      ['destiny_ai_silicon_shield'],
      { persist: false },
    );
    expect(unlockedMeta.unlockedDestinyIds).toContain('destiny_ai_silicon_shield');
    const revealedBadges = computeSmartBadges(state, morris, unlockedMeta);
    const duoBadge = revealedBadges.find((b) => b.tone === 'duo');
    expect(duoBadge).toBeDefined();
    expect(duoBadge?.text).toContain('已知宿命');
    expect(duoBadge?.text).toContain('黃仁勳');

    // Once already triggered in this run, neither gacha boost nor badge fires again
    state.triggeredEvents.push('destiny_ai_silicon_shield');
    expect(computeDraftCandidateWeight(state, morris, aliveIds)).toBeCloseTo(wBillGates, 5);
    expect(
      computeSmartBadges(state, morris, unlockedMeta).some((b) => b.tone === 'duo'),
    ).toBe(false);
  });

  it('applies all 6 Run Seed modifiers to starting state, economy, and tech research speed', () => {
    expect(RUN_SEEDS).toHaveLength(6);
    const excluded = pickRandomRunSeed(() => 0.5, 'maritime_hub');
    expect(excluded.id).not.toBe('maritime_hub');

    const base: CityState = createInitialState({ rng: () => 0.5 });
    const maritime = createInitialState({ runSeedId: 'maritime_hub', rng: () => 0.5 });
    expect(maritime.stats.prosperity).toBe(base.stats.prosperity + 12);
    expect(maritime.citizenPop).toBe(base.citizenPop + 25);
    expect(maritime.diplomacy?.posture).toBe('tense');

    const border = createInitialState({ runSeedId: 'border_frontier', rng: () => 0.5 });
    expect(border.draftCharges).toBe(base.draftCharges + 1);
    expect(border.stats.military).toBe(base.stats.military + 10);

    const academy = createInitialState({ runSeedId: 'academy_crossroads', rng: () => 0.5 });
    academy.figures = [makeLivingFigure('confucius', 'fig_1')];
    base.figures = [makeLivingFigure('confucius', 'fig_1')];

    const econBase = computeYearlyEconomyBreakdown(base);
    const econAcademy = computeYearlyEconomyBreakdown(academy);
    expect(econAcademy.grossTech).toBeGreaterThan(econBase.grossTech);

    // Academy crossroads grants +0.10 techTreeSpeedDelta
    academy.year = 10;
    base.year = 10;
    const node = TECH_NODE_MAP['fire_and_tools'];
    expect(evaluateTechNode(academy, node).speedMultiplier).toBeGreaterThan(
      evaluateTechNode(base, node).speedMultiplier,
    );
  });

  it('down-weights previous run generic events by 0.35x without penalizing 2-figure destinies', () => {
    const genericEv = EMERGENT_EVENTS[0];
    const destinyEv = DESTINY_EVENTS[0];
    const freshState = createInitialState({ rng: () => 0.5 });
    const repeatState = createInitialState({
      recentGenericEventIds: [genericEv.id, destinyEv.id],
      rng: () => 0.5,
    });

    const freshChance = adjustEventChance(freshState, genericEv, 0.2);
    const repeatChance = adjustEventChance(repeatState, genericEv, 0.2);
    expect(repeatChance).toBeCloseTo(freshChance * 0.35, 5);

    // Iconic 2-figure destinies are NEVER penalized by anti-repetition
    const freshDestinyChance = adjustEventChance(freshState, destinyEv, 0.4);
    const repeatDestinyChance = adjustEventChance(repeatState, destinyEv, 0.4);
    expect(repeatDestinyChance).toBeCloseTo(freshDestinyChance, 5);

    // recordRunToMeta stores generic events in recentEventIds and destinies in unlockedDestinyIds
    const meta = createDefaultMetaSave();
    freshState.triggeredEvents = [genericEv.id, destinyEv.id];
    const updated = recordRunToMeta(meta, freshState, 'chronicle_end', { persist: false });
    expect(updated.unlockedDestinyIds).toContain(destinyEv.id);
    expect(updated.recentEventIds).toContain(genericEv.id);
    expect(updated.recentEventIds).not.toContain(destinyEv.id);
  });
});
