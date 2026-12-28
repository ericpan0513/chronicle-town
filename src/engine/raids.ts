import type { ActiveEventModal, CityState, EraId, EventChoice, RngFn } from './types';

export interface EraRaidProfile {
  enemyName: string;
  enemyPower: number;
  flavor: string;
}

export const ERA_RAID_PROFILES: Record<EraId, EraRaidProfile> = {
  1: {
    enemyName: '蠻族掠奪隊',
    enemyPower: 14,
    flavor: '數十名手持石斧的蠻族部眾駕獨木舟登岸，嚎叫著衝向營火糧倉！',
  },
  2: {
    enemyName: '草原鐵騎先鋒',
    enemyPower: 32,
    flavor: '地平線塵煙漫天，數百名草原鐵騎彎弓搭箭直撲紙島城門！',
  },
  3: {
    enemyName: '海上倭寇艦隊',
    enemyPower: 60,
    flavor: '黑帆戰船密布港灣，海盜手持火銃與長刀四面合圍而來！',
  },
  4: {
    enemyName: '列強鐵甲砲艦',
    enemyPower: 95,
    flavor: '冒著黑煙的鋼鐵砲艦封鎖海峽，砲口對準港區限時三個時辰交出關稅與銀庫！',
  },
  5: {
    enemyName: '軌道駭客與星際傭兵',
    enemyPower: 135,
    flavor: '低軌道空降艙與網路病毒同時發難，星際傭兵企圖強行接管全城算力與發射台！',
  },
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

export function canTriggerForeignRaid(
  state: CityState,
  allowRegularEvents: boolean,
  rng: RngFn,
): boolean {
  if (!allowRegularEvents) return false;
  if (state.year < 16) return false;
  if (state.activeEvent || state.pendingEndingOffer || state.completedEndingId) return false;
  if ((state.eventCooldowns.__global ?? 0) > 3) return false;

  const lastRaid = state.lastRaidYear ?? 0;
  const elapsed = lastRaid === 0 ? state.year : state.year - lastRaid;
  if (lastRaid > 0 && elapsed < 20) return false;

  // Guaranteed raid by 26 years elapsed; otherwise 22% yearly roll once eligible
  if (elapsed >= 26) return true;
  return rng() < 0.22;
}

export function buildForeignRaidModal(state: CityState): ActiveEventModal {
  const profile = ERA_RAID_PROFILES[state.era];
  const mil = Math.round(state.stats.military);
  const power = profile.enemyPower;
  const tributeCost = Math.max(15, Math.round(state.stats.prosperity * 0.35));

  let fightHint: string;
  let fightGamble: NonNullable<EventChoice['effect']['gamble']>;

  if (mil >= power * 1.15) {
    fightHint =
      '軍力佔優！🎲 85% 大獲全勝（武力 +14・安定 +12・繁榮 +18） / 15% 慘勝守城（毀 1 房・安定 -6）';
    fightGamble = [
      {
        weight: 85,
        outcomeBadge: '🏆 鐵血大捷！',
        stats: { military: 14, stability: 12, prosperity: 18 },
        chronicleResult: `我軍武備精良，正面碾壓「${profile.enemyName}」，繳獲大批戰利品！`,
      },
      {
        weight: 15,
        outcomeBadge: '⚔️ 險勝守城',
        stats: { military: 8, stability: -6 },
        destroyAnyBuildingCount: 1,
        chronicleResult: `敵軍臨死反撲燒毀一座民居，幸而我軍最終將「${profile.enemyName}」逐出紙島！`,
      },
    ];
  } else if (mil >= power * 0.75) {
    fightHint =
      '勢均力敵！🎲 50% 苦戰擊退（武力 +10・安定 -4） / 50% 防線潰敗（毀 2 建築・繁榮 -32・安定 -18・隨機 1 位名人戰死・附【🔥 戰火瘡痍】）';
    fightGamble = [
      {
        weight: 50,
        outcomeBadge: '🛡️ 苦戰擊退！',
        stats: { military: 10, stability: -4 },
        chronicleResult: `全城軍民死守城牆三晝夜，終將「${profile.enemyName}」逼退！`,
      },
      {
        weight: 50,
        outcomeBadge: '🔥 防線潰敗！',
        stats: { prosperity: -32, stability: -18 },
        citizenPopDelta: -55,
        destroyAnyBuildingCount: 2,
        killActorRole: 'random',
        killDeathCause: `於抵禦「${profile.enemyName}」攻城戰中壯烈陣亡`,
        applyScar: { id: 'war_ravaged' },
        chronicleResult: `敵軍攻破外牆洗劫城區！「${profile.enemyName}」滿載而歸，城內痛失英才！`,
      },
    ];
  } else {
    fightHint =
      '⚠️ 武力嚴重不足！🎲 15% 奇蹟守城 / 85% 城破慘敗（毀 2 建築・繁榮 -40・安定 -24・隨機 1 位名人戰死・有【⚔️ 城破亡國】風險！）';
    fightGamble = [
      {
        weight: 15,
        outcomeBadge: '✨ 奇蹟守城！',
        stats: { military: 16, stability: 8 },
        chronicleResult: `孤城軍民爆發背水一戰的奇蹟，竟硬生生嚇退了「${profile.enemyName}」！`,
      },
      {
        weight: 85,
        outcomeBadge: '💀 城破慘敗！',
        stats: { prosperity: -40, stability: -24 },
        citizenPopDelta: -75,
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

  // Famous general counterattack choice if present in city!
  const general = state.figures.find(
    (f) => f.alive && FAMOUS_GENERALS.includes(f.figureId),
  );
  if (general) {
    const genName = general.name;
    choices.push({
      id: 'raid_general_ambush',
      label: `名將奇襲：請 ${genName} 布陣火攻反殺敵軍！`,
      hint: '🎲 75% 以寡擊眾大捷（武力 +18・繁榮 +22・安定 +14） / 25% 血戰苦守（安定 -8・毀 1 房）',
      unlockBadge: `⚔️ ${genName} 名將專屬`,
      badgeTone: 'figure',
      effect: {
        chronicleResult: `${genName}率奇兵夜襲敵營！`,
        gamble: [
          {
            weight: 75,
            outcomeBadge: '🔥 奇謀大捷！',
            stats: { military: 18, prosperity: 22, stability: 14 },
            chronicleResult: `${genName}巧設伏兵奇襲「${profile.enemyName}」糧道，敵軍大潰而逃！`,
          },
          {
            weight: 25,
            outcomeBadge: '⚔️ 血戰苦守',
            stats: { military: 10, stability: -8 },
            destroyAnyBuildingCount: 1,
            chronicleResult: `${genName}血戰退敵保住全城，但激戰波及城郊屋舍！`,
          },
        ],
      },
    });
  }

  return {
    eventId: 'foreign_raid_event',
    title: `外患壓境・${profile.enemyName}來襲！`,
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    chronicleText: `史載：${state.year}年，警報鐘聲響徹${state.cityName}！${profile.flavor}\n\n⚔️ 軍力對比：我方城防武力 ${mil} vs 敵軍戰力 ${power}（已遭城破次數：${state.raidDefeats ?? 0}/3）。`,
    actorNames: general ? [general.name] : [],
    actorUids: general ? [general.uid] : [],
    choices,
  };
}
