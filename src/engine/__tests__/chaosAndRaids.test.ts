import { describe, it, expect } from 'vitest';
import { FIGURE_MAP } from '../../data/figures';
import { applyEventChoice, GLOBAL_EVENT_COOLDOWN_YEARS } from '../events';
import { updateRelations } from '../relations';
import { createInitialState, tickYear } from '../simulation';
import type { ActiveEventModal, CityState } from '../types';

function spawnFig(
  state: CityState,
  figureId: string,
  opts: { x?: number; y?: number; age?: number; spawnYear?: number } = {},
) {
  const def = FIGURE_MAP[figureId];
  const uid = `fig_${state.nextUid++}`;
  state.figures.push({
    uid,
    figureId,
    name: def.name,
    generation: 1,
    age: opts.age ?? 28,
    maxLifespan: 80,
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: opts.x ?? 4,
    gridY: opts.y ?? 4,
    targetX: opts.x ?? 4,
    targetY: opts.y ?? 4,
    bubbleTimer: 0,
    contributionScore: 0,
    spawnYear: opts.spawnYear ?? state.year,
  });
  return uid;
}

describe('v3.0 Liberated Relations & Resentment Engine', () => {
  it('forms relations at dist <= 3 on 9x9 island and allows city-wide ideological clashes at dist > 3', () => {
    // 1. dist = 3 -> forms relation cleanly
    const s1 = createInitialState({ rng: () => 0.5 });
    spawnFig(s1, 'confucius', { x: 1, y: 1 });
    spawnFig(s1, 'li_bai', { x: 4, y: 1 }); // dist = 3
    const res1 = updateRelations(s1, () => 0.1);
    expect(res1.newRelations).toHaveLength(1);

    // 2. dist = 16 (opposite corners of 9x9), conflicting personalities -> city-wide clash forms rival!
    const s2 = createInitialState({ rng: () => 0.5 });
    spawnFig(s2, 'qin_shihuang', { x: 0, y: 0 });
    spawnFig(s2, 'robespierre', { x: 8, y: 8 });
    const res2 = updateRelations(s2, () => 0.05);
    expect(res2.newRelations).toHaveLength(1);
    expect(res2.newRelations[0].type).toBe('rival');
  });

  it('auto-heats living rival resentment even when far apart (+12 for autocrat/revolutionary) and fractures allies under low stability', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.stats.stability = 35;
    const u1 = spawnFig(s, 'qin_shihuang', { x: 0, y: 0 });
    const u2 = spawnFig(s, 'caesar', { x: 8, y: 8 });
    const u3 = spawnFig(s, 'confucius', { x: 1, y: 7 });
    const u4 = spawnFig(s, 'li_bai', { x: 7, y: 1 });

    s.relations.push(
      { id: 'r_riv', aUid: u1, bUid: u2, type: 'rival', strength: 50, formedYear: 1 },
      { id: 'r_ally', aUid: u3, bUid: u4, type: 'ally', strength: 60, formedYear: 1 },
    );

    const res = updateRelations(s, () => 0.02); // < 0.08 triggers ally betrayal
    const riv = s.relations.find((r) => r.id === 'r_riv')!;
    const ally = s.relations.find((r) => r.id === 'r_ally')!;

    expect(riv.strength).toBe(62); // +12 auto-heat for autocrats even at dist 16
    expect(ally.type).toBe('rival'); // fractured into rival under low stability
    expect(res.logs.some((l) => l.text.includes('反目'))).toBe(true);
  });

  it('resolves generic probabilistic gamble outcomes (kills, activeTechBoost, setRelationType, toast) and enforces 3-scar cap & 7-year cooldown', () => {
    expect(GLOBAL_EVENT_COOLDOWN_YEARS).toBe(7);

    const s = createInitialState({ rng: () => 0.5 });
    s.stats.tech = 10; // fire_and_tools researching
    const u1 = spawnFig(s, 'einstein', { x: 2, y: 2 });
    const u2 = spawnFig(s, 'caesar', { x: 3, y: 3 });
    s.electedLeaderUid = u1;
    s.relations.push({ id: 'r1', aUid: u1, bUid: u2, type: 'rival', strength: 70, formedYear: 1 });

    const gambleModal: ActiveEventModal = {
      eventId: 'test_gamble_lab',
      title: '測試賭局',
      category: 'negative',
      rarity: 'SSR',
      isNegative: true,
      chronicleText: '測試',
      actorNames: ['愛因斯坦', '凱撒大帝'],
      actorUids: [u1, u2],
      choices: [
        {
          id: 'roll_dice',
          label: '豪賭',
          hint: '🎲 40% 奇蹟 / 60% 炸飛',
          effect: {
            chronicleResult: '開獎',
            gamble: [
              {
                weight: 40,
                outcomeBadge: '🎯 奇蹟突破',
                activeTechBoost: 35,
                setRelationType: 'ally',
                chronicleResult: '實驗大成功，兩人握手言和！',
              },
              {
                weight: 60,
                outcomeBadge: '💥 實驗殉職',
                killActorRole: 'primary',
                killDeathCause: '實驗室大爆炸殉職',
                applyScar: { id: 'quake_ruins' },
                chronicleResult: '{actorA}當場炸飛殉職！',
              },
            ],
          },
        },
      ],
    };

    // Roll 0.1 -> hits first outcome (40%)
    const winRes = applyEventChoice({ ...s, activeEvent: gambleModal }, 'roll_dice', () => 0.1);
    expect(winRes.techProgress.fire_and_tools ?? 0).toBeGreaterThanOrEqual(35);
    expect(winRes.relations.find((r) => r.id === 'r1')?.type).toBe('ally');
    expect(winRes.figures.find((f) => f.uid === u1)?.alive).toBe(true);

    // Roll 0.8 -> hits second outcome (60% lethal)
    const loseRes = applyEventChoice({ ...s, activeEvent: gambleModal }, 'roll_dice', () => 0.8);
    expect(loseRes.figures.find((f) => f.uid === u1)?.alive).toBe(false);
    expect(loseRes.figures.find((f) => f.uid === u1)?.deathCause).toBe('實驗室大爆炸殉職');
    expect(loseRes.electedLeaderUid).toBeNull();
    expect(loseRes.activeToast?.title).toContain('實驗殉職');

    // Scar cap allows 3 simultaneous scars
    s.activeScars = [
      { id: 'war_ravaged', yearsLeft: 8, sourceTitle: 'A', startedYear: 1 },
      { id: 'plague_shadow', yearsLeft: 8, sourceTitle: 'B', startedYear: 2 },
    ];
    const thirdScarRes = applyEventChoice({ ...s, activeEvent: gambleModal }, 'roll_dice', () => 0.8);
    expect(thirdScarRes.activeScars).toHaveLength(3);
  });

  it('triggers immediate dynasty_collapse when stability hits 0 with bankrupt treasury AND weak army (no free rescue)', () => {
    const bankrupt = createInitialState({ rng: () => 0.5 });
    bankrupt.stats.stability = 0;
    bankrupt.stats.prosperity = 20; // < 40
    bankrupt.stats.military = 10; // < 25
    bankrupt.stabilityCrisisUsed = false;

    const after = tickYear(bankrupt, () => 0.99, { allowRegularEvents: false });
    expect(after.completedEndingId).toBe('dynasty_collapse');

    // With sufficient treasury (>= 40), one-time rescue still works
    const solvent = createInitialState({ rng: () => 0.5 });
    solvent.stats.stability = 0;
    solvent.stats.prosperity = 50;
    solvent.stats.military = 10;
    const rescued = tickYear(solvent, () => 0.99, { allowRegularEvents: false });
    expect(rescued.completedEndingId).toBeNull();
    expect(rescued.activeEvent?.eventId).toBe('stability_crisis_rescue');
  });

  it('defines 12 chaos/intrigue/relay events and bans peaceful saints (Gandhi/Confucius) from poison/guillotine/sabotage instigation', async () => {
    const { CHAOS_INTRIGUE_EVENTS } = await import('../../data/chaosEvents');
    expect(CHAOS_INTRIGUE_EVENTS).toHaveLength(12);

    const lethalIds = ['hongmen_poison_banquet', 'guillotine_terror_purge', 'hostile_legacy_sabotage'];
    for (const id of lethalIds) {
      const ev = CHAOS_INTRIGUE_EVENTS.find((e) => e.id === id)!;
      expect(ev).toBeDefined();
      expect(ev.actorCast?.forbiddenFigureIds).toContain('gandhi');
      expect(ev.actorCast?.forbiddenFigureIds).toContain('confucius');
      expect(ev.actorCast?.forbiddenFigureIds).toContain('nightingale');
    }

    // Verify every chaos event has valid choices and non-empty gamble weights
    for (const ev of CHAOS_INTRIGUE_EVENTS) {
      expect(ev.choices.length).toBeGreaterThanOrEqual(ev.unavoidable ? 1 : 2);
      for (const ch of ev.choices) {
        if (ch.effect.gamble) {
          const sum = ch.effect.gamble.reduce((acc, g) => acc + g.weight, 0);
          expect(sum).toBe(100);
        }
      }
    }
  });

  it('triggers military-tested Foreign Raids with dynamic win odds and triggers conquered_fall ending on catastrophic defeat', async () => {
    const { ENDING_MAP } = await import('../../data/endings');
    const { buildForeignRaidModal, canTriggerForeignRaid } = await import('../raids');
    expect(ENDING_MAP.conquered_fall).toBeDefined();
    expect(ENDING_MAP.conquered_fall.isVictory).toBe(false);

    const state = createInitialState({ rng: () => 0.5 });
    state.year = 26;
    state.era = 2;
    state.stats.military = 10; // weak vs Era 2 enemy power 32 -> 15% win / 85% defeat
    state.stats.stability = 30;
    state.stats.prosperity = 80;
    spawnFig(state, 'confucius');
    spawnFig(state, 'napoleon'); // famous general unlocks special choice

    expect(canTriggerForeignRaid(state, true, () => 0.5)).toBe(true);
    const modal = buildForeignRaidModal(state);
    expect(modal.eventId).toBe('foreign_raid_event');
    expect(modal.chronicleText).toContain('草原鐵騎');
    expect(modal.choices.some((c) => c.id === 'raid_general_ambush')).toBe(true);

    // Fighting with weak army and rolling defeat (0.8 -> 85% defeat branch) destroys buildings, kills random figure, increments raidDefeats -> stability <= 15 triggers conquered_fall!
    const afterDefeat = applyEventChoice({ ...state, activeEvent: modal }, 'raid_fight_defense', () => 0.8);
    expect(afterDefeat.raidDefeats).toBe(1);
    expect(afterDefeat.completedEndingId).toBe('conquered_fall');
    expect(afterDefeat.figures.some((f) => !f.alive)).toBe(true);
  });

  it('evolves stone_rocket across Stage 1 -> 2 -> 3 with relayHistory, boosts liquid_rocketry, scales passive yield, and emits hybrid mentor bubbles', async () => {
    const { CHAOS_INTRIGUE_EVENTS } = await import('../../data/chaosEvents');
    const { buildEventModal } = await import('../events');
    const { getHybridInheritedBubble, getWonderRelayMultiplier, upgradeWonderInPlace } = await import('../relay');

    const s = createInitialState({ rng: () => 0.5 });
    s.era = 2;
    const rocketId = 'b_rocket_1';
    s.buildings.push({
      id: rocketId,
      kind: 'wonder',
      name: '史前獵鷹 0.1 號',
      eraBuilt: 1,
      gridX: 2,
      gridY: 2,
      builtYear: 4,
      builderName: '伊隆・馬斯克',
      wonderId: 'stone_rocket',
      popAnim: 1,
    });
    s.wondersBuilt.push('stone_rocket');

    const rocket = s.buildings.find((b) => b.id === rocketId)!;
    expect(getWonderRelayMultiplier(rocket)).toBe(1.0);

    // Stage 1 -> Stage 2 by Da Vinci
    const stage2 = upgradeWonderInPlace(s, rocketId, '達文西');
    expect(stage2?.nextStage).toBe(2);
    expect(rocket.name).toBe('火藥齒輪飛箭塔');
    expect(getWonderRelayMultiplier(rocket)).toBe(1.45);
    expect(rocket.relayHistory).toEqual([
      '伊隆・馬斯克（史前獵鷹 0.1 號）',
      '達文西（火藥齒輪飛箭塔）',
    ]);

    // Stage 2 -> Stage 3 by Watt in Era 4 boosts liquid_rocketry by +30
    s.era = 4;
    const stage3 = upgradeWonderInPlace(s, rocketId, '詹姆斯・瓦特');
    expect(stage3?.nextStage).toBe(3);
    expect(rocket.name).toBe('蒸汽星艦試驗台');
    expect(getWonderRelayMultiplier(rocket)).toBe(1.9);
    expect(rocket.relayHistory).toHaveLength(3);
    expect(s.techProgress.liquid_rocketry).toBe(30);

    // Verify Stage 3 wonder gives strictly higher passive tech gain per tickYear than Stage 1
    const baseState = createInitialState({ rng: () => 0.5 });
    baseState.buildings.push({
      id: 'w_s1',
      kind: 'wonder',
      name: '史前獵鷹 0.1 號',
      eraBuilt: 1,
      gridX: 2,
      gridY: 2,
      builtYear: 1,
      wonderId: 'stone_rocket',
      relayStage: 1,
      popAnim: 1,
    });
    const upgradedState = createInitialState({ rng: () => 0.5 });
    upgradedState.buildings.push({
      id: 'w_s3',
      kind: 'wonder',
      name: '蒸汽星艦試驗台',
      eraBuilt: 4,
      gridX: 2,
      gridY: 2,
      builtYear: 1,
      wonderId: 'stone_rocket',
      relayStage: 3,
      popAnim: 1,
    });
    const tBase = tickYear(baseState, () => 0.99, { allowRegularEvents: false });
    const tUp = tickYear(upgradedState, () => 0.99, { allowRegularEvents: false });
    expect(tUp.stats.tech).toBeGreaterThan(tBase.stats.tech);

    // Hybrid apprentice bubble references mentor
    const apprenticeUid = spawnFig(s, 'li_bai');
    const apprentice = s.figures.find((f) => f.uid === apprenticeUid)!;
    apprentice.inheritedTag = 'starship_dream';
    apprentice.inheritedFromName = '伊隆・馬斯克';
    const bubble = getHybridInheritedBubble(apprentice, () => 0.1);
    expect(bubble).toContain('伊隆・馬斯克');

    // Hostile legacy sabotage destroys target wonder from BOTH buildings and wondersBuilt
    const sabotageDef = CHAOS_INTRIGUE_EVENTS.find((e) => e.id === 'hostile_legacy_sabotage')!;
    const saboteurUid = spawnFig(s, 'qin_shihuang');
    const saboteur = s.figures.find((f) => f.uid === saboteurUid)!;
    const sabModal = buildEventModal(s, sabotageDef, [saboteur]);
    sabModal.targetBuildingId = rocketId;
    const afterSabotage = applyEventChoice(
      { ...s, activeEvent: sabModal },
      'sacrifice_ancestral_wonder',
      () => 0.5,
    );
    expect(afterSabotage.buildings.some((b) => b.id === rocketId)).toBe(false);
    expect(afterSabotage.wondersBuilt.includes('stone_rocket')).toBe(false);
  });

  it('keeps applyEventChoice immutable under React StrictMode double-invocation and blocks Confucius x Mozi street assassination', async () => {
    const { CHAOS_INTRIGUE_EVENTS } = await import('../../data/chaosEvents');
    const { buildEventModal, findActorsForEvent } = await import('../events');

    // 1. StrictMode double-invocation on legacy_wonder_relay must NOT mutate prev state or jump Stage 1 -> 3
    const prev = createInitialState({ rng: () => 0.5 });
    prev.era = 2;
    prev.year = 24;
    const wId = 'b_rocket_strict';
    prev.buildings.push({
      id: wId,
      kind: 'wonder',
      name: '史前獵鷹 0.1 號',
      eraBuilt: 1,
      gridX: 2,
      gridY: 2,
      builtYear: 5,
      builderName: '伊隆・馬斯克',
      wonderId: 'stone_rocket',
      popAnim: 1,
    });
    const dvUid = spawnFig(prev, 'da_vinci');
    const dv = prev.figures.find((f) => f.uid === dvUid)!;
    const relayDef = CHAOS_INTRIGUE_EVENTS.find((e) => e.id === 'legacy_wonder_relay')!;
    const relayModal = buildEventModal(prev, relayDef, [dv]);
    relayModal.targetBuildingId = wId;
    const stateWithModal = { ...prev, activeEvent: relayModal };

    const pass1 = applyEventChoice(stateWithModal, 'fund_wonder_relay', () => 0.5);
    const pass2 = applyEventChoice(stateWithModal, 'fund_wonder_relay', () => 0.5);
    expect(prev.buildings.find((b) => b.id === wId)?.relayStage).toBeUndefined();
    expect(pass1.buildings.find((b) => b.id === wId)?.relayStage).toBe(2);
    expect(pass2.buildings.find((b) => b.id === wId)?.relayStage).toBe(2);
    expect(pass2.buildings.find((b) => b.id === wId)?.lastRelayYear).toBe(24);

    // 2. Confucius x Mozi rival pair cannot trigger unavoidable_street_assassin
    const sPeace = createInitialState({ rng: () => 0.5 });
    sPeace.year = 20;
    sPeace.stats.stability = 40;
    const uConf = spawnFig(sPeace, 'confucius');
    const uMozi = spawnFig(sPeace, 'mozi');
    sPeace.relations.push({
      id: 'r_cm',
      aUid: uConf,
      bUid: uMozi,
      type: 'rival',
      strength: 95,
      formedYear: 1,
    });
    const assassinDef = CHAOS_INTRIGUE_EVENTS.find((e) => e.id === 'unavoidable_street_assassin')!;
    expect(findActorsForEvent(sPeace, assassinDef)).toBeNull();
  });
});
