import type { DiplomacyPosture, EraId, EventDef } from '../engine/types';

export const ERA_NEIGHBOR_NAMES: Record<EraId, string> = {
  1: '河谷部落聯盟',
  2: '漠北古國汗庭',
  3: '南洋海上商聯',
  4: '西洋條約列強',
  5: '近地軌道邦聯',
};

export const DIPLOMACY_POSTURE_META: Record<
  DiplomacyPosture,
  { label: string; icon: string; tone: 'good' | 'warn' | 'danger'; summary: string }
> = {
  friendly: {
    label: '親善通商',
    icon: '🕊️',
    tone: 'good',
    summary: '鄰邦往來和睦，外患入侵機率偏低，貿易順暢。',
  },
  tense: {
    label: '外交緊張',
    icon: '⚖️',
    tone: 'warn',
    summary: '雙方摩擦漸增，易觸發關稅戰、使節風波或商路封鎖。',
  },
  hostile: {
    label: '劍拔弩張',
    icon: '🔥',
    tone: 'danger',
    summary: '鄰邦敵意高漲，外患烽火與經濟封鎖風險大幅飆升！',
  },
};

export const DIPLOMATIC_CRISIS_EVENTS: EventDef[] = [
  {
    id: 'diplomacy_envoy_snub',
    title: '外交危機：鄰邦使節失儀風波',
    category: 'negative',
    rarity: 'R',
    isNegative: true,
    repeatable: true,
    minEra: 1,
    minYear: 16,
    actorCast: {
      preferredPersonalities: ['ruler', 'philosopher', 'poet'],
      fallbackLabel: '禮賓司',
    },
    chronicleTemplate:
      '史載：第{year}年，鄰邦使團造訪{city}，卻在宴席上指責{actorA}禮數不周、拂袖離席，揚言斷絕邦交！',
    choices: [
      {
        id: 'apologize_gift',
        label: '備厚禮致歉，穩住邦交',
        hint: '繁榮 -14 · 安定 +2 · 外交改善（緩解開戰風險）',
        effect: {
          stats: { prosperity: -14, stability: 2 },
          diplomacyShift: 'improve',
          chronicleResult: '使團滿意而歸，兩邦重修舊好，商路免受波及！',
        },
      },
      {
        id: 'expel_envoy',
        label: '硬氣逐客，絕不向蠻橫低頭',
        hint: '武力 +6 · 民心 +8 · 外交惡化（可能招來封鎖或戰爭）',
        effect: {
          stats: { military: 6, stability: -3 },
          citizenMoraleDelta: 8,
          diplomacyShift: 'worsen',
          chronicleResult: '百姓拍手稱快，但鄰邦朝野震怒，雙邊關係急轉直下！',
        },
      },
      {
        id: 'scholar_wit_save',
        label: '妙語解頤，以禮儀反將一軍',
        hint: '哲人／詩人特解：免費改善外交 · 科技 +6 · 民心 +6',
        unlockCondition: { personalities: ['philosopher', 'poet'] },
        unlockBadge: '📜 辭令外交',
        badgeTone: 'figure',
        effect: {
          stats: { tech: 6, stability: 4 },
          citizenMoraleDelta: 6,
          diplomacyShift: 'improve',
          chronicleResult: '{specialist}一番妙語令使節折服，化干戈為玉帛！',
        },
      },
    ],
  },
  {
    id: 'diplomacy_tariff_war',
    title: '外交危機：鄰邦報復性關稅戰',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minYear: 28,
    actorCast: {
      preferredPersonalities: ['merchant', 'ruler'],
      fallbackLabel: '商貿議會',
    },
    chronicleTemplate:
      '史載：第{year}年，鄰邦嫉妒{city}貨殖興旺，突對我方貨物課徵倍數重稅，市集商賈叫苦連天！',
    choices: [
      {
        id: 'reciprocal_deal',
        label: '讓利簽訂互惠商約',
        hint: '繁榮 -16 · 民心 +6 · 外交改善並解除貿易封鎖',
        effect: {
          stats: { prosperity: -16, stability: 3 },
          citizenMoraleDelta: 6,
          diplomacyShift: 'improve',
          clearBlockade: true,
          chronicleResult: '雙方各退一步重簽關稅協定，港口貨輪迅速恢復往來！',
        },
      },
      {
        id: 'retaliate_tariff',
        label: '以牙還牙，發動對等關稅戰',
        hint: '50% 逼退鄰邦（繁榮 +22）｜50% 招致 5 年貿易封鎖＋外交惡化',
        effect: {
          gamble: [
            {
              weight: 50,
              outcomeBadge: '商戰大捷',
              stats: { prosperity: 22, stability: 4 },
              citizenMoraleDelta: 8,
              chronicleResult: '鄰邦商界先撐不住上門求和，{city}反賺一筆關稅紅利！',
            },
            {
              weight: 50,
              outcomeBadge: '遭封鎖反噬',
              stats: { prosperity: -12, stability: -5 },
              citizenMoraleDelta: -10,
              diplomacyShift: 'worsen',
              applyBlockadeYears: 5,
              chronicleResult: '雙方撕破臉互關口岸，鄰邦啟動 5 年貿易封鎖，百業受創！',
            },
          ],
          chronicleResult: '兩邦商戰一觸即發…',
        },
      },
      {
        id: 'merchant_arbitrage',
        label: '轉口貿易繞道套利',
        hint: '商人／自由通商港特解：繁榮 +14 · 解除封鎖 · 無外交損失',
        unlockCondition: { personalities: ['merchant'], policies: ['free_trade_port'] },
        unlockBadge: '⛵ 跨海商道',
        badgeTone: 'policy',
        effect: {
          stats: { prosperity: 14, tech: 4 },
          clearBlockade: true,
          chronicleResult: '商隊巧借第三港轉運貨物，不僅化解關稅戰還大賺差價！',
        },
      },
    ],
  },
  {
    id: 'diplomacy_tribute_demand',
    title: '外交危機：強鄰遣使勒索歲幣',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 1,
    maxEra: 4,
    minYear: 22,
    actorCast: {
      preferredPersonalities: ['ruler', 'general'],
      fallbackLabel: '邊防議事廳',
    },
    chronicleTemplate:
      '史載：第{year}年，鄰邦恃強遣使逼宮，限{city}十日內奉上歲幣糧帛，否則大軍壓境！',
    choices: [
      {
        id: 'pay_tribute_peace',
        label: '花錢消災，暫保邊境和平',
        hint: '繁榮 -22 · 民心 -6 · 外交轉趨和緩（免起戰端）',
        effect: {
          stats: { prosperity: -22, stability: 2 },
          citizenMoraleDelta: -6,
          diplomacyShift: 'improve',
          chronicleResult: '雖損國庫顏面，但爭取到寶貴的休養生息時間。',
        },
      },
      {
        id: 'tear_edict_war',
        label: '當庭撕毀國書，全城備戰！',
        hint: '武力 +10 · 民心 +10 · 外交轉敵對並點亮 4 年烽火預警',
        effect: {
          stats: { military: 10, stability: 3 },
          citizenMoraleDelta: 10,
          diplomacyShift: 'hostile',
          triggerBorderBeacon: true,
          chronicleResult: '全城士氣大振！鄰邦大怒下令集結兵馬，邊境烽火正式點燃！',
        },
      },
      {
        id: 'bluff_deterrence',
        label: '大閱兵虛張聲勢，逼使節退縮',
        hint: '武將特解：武力 +8 · 繁榮保住 · 外交不惡化',
        unlockCondition: { personalities: ['general'] },
        unlockBadge: '⚔️ 兵法威懾',
        badgeTone: 'figure',
        effect: {
          stats: { military: 8, stability: 4 },
          citizenMoraleDelta: 8,
          chronicleResult: '{specialist}布下疑兵大陣震懾使節，鄰邦只得灰頭土臉撤回勒索！',
        },
      },
    ],
  },
  {
    id: 'diplomacy_maritime_smuggling',
    title: '外交危機：跨界私梟走私紛爭',
    category: 'negative',
    rarity: 'R',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minYear: 30,
    actorCast: {
      preferredPersonalities: ['merchant', 'ruler'],
      fallbackLabel: '港務司',
    },
    chronicleTemplate:
      '史載：第{year}年，大批走私船夜泊{city}外灘，鄰邦斥責我方包庇私梟，揚言封鎖整條航道！',
    choices: [
      {
        id: 'joint_crackdown',
        label: '兩邦聯手緝私，維護正統商譽',
        hint: '繁榮 -10 · 安定 +4 · 外交改善',
        effect: {
          stats: { prosperity: -10, stability: 4 },
          diplomacyShift: 'improve',
          chronicleResult: '私梟伏法，鄰邦對{city}商譽大讚，雙方簽下護航默契。',
        },
      },
      {
        id: 'tax_black_market',
        label: '睜一眼閉一眼，暗中抽成充庫',
        hint: '繁榮 +20 · 民心 -6 · 外交惡化且遭 4 年貿易封鎖',
        effect: {
          stats: { prosperity: 20, stability: -4 },
          citizenMoraleDelta: -6,
          diplomacyShift: 'worsen',
          applyBlockadeYears: 4,
          chronicleResult: '國庫短期大豐收，但鄰邦忍無可忍封鎖官道 4 年！',
        },
      },
    ],
  },
  {
    id: 'diplomacy_spy_leak',
    title: '外交危機：鄰邦暗樁竊取工藝圖紙',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minYear: 34,
    actorCast: {
      preferredPersonalities: ['scientist', 'general', 'ruler'],
      fallbackLabel: '機要坊',
    },
    chronicleTemplate:
      '史載：第{year}年，守衛在工坊外逮獲鄰邦密探，懷中竟藏著{city}最新機密藍圖草稿！',
    choices: [
      {
        id: 'quiet_exchange',
        label: '低調換囚交涉，避免公開決裂',
        hint: '科技 -6 · 繁榮 +10（鄰邦賠款）· 外交平穩',
        effect: {
          stats: { tech: -6, prosperity: 10, stability: 2 },
          chronicleResult: '鄰邦理虧暗中賠償銀帛息事寧人，但部分工藝仍告外流。',
        },
      },
      {
        id: 'public_execution',
        label: '公開審判示眾，嚴懲間諜網',
        hint: '安定 +5 · 武力 +6 · 外交惡化並可能引來封鎖',
        effect: {
          stats: { stability: 5, military: 6 },
          citizenMoraleDelta: 5,
          diplomacyShift: 'worsen',
          applyBlockadeYears: 3,
          chronicleResult: '城內保密紀律大振，但鄰邦惱羞成怒切斷商旅往來 3 年！',
        },
      },
      {
        id: 'fake_blueprint_trap',
        label: '偷換假藍圖放歸，反坑鄰邦國庫',
        hint: '科學家／狂想家特解：科技 +10 · 繁榮 +8 · 無外交惡化',
        unlockCondition: { personalities: ['scientist', 'visionary'] },
        unlockBadge: '🔬 反間奇計',
        badgeTone: 'figure',
        effect: {
          stats: { tech: 10, prosperity: 8 },
          chronicleResult: '{specialist}塞給密探一份荒謬的永動機圖紙，把鄰邦工部耍得團團轉！',
        },
      },
    ],
  },
  {
    id: 'diplomacy_blockade_ultimatum',
    title: '外交危機：鄰邦艦隊封鎖咽喉航道',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 3,
    minYear: 55,
    actorCast: {
      preferredPersonalities: ['general', 'merchant', 'ruler'],
      fallbackLabel: '海防都督府',
    },
    chronicleTemplate:
      '史載：第{year}年，鄰邦戰船橫列海峽，宣布對{city}實施全面禁運，逼我讓出關稅主權！',
    choices: [
      {
        id: 'concede_port_dues',
        label: '暫讓關稅分成，優先打通航道',
        hint: '繁榮 -20 · 民心 -5 · 立即解除封鎖並改善外交',
        effect: {
          stats: { prosperity: -20, stability: 2 },
          citizenMoraleDelta: -5,
          clearBlockade: true,
          diplomacyShift: 'improve',
          chronicleResult: '商船重新駛入港灣，市民生活恢復如常，但朝野誓言他日必雪前恥。',
        },
      },
      {
        id: 'break_blockade_force',
        label: '武裝護航強行衝關！',
        hint: '55% 衝關大捷（解除封鎖＋武力 +10）｜45% 激化開戰（點亮烽火＋封鎖 5 年）',
        effect: {
          gamble: [
            {
              weight: 55,
              outcomeBadge: '護航突破',
              stats: { military: 10, prosperity: 12, stability: 5 },
              citizenMoraleDelta: 12,
              clearBlockade: true,
              chronicleResult: '我方護航艦隊衝破封鎖線，鄰邦被迫撤船，全城歡聲雷動！',
            },
            {
              weight: 45,
              outcomeBadge: '擦槍開戰',
              stats: { prosperity: -14, stability: -6 },
              citizenMoraleDelta: -8,
              diplomacyShift: 'hostile',
              applyBlockadeYears: 5,
              triggerBorderBeacon: true,
              chronicleResult: '海峽爆發激烈交火！鄰邦全面封鎖商路並調集主力，烽火再起！',
            },
          ],
          chronicleResult: '護航船隊揚帆直撲封鎖線…',
        },
      },
    ],
  },
  {
    id: 'diplomacy_cultural_friction',
    title: '外交危機：跨邦思潮與書冊爭議',
    category: 'negative',
    rarity: 'R',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minYear: 36,
    actorCast: {
      preferredPersonalities: ['philosopher', 'poet', 'revolutionary'],
      fallbackLabel: '太學論壇',
    },
    chronicleTemplate:
      '史載：第{year}年，{city}流傳的諷刺詩集傳到鄰邦朝堂，鄰邦氣急敗壞抗議我方「輸出動亂思想」！',
    choices: [
      {
        id: 'host_cultural_fair',
        label: '大方邀請兩邦文人合辦論壇',
        hint: '繁榮 -10 · 科技 +8 · 民心 +8 · 外交改善',
        effect: {
          stats: { prosperity: -10, tech: 8, stability: 3 },
          citizenMoraleDelta: 8,
          diplomacyShift: 'improve',
          chronicleResult: '論壇上兩邦學者把酒言歡，反倒成了流芳百世的文化佳話！',
        },
      },
      {
        id: 'ban_foreign_books',
        label: '順勢嚴管書坊、查禁外邦異說',
        hint: '安定 +5 · 民心 -10 · 科技研發略滯 · 外交略惡化',
        effect: {
          stats: { stability: 5 },
          citizenMoraleDelta: -10,
          techProgressPenalty: 8,
          diplomacyShift: 'worsen',
          chronicleResult: '市面一時安靜無聲，但書生與市民對高壓管制頗有怨言。',
        },
      },
    ],
  },
  {
    id: 'diplomacy_border_skirmish',
    title: '外交危機：邊界要隘擦槍走火',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 1,
    minYear: 24,
    actorCast: {
      preferredPersonalities: ['general', 'ruler'],
      fallbackLabel: '戍邊營',
    },
    chronicleTemplate:
      '史載：第{year}年，{city}邊哨與鄰邦巡邏隊在礦脈高地爆發流血衝突，雙方大軍都在邊境虎視眈眈！',
    choices: [
      {
        id: 'demarcate_peace_border',
        label: '雙方各退十里，立碑劃界議和',
        hint: '武力 -5 · 安定 +4 · 民心 +6 · 外交大幅改善',
        effect: {
          stats: { military: -5, stability: 4 },
          citizenMoraleDelta: 6,
          diplomacyShift: 'improve',
          chronicleResult: '界碑落成、邊民重歸耕牧，一場大戰消弭於無形。',
        },
      },
      {
        id: 'seize_highland',
        label: '趁勢奪下礦脈高地，寸土不讓！',
        hint: '武力 +8 · 繁榮 +14 · 外交轉敵對並點亮 4 年烽火預警',
        effect: {
          stats: { military: 8, prosperity: 14, stability: -3 },
          diplomacyShift: 'hostile',
          triggerBorderBeacon: true,
          chronicleResult: '高地插上{city}旗幟！但鄰邦誓言雪恥，報復大軍正在集結！',
        },
      },
    ],
  },
];

