import type { EventDef } from '../engine/types';

export const PEACEFUL_INSTIGATOR_BAN: string[] = [
  'gandhi',
  'confucius',
  'laozi',
  'lincoln',
  'nightingale',
  'fleming',
  'shennong',
  'hua_tuo',
  'mozi',
  'einstein',
  'curie',
  'turing',
  'su_shi',
  'li_bai',
  'yang_guifei',
  'joan_of_arc',
  'lorenzo_medici',
  'zhuge_liang',
];

export const CHAOS_INTRIGUE_EVENTS: EventDef[] = [
  // 1. Hongmen Poison Banquet (High-Resentment Rival Assassination Gamble!)
  {
    id: 'hongmen_poison_banquet',
    title: '鴻門毒酒・暗夜殺機！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    repeatable: true,
    minYear: 10,
    requireAnyRival: { minStrength: 55, requireInstigatorTag: true },
    actorCast: { forbiddenFigureIds: PEACEFUL_INSTIGATOR_BAN },
    chronicleTemplate:
      '史載：{year}年，{actorA}忽然於{city}大擺盛宴邀宿敵{actorB}共飲和解酒！席間杯影晃動、帳後甲士隱隱拔刀——這杯敬酒，分明藏著見血封喉的劇毒！',
    choices: [
      {
        id: 'gamble_counter_ambush',
        label: '將計就計・讓 {actorB} 暗藏匕首賭命反殺！',
        hint: '🎲 45% 奇蹟反殺（反斬 {actorA}・武力 +18・安定 +6） / 55% 毒發暴斃（{actorB} 當場遇害・安定 -16・附【🗡️ 派系猜忌】）',
        effect: {
          chronicleResult: '宴席刀光一閃！',
          gamble: [
            {
              weight: 45,
              outcomeBadge: '⚔️ 奇蹟反殺！',
              stats: { military: 18, stability: 6 },
              killActorRole: 'primary',
              killDeathCause: '設鴻門宴反遭宿敵當場反殺',
              chronicleResult: '{actorB}早有防備，一掌拍飛毒杯並反手拔劍斬殺{actorA}，滿座震驚！',
            },
            {
              weight: 55,
              outcomeBadge: '☠️ 毒發暴斃',
              stats: { stability: -16, prosperity: -10 },
              killActorRole: 'secondary',
              killDeathCause: '飲下鴻門毒酒暴斃',
              applyScar: { id: 'factional_paranoia' },
              chronicleResult: '毒酒入喉瞬時發作，{actorB}口吐鮮血倒於席間，全城陷入猜忌陰影！',
            },
          ],
        },
      },
      {
        id: 'smash_cup_escape',
        label: '砸杯翻桌・帶護衛強行殺出重圍！',
        hint: '保住兩人性命，但街頭混戰毀建築 1 座、繁榮 -14、安定 -14、附加創傷【🔥 戰火瘡痍】',
        effect: {
          stats: { prosperity: -14, stability: -14, military: 6 },
          destroyAnyBuildingCount: 1,
          applyScar: { id: 'war_ravaged' },
          chronicleResult: '火把掀翻酒席引燃半條街，{actorB}趁亂突圍逃生，但城內已滿目瘡痍！',
        },
      },
      {
        id: 'silver_needle_expose',
        label: '暗請 {specialist} 以銀針驗毒，當場拆穿陰謀！',
        hint: '零死傷反將一軍！科技 +16、安定 +14、{actorA} 威信掃地',
        unlockBadge: '🧪 華佗 / 神農 / 居禮夫人 / 佛萊明 專屬',
        unlockCondition: { figureIds: ['hua_tuo', 'curie', 'fleming', 'shennong'] },
        badgeTone: 'figure',
        effect: {
          stats: { tech: 16, stability: 14 },
          chronicleResult: '{specialist}一根銀針插進酒壺瞬間變黑，{actorA}當場社死落荒而逃！',
        },
      },
    ],
  },

  // 2. Unavoidable Street Assassin (True Black Swan with Lethal Variance!)
  {
    id: 'unavoidable_street_assassin',
    title: '街頭死士・無預警行刺！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    unavoidable: true,
    repeatable: true,
    minYear: 14,
    maxStability: 58,
    requireAnyRival: { minStrength: 68, requireInstigatorTag: true },
    actorCast: { forbiddenFigureIds: PEACEFUL_INSTIGATOR_BAN },
    chronicleTemplate:
      '史載：{year}年，{city}夜霧瀰漫，一道黑影自屋簷飛身躍下，懷揣利刃直取正在巡街的{actorB}！宿敵{actorA}暗中豢養的死士終於出手，根本無人來得及預警！',
    choices: [
      {
        id: 'face_street_assassin',
        label: '（無力回天）屏息目睹暗殺瞬間……',
        hint: '無法阻止！🎲 65% {actorB} 當場遇刺身亡（安定 -16・附【🗡️ 派系猜忌】） / 35% 護衛拼死擋刀驚險生還（安定 -8・武力 +8）',
        effect: {
          chronicleResult: '寒光劃破長街！',
          gamble: [
            {
              weight: 65,
              outcomeBadge: '🗡️ 遇刺身亡',
              stats: { stability: -16, prosperity: -12 },
              killActorRole: 'secondary',
              killDeathCause: '遭宿敵死士於長街暗殺身亡',
              applyScar: { id: 'factional_paranoia' },
              chronicleResult: '利刃穿心而過，一代名流{actorB}倒臥石板路，全城嘩然震盪！',
            },
            {
              weight: 35,
              outcomeBadge: '🛡️ 險象環生',
              stats: { stability: -8, military: 8 },
              chronicleResult: '千鈞一髮之際護衛挺身擋下致命一擊，{actorB}僅受輕傷大難不死！',
            },
          ],
        },
      },
    ],
  },

  // 3. Guillotine Terror Purge (Robespierre / Autocrat Public Execution!)
  {
    id: 'guillotine_terror_purge',
    title: '革命斷頭台・廣場大清洗！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    repeatable: true,
    minYear: 16,
    minLivingPop: 2,
    requirePersonalityPair: [
      ['revolutionary', 'ambitious'],
      ['ruler', 'merchant', 'poet', 'philosopher', 'hedonist'],
    ],
    actorCast: { forbiddenFigureIds: PEACEFUL_INSTIGATOR_BAN },
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}中央廣場高架斷頭台，怒指{actorB}「腐化墮落、心懷異志」，當眾宣判午時三刻斬首示眾，圍觀群眾群情激憤！',
    choices: [
      {
        id: 'allow_guillotine',
        label: '冷血放任・任其斬首以震懾反對派',
        hint: '{actorB} 當場上斷頭台退場！武力 +14、安定 -12、附加創傷【🗡️ 派系猜忌】',
        effect: {
          stats: { military: 14, stability: -12 },
          killActorRole: 'secondary',
          killDeathCause: '於廣場大清洗遭斷頭台處決',
          applyScar: { id: 'factional_paranoia' },
          chronicleResult: '鍘刀轟然落下，{actorB}人頭落地，廣場鴉雀無聲，人人自危！',
        },
      },
      {
        id: 'gamble_raid_scaffold',
        label: '派義士劫法場救下 {actorB}！',
        hint: '🎲 50% 劫場成功（救回並反將 {actorA} 流放！） / 50% 劫獄大失敗（兩人同歸於盡＋毀建築 1 座・安定 -22！）',
        effect: {
          chronicleResult: '法場瞬間火光四起！',
          gamble: [
            {
              weight: 50,
              outcomeBadge: '🔥 劫場成功！',
              stats: { stability: 6, prosperity: -10 },
              killActorRole: 'primary',
              killDeathCause: '發動大清洗反遭義士劫場推翻流放',
              chronicleResult: '義士煙霧彈突襲斬斷枷鎖救出{actorB}，群眾反把{actorA}扭送流放！',
            },
            {
              weight: 50,
              outcomeBadge: '💀 劫場血崩！',
              stats: { stability: -22, prosperity: -18 },
              destroyAnyBuildingCount: 1,
              killActorRole: 'both',
              killDeathCause: '於廣場劫法場亂戰中同歸於盡',
              applyScar: { id: 'war_ravaged' },
              chronicleResult: '營救演變成街頭大屠殺！{actorA}與{actorB}雙雙殞命於斷頭台火海！',
            },
          ],
        },
      },
      {
        id: 'bribe_executioner',
        label: '重金賄賂行刑官偷龍轉鳳保命',
        hint: '保住兩人性命，但國庫大出血：繁榮 -38、安定 -8、人口 -25',
        effect: {
          stats: { prosperity: -38, stability: -8 },
          citizenPopDelta: -25,
          chronicleResult: '靠著整車金銀打點，劊子手故意卡住刀軌放人，但公庫徹底掏空！',
        },
      },
    ],
  },

  // 4. Mad Science Lab Explosion (3-Way High-Variance Miracle or Scientist Death!)
  {
    id: 'mad_science_explosion',
    title: '瘋狂實驗・反應爐失控大爆炸！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    repeatable: true,
    minYear: 12,
    requiredPersonalities: ['scientist', 'visionary'],
    actorCast: {
      preferredFigureIds: ['einstein', 'curie', 'tesla', 'musk', 'da_vinci', 'newton', 'turing', 'watt'],
    },
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}秘密工坊把實驗裝置功率硬催到紅線以上，電弧噼啪作響、整棟屋頂開始冒出詭異藍光！助手嚇得大喊快跑，{actorA}卻狂笑：「就差臨門一腳了！」',
    choices: [
      {
        id: 'gamble_overclock_lab',
        label: '豁出去了！全力超頻硬催到底！',
        hint: '🎲 30% 奇蹟突破（當前科技 +35%・科技 +32） / 45% 炸毀半條街（毀 2 建築・繁榮 -24・附【🏚️ 斷垣殘壁】） / 25% 科學家殉職炸飛！',
        effect: {
          chronicleResult: '刺眼強光吞沒工坊！',
          gamble: [
            {
              weight: 30,
              outcomeBadge: '⚡ 奇蹟突破！',
              stats: { tech: 32, prosperity: 12 },
              activeTechBoost: 35,
              addCivTag: 'visionary',
              chronicleResult: '驚天奇蹟！{actorA}竟然真的抓住了跨時代物理奧秘，當前研發進度暴衝 +35%！',
            },
            {
              weight: 45,
              outcomeBadge: '💥 炸毀半條街',
              stats: { prosperity: -24, stability: -14, tech: 6 },
              destroyAnyBuildingCount: 2,
              applyScar: { id: 'quake_ruins' },
              chronicleResult: '轟隆巨響震碎全城窗戶！{actorA}滿臉焦黑爬出瓦礫，旁邊兩棟屋舍已成平地！',
            },
            {
              weight: 25,
              outcomeBadge: '☢️ 實驗殉職！',
              stats: { tech: 18, stability: -16, prosperity: -16 },
              destroyAnyBuildingCount: 2,
              killActorRole: 'primary',
              killDeathCause: '瘋狂超頻實驗大爆炸當場殉職',
              applyScar: { id: 'quake_ruins' },
              chronicleResult: '一朵小型蘑菇雲升上紙島！{actorA}壯烈殉職化為傳說，僅留下半本焦黑筆記！',
            },
          ],
        },
      },
      {
        id: 'emergency_cutoff',
        label: '立刻拉閘斷電・保命止損',
        hint: '無人傷亡，但實驗報廢：繁榮 -14、安定 -8、研發進度倒退 10%',
        effect: {
          stats: { prosperity: -14, stability: -8 },
          techProgressPenalty: 10,
          chronicleResult: '及時扯斷總閘，保住了整條街，但數年實驗心血付諸東流！',
        },
      },
    ],
  },

  // 5. Tulip & Leverage Financial Bubble Crash (Merchant Absconding!)
  {
    id: 'merchant_bubble_crash',
    title: '鬱金香與槓桿・金融泡沫大崩盤！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minProsperity: 85,
    requiredPersonalities: ['merchant', 'hedonist'],
    chronicleTemplate:
      '史載：{year}年，{actorA}在{city}發行「十倍槓桿未來期貨」，連賣菜大媽都押上房契炒作！今日開盤忽傳資金鏈斷裂，交易所瞬間爆發世紀踩踏擠兌！',
    choices: [
      {
        id: 'gamble_print_bailout',
        label: '豪賭印鈔救市・試圖製造奇蹟反彈！',
        hint: '🎲 35% 奇蹟軟著陸（繁榮 +24・安定 +6） / 65% 徹底崩盤（繁榮 -45・安定 -18・附【📉 信用崩盤】＋{actorA} 連夜捲款潛逃！）',
        effect: {
          chronicleResult: '救市熱錢湧入交易所！',
          gamble: [
            {
              weight: 35,
              outcomeBadge: '📈 奇蹟反彈！',
              stats: { prosperity: 24, stability: 6 },
              chronicleResult: '市場信心奇蹟回穩，{actorA}反手大賺一筆被散戶封為股神！',
            },
            {
              weight: 65,
              outcomeBadge: '💸 捲款潛逃！',
              stats: { prosperity: -45, stability: -18 },
              citizenPopDelta: -45,
              killActorRole: 'primary',
              killDeathCause: '引爆世紀金融泡沫後連夜捲款潛逃',
              applyScar: { id: 'credit_collapse' },
              chronicleResult: '泡沫徹底炸裂！繁榮腰斬、全城哀嚎，{actorA}竟趁亂扛著金箱划船跑路了！',
            },
          ],
        },
      },
      {
        id: 'liquidate_market',
        label: '壯士斷腕・直接宣布破產清算',
        hint: '繁榮 -28、安定 -10、人口 -35、附加創傷【📉 信用崩盤】',
        effect: {
          stats: { prosperity: -28, stability: -10 },
          citizenPopDelta: -35,
          applyScar: { id: 'credit_collapse' },
          chronicleResult: '當局果斷凍結交易清算爛帳，雖止住更大崩盤，市集已門可羅雀。',
        },
      },
    ],
  },

  // 6. Scandalous Cross-Era Elopement!
  {
    id: 'scandalous_elopement',
    title: '月下私奔・曠世桃色緋聞！',
    category: 'emergent',
    rarity: 'SR',
    repeatable: true,
    minYear: 12,
    minLivingPop: 3,
    requirePersonalityPair: [
      ['poet', 'hedonist', 'visionary'],
      ['ruler', 'scientist', 'merchant', 'poet', 'hedonist', 'general'],
    ],
    chronicleTemplate:
      '史載：{year}年，滿城八卦一夜炸鍋！{actorA}與{actorB}竟然被巡夜市民撞見提著行李在港口深情告白，揚言拋棄俗世功名、連夜乘舟私奔浪跡天涯！',
    choices: [
      {
        id: 'bless_elopement',
        label: '含淚祝福・成就這段跨世代曠世奇緣！',
        hint: '{actorA} 與 {actorB} 攜手私奔退場（各留遺產）！繁榮 +22、民風→詩意',
        effect: {
          stats: { prosperity: 22, stability: 4 },
          addCivTag: 'poetic',
          killActorRole: 'both',
          killDeathCause: '與紅顏知己月下私奔浪跡天涯',
          chronicleResult: '小船迎著月光遠去，說書人把這段緋聞編成百回小說，帶動全城文創爆賣！',
        },
      },
      {
        id: 'gamble_intercept_port',
        label: '急派官差封鎖港口・把兩人抓回上班！',
        hint: '🎲 55% 強行押回（保住人才但兩人反目成宿敵・安定 -12） / 45% 攔截失敗（連官船都被開走・繁榮 -18・兩人照樣私奔！）',
        effect: {
          chronicleResult: '港口響起追捕哨聲！',
          gamble: [
            {
              weight: 55,
              outcomeBadge: '🚨 強行押回',
              stats: { stability: -12 },
              setRelationType: 'rival',
              chronicleResult: '官差硬是把兩人架回城裡加班，結果兩人互怪對方洩密當場翻臉成宿敵！',
            },
            {
              weight: 45,
              outcomeBadge: '⛵ 連船拐跑！',
              stats: { prosperity: -18, stability: -8 },
              killActorRole: 'both',
              killDeathCause: '開走官船私奔海外下落不明',
              chronicleResult: '兩人不只躲過封鎖，還順手把官府快船開走了，留下岸上捕快傻眼！',
            },
          ],
        },
      },
    ],
  },

  // 7. Tavern Rival Truce (Wild Positive/Chaotic Reversal!)
  {
    id: 'tavern_rival_truce',
    title: '酒館買醉・宿敵世紀大和解！',
    category: 'emergent',
    rarity: 'SR',
    repeatable: true,
    minYear: 10,
    requireAnyRival: { minStrength: 55 },
    chronicleTemplate:
      '史載：{year}年，水火不容的{actorA}與{actorB}竟然在雨夜酒館撞個正著！沒等旁人勸架，兩人居然各自灌了三大壇烈酒，抱頭痛哭互吐苦水！',
    choices: [
      {
        id: 'let_them_drink',
        label: '老闆再上十壇！讓他們喝成拜把兄弟！',
        hint: '宿敵化解轉為【盟友】！科技 +18、繁榮 +18、安定 +14',
        effect: {
          stats: { tech: 18, prosperity: 18, stability: 14 },
          setRelationType: 'ally',
          chronicleResult: '天亮時兩人勾肩搭背走出酒館，一朝泯恩仇，全城士氣大振！',
        },
      },
      {
        id: 'gamble_steal_secrets',
        label: '趁醉派史官在桌底偷記兩人絕密靈感！',
        hint: '🎲 50% 偷錄成功（科技 +30・武力 +12） / 50% 被抓包砸店（毀建築 1 座・安定 -14・仇恨更深）',
        effect: {
          chronicleResult: '史官屏息躲在酒桌下狂抄！',
          gamble: [
            {
              weight: 50,
              outcomeBadge: '📜 秘辛入手！',
              stats: { tech: 30, military: 12 },
              chronicleResult: '兩人醉話全是跨世代兵法與黑科技，史官抄得手軟大豐收！',
            },
            {
              weight: 50,
              outcomeBadge: '💥 掀桌砸店！',
              stats: { stability: -14, prosperity: -14 },
              destroyAnyBuildingCount: 1,
              chronicleResult: '史官打噴嚏露餡！兩位宿敵以為對方派暗探，直接聯手把整間酒館拆了！',
            },
          ],
        },
      },
    ],
  },

  // 8. Golden Age Corruption (Anti-Snowball Rot!)
  {
    id: 'golden_age_corruption',
    title: '盛世腐化・權臣貪墨大案！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minProsperity: 115,
    minStability: 70,
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，{city}太平日久、國庫盈餘，卻爆出驚天貪墨醜聞！大批官倉糧餉被層層中飽私囊，權貴府邸奢華無度，市井百姓怒罵「朱門酒肉臭」！',
    choices: [
      {
        id: 'iron_anti_corruption',
        label: '鐵腕抄家肅貪・寧可傷筋動骨也要徹查！',
        hint: '繁榮 -25、安定 -10、驅散奢靡、附加創傷【🗡️ 派系猜忌】（止住長期腐敗）',
        effect: {
          stats: { prosperity: -25, stability: -10 },
          removeCivTag: 'decadent',
          applyScar: { id: 'factional_paranoia' },
          chronicleResult: '抄家車隊連排三條街，貪官落馬雖振綱紀，官場卻陷入風聲鶴唳！',
        },
      },
      {
        id: 'turn_blind_eye',
        label: '睜隻眼閉隻眼・默許權貴花錢帶動消費',
        hint: '繁榮 +15，但民風墮落→奢靡、安定 -16、市民外逃 -35 人',
        effect: {
          stats: { prosperity: 15, stability: -16 },
          addCivTag: 'decadent',
          citizenPopDelta: -35,
          chronicleResult: '酒池肉林換來虛假繁華，實幹百姓心寒離去，盛世根基開始蛀空！',
        },
      },
      {
        id: 'gamble_secret_auditor',
        label: '密派欽差微服暗查・順藤摸瓜一網打盡！',
        hint: '🎲 50% 抄回巨額贓銀（繁榮 +30・安定 +10） / 50% 欽差遭滅口（城內隨機 1 位名人遇害・安定 -20！）',
        effect: {
          chronicleResult: '欽差夜探官倉帳房！',
          gamble: [
            {
              weight: 50,
              outcomeBadge: '💰 贓銀充公！',
              stats: { prosperity: 30, stability: 10 },
              removeCivTag: 'decadent',
              chronicleResult: '一舉抄出黑帳與秘庫，贓銀全數歸公，百姓拍手叫好！',
            },
            {
              weight: 50,
              outcomeBadge: '🩸 欽差遇害！',
              stats: { stability: -20, prosperity: -16 },
              killActorRole: 'random',
              killDeathCause: '暗查盛世貪墨大案遭權貴滅口',
              applyScar: { id: 'factional_paranoia' },
              chronicleResult: '官倉深夜起火滅證，竟連前去查案的名賢也慘遭滅口！',
            },
          ],
        },
      },
    ],
  },

  // 9. Aging Tyrant Paranoia (Long-Reigning Ruler Turns Ruthless!)
  {
    id: 'aging_tyrant_paranoia',
    title: '晚年昏君・多疑誅殺功臣！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    repeatable: true,
    requiredRegime: 'monarchy',
    requireAgingRuler: { minTenure: 20, minAge: 55 },
    actorCast: { forbiddenFigureIds: ['lincoln', 'gandhi', 'lorenzo_medici'] },
    chronicleTemplate:
      '史載：{year}年，在位多年的{actorA}漸生暮年猜忌，聽信讒言深信功高震主的{actorB}意圖謀反，半夜急召侍衛賜下三尺白綾！',
    choices: [
      {
        id: 'execute_loyal_minister',
        label: '君要臣死・含淚處死 {actorB} 保皇權',
        hint: '{actorB} 遭暴君誅殺退場！武力 +10、安定 -14、附加創傷【🗡️ 派系猜忌】',
        effect: {
          stats: { military: 10, stability: -14 },
          killActorRole: 'secondary',
          killDeathCause: '遭晚年多疑昏君羅織罪名誅殺',
          applyScar: { id: 'factional_paranoia' },
          chronicleResult: '一代功臣{actorB}冤死殿前，滿朝文武噤若寒蟬，民心驟冷！',
        },
      },
      {
        id: 'gamble_palace_coup',
        label: '聯合朝臣發動宮廷兵變・廢黜昏君 {actorA}！',
        hint: '🎲 55% 兵變成功（廢黜 {actorA}・政體→共和體制・安定 -8） / 45% 兵變敗露（{actorB} 遭斬＋毀建築 1 座・安定 -22！）',
        effect: {
          chronicleResult: '禁軍深夜包圍紫宸殿！',
          gamble: [
            {
              weight: 55,
              outcomeBadge: '👑 廢昏立新！',
              stats: { stability: -8, tech: 10 },
              setRegime: 'republic',
              killActorRole: 'primary',
              killDeathCause: '晚年昏庸遭朝臣兵變廢黜',
              chronicleResult: '朝臣宣讀廢帝詔書迫使{actorA}退位，紙島改行共和議會制！',
            },
            {
              weight: 45,
              outcomeBadge: '🔥 兵變血敗！',
              stats: { stability: -22, prosperity: -16 },
              destroyAnyBuildingCount: 1,
              killActorRole: 'secondary',
              killDeathCause: '發動宮廷兵變失敗遭株連處死',
              applyScar: { id: 'factional_paranoia' },
              chronicleResult: '內線告密致兵變慘敗，宮門燃起大火，{actorB}壯烈成仁！',
            },
          ],
        },
      },
      {
        id: 'smuggle_minister_away',
        label: '連夜打點出城密道・護送 {actorB} 流亡',
        hint: '{actorB} 流亡退場（保住體面無血洗），繁榮 -18、安定 -8',
        effect: {
          stats: { prosperity: -18, stability: -8 },
          killActorRole: 'secondary',
          killDeathCause: '避昏君猜忌連夜流亡海外',
          chronicleResult: '{actorB}化裝漁夫連夜泛舟遠遁，雖保一命，城中痛失棟樑！',
        },
      },
    ],
  },

  // 10. Luddite Machine Smash (Tech Backlash!)
  {
    id: 'luddite_machine_smash',
    title: '工業狂潮・盧德派砸機暴動！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 3,
    minTech: 130,
    requireWorkshop: true,
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，{city}工坊新機轟鳴日夜不停，大批失業手工匠人高舉鐵錘衝進廠區，怒吼「鐵怪物搶了我們飯碗，砸爛它們！」',
    choices: [
      {
        id: 'gamble_crush_luddites',
        label: '派兵強硬鎮壓・誓死保衛工坊機器！',
        hint: '🎲 50% 成功保廠（科技 +10・安定 -16・人口 -45） / 50% 暴民縱火燒廠（毀建築 2 座・研發倒退 12%・附【🔥 戰火瘡痍】）',
        effect: {
          chronicleResult: '廠區爆發激烈衝突！',
          gamble: [
            {
              weight: 50,
              outcomeBadge: '⚙️ 強行保廠',
              stats: { tech: 10, stability: -16 },
              citizenPopDelta: -45,
              chronicleResult: '衛隊驅散人群保住機具，但失業工匠流離失所、民怨暗湧！',
            },
            {
              weight: 50,
              outcomeBadge: '🔥 廠區大火！',
              stats: { prosperity: -20, stability: -18 },
              destroyAnyBuildingCount: 2,
              techProgressPenalty: 12,
              applyScar: { id: 'war_ravaged' },
              chronicleResult: '怒火點燃廠房油桶，連燒兩棟建築，研發進度被迫倒退！',
            },
          ],
        },
      },
      {
        id: 'subsidize_retraining',
        label: '暫緩自動化・撥款轉職補貼安撫工匠',
        hint: '繁榮 -24、科技 -10、安定 +12、人口 +20',
        effect: {
          stats: { prosperity: -24, tech: -10, stability: 12 },
          citizenPopDelta: 20,
          chronicleResult: '工匠們轉行當起機器維修技師，街頭暴動和平落幕！',
        },
      },
    ],
  },

  // 11. Generational Legacy Wonder Relay (Continuing Musk's Wooden Rocket & Ancient Wonders!)
  {
    id: 'legacy_wonder_relay',
    title: '百年接棒・續寫先賢未竟大業！',
    category: 'emergent',
    rarity: 'SSR',
    repeatable: true,
    minEra: 2,
    requireUpgradableWonder: true,
    chronicleTemplate:
      '史載：{year}年，{actorA}細細端詳前輩留下的古蹟「{wonder}」，竟從塵封藍圖中看出跨時代玄機，激動高呼：「前人開的腦洞，該由我們這一代用當代科技接棒升級了！」',
    choices: [
      {
        id: 'faithful_wonder_relay',
        label: '忠實接棒・以當代技術跨代升級「{wonder}」！',
        hint: '奇觀原地演進升階（改名＋地圖視覺進化＋被動產出大幅提升！）、科技 +18、繁榮 +14、安定 +8',
        effect: {
          stats: { tech: 18, prosperity: 14, stability: 8 },
          upgradeWonderRelay: true,
          chronicleResult: '{actorA}率領全城工匠日夜翻修，前輩心血在全新時代重獲新生！',
        },
      },
      {
        id: 'gamble_wild_mod_relay',
        label: '瘋狂跨界魔改・用 {actorA} 的腦洞硬改「{wonder}」！',
        hint: '🎲 55% 跨界神作（奇觀升階＋科技 +30・繁榮 +24・武力 +14） / 45% 魔改炸鍋（未升階・毀周圍 1 建築・繁榮 -22・附【🏚️ 斷垣殘壁】）',
        effect: {
          chronicleResult: '跨界魔改工程剪綵試車！',
          gamble: [
            {
              weight: 55,
              outcomeBadge: '🌟 跨界神作！',
              stats: { tech: 30, prosperity: 24, military: 14 },
              addCivTag: 'visionary',
              upgradeWonderRelay: true,
              chronicleResult: '荒謬又天才！{actorA}把前輩遺產魔改成震驚世人的跨時代超級奇觀！',
            },
            {
              weight: 45,
              outcomeBadge: '💥 魔改炸鍋！',
              stats: { prosperity: -22, stability: -14 },
              destroyAnyBuildingCount: 1,
              applyScar: { id: 'quake_ruins' },
              chronicleResult: '試運轉時零件滿天亂飛，沒改成功還砸塌了隔壁一棟民房！',
            },
          ],
        },
      },
      {
        id: 'scrap_old_wonder_parts',
        label: '務實主義・拆售舊零件補貼當代國庫',
        hint: '不升級奇觀，改換繁榮 +24、贈招募 +1',
        effect: {
          stats: { prosperity: 24 },
          grantDraftCharges: 1,
          chronicleResult: '古董零件在拍賣會賣出天價，引來新一波奇人慕名來投！',
        },
      },
    ],
  },

  // 12. Hostile Successor Legacy Sabotage (Tearing Down Ancestral Wonders!)
  {
    id: 'hostile_legacy_sabotage',
    title: '拆毀前朝妖塔・後世反對派砸遺產！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    maxStability: 60,
    requireWonder: true,
    requiredPersonalities: ['ambitious', 'ruler', 'revolutionary', 'general'],
    actorCast: { forbiddenFigureIds: PEACEFUL_INSTIGATOR_BAN },
    chronicleTemplate:
      '史載：{year}年，{actorA}率群眾包圍前朝留下的「{wonder}」，怒斥此物乃「奇技淫巧、前朝餘毒」，揚言點起火把將數代人心血夷為平地！',
    choices: [
      {
        id: 'gamble_defend_wonder',
        label: '派兵死守「{wonder}」・絕不讓百年傳承斷代！',
        hint: '🎲 60% 擊退暴徒（保住奇觀・安定 +10・武力 +10） / 40% 街頭混戰（毀 1 棟周圍建築・安定 -16・附【🗡️ 派系猜忌】）',
        effect: {
          chronicleResult: '奇觀廣場爆發保衛戰！',
          gamble: [
            {
              weight: 60,
              outcomeBadge: '🛡️ 守住傳承！',
              stats: { stability: 10, military: 10 },
              chronicleResult: '護寶市民與衛隊聯手逼退暴徒，「{wonder}」毫髮無傷屹立不倒！',
            },
            {
              weight: 40,
              outcomeBadge: '🔥 護寶血戰',
              stats: { stability: -16, prosperity: -14 },
              destroyAnyBuildingCount: 1,
              applyScar: { id: 'factional_paranoia' },
              chronicleResult: '雖勉強保住主體，周邊建築慘遭波及焚毀，城內派系仇恨加深！',
            },
          ],
        },
      },
      {
        id: 'sacrifice_ancestral_wonder',
        label: '忍痛妥協・任其焚毀「{wonder}」平息怒火',
        hint: '永久拆毀「{wonder}」（百年傳承斷裂！），換取安定 +10、武力 +10',
        effect: {
          stats: { stability: 10, military: 10 },
          destroyTargetWonder: true,
          chronicleResult: '漫天火光吞沒了前輩留下的「{wonder}」，史官含淚寫下傳承斷代！',
        },
      },
    ],
  },
];
