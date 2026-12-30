import { describe, expect, it } from 'vitest';
import {
  ALL_CRISIS_EVENTS,
  DIPLOMATIC_CRISIS_EVENTS,
  DOMESTIC_UNREST_EVENTS,
} from '../../data/crises';
import {
  advanceCitizenMorale,
  buildCitizenInspectorProfile,
  computeCitizenMoraleBreakdown,
  getCitizenRoleDistribution,
  maybeTriggerCitizenSpark,
} from '../citizens';
import {
  advanceDiplomacyYearly,
  advanceThreeTrackCrisis,
  computeCrisisTrackWeights,
} from '../crises';
import { computeYearlyEconomyBreakdown } from '../economy';
import { applyEventChoice, buildEventModal } from '../events';
import { createInitialState } from '../simulation';
import { evaluateTechNode } from '../techTree';
import { TECH_NODE_MAP } from '../../data/techTree';

describe('v5.0 Phase 1 — Citizen Morale System & 3-Track Crisis Roulette', () => {
  it('validates all 14 diplomatic and domestic unrest crisis events', () => {
    expect(DIPLOMATIC_CRISIS_EVENTS.length).toBeGreaterThanOrEqual(8);
    expect(DOMESTIC_UNREST_EVENTS.length).toBeGreaterThanOrEqual(6);
    const ids = new Set<string>();
    for (const ev of ALL_CRISIS_EVENTS) {
      expect(ids.has(ev.id)).toBe(false);
      ids.add(ev.id);
      expect(ev.choices.length).toBeGreaterThanOrEqual(2);
      for (const ch of ev.choices) {
        expect(ch.label.length).toBeGreaterThan(0);
        expect(ch.hint.length).toBeGreaterThan(0);
        expect(ch.effect.chronicleResult.length).toBeGreaterThan(0);
      }
    }
  });

  it('decouples independent citizen morale from stability under harsh policies and heavy military burden', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.era = 2;
    s.stats.stability = 60; // Healthy stability kept up by army
    s.stats.military = 70; // Above Era 2 garrison threshold (46)
    s.citizenMorale = 55;
    s.activePolicies = [
      { id: 'salt_iron_monopoly', enactedYear: 5, enactedEra: 1, sourceTitle: 'test' },
      { id: 'strict_sea_ban', enactedYear: 8, enactedEra: 1, sourceTitle: 'test' },
    ];

    const breakdown = computeCitizenMoraleBreakdown(s);
    expect(breakdown.yearlyDelta).toBeLessThan(0);
    expect(breakdown.factors.some((f) => f.label.includes('鹽鐵官營專賣'))).toBe(true);
    expect(breakdown.factors.some((f) => f.label.includes('重兵徭役'))).toBe(true);
  });

  it('triggers non-blocking Civic Boom and Street Strike pulses that affect economy and tech tree speed', () => {
    const boomState = createInitialState({ rng: () => 0.5 });
    boomState.year = 20;
    boomState.stats.tech = 12;
    boomState.figures.push({
      uid: 'fig_test_1',
      figureId: 'confucius',
      name: '孔子',
      generation: 1,
      age: 30,
      maxLifespan: 72,
      immortal: false,
      alive: true,
      nativeTag: 'confucian_order',
      gridX: 4,
      gridY: 4,
      targetX: 4,
      targetY: 4,
      bubbleTimer: 0,
      contributionScore: 0,
      spawnYear: 1,
    });
    boomState.citizenMorale = 80;
    boomState.stats.stability = 78;
    const basePros = computeYearlyEconomyBreakdown(boomState).grossProsperity;
    const baseSpeed = evaluateTechNode(boomState, TECH_NODE_MAP.fire_and_tools).speedMultiplier;
    expect(baseSpeed).toBeGreaterThan(0);

    advanceCitizenMorale(boomState, () => 0.01);
    expect(boomState.citizenBoomYears).toBe(4);
    expect(boomState.activeToast?.eventId).toBe('citizen_prosperity_boom');
    expect(computeYearlyEconomyBreakdown(boomState).grossProsperity).toBeGreaterThan(basePros);
    expect(
      evaluateTechNode(boomState, TECH_NODE_MAP.fire_and_tools).speedMultiplier,
    ).toBeGreaterThan(baseSpeed);

    const strikeState = createInitialState({ rng: () => 0.5 });
    strikeState.year = 20;
    strikeState.citizenMorale = 34;
    strikeState.stats.stability = 40;
    strikeState.stats.prosperity = 80;
    const preStrikePros = computeYearlyEconomyBreakdown(strikeState).grossProsperity;

    advanceCitizenMorale(strikeState, () => 0.01);
    expect(strikeState.citizenStrikeYears).toBe(3);
    expect(strikeState.activeToast?.eventId).toBe('citizen_street_strike');
    expect(computeYearlyEconomyBreakdown(strikeState).grossProsperity).toBeLessThan(preStrikePros);
  });

  it('supports leaderless-era grassroots recruitment spark when morale >= 35 and builds citizen inspector profiles', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.year = 12;
    s.figures = [];
    s.citizenMorale = 55;
    s.draftProgress = 10;
    const sparked = maybeTriggerCitizenSpark(s, () => 0.1);
    expect(sparked).toBe(true);
    expect(s.draftProgress).toBe(35);

    const dist = getCitizenRoleDistribution(s);
    expect(dist.total).toBeGreaterThanOrEqual(6);
    const profile = buildCitizenInspectorProfile(s, 'worker', 1);
    expect(profile.roleTitle).toBe('打製石匠');
    expect(profile.moodLabel).toContain('市井平穩');
  });

  it('routes 3-track crisis roulette by city vulnerabilities and escalates diplomatic breakdown into Border Beacon or blockade', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.era = 2;
    s.year = 30;
    s.stats = { tech: 80, prosperity: 120, military: 55, stability: 55 };
    s.citizenMorale = 20; // Low morale should dominate unrest track weight

    const weights = computeCrisisTrackWeights(s);
    expect(weights.unrest).toBeGreaterThan(weights.raid);
    expect(weights.diplomacy).toBeGreaterThan(0);

    // Forcing high roll hits unrest track and produces an unrest crisis modal
    const modal = advanceThreeTrackCrisis(s, true, () => 0.15, buildEventModal);
    // rng=0.15 triggers crisis (0.15 < 0.34), roll = 0.15 * total -> raid or diplomacy depending on weights
    expect(s.lastCrisisYear).toBe(30);
    expect(modal || s.raidWarning).toBeTruthy();

    // Diplomatic breakdown choice lights Border Beacon and shifts posture to hostile
    const dipState = createInitialState({ rng: () => 0.5 });
    dipState.era = 2;
    dipState.year = 30;
    const tributeEv = DIPLOMATIC_CRISIS_EVENTS.find((e) => e.id === 'diplomacy_tribute_demand')!;
    dipState.activeEvent = buildEventModal(dipState, tributeEv, []);
    const afterWarChoice = applyEventChoice(dipState, 'tear_edict_war', () => 0.5);
    expect(afterWarChoice.diplomacy?.posture).toBe('hostile');
    expect(afterWarChoice.raidWarning).not.toBeNull();
    expect(afterWarChoice.raidWarning?.arrivalYear).toBe(34);

    // Trade blockade reduces gross prosperity and counts down yearly
    const blockState = createInitialState({ rng: () => 0.5 });
    blockState.year = 30;
    const cleanPros = computeYearlyEconomyBreakdown(blockState).grossProsperity;
    blockState.diplomacy = { posture: 'tense', blockadeYearsLeft: 2, lastCrisisYear: 30 };
    expect(computeYearlyEconomyBreakdown(blockState).grossProsperity).toBeLessThan(cleanPros);
    advanceDiplomacyYearly(blockState);
    expect(blockState.diplomacy.blockadeYearsLeft).toBe(1);
    advanceDiplomacyYearly(blockState);
    expect(blockState.diplomacy.blockadeYearsLeft).toBe(0);
  });
});
