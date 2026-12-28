import { describe, it, expect } from 'vitest';
import { EMERGENT_EVENTS, NEGATIVE_EVENTS } from '../../data/events';
import { FIGURE_MAP } from '../../data/figures';
import {
  advanceCitizenPopulation,
  canTriggerCityElection,
  computeElectionTally,
  formatCitizenPop,
  getCitizenMoraleStatus,
  getCitizenVitalityMultiplier,
  getTargetVisibleCitizens,
  maybeTriggerCitizenSpark,
  selectElectionCandidates,
} from '../citizens';
import { applyEventChoice, buildEventModal } from '../events';
import { computeGovernanceModifiers } from '../governance';
import { createInitialState, tickYear } from '../simulation';
import type { CityState } from '../types';

function addFigure(state: CityState, figureId: string, age = 25, spawnYear?: number) {
  const def = FIGURE_MAP[figureId];
  const uid = `fig_${state.nextUid++}`;
  state.figures.push({
    uid,
    figureId,
    name: def.name,
    generation: 1,
    age,
    maxLifespan: 80,
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: 3,
    gridY: 3,
    targetX: 3,
    targetY: 3,
    bubbleTimer: 0,
    contributionScore: 0,
    spawnYear: spawnYear ?? state.year,
  });
  return uid;
}

