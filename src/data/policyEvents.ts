import type { EventDef } from '../engine/types';

// 3 Brand-New v2.3 Path-Dependence & Social Ethos Reckoning Events
export const POLICY_RECKONING_EVENTS: EventDef[] = [
  {
    id: 'witch_hunt_inquisition',
    title: '赤焰審判庭・異端與獵巫風暴！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    requiredCivTags: ['superstitious'],
    requiredPersonalities: ['scientist', 'visionary', 'medical'],
    civTagChanceBonus: { superstitious: 0.12 },
    actorCast: {
      preferredPersonalities: ['scientist', 'visionary', 'medical'],
      fallbackLabel: '城中革新工匠',
    },
    chronicleTemplate:
      '史載：{year}年，{city}迷信民風積弊已深，連日天象異變之際，街頭祭司一口咬定皆因{actorA}鑽研「奇技妖術」觸怒蒼穹！狂熱群眾高舉火把包圍工坊，高喊展開異端審判！',
    choices: [
      {
        id: 'appease_witch_hunt',
        label: '順應狂熱民情「查封工坊淨化妖術」',
        hint: '安定 +14，但科技 -24、研發倒退 18%、毀建築 1 座、附加創傷【📚 文化斷層 11年】',
        effect: {
          stats: { stability: 14, tech: -24 },
          destroyAnyBuildingCount: 1,
          techProgressPenalty: 18,
          applyScar: { id: 'cultural_rupture' },
          chronicleResult: '手稿與儀器付之一炬，狂熱暫歇，全城卻為縱容迷信付出慘重科研代價！',
        },
      },
      {
        id: 'force_secular_disenchant',
        label: '強硬護賢！下令全面「除魅世俗化」打破迷信！',
        hint: '驅散「迷信」→轉入「啟蒙」、科技 +26，但傳統信仰震盪導致安定 -20',
        effect: {
          stats: { tech: 26, stability: -20 },
          removeCivTag: 'superstitious',
          addCivTag: 'enlightened',
          chronicleResult: '官兵強行驅散火把人潮並公開力挺科學，短痛之下終於終結蒙昧時代！',
        },
      },
      {
        id: 'reframe_as_divine_gift',
        label: '政治話術「以神解科」：宣稱公式是先賢托夢所賜',
        hint: '安定 +10、科技 +10（暫保學者性命，但仍保留「迷信」民風）',
        effect: {
          stats: { stability: 10, tech: 10 },
          chronicleResult: '「這齒輪是天公親傳法器！」群眾半信半疑散去，學者擦了一把冷汗。',
        },
      },
      {
        id: 'public_experiment_disenchant',
        label: '由{specialist}當眾公開演示科學／醫理真相，無痛破除百年迷信！',
        hint: '驅散「迷信」→轉入「啟蒙」、科技 +32、安定 +12（零反彈完美除魅！）',
        unlockBadge: '🔬 {specialist}・除魅名家專屬',
        badgeTone: 'figure',
        unlockCondition: {
          figureIds: ['galileo', 'newton', 'einstein', 'confucius', 'hua_tuo', 'shennong', 'curie'],
        },
        effect: {
          stats: { tech: 32, stability: 12, prosperity: 8 },
          removeCivTag: 'superstitious',
          addCivTag: 'enlightened',
          chronicleResult: '{specialist}以肉眼可見的實驗與常識當場折服眾人，火把落地化為掌聲！',
        },
      },
    ],
  },
  {
    id: 'ancestral_law_impeachment',
    title: '祖宗之法不可變？百年舊制存廢大辯論！',
    category: 'emergent',
    rarity: 'SSR',
    repeatable: true,
    minEra: 3,
    requiredEntrenchedPolicies: ['strict_sea_ban', 'salt_iron_monopoly', 'public_granary_ration'],
    actorCast: {
      preferredFigureIds: ['wang_anshi', 'shang_yang', 'adam_smith', 'lincoln', 'keynes', 'su_shi'],
      preferredPersonalities: ['philosopher', 'merchant', 'scientist', 'revolutionary'],
      fallbackLabel: '朝中新銳改革派',
    },
    chronicleTemplate:
      '史載：{year}年，{city}施行逾廿五載之「百年祖制」已養出盤根錯節的食利官僚與世家！{actorA}當庭痛陳舊法扼殺國運，守舊老臣卻抱著先賢牌位哭諫：「祖宗成法豈容輕廢！」',
    choices: [
      {
        id: 'iron_reform_repeal',
        label: '鐵腕變法！強行廢除僵化百年祖制！',
        hint: '廢除現行保守祖制、科技 +26、繁榮 +22、安定 -18、附加創傷【🗡️ 派系猜忌 9年】',
        badgeTone: 'repeal',
        effect: {
          stats: { tech: 26, prosperity: 22, stability: -18 },
          repealAnyEntrenched: ['strict_sea_ban', 'salt_iron_monopoly', 'public_granary_ration'],
          applyScar: { id: 'factional_paranoia' },
          addCivTag: 'enlightened',
          chronicleResult: '變法雷霆落地，百年枷鎖一朝砸碎，然舊貴族與新黨自此結下深仇！',
        },
      },
      {
        id: 'special_zone_pilot',
        label: '折衷「祖制外殼、碼頭特區試點」（漸進試辦）',
        hint: '保留祖制名義、科技 +12、繁榮 +12、安定 +4',
        effect: {
          stats: { tech: 12, prosperity: 12, stability: 4 },
          chronicleResult: '名義上仍高舉祖宗成法，私下劃出一角實驗新商貿，老臣竟也睜一隻眼閉一隻眼。',
        },
      },
      {
        id: 'uphold_ancestral_code',
        label: '順從老臣，宣示「祖宗成法永不更易」',
        hint: '保留祖制、安定 +18、武力 +10、科技 -8',
        effect: {
          stats: { stability: 18, military: 10, tech: -8 },
          chronicleResult: '朝堂重歸一片祥和，唯獨年輕工匠與商賈黯然搖頭嘆息。',
        },
      },
      {
        id: 'peaceful_bond_buyout',
        label: '由{specialist}發行公債贖買舊特權，和平廢除百年祖制！',
        hint: '廢除現行保守祖制、繁榮 +24、科技 +24、安定 +10（零派系創傷平滑轉軌！）',
        unlockBadge: '📜 {specialist}・變法大家專屬',
        badgeTone: 'figure',
        unlockCondition: {
          figureIds: ['wang_anshi', 'shang_yang', 'adam_smith', 'lincoln', 'keynes'],
        },
        effect: {
          stats: { prosperity: 24, tech: 24, stability: 10 },
          repealAnyEntrenched: ['strict_sea_ban', 'salt_iron_monopoly', 'public_granary_ration'],
          addCivTag: 'enlightened',
          chronicleResult: '{specialist}以精妙贖買與法理改革收編既得利益者，千年難題竟和平落幕！',
        },
      },
    ],
  },
  {
    id: 'golden_fetters_oligarchy',
    title: '黃金枷鎖・百年產權的寡頭反噬！',
    category: 'emergent',
    rarity: 'SSR',
    repeatable: true,
    minEra: 3,
    minProsperity: 90,
    requiredEntrenchedPolicies: ['private_land_deed', 'free_trade_port'],
    actorCast: {
      preferredFigureIds: ['marx', 'keynes', 'lincoln', 'shang_yang', 'adam_smith', 'confucius'],
      preferredPersonalities: ['philosopher', 'revolutionary', 'merchant'],
      fallbackLabel: '公民反壟斷請願團',
    },
    chronicleTemplate:
      '史載：{year}年，數十年前一句「私有產權與自由通商」令{city}富甲天下，如今卻養出買斷半座紙島田地與碼頭的超級財閥聯會！小民哀嘆階級徹底固化，{actorA}促請朝廷表態。',
    choices: [
      {
        id: 'antitrust_breakup',
        label: '祭出《反托拉斯與均田法案》拆解寡頭財閥！',
        hint: '安定 +18、科技 +18、繁榮 -18（卸除寡頭壓力、重振市場競爭）',
        badgeTone: 'repeal',
        effect: {
          stats: { stability: 18, tech: 18, prosperity: -18 },
          repealAnyEntrenched: ['private_land_deed'],
          addCivTag: 'enlightened',
          chronicleResult: '超級商號被迫分拆，中小工坊與小農歡欣鼓舞重獲生機！',
        },
      },
      {
        id: 'embrace_tycoon_empire',
        label: '默許官商寡頭化，全力衝刺資本帝國！',
        hint: '繁榮 +34、武力 +10、安定 -16、加入「奢靡」民風',
        effect: {
          stats: { prosperity: 34, military: 10, stability: -16 },
          addCivTag: 'decadent',
          chronicleResult: '金碧輝煌的財閥總部拔地而起，紙島成為極富卻極端對立的鍍金都會！',
        },
      },
      {
        id: 'progressive_trust_tax',
        label: '開徵累進財富稅並設立公共教育信託',
        hint: '繁榮 -10、安定 +20、科技 +12、加入「啟蒙」民風',
        effect: {
          stats: { prosperity: -10, stability: 20, tech: 12 },
          addCivTag: 'enlightened',
          chronicleResult: '保住市場活力的同時補上社會流動階梯，富豪雖肉痛仍勉強接受。',
        },
      },
      {
        id: 'structural_reform_master',
        label: '由{specialist}主導制度級結構重塑，兼顧繁榮與社會公平！',
        hint: '繁榮 +22、安定 +24、科技 +22、頒布《八小時工時與社保》',
        unlockBadge: '⚖️ {specialist}・結構改革專屬',
        badgeTone: 'figure',
        unlockCondition: {
          figureIds: ['marx', 'keynes', 'lincoln', 'shang_yang'],
        },
        effect: {
          stats: { prosperity: 22, stability: 24, tech: 22 },
          enactPolicy: 'eight_hour_labor_law',
          addCivTag: 'enlightened',
          chronicleResult: '{specialist}以大刀闊斧的現代制度把寡頭財富轉化為全民繁榮基石！',
        },
      },
    ],
  },
];