export const DOMESTIC_UNREST_EVENTS: EventDef[] = [
  {
    id: 'unrest_grand_petition',
    title: '內憂危機：萬民攔駕遞交陳情書',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 1,
    minYear: 18,
    actorCast: {
      preferredPersonalities: ['ruler', 'philosopher', 'medical'],
      fallbackLabel: '城政議事堂',
    },
    chronicleTemplate:
      '史載：第{year}年，{city}民怨沸騰，數百街坊手舉陳情書堵滿主街，高呼「輕徭薄賦、傾聽民聲」！',
    choices: [
      {
        id: 'grant_tax_relief',
        label: '減免賦稅、開庫安撫百姓',
        hint: '繁榮 -18 · 民心 +22 · 安定 +6 · 結束罷市',
        effect: {
          stats: { prosperity: -18, stability: 6 },
          citizenMoraleDelta: 22,
          citizenStrikeYears: 0,
          chronicleResult: '街頭抗議化作歡呼，店鋪重新開張，民心大幅回溫！',
        },
      },
      {
        id: 'disperse_petitioners',
        label: '派兵清場，絕不開街頭要脅先例',
        hint: '安定 +3 · 民心 -14 · 人口 -35 · 觸發街坊罷市 3 年',
        effect: {
          stats: { stability: 3, prosperity: -8 },
          citizenMoraleDelta: -14,
          citizenPopDelta: -35,
          citizenStrikeYears: 3,
          chronicleResult: '廣場雖被清空，但人心盡失，大批流民連夜攜家帶眷離去…',
        },
      },
      {
        id: 'civic_dialogue_accord',
        label: '親赴街頭傾聽民瘼，共定和解方案',
        hint: '哲人／醫家特解：僅繁榮 -8 · 民心 +24 · 安定 +8',
        unlockCondition: { personalities: ['philosopher', 'medical'] },
        unlockBadge: '🩺 仁心安民',
        badgeTone: 'figure',
        effect: {
          stats: { prosperity: -8, stability: 8 },
          citizenMoraleDelta: 24,
          citizenStrikeYears: 0,
          chronicleResult: '{specialist}赤誠安撫百姓，和平化解衝突並贏得滿城讚譽！',
        },
      },
    ],
  },
  {
    id: 'unrest_bread_riot',
    title: '內憂危機：糧價飛漲與街坊搶米潮',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 1,
    minYear: 20,
    actorCast: {
      preferredPersonalities: ['merchant', 'ruler', 'medical'],
      fallbackLabel: '市集糧倉',
    },
    chronicleTemplate:
      '史載：第{year}年，城內物價飆升、糧鋪大排長龍，焦躁的百姓推倒米攤，{city}爆發街頭搶糧風波！',
    choices: [
      {
        id: 'subsidize_grain',
        label: '動用國庫平抑糧價、發放救濟',
        hint: '繁榮 -20 · 民心 +20 · 人口 +15 · 安定 +5',
        effect: {
          stats: { prosperity: -20, stability: 5 },
          citizenMoraleDelta: 20,
          citizenPopDelta: 15,
          citizenStrikeYears: 0,
          chronicleResult: '官價平糧迅速穩住市集，百姓扶老攜幼領米，怨氣一掃而空！',
        },
      },
      {
        id: 'martial_ration_crackdown',
        label: '宣布宵禁嚴懲鬧事者，保住國庫',
        hint: '民心 -14 · 安定 -5 · 人口 -30 · 罷市 3 年',
        effect: {
          stats: { stability: -5 },
          citizenMoraleDelta: -14,
          citizenPopDelta: -30,
          citizenStrikeYears: 3,
          chronicleResult: '街頭重歸死寂，但黑市糧價翻倍，市井怨聲越積越深。',
        },
      },
      {
        id: 'granary_policy_rescue',
        label: '立即開啟《公倉統籌配給》常平倉！',
        hint: '國策特解：免花國庫 · 民心 +24 · 安定 +8',
        unlockCondition: { policies: ['public_granary_ration'] },
        unlockBadge: '🏯 常平倉護民',
        badgeTone: 'policy',
        effect: {
          stats: { stability: 8 },
          citizenMoraleDelta: 24,
          citizenPopDelta: 20,
          citizenStrikeYears: 0,
          chronicleResult: '百年常平倉應聲開門放糧，一場饑荒騷動瞬間化為德政佳話！',
        },
      },
    ],
  },
  {
    id: 'unrest_guild_general_strike',
    title: '內憂危機：工匠與商行聯合總罷工',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minYear: 32,
    actorCast: {
      preferredPersonalities: ['merchant', 'revolutionary', 'scientist'],
      fallbackLabel: '百工行會',
    },
    chronicleTemplate:
      '史載：第{year}年，不滿長期超時勞役與重稅，{city}工坊匠人與市集行商宣布無限期總罷工，煙囪與茶肆全數停擺！',
    choices: [
      {
        id: 'sign_guild_concession',
        label: '簽署讓利協議，保障工匠待遇',
        hint: '繁榮 -16 · 民心 +24 · 安定 +5 · 立即復工',
        effect: {
          stats: { prosperity: -16, stability: 5 },
          citizenMoraleDelta: 24,
          citizenStrikeYears: 0,
          chronicleResult: '工坊重新轟鳴，匠人幹勁反增，市集迅速恢復繁華！',
        },
      },
      {
        id: 'force_back_to_work',
        label: '強制徵用工坊、嚴懲罷工領袖',
        hint: '短期保繁榮 · 但民心 -16 · 安定 -8 · 人口 -30 · 罷市 4 年',
        effect: {
          stats: { stability: -8, military: 3 },
          citizenMoraleDelta: -16,
          citizenPopDelta: -30,
          citizenStrikeYears: 4,
          chronicleResult: '工匠被迫復工卻全面怠工，大批巧匠悄悄出走鄰邦！',
        },
      },
      {
        id: 'labor_law_shield',
        label: '依《八小時工時與社保》啟動勞資調解',
        hint: '國策特解：免費和平復工 · 民心 +22 · 科技 +6',
        unlockCondition: { policies: ['eight_hour_labor_law'] },
        unlockBadge: '⚙️ 社保調解',
        badgeTone: 'policy',
        effect: {
          stats: { tech: 6, stability: 6 },
          citizenMoraleDelta: 22,
          citizenStrikeYears: 0,
          chronicleResult: '勞資雙方依法簽署新約，不僅迅速復工還激發工坊技術改良！',
        },
      },
    ],
  },
  {
    id: 'unrest_recall_elected_leader',
    title: '內憂危機：市民聯署發動罷免公投',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minYear: 30,
    actorCast: {
      preferredPersonalities: ['ruler', 'philosopher', 'revolutionary'],
      fallbackLabel: '公民議會',
    },
    chronicleTemplate:
      '史載：第{year}年，因近歲民生艱困，{city}街坊萬人連署，要求即刻罷免現任民選領袖【{actorA}】以謝天下！',
    choices: [
      {
        id: 'accept_recall',
        label: '尊重民意，依規罷免並靜候改選',
        hint: '卸任現任民選領袖 · 民心 +24 · 安定 +7 · 解除罷市',
        effect: {
          stats: { stability: 7 },
          clearElectedLeader: true,
          citizenMoraleDelta: 24,
          citizenStrikeYears: 0,
          chronicleResult: '和平交權贏得市民敬重，怒潮平息，街坊讚嘆制度仍有糾錯之力！',
        },
      },
      {
        id: 'shield_leader',
        label: '否決罷免案，力挺現任領袖續任',
        hint: '保住領袖加成 · 但民心 -18 · 安定 -8 · 罷市 3 年',
        effect: {
          stats: { stability: -8 },
          citizenMoraleDelta: -18,
          citizenStrikeYears: 3,
          chronicleResult: '強保領袖引爆更大憤怒，茶館裡罵聲四起、街坊接連罷市！',
        },
      },
    ],
  },
  {
    id: 'unrest_repeal_harsh_law',
    title: '內憂危機：全城抗稅怒喊廢除苛政',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minYear: 28,
    actorCast: {
      preferredPersonalities: ['ruler', 'merchant', 'revolutionary'],
      fallbackLabel: '市井商會',
    },
    chronicleTemplate:
      '史載：第{year}年，長期專賣與管制令百姓喘不過氣，各坊代表齊聚官署前，強烈要求廢除擾民苛政！',
    choices: [
      {
        id: 'repeal_harsh_now',
        label: '順應民情，廢除擾民專賣／鎖國舊法',
        hint: '廢除一條苛政國策 · 民心 +26 · 安定 +8 · 解除罷市',
        effect: {
          stats: { stability: 8 },
          repealAnyEntrenched: ['salt_iron_monopoly', 'strict_sea_ban', 'tariff_protection_wall'],
          citizenMoraleDelta: 26,
          citizenStrikeYears: 0,
          chronicleResult: '官府當眾焚毀苛稅木牌，萬民歡呼，市集立刻恢復生機！',
        },
      },
      {
        id: 'enforce_tax_collectors',
        label: '加派稅吏強徵，維持國庫收入',
        hint: '繁榮 +14 · 但民心 -18 · 安定 -10 · 人口 -35',
        effect: {
          stats: { prosperity: 14, stability: -10 },
          citizenMoraleDelta: -18,
          citizenPopDelta: -35,
          citizenStrikeYears: 3,
          chronicleResult: '國庫勉強進帳，但官逼民反的火種已徹底點燃…',
        },
      },
    ],
  },
  {
    id: 'unrest_civic_uprising',
    title: '內憂危機：怒潮沸騰・街坊民變逼宮',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minYear: 35,
    actorCast: {
      preferredPersonalities: ['revolutionary', 'ruler', 'general'],
      fallbackLabel: '起義市民代表',
    },
    chronicleTemplate:
      '史載：第{year}年，{city}民心徹底決堤！數千百姓手持農具與旗幟包圍官署，揚言若不改革便自行接管城政！',
    choices: [
      {
        id: 'sign_civic_charter',
        label: '頒布讓利憲章、轉向共和平息民變',
        hint: '政體轉為共和制 · 繁榮 -18 · 民心 +30 · 安定 +10',
        effect: {
          stats: { prosperity: -18, stability: 10 },
          setRegime: 'republic',
          citizenMoraleDelta: 30,
          citizenStrikeYears: 0,
          chronicleResult: '城門打開、憲章高懸，一場流血革命奇蹟般轉化為和平憲政！',
        },
      },
      {
        id: 'crush_uprising',
        label: '調動城防軍鐵腕平亂！',
        hint: '55% 勉強鎮壓（人口 -55、民心 -14、戰火創傷）｜45% 兵變導致國家分裂！',
        effect: {
          gamble: [
            {
              weight: 55,
              outcomeBadge: '血腥平亂',
              stats: { stability: 4, military: -8, prosperity: -14 },
              citizenPopDelta: -55,
              citizenMoraleDelta: -14,
              applyScar: { id: 'war_ravaged', years: 5 },
              chronicleResult: '街壘被強行推平，政權暫保但全城元氣大傷、瘡痍滿目！',
            },
            {
              weight: 45,
              outcomeBadge: '城邦分裂',
              stats: { stability: -12, prosperity: -22 },
              setRegime: 'divided',
              citizenPopDelta: -60,
              citizenMoraleDelta: -16,
              applyScar: { id: 'war_ravaged', years: 6 },
              chronicleResult: '部分駐軍臨陣倒戈，紙島陷入南北割據的混亂內戰！',
            },
          ],
          chronicleResult: '官署廣場火光沖天，軍民對峙一觸即發…',
        },
      },
    ],
  },
];

export const ALL_CRISIS_EVENTS: EventDef[] = [
  ...DIPLOMATIC_CRISIS_EVENTS,
  ...DOMESTIC_UNREST_EVENTS,
];

export const CRISIS_EVENT_MAP: Record<string, EventDef> = Object.fromEntries(
  ALL_CRISIS_EVENTS.map((e) => [e.id, e]),
);
