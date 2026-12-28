import type { ActiveEventModal, CityState, EraId, EventChoice, RngFn } from './types';

export interface EraRaidProfile {
  enemyName: string;
  enemyPower: number;
  flavor: string;
}

export const ERA_RAID_PROFILES: Record<EraId, EraRaidProfile> = {
  1: {
    enemyName: '蠻族掠奪隊',
    enemyPower: 16,
    flavor: '數十名手持石斧的蠻族部眾駕獨木舟登岸，嚎叫著衝向營火糧倉！',
  },
  2: {
    enemyName: '草原鐵騎先鋒',
    enemyPower: 40,
    flavor: '地平線塵煙漫天，數百名草原鐵騎彎弓搭箭直撲紙島城門！',
  },
  3: {
    enemyName: '海上倭寇艦隊',
    enemyPower: 72,
    flavor: '黑帆戰船密布港灣，海盜手持火銃與長刀四面合圍而來！',
  },
  4: {
    enemyName: '列強鐵甲砲艦',
    enemyPower: 112,
    flavor: '冒著黑煙的鋼鐵砲艦封鎖海峽，砲口對準港區限時三個時辰交出關稅與銀庫！',
  },
  5: {
    enemyName: '軌道駭客與星際傭兵',
    enemyPower: 158,
    flavor: '低軌道空降艙與網路病毒同時發難，星際傭兵企圖強行接管全城算力與發射台！',
  },
};

const ERA_START_YEAR: Record<EraId, number> = {
  1: 1,
  2: 45,
  3: 105,
  4: 175,
  5: 255,
};

const FAMOUS_GENERALS = [
  'zhuge_liang',
  'napoleon',
  'caesar',
  'genghis_khan',
  'alexander',
  'joan_of_arc',
  'mozi',
];

export const RAID_WARNING_LEAD_YEARS = 4;

/**
 * Dynamic wealth-baited enemy power: rich undefended cities draw stronger armies!
 * Era 1 is capped at 22 to keep Raid #1 tense without unfair starter-town wipeouts.
 */
export function computeDynamicRaidPower(state: CityState): number {
  const base = ERA_RAID_PROFILES[state.era].enemyPower;
  const yearInEra = Math.max(0, state.year - ERA_START_YEAR[state.era]);
  const wealthBait = Math.round(Math.max(0, state.stats.prosperity) * 0.14);
  const eraRamp = Math.min(28, Math.round(yearInEra * 0.3));
  const raw = base + wealthBait + eraRamp;
  return state.era === 1 ? Math.min(22, raw) : raw;
}

export function canTriggerForeignRaid(
  state: CityState,
  allowRegularEvents: boolean,
  rng: RngFn,
): boolean {
  if (!allowRegularEvents) return false;
  if (state.year < 22) return false;
  if (state.activeEvent || state.pendingEndingOffer || state.completedEndingId) return false;
  if ((state.eventCooldowns.__global ?? 0) > 3) return false;

  const lastRaid = state.lastRaidYear ?? 0;
  const elapsed = lastRaid === 0 ? state.year : state.year - lastRaid;
  if (lastRaid > 0 && elapsed < 20) return false;

  if (elapsed >= 26) return true;
  return rng() < 0.22;
}

/**
 * Advances the 4-year Border Beacon (烽火預警) lifecycle.
 * - Lights a new warning beacon 4 years ahead of arrival so players can recruit generals / prepare defense.
 * - Updates estimated enemy power while warning is active.
 * - Returns the Foreign Raid modal when arrivalYear is reached (clearing the warning).
 */