describe('Living Citizens Population, Vitality & Elected Leader Aura', () => {
  it('formats population cleanly and safely handles undefined legacy citizenPop', () => {
    expect(formatCitizenPop(120)).toBe('120');
    expect(formatCitizenPop(999)).toBe('999');
    expect(formatCitizenPop(1240)).toBe('1.2k');

    const state = createInitialState({ rng: () => 0.5 });
    expect(state.citizenPop).toBe(120);
    // Simulate legacy save without citizenPop
    const partial = { ...state, citizenPop: undefined as unknown as number };
    const mult = getCitizenVitalityMultiplier(partial);
    expect(Number.isFinite(mult)).toBe(true);
    expect(mult).toBeGreaterThanOrEqual(0.85);
    expect(mult).toBeLessThanOrEqual(1.15);
  });

  it('grows citizen population under healthy stability and drains under plague/war scars with floor 40', () => {
    const healthy = createInitialState({ rng: () => 0.5 });
    healthy.era = 2;
    healthy.stats.stability = 75;
    healthy.stats.prosperity = 120;
    healthy.citizenPop = 150;
    const grown = advanceCitizenPopulation(healthy);
    expect(grown).toBeGreaterThan(150);

    const plagued = createInitialState({ rng: () => 0.5 });
    plagued.citizenPop = 200;
    plagued.stats.stability = 50;
    plagued.activeScars = [
      { id: 'plague_shadow', yearsLeft: 6, sourceTitle: '瘟疫', startedYear: 5 },
    ];
    const drained = advanceCitizenPopulation(plagued);
    expect(drained).toBeLessThan(200);

    // Floor at 40
    plagued.citizenPop = 41;
    plagued.stats.stability = 15;
    expect(advanceCitizenPopulation(plagued)).toBeGreaterThanOrEqual(40);
  });

  it('clamps citizen vitality multiplier to [0.85, 1.15] and visible sprites to [6, 22]', () => {
    const low = createInitialState({ rng: () => 0.5 });
    low.era = 4;
    low.citizenPop = 40;
    low.stats.stability = 20;
    expect(getCitizenVitalityMultiplier(low)).toBe(0.85);
    expect(getTargetVisibleCitizens(low)).toBeGreaterThanOrEqual(6);
    expect(getCitizenMoraleStatus(low).tone).toBe('warn');

    const high = createInitialState({ rng: () => 0.5 });
    high.era = 5;
    high.citizenPop = 9000;
    high.stats.stability = 95;
    for (let i = 0; i < 10; i += 1) {
      high.buildings.push({
        id: `h_${i}`,
        kind: 'housing',
        name: '摩天公寓',
        eraBuilt: 5,
        gridX: i % 9,
        gridY: Math.floor(i / 9),
        builtYear: 1,
        popAnim: 1,
      });
    }
    expect(getCitizenVitalityMultiplier(high)).toBe(1.15);
    expect(getTargetVisibleCitizens(high)).toBe(22);
    expect(getCitizenMoraleStatus(high).tone).toBe('good');
  });

  it('applies elected leader governance aura while alive and clears electedLeaderUid upon death', () => {
    let state = createInitialState({ rng: () => 0.5 });
    const uid = addFigure(state, 'confucius', 79);
    const baseGov = computeGovernanceModifiers(state);
    expect(baseGov.hasElectedLeader).toBe(false);

    state.electedLeaderUid = uid;
    const electedGov = computeGovernanceModifiers(state);
    expect(electedGov.hasElectedLeader).toBe(true);
    expect(electedGov.stabilityDelta).toBeCloseTo(baseGov.stabilityDelta + 0.25, 2);
    expect(electedGov.techTreeSpeedDelta).toBeCloseTo(baseGov.techTreeSpeedDelta + 0.08, 2);
    expect(electedGov.prosperityDelta).toBeCloseTo(baseGov.prosperityDelta + 0.06, 2);

    // Tick 1 year -> Confucius reaches maxLifespan 80 and dies -> electedLeaderUid clears
    state = tickYear(state, () => 0.99, { allowRegularEvents: false });
    expect(state.figures.find((f) => f.uid === uid)?.alive).toBe(false);
    expect(state.electedLeaderUid).toBeNull();
    expect(state.logs.some((l) => l.text.includes('民選領袖'))).toBe(true);
  });

  it('selects election candidates per regime: 2 rulers in monarchy, 0-ruler civic race in anarchy_commune, scientists in technocracy, none in divided', () => {
    const mon = createInitialState({ rng: () => 0.5 });
    mon.era = 2;
    mon.regime = 'monarchy';
    addFigure(mon, 'qin_shihuang');
    addFigure(mon, 'confucius'); // not a ruler -> monarchy needs 2 rulers
    expect(selectElectionCandidates(mon)).toBeNull();
    addFigure(mon, 'caesar');
    const monPair = selectElectionCandidates(mon);
    expect(monPair).not.toBeNull();
    expect(monPair!.map((f) => f.figureId).sort()).toEqual(['caesar', 'qin_shihuang']);

    // Anarchy commune with 0 rulers + 2 non-rulers can still hold civic council election
    const commune = createInitialState({ rng: () => 0.5 });
    commune.era = 2;
    commune.regime = 'anarchy_commune';
    addFigure(commune, 'confucius');
    addFigure(commune, 'marx');
    expect(selectElectionCandidates(commune)).not.toBeNull();

    // Technocracy allows scientists/visionaries
    const tech = createInitialState({ rng: () => 0.5 });
    tech.era = 4;
    tech.regime = 'technocracy';
    addFigure(tech, 'einstein');
    addFigure(tech, 'turing');
    expect(selectElectionCandidates(tech)).not.toBeNull();

    // Divided regime blocks elections
    const div = createInitialState({ rng: () => 0.5 });
    div.era = 3;
    div.regime = 'divided';
    addFigure(div, 'qin_shihuang');
    addFigure(div, 'caesar');
    expect(canTriggerCityElection(div, true)).toBe(false);
  });

  it('tallies citizen votes by ethos/policies, respects global cooldowns, resolves all 3 choices, and clears leader on coup', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.era = 2;
    state.year = 25;
    state.regime = 'monarchy';
    state.civTags = ['martial'];
    const qinUid = addFigure(state, 'qin_shihuang');
    const louisUid = addFigure(state, 'louis_xvi');

    const pair = selectElectionCandidates(state)!;
    const tally = computeElectionTally(state, pair[0], pair[1]);
    expect(tally.winner.uid).toBe(qinUid);
    expect(tally.winnerPct).toBeGreaterThanOrEqual(50);
    expect(tally.winnerPct).toBeLessThanOrEqual(68);
    expect(tally.winnerPct + tally.runnerUpPct).toBe(100);
    expect(tally.reasonText.length).toBeGreaterThan(4);

    // Respects allowRegularEvents & global cooldown > 4
    expect(canTriggerCityElection(state, false)).toBe(false);
    state.eventCooldowns.__global = 6;
    expect(canTriggerCityElection(state, true)).toBe(false);
    state.eventCooldowns.__global = 0;
    expect(canTriggerCityElection(state, true)).toBe(true);

    // Trigger via tickYear
    const ticked = tickYear(state, () => 0.99, { allowRegularEvents: true });
    expect(ticked.activeEvent?.eventId).toBe('city_election_event');
    expect(ticked.activeEvent?.choices.some((c) => c.id === 'cancel_election_autocracy')).toBe(true);

    // Choice 1: Accept winner -> sets electedLeaderUid, sets lastElectionYear, sets __global = 6
    const accepted = applyEventChoice(ticked, 'accept_election_winner', () => 0.5);
    expect(accepted.electedLeaderUid).toBe(qinUid);
    expect(accepted.lastElectionYear).toBe(ticked.year);
    expect(accepted.eventCooldowns.__global).toBe(6);

    // Choice 2: Override to runner-up -> sets runner-up & lowers stability
    const overridden = applyEventChoice(ticked, 'override_election_runnerup', () => 0.5);
    expect(overridden.electedLeaderUid).toBe(louisUid);
    expect(overridden.stats.stability).toBeLessThan(ticked.stats.stability);

    // Choice 3: Autocracy cancel -> clears leader & drains citizenPop
    const cancelled = applyEventChoice(ticked, 'cancel_election_autocracy', () => 0.5);
    expect(cancelled.electedLeaderUid).toBeNull();
    expect(cancelled.citizenPop).toBeLessThan(ticked.citizenPop);

    // Forced coup clears existing elected leader
    let coupState = createInitialState({ rng: () => 0.5 });
    coupState.era = 3;
    coupState.year = 40;
    coupState.regime = 'republic';
    coupState.stats.stability = 25;
    const lincolnUid = addFigure(coupState, 'lincoln', 30, 30);
    addFigure(coupState, 'caesar', 30, 34); // tenure >= 4
    coupState.electedLeaderUid = lincolnUid;
    coupState.lastElectionYear = 38;

    coupState = tickYear(coupState, () => 0.99, { allowRegularEvents: false });
    expect(coupState.activeEvent?.eventId).toBe('forced_imperial_coup');
    const afterCoup = applyEventChoice(coupState, 'accept_imperial_coup', () => 0.5);
    expect(afterCoup.regime).toBe('monarchy');
    expect(afterCoup.electedLeaderUid).toBeNull();
  });

  it('triggers grassroots citizen sparks (tech insight, citizen housing, folk draft) with 6-year cooldown', () => {
    const state = createInitialState({ rng: () => 0.5 });
    state.year = 15;
    state.citizenPop = 200;
    state.stats.tech = 10;
    state.stats.stability = 70;
    state.draftCharges = 0;
    state.draftProgress = 20;
    addFigure(state, 'confucius');

    // First roll < 0.15 triggers spark, choice roll 0.05 picks tech insight (+7% to active node)
    let calls = 0;
    const rngTech = () => {
      calls += 1;
      return calls === 1 ? 0.05 : 0.05;
    };
    const sparked = maybeTriggerCitizenSpark(state, rngTech);
    expect(sparked).toBe(true);
    expect(state.lastCitizenSparkYear).toBe(15);
    expect(state.techProgress.fire_and_tools ?? 0).toBeGreaterThanOrEqual(7);

    // Within 6-year cooldown -> does NOT trigger again
    state.year = 18;
    expect(maybeTriggerCitizenSpark(state, () => 0.01)).toBe(false);

    // After cooldown, pick citizen housing build (choice roll 0.5)
    state.year = 22;
    const prevBuildings = state.buildings.length;
    const prevPop = state.citizenPop;
    let c2 = 0;
    const built = maybeTriggerCitizenSpark(state, () => {
      c2 += 1;
      return c2 === 1 ? 0.05 : 0.45;
    });
    expect(built).toBe(true);
    expect(state.buildings.length).toBe(prevBuildings + 1);
    expect(state.buildings[state.buildings.length - 1].builderName).toBe('城中百姓');
    expect(state.citizenPop).toBe(prevPop + 25);

    // After cooldown, pick folk draft boost (choice roll 0.9)
    state.year = 29;
    const prevDraft = state.draftProgress;
    let c3 = 0;
    const drafted = maybeTriggerCitizenSpark(state, () => {
      c3 += 1;
      return c3 === 1 ? 0.05 : 0.9;
    });
    expect(drafted).toBe(true);
    expect(state.draftProgress).toBe(prevDraft + 20);
  });

  it('defines bottom-up citizen petition and general strike events with minCitizenPop and specialist choices', () => {
    const petition = EMERGENT_EVENTS.find((e) => e.id === 'citizen_petition_reform');
    const strike = NEGATIVE_EVENTS.find((e) => e.id === 'citizen_general_strike');
    expect(petition).toBeDefined();
    expect(petition!.minCitizenPop).toBe(180);
    expect(strike).toBeDefined();
    expect(strike!.minCitizenPop).toBe(150);

    // Verify specialist unlock & population delta on petition
    const s1 = createInitialState({ rng: () => 0.5 });
    s1.era = 2;
    s1.citizenPop = 220;
    addFigure(s1, 'adam_smith');
    const pModal = buildEventModal(s1, petition!, []);
    expect(pModal.choices.some((c) => c.id === 'petition_market_deal')).toBe(true);
    const pResolved = applyEventChoice({ ...s1, activeEvent: pModal }, 'petition_market_deal', () => 0.5);
    expect(pResolved.citizenPop).toBe(275);

    // Verify Gandhi/Lincoln peaceful charter & crackdown exodus on general strike
    const s2 = createInitialState({ rng: () => 0.5 });
    s2.era = 2;
    s2.citizenPop = 200;
    s2.stats.stability = 35;
    addFigure(s2, 'gandhi');
    const stModal = buildEventModal(s2, strike!, []);
    expect(stModal.choices.some((c) => c.id === 'strike_civic_charter')).toBe(true);
    const cracked = applyEventChoice({ ...s2, activeEvent: stModal }, 'strike_crackdown', () => 0.5);
    expect(cracked.citizenPop).toBe(140);
    expect(cracked.activeScars.some((sc) => sc.id === 'factional_paranoia')).toBe(true);
  });
});