export function advanceRaidWarningOrTrigger(
  state: CityState,
  allowRegularEvents: boolean,
  rng: RngFn,
): ActiveEventModal | null {
  if (state.completedEndingId || state.activeEvent || state.pendingEndingOffer) {
    return null;
  }

  const profile = ERA_RAID_PROFILES[state.era];
  const dynamicPower = computeDynamicRaidPower(state);

  if (state.raidWarning) {
    if (state.year >= state.raidWarning.arrivalYear) {
      if (!allowRegularEvents) {
        // Hold 1 year so we never interrupt immediately after another modal closed
        state.raidWarning = {
          ...state.raidWarning,
          estimatedPower: dynamicPower,
          enemyName: profile.enemyName,
        };
        return null;
      }
      state.raidWarning = null;
      return buildForeignRaidModal(state);
    }
    // Keep warning intel up to date as prosperity or era shifts
    state.raidWarning = {
      ...state.raidWarning,
      estimatedPower: dynamicPower,
      enemyName: profile.enemyName,
    };
    return null;
  }

  // First beacon can light from Year 18 (arriving Year 22+); subsequent beacons after 18y cooldown
  if (state.year < 18) return null;
  const lastRaid = state.lastRaidYear ?? 0;
  const elapsed = lastRaid === 0 ? state.year : state.year - lastRaid;
  if (lastRaid > 0 && elapsed < 18) return null;

  const shouldWarn = elapsed >= 24 || rng() < 0.24;
  if (!shouldWarn) return null;

  state.raidWarning = {
    arrivalYear: state.year + RAID_WARNING_LEAD_YEARS,
    estimatedPower: dynamicPower,
    enemyName: profile.enemyName,
  };
  state.logs.push({
    id: `log_${state.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'chronicle',
    highlight: true,
    text: `🔥 邊境烽火：哨探急報「${profile.enemyName}」（預估戰力 ~${dynamicPower}）正集結進逼，預計 ${RAID_WARNING_LEAD_YEARS} 年後兵臨城下！`,
  });
  return null;
}

export function buildForeignRaidModal(state: CityState): ActiveEventModal {
  const profile = ERA_RAID_PROFILES[state.era];
  const mil = Math.round(state.stats.military);
  const power = computeDynamicRaidPower(state);
  const ratio = power > 0 ? mil / power : 1;
  const tributeCost = Math.max(18, Math.round(state.stats.prosperity * 0.35));

  let fightHint: string;
  let fightGamble: NonNullable<EventChoice['effect']['gamble']>;

  if (ratio >= 1.25) {
    fightHint =
      '軍力壓倒優勢！🎲 85% 鐵血大捷（武力 +4・繁榮 +10・安定 +8） / 15% 慘勝守城（武力 -5・安定 -5・毀 1 房）';
    fightGamble = [
      {
        weight: 85,
        outcomeBadge: '🏆 鐵血大捷！',
        stats: { military: 4, stability: 8, prosperity: 10 },
        chronicleResult: `我軍武備精良，正面擊潰「${profile.enemyName}」，繳獲軍資戰利品！`,
      },
      {
        weight: 15,
        outcomeBadge: '⚔️ 慘勝守城',
        stats: { military: -5, stability: -5 },
        destroyAnyBuildingCount: 1,
        chronicleResult: `敵軍臨死反撲燒毀一座民居，我軍浴血苦戰終將「${profile.enemyName}」逐出紙島！`,
      },
    ];
  } else if (ratio >= 0.9) {
    fightHint =
      '勢均力敵！🎲 58% 苦戰擊退（折損武力 -6・安定 +3） / 42% 防線潰敗（武力 -10・毀 2 房・繁榮 -28・安定 -16・隨機 1 人戰死・計入敗績）';
    fightGamble = [
      {
        weight: 58,
        outcomeBadge: '🛡️ 苦戰擊退！',
        stats: { military: -6, stability: 3 },
        chronicleResult: `全城軍民死守城牆三晝夜，雖折損兵力，終將「${profile.enemyName}」硬生生逼退！`,
      },
      {
        weight: 42,
        outcomeBadge: '🔥 防線潰敗！',
        stats: { military: -10, prosperity: -28, stability: -16 },
        citizenPopDelta: -55,
        destroyAnyBuildingCount: 2,
        killActorRole: 'random',
        killDeathCause: `於抵禦「${profile.enemyName}」攻城戰中壯烈陣亡`,
        applyScar: { id: 'war_ravaged' },
        raidDefeatDelta: 1,
        chronicleResult: `敵軍攻破外牆洗劫城區！「${profile.enemyName}」滿載而歸，城內痛失英才！`,
      },
    ];
  } else if (ratio >= 0.6) {
    fightHint =
      '⚠️ 兵力吃緊！🎲 28% 死守退敵（武力 -8・安定 -4） / 72% 城破洗劫（武力 -12・毀 2 房・繁榮 -38・安定 -22・隨機 1 人戰死・有【⚔️ 城破亡國】風險！）';
    fightGamble = [
      {
        weight: 28,
        outcomeBadge: '🛡️ 死守退敵！',
        stats: { military: -8, stability: -4 },
        chronicleResult: `守軍以血肉築牆苦撐到敵軍糧盡撤退，全城滿目硝煙但總算保住！`,
      },
      {
        weight: 72,
        outcomeBadge: '💀 城破洗劫！',
        stats: { military: -12, prosperity: -38, stability: -22 },
        citizenPopDelta: -70,
        destroyAnyBuildingCount: 2,
        killActorRole: 'random',
        killDeathCause: `於「${profile.enemyName}」破城劫掠中戰死／被擄`,
        applyScar: { id: 'war_ravaged' },
        raidDefeatDelta: 1,
        chronicleResult: `敵軍如潮水般湧入內城，「${profile.enemyName}」大肆焚掠，紙島元氣大傷！`,
      },
    ];
  } else {
    fightHint =
      '☠️ 防線空虛！🎲 10% 奇蹟守城 / 90% 城破慘敗（武力 -14・毀 2 房・繁榮 -42・安定 -24・隨機 1 人戰死・極高【⚔️ 城破亡國】風險！）';
    fightGamble = [
      {
        weight: 10,
        outcomeBadge: '✨ 奇蹟守城！',
        stats: { military: 8, stability: 6 },
        chronicleResult: `孤城軍民爆發背水一戰的奇蹟，竟硬生生嚇退了「${profile.enemyName}」！`,
      },
      {
        weight: 90,
        outcomeBadge: '💀 城破慘敗！',
        stats: { military: -14, prosperity: -42, stability: -24 },
        citizenPopDelta: -80,
        destroyAnyBuildingCount: 2,
        killActorRole: 'random',
        killDeathCause: `於「${profile.enemyName}」破城劫掠中戰死／被擄`,
        applyScar: { id: 'war_ravaged' },
        raidDefeatDelta: 1,
        chronicleResult: `城防不堪一擊！「${profile.enemyName}」長驅直入火燒街市、大肆劫掠！`,
      },
    ];
  }

  const choices: EventChoice[] = [
    {
      id: 'raid_fight_defense',
      label: `全軍迎戰・死守${state.cityName}！`,
      hint: fightHint,
      effect: {
        chronicleResult: '戰鼓震天！',
        gamble: fightGamble,
      },
    },
    {
      id: 'raid_pay_tribute',
      label: `割地賠款・花費 ${tributeCost} 繁榮求和保命`,
      hint: `免於城破與名人戰死，但屈辱賠償：繁榮 -${tributeCost}、安定 -14、人口 -25`,
      effect: {
        stats: { prosperity: -tributeCost, stability: -14 },
        citizenPopDelta: -25,
        chronicleResult: `滿載金銀的車隊緩緩送出城門，「${profile.enemyName}」滿意退兵，但城中屈辱難平！`,
      },
    },
  ];

  // Famous general proportional counterattack: multiplies effective military (mil * 1.35 + 10)
  // Rewards having generals without allowing 0-military invincible cheese!
  const general = state.figures.find(
    (f) => f.alive && FAMOUS_GENERALS.includes(f.figureId),
  );
  if (general) {
    const genName = general.name;
    const effectiveMil = mil * 1.35 + 10;
    const effRatio = power > 0 ? effectiveMil / power : 1;

    let genHint: string;
    let genGamble: NonNullable<EventChoice['effect']['gamble']>;

    if (effRatio >= 1.1) {
      genHint = `名將加持（等效戰力 ${Math.round(effectiveMil)}）！🎲 75% 奇謀大捷（武力 +6・繁榮 +14・安定 +10） / 25% 血戰苦守（武力 -4・安定 -6・毀 1 房）`;
      genGamble = [
        {
          weight: 75,
          outcomeBadge: '🔥 奇謀大捷！',
          stats: { military: 6, prosperity: 14, stability: 10 },
          chronicleResult: `${genName}巧設伏兵奇襲「${profile.enemyName}」糧道，敵軍大潰而逃！`,
        },
        {
          weight: 25,
          outcomeBadge: '⚔️ 血戰苦守',
          stats: { military: -4, stability: -6 },
          destroyAnyBuildingCount: 1,
          chronicleResult: `${genName}血戰退敵保住全城，但激戰波及城郊屋舍！`,
        },
      ];
    } else if (effRatio >= 0.75) {
      genHint = `以寡擊眾（等效戰力 ${Math.round(effectiveMil)}）！🎲 55% 險計退敵（武力 -4・繁榮 +8・安定 +6） / 45% 陣破退守（武力 -8・繁榮 -22・安定 -14・毀 1 房・計入敗績）`;
      genGamble = [
        {
          weight: 55,
          outcomeBadge: '⚡ 險計退敵！',
          stats: { military: -4, prosperity: 8, stability: 6 },
          chronicleResult: `${genName}借地勢設疑兵驚退「${profile.enemyName}」，全城歡呼！`,
        },
        {
          weight: 45,
          outcomeBadge: '🔥 陣破退守',
          stats: { military: -8, prosperity: -22, stability: -14 },
          destroyAnyBuildingCount: 1,
          applyScar: { id: 'war_ravaged' },
          raidDefeatDelta: 1,
          chronicleResult: `敵軍兵力懸殊，${genName}力戰護民退守內城，城郊慘遭洗劫！`,
        },
      ];
    } else {
      genHint = `⚠️ 巧婦難為無米之炊（等效戰力僅 ${Math.round(effectiveMil)}）！🎲 30% 奇謀脫險 / 70% 孤軍潰敗（武力 -10・繁榮 -32・安定 -18・毀 2 房・計入敗績）`;
      genGamble = [
        {
          weight: 30,
          outcomeBadge: '✨ 奇謀脫險！',
          stats: { military: 4, stability: 2 },
          chronicleResult: `${genName}上演空城計竟真唬退了「${profile.enemyName}」，驚出一身冷汗！`,
        },
        {
          weight: 70,
          outcomeBadge: '💀 孤軍潰敗！',
          stats: { military: -10, prosperity: -32, stability: -18 },
          destroyAnyBuildingCount: 2,
          applyScar: { id: 'war_ravaged' },
          raidDefeatDelta: 1,
          chronicleResult: `城中兵微將寡，縱有${genName}神機妙算亦難擋鐵蹄，防線遭徹底擊穿！`,
        },
      ];
    }

    choices.push({
      id: 'raid_general_ambush',
      label: `名將奇襲：請 ${genName} 布陣火攻反殺敵軍！`,
      hint: genHint,
      unlockBadge: `⚔️ ${genName} 名將專屬`,
      badgeTone: 'figure',
      effect: {
        chronicleResult: `${genName}率奇兵夜襲敵營！`,
        gamble: genGamble,
      },
    });
  }

  return {
    eventId: 'foreign_raid_event',
    title: `外患壓境・${profile.enemyName}來襲！`,
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    chronicleText: `史載：第 ${state.year} 年，${profile.flavor}（敵軍戰力：${power} ｜ 我方武力：${mil} ｜ 累積城破：${state.raidDefeats ?? 0}/3）`,
    actorNames: general ? [general.name] : [],
    actorUids: general ? [general.uid] : [],
    choices,
  };
}
