import type { EventDef } from '../engine/types';

// 24 New v2.0 Events: 12 Economic/Institutional + 9 World-History Multi-Choice + 3 Unavoidable Fate Twists
export const V2_EVENTS: EventDef[] = [
  // =========================================================================
  // Part A: 12 Economic & Institutional Events (Eras 1-5)
  // =========================================================================
  {
    id: 'surplus_grain_property',
    title: '餘糧歸誰？最初的私有產權之爭',
    category: 'curated',
    rarity: 'R',
    requiredTechNodeId: 'agriculture',
    actorCast: {
      preferredFigureIds: ['shennong', 'shang_yang', 'laozi', 'marx'],
      preferredPersonalities: ['philosopher', 'merchant'],
      fallbackLabel: '部落長老議會',
    },
    chronicleTemplate:
      '史載：{year}年，{city}首度迎來大豐收，穀倉堆滿金黃麥穗。然而{actorA}與眾鄉民圍著多出的糧食吵翻天——究竟該收歸公倉、按田私有，還是先拿去釀酒？',
    choices: [
      {
        id: 'private_property',
        label: '確立「耕者有田」私有產權',
        hint: '繁榮 +18、科技 +8、安定 -4、頒布國策《🌾 耕者私有田契》',
        effect: {
          stats: { prosperity: 18, tech: 8, stability: -4 },
          enactPolicy: 'private_land_deed',
          chronicleResult: '農戶幹勁暴漲，田產買賣就此誕生，貧富差距亦悄然萌芽。',
        },
      },
      {
        id: 'public_granary',
        label: '全數入公倉，由長老統一配給',
        hint: '安定 +16、繁榮 +8、武力 +6、頒布國策《🏯 公倉統籌配給》',
        effect: {
          stats: { stability: 16, prosperity: 8, military: 6 },
          enactPolicy: 'public_granary_ration',
          chronicleResult: '公倉大門上鎖，人人有飯吃，長老順手成了初代官僚。',
        },
      },
      {
        id: 'brew_beer_feast',
        label: '先拿半數釀成麥酒辦豐收狂歡！',
        hint: '繁榮 +14、安定 +10、加入「詩意」風氣',
        effect: {
          stats: { prosperity: 14, stability: 10 },
          addCivTag: 'poetic',
          chronicleResult: '全島醉成一片，史學家認為人類定居根本是為了喝啤酒！',
        },
      },
      {
        id: 'egalitarian_commune',
        label: '由{specialist}推行「小國寡民・無私有公社」',
        hint: '政體→無君公社、安定 +20、繁榮 +16、科技 +10',
        unlockBadge: '✨ {specialist} 專屬',
        unlockCondition: { figureIds: ['laozi', 'marx'] },
        effect: {
          stats: { stability: 20, prosperity: 16, tech: 10 },
          setRegime: 'anarchy_commune',
          addCivTag: 'enlightened',
          chronicleResult: '「無私有、無官稅！」早熟的原始共產實驗竟讓百姓笑逐顏開！',
        },
      },
    ],
  },
  {
    id: 'shell_currency_barter',
    title: '貝殼與烤肉・貨幣的誕生',
    category: 'curated',
    rarity: 'R',
    requiredTechNodeId: 'tribal_ritual',
    actorCast: {
      preferredPersonalities: ['merchant', 'hedonist'],
      forbiddenFigureIds: ['marx', 'laozi', 'gandhi'],
      fallbackLabel: '市集交易長老',
    },
    chronicleTemplate:
      '史載：{year}年，{city}市集每日為了「三隻雞換幾把石斧」吵到差點動手，{actorA}高舉一枚亮晶晶的稀奇海貝，提議全島統一拿它當作貨幣！',
    choices: [
      {
        id: 'adopt_shell_money',
        label: '欽定海貝為法償貨幣！',
        hint: '繁榮 +22、科技 +10、安定 +4',
        effect: {
          stats: { prosperity: 22, tech: 10, stability: 4 },
          chronicleResult: '從此不用扛著整頭豬逛街，市集交易效率瞬間翻倍！',
        },
      },
      {
        id: 'temple_tally_sticks',
        label: '改由祭司刻木籌記帳（初代信用帳本）',
        hint: '科技 +16、安定 +12、繁榮 +8',
        effect: {
          stats: { tech: 16, stability: 12, prosperity: 8 },
          chronicleResult: '神廟刻痕竟演變成最早的複式記帳法，催生文字與算術！',
        },
      },
      {
        id: 'keep_barter',
        label: '堅守以物易物，防範奸商囤貝',
        hint: '安定 +14、武力 +8、繁榮 -4',
        effect: {
          stats: { stability: 14, military: 8, prosperity: -4 },
          chronicleResult: '市集依舊雞飛狗跳，但至少沒人能靠撿海貝一夜暴富。',
        },
      },
      {
        id: 'merchant_standard_mint',
        label: '請{specialist}制定標準貝幣刻紋與防偽度量衡！',
        hint: '繁榮 +28、科技 +16、安定 +10（商賈出手，奠基信用！）',
        unlockBadge: '🪙 {specialist}・商賈專屬',
        unlockCondition: { personalities: ['merchant'] },
        effect: {
          stats: { prosperity: 28, tech: 16, stability: 10 },
          chronicleResult: '{specialist}親手刻出防偽商徽，海貝一夜變成全島公認硬通貨！',
        },
      },
    ],
  },
  {
    id: 'salt_iron_monopoly',
    title: '鹽鐵會議・國營專賣還是自由市集？',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'bronze_metallurgy',
    actorCast: {
      preferredFigureIds: ['shang_yang', 'wang_anshi', 'adam_smith', 'lorenzo_medici'],
      preferredPersonalities: ['merchant', 'ruler', 'philosopher'],
      fallbackLabel: '朝廷度支官',
    },
    chronicleTemplate:
      '史載：{year}年，{city}鹽場與冶坊日進斗金，朝野因「鹽鐵應歸官營或民辦」爆發激辯！{actorA}拍案而起，要求即刻定奪財稅大計。',
    choices: [
      {
        id: 'state_monopoly',
        label: '收歸鹽鐵官營！立刻充實國庫與軍備',
        hint: '繁榮 +24、武力 +20、安定 -8、頒布國策《🧂 鹽鐵官營專賣》（⚠️ 12 年後恐引發私鹽黑市！）',
        effect: {
          stats: { prosperity: 24, military: 20, stability: -8 },
          scheduleEcho: { eventId: 'echo_salt_smugglers', delayYears: 12 },
          enactPolicy: 'salt_iron_monopoly',
          chronicleResult: '國庫瞬間賺得盆滿缽滿，然而街角已有人悄悄挖起私鹽地道…',
        },
      },
      {
        id: 'free_merchants',
        label: '開放民間競逐，只收輕薄商稅',
        hint: '政體→商業聯邦、繁榮 +22、安定 +10、武力 -6',
        effect: {
          stats: { prosperity: 22, stability: 10, military: -6 },
          setRegime: 'merchant_league',
          chronicleResult: '鹽價大跌、鐵器物美價廉，民間商幫如雨後春筍冒出！',
        },
      },
      {
        id: 'guild_charter',
        label: '頒布特許行會，官督商辦各退一步',
        hint: '繁榮 +14、安定 +12、科技 +10',
        effect: {
          stats: { prosperity: 14, stability: 12, tech: 10 },
          chronicleResult: '官府坐收權利金、商會自定規矩，堪稱妥協藝術典範。',
        },
      },
      {
        id: 'legalist_codification',
        label: '推行「徙木立信・度量衡與軍功爵制」',
        hint: '「城邦法制」研發進度 +30%、武力 +22、安定 +14、科技 +12',
        unlockBadge: '⚖️ 商鞅 / 法家變法 專屬',
        unlockCondition: { figureIds: ['shang_yang'], legacyTags: ['legalist_reform'] },
        effect: {
          stats: { military: 22, stability: 14, tech: 12 },
          techProgressBoost: { nodeId: 'city_state_law', amount: 30 },
          chronicleResult: '立木城南、賞信罰必，全島效率拉滿，法制建設飛躍前進！',
        },
      },
    ],
  },
  {
    id: 'debt_slavery_reform',
    title: '解負令・債務危機與公民解放',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'city_state_law',
    policyChanceBonus: { private_land_deed: 0.08 },
    actorCast: {
      preferredFigureIds: ['lincoln', 'confucius', 'shang_yang', 'gandhi', 'marx'],
      preferredPersonalities: ['philosopher', 'revolutionary'],
      fallbackLabel: '公民議事會',
    },
    chronicleTemplate:
      '史載：{year}年，{city}連年高利貸橫行，大批小農典當田地甚至淪為債奴，廣場上滿是拔除債碑的怒吼！{actorA}受命調停這場階級對撞。',
    choices: [
      {
        id: 'cancel_all_debts',
        label: '頒布「解負令」一筆勾銷債奴契約！',
        hint: '安定 +22、繁榮 -14、加入「啟蒙」風氣、贈招募 +1',
        effect: {
          stats: { stability: 22, prosperity: -14, tech: 8 },
          addCivTag: 'enlightened',
          grantDraftCharges: 1,
          chronicleResult: '債碑轟然倒地，重獲自由的公民高呼萬歲，債主氣到吐血！',
        },
      },
      {
        id: 'protect_creditors',
        label: '維護契約神聖，由官兵代為討債',
        hint: '繁榮 +22、武力 +12、安定 -18',
        effect: {
          stats: { prosperity: 22, military: 12, stability: -18 },
          chronicleResult: '信用體系固若金湯，然而貧民窟的火藥味越飄越濃…',
        },
      },
      {
        id: 'state_low_interest',
        label: '設官辦低利貸，分期替農民贖身',
        hint: '繁榮 +10、安定 +12、科技 +12',
        effect: {
          stats: { prosperity: 10, stability: 12, tech: 12 },
          chronicleResult: '史上第一套公營微額信貸問世，農民與放貸人都算勉強買帳。',
        },
      },
      {
        id: 'philosopher_interest_cap',
        label: '請{specialist}起草《公平利率與禁絕債奴法》！',
        hint: '安定 +20、繁榮 +14、科技 +14（治世名家立法，兼顧仁義與契約！）',
        unlockBadge: '⚖️ {specialist}・治世法理專屬',
        unlockCondition: {
          figureIds: [
            'confucius',
            'shang_yang',
            'wang_anshi',
            'lincoln',
            'gandhi',
            'adam_smith',
            'keynes',
            'marx',
            'mozi',
            'zhuge_liang',
            'su_shi',
            'robespierre',
          ],
        },
        effect: {
          stats: { stability: 20, prosperity: 14, tech: 14 },
          addCivTag: 'enlightened',
          chronicleResult: '{specialist}定下利率上限並廢止人身抵債，農商雙方難得齊聲叫好！',
        },
      },
    ],
  },
  {
    id: 'jiaozi_hyperinflation',
    title: '交子風暴・史上第一場紙幣大印鈔',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'movable_type_academy',
    actorCast: {
      preferredFigureIds: ['wang_anshi', 'lorenzo_medici', 'adam_smith', 'keynes'],
      preferredPersonalities: ['merchant', 'ruler'],
      fallbackLabel: '交子務監官',
    },
    chronicleTemplate:
      '史載：{year}年，{city}活字印刷大盛，市集流行輕便「交子」紙鈔！然府庫拮据，官吏竟提議趁夜多印十萬貫交子充餉，{actorA}看著印鈔機陷入沉思。',
    choices: [
      {
        id: 'overprint_jiaozi',
        label: '先印爆再說！立刻補滿國庫大興土木',
        hint: '繁榮 +36、科技 +14、安定 -6（⚠️ 10 年後必遭「交子信用大崩盤」迴力鏢！）',
        effect: {
          stats: { prosperity: 36, tech: 14, stability: -6 },
          scheduleEcho: { eventId: 'echo_jiaozi_collapse', delayYears: 10 },
          chronicleResult: '印鈔機隆隆作響，全城一夜暴富，沒人發現麵餅悄悄漲了一倍…',
        },
      },
      {
        id: 'silver_reserve_cap',
        label: '嚴守十足白銀準備金，違印者斬',
        hint: '安定 +18、繁榮 +14、科技 +10、頒布國策《🪙 白銀十足準備金》',
        effect: {
          stats: { stability: 18, prosperity: 14, tech: 10 },
          enactPolicy: 'silver_reserve_standard',
          chronicleResult: '交子信用堅如磐石，四海商旅皆願以紙鈔結算！',
        },
      },
      {
        id: 'ban_paper_money',
        label: '全面廢止紙幣，回歸沉重銅錢',
        hint: '安定 +10、繁榮 -14、武力 +8',
        effect: {
          stats: { stability: 10, prosperity: -14, military: 8 },
          chronicleResult: '百姓出門買菜又得推獨輪車運銅錢，順便練出一身臂力。',
        },
      },
      {
        id: 'double_entry_bank',
        label: '導入「複式記帳與國債票號」制度！',
        hint: '政體→商業聯邦、繁榮 +34、科技 +22、安定 +12、頒布國策《🏦 中央銀行最後貸款人》',
        unlockBadge: '🏦 麥第奇 / 王安石 / 銀行信用 專屬',
        unlockCondition: {
          figureIds: ['lorenzo_medici', 'wang_anshi'],
          legacyTags: ['banking_credit'],
        },
        effect: {
          stats: { prosperity: 34, tech: 22, stability: 12 },
          setRegime: 'merchant_league',
          enactPolicy: 'central_bank_lender',
          chronicleResult: '精準帳本鎖住信用底線，金融槓桿完美驅動繁榮，堪稱跨時代奇蹟！',
        },
      },
    ],
  },
  {
    id: 'maritime_ban_vs_open_port',
    title: '片板不下海？海禁與開港的世紀豪賭',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'silk_road_maritime',
    actorCast: {
      preferredFigureIds: ['zheng_he', 'lorenzo_medici', 'genghis_khan', 'adam_smith'],
      preferredPersonalities: ['merchant', 'ruler', 'general'],
      fallbackLabel: '市舶司官員',
    },
    chronicleTemplate:
      '史載：{year}年，{city}遠洋巨艦成群，異域香料、白銀與奇技湧入碼頭，同時也夾帶海盜與外來思潮！保守派力主海禁鎖國，{actorA}則望著無垠大海。',
    choices: [
      {
        id: 'open_free_port',
        label: '全面開港通商！打造自由貿易島',
        hint: '政體→商業聯邦、繁榮 +32、科技 +20、安定 -8、頒布國策《⛵ 萬國自由通商港》',
        effect: {
          stats: { prosperity: 32, tech: 20, stability: -8 },
          setRegime: 'merchant_league',
          enactPolicy: 'free_trade_port',
          chronicleResult: '千帆競發、萬國來朝，小島碼頭晝夜燈火不熄！',
        },
      },
      {
        id: 'strict_sea_ban',
        label: '下達嚴厲海禁令，以安靖內政為先',
        hint: '安定 +22、武力 +14、繁榮 -16、科技 -10、頒布國策《⚓ 百年海禁鎖國》',
        effect: {
          stats: { stability: 22, military: 14, prosperity: -16, tech: -10 },
          enactPolicy: 'strict_sea_ban',
          chronicleResult: '海面一片死寂，再無海盜侵擾，然外界新知亦就此斷絕。',
        },
      },
      {
        id: 'tribute_trade_only',
        label: '僅許官府朝貢貿易，嚴查民間商船',
        hint: '繁榮 +14、安定 +10、武力 +10',
        effect: {
          stats: { prosperity: 14, stability: 10, military: 10 },
          chronicleResult: '體面十足、秩序井然，只是走私商私下笑得比誰都開心。',
        },
      },
      {
        id: 'armed_trade_armada',
        label: '由{specialist}組織「黃金護航寶船／跨洲商隊」稱霸航路！',
        hint: '繁榮 +38、武力 +26、科技 +16、贈招募 +1、頒布國策《⛵ 萬國自由通商港》',
        unlockBadge: '⛵ {specialist} 專屬',
        unlockCondition: { figureIds: ['zheng_he', 'genghis_khan', 'lorenzo_medici'] },
        effect: {
          stats: { prosperity: 38, military: 26, tech: 16 },
          grantDraftCharges: 1,
          enactPolicy: 'free_trade_port',
          chronicleResult: '既握巨砲又掌商路，四海海盜聞風喪膽，珍寶與奇才源源入島！',
        },
      },
    ],
  },
  {
    id: 'enclosure_movement',
    title: '羊吃人！圈地運動與工廠前夜',
    category: 'curated',
    rarity: 'SR',
    minEra: 3,
    requiredTechNodeId: 'iron_and_waterwheel',
    actorCast: {
      preferredFigureIds: ['adam_smith', 'watt', 'marx', 'henry_ford'],
      preferredPersonalities: ['merchant', 'philosopher'],
      fallbackLabel: '鄉紳與工坊主',
    },
    chronicleTemplate:
      '史載：{year}年，羊毛織布利潤暴漲，{city}大領主竟圈起公地改放綿羊，失地農民成群湧入城鎮工坊找活幹！{actorA}看著熙攘貧民區，面臨殘酷抉擇。',
    choices: [
      {
        id: 'accelerate_enclosure',
        label: '放手推動圈地，為工業化累積人力與資本！',
        hint: '「蒸汽動力」研發進度 +25%、繁榮 +28、科技 +18、安定 -16',
        effect: {
          stats: { prosperity: 28, tech: 18, stability: -16 },
          techProgressBoost: { nodeId: 'steam_power', amount: 25 },
          chronicleResult: '大批失地農民湧入紡織工坊，殘酷卻猛烈地推開工業時代大門！',
        },
      },
      {
        id: 'protect_commons',
        label: '立法保護小農公地，禁止強徵農田',
        hint: '安定 +20、繁榮 +8、科技 -6',
        effect: {
          stats: { stability: 20, prosperity: 8, tech: -6 },
          chronicleResult: '鄉野牧歌得以延續，百姓安居樂業，唯獨大工廠遲遲蓋不起來。',
        },
      },
      {
        id: 'wool_cooperative',
        label: '輔導農村轉型織布合作社',
        hint: '繁榮 +18、安定 +10、科技 +12',
        effect: {
          stats: { prosperity: 18, stability: 10, tech: 12 },
          chronicleResult: '農忙種田、農閒紡紗，意外走出一條溫和的手工繁榮路線！',
        },
      },
      {
        id: 'land_deed_equity',
        label: '憑百年《耕者私有田契》推行「田契作價入股織布廠」！',
        hint: '「蒸汽動力」研發進度 +38%、繁榮 +32、科技 +22、安定 -4（產權清晰大幅減痛！）',
        unlockBadge: '🌾 沿用祖制：耕者私有田契',
        badgeTone: 'policy',
        unlockCondition: { policies: ['private_land_deed'] },
        effect: {
          stats: { prosperity: 32, tech: 22, stability: -4 },
          techProgressBoost: { nodeId: 'steam_power', amount: 38 },
          chronicleResult: '小農憑早年確立的田契直接換取工坊股權，流血圈地竟變成了和平工業化！',
        },
      },
    ],
  },
  {
    id: 'sweatshop_general_strike',
    title: '血汗工坊大罷工・煙囪下的怒吼',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'steam_power',
    actorCast: {
      preferredFigureIds: ['marx', 'henry_ford', 'watt', 'keynes', 'lincoln'],
      preferredPersonalities: ['revolutionary', 'merchant', 'philosopher'],
      fallbackLabel: '勞資調停委員會',
    },
    chronicleTemplate:
      '史載：{year}年，{city}蒸汽機日夜轟鳴，工時卻拉長至十六個時辰！數千名黑臉工人怒熄鍋爐、高舉扳手佔領廣場，{actorA}緊急介入談判。',
    choices: [
      {
        id: 'crackdown_strike',
        label: '出動警衛強制復工，捍衛工廠產能！',
        hint: '繁榮 +24、武力 +14、安定 -16、附加創傷【🗡️ 派系猜忌 9年】（⚠️ 8 年後必遭「地下工會起義」迴力鏢！）',
        effect: {
          stats: { prosperity: 24, military: 14, stability: -16 },
          scheduleEcho: { eventId: 'echo_union_uprising', delayYears: 8 },
          applyScar: { id: 'factional_paranoia' },
          chronicleResult: '鍋爐被迫重燃，老闆露出微笑，但工寮裡的傳單正悄悄傳閱…',
        },
      },
      {
        id: 'eight_hour_law',
        label: '立法確立「八小時工時與工傷保險」',
        hint: '安定 +22、科技 +12、繁榮 -10、頒布國策《⚙️ 八小時工時與社保》',
        effect: {
          stats: { stability: 22, tech: 12, prosperity: -10 },
          addCivTag: 'enlightened',
          enactPolicy: 'eight_hour_labor_law',
          chronicleResult: '工人歡呼散場，工傷率暴跌，工廠反而迎來更高良率！',
        },
      },
      {
        id: 'profit_sharing_bonus',
        label: '發放年終分紅安撫工人情緒',
        hint: '繁榮 -14、安定 +14、科技 +8',
        effect: {
          stats: { prosperity: -14, stability: 14, tech: 8 },
          chronicleResult: '白花花的銀幣暫時壓住怒火，明年談判桌恐怕還得再見。',
        },
      },
      {
        id: 'marx_workers_council',
        label: '把工廠交給工人委員會共管！（掀翻資本）',
        hint: '政體→無君公社、安定 +18、武力 +12、繁榮 +12',
        unlockBadge: '📕 馬克思 專屬',
        unlockCondition: { figureIds: ['marx'] },
        effect: {
          stats: { stability: 18, military: 12, prosperity: 12 },
          setRegime: 'anarchy_commune',
          chronicleResult: '「全世界打鐵的紙片人聯合起來！」工會直接接管蒸汽鐘塔！',
        },
      },
      {
        id: 'ford_five_dollar_day',
        label: '推行「日薪五元＋流水線」讓工人買得起自家產品！',
        hint: '繁榮 +40、科技 +22、安定 +18、頒布國策《⚙️ 八小時工時與社保》',
        unlockBadge: '🚗 福特 / 流水線量產 專屬',
        unlockCondition: { figureIds: ['henry_ford'], legacyTags: ['mass_production'] },
        effect: {
          stats: { prosperity: 40, tech: 22, stability: 18 },
          enactPolicy: 'eight_hour_labor_law',
          chronicleResult: '高薪留住熟練工、量產壓低售價，全島步入史無前例的消費黃金期！',
        },
      },
    ],
  },
  {
    id: 'central_bank_bank_run',
    title: '白銀擠兌風暴・中央銀行的誕生',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'enlightenment_constitution',
    actorCast: {
      preferredFigureIds: ['adam_smith', 'newton', 'lorenzo_medici', 'keynes'],
      preferredPersonalities: ['merchant', 'scientist'],
      fallbackLabel: '錢莊聯席總裁',
    },
    chronicleTemplate:
      '史載：{year}年，一則「海外商船沉沒」謠言引爆恐慌，{city}三大錢莊門口排起三里長龍搶換黃金！{actorA}若不即刻出手，金融連鎖倒閉將席捲全島！',
    choices: [
      {
        id: 'found_central_bank',
        label: '成立「紙島中央銀行」擔當最後貸款人！',
        hint: '安定 +20、科技 +18、繁榮 +16、頒布國策《🏦 中央銀行最後貸款人》',
        effect: {
          stats: { stability: 20, tech: 18, prosperity: 16 },
          enactPolicy: 'central_bank_lender',
          chronicleResult: '央行大門敞開保證兌付，恐慌奇蹟般在日落前煙消雲散！',
        },
      },
      {
        id: 'gold_standard_lock',
        label: '強制凍結提款三日，全面回歸金本位',
        hint: '安定 -12、繁榮 +10、武力 +8、頒布國策《🪙 白銀十足準備金》',
        effect: {
          stats: { stability: -12, prosperity: 10, military: 8 },
          enactPolicy: 'silver_reserve_standard',
          chronicleResult: '存戶罵聲連連，卻硬生生把貴金屬留在了島內金庫。',
        },
      },
      {
        id: 'bailout_with_taxes',
        label: '加徵緊急關稅補貼大商號',
        hint: '繁榮 -14、安定 +12、科技 +8',
        effect: {
          stats: { prosperity: -14, stability: 12, tech: 8 },
          chronicleResult: '大錢莊免於倒閉，但街頭小販抱怨全由老百姓買單。',
        },
      },
      {
        id: 'invisible_hand_clearing',
        label: '以《國富論》透明清算，讓壞帳出清、市場自癒！',
        hint: '繁榮 +32、科技 +24、安定 +14',
        unlockBadge: '🪙 亞當・斯密 / 牛頓 / 看不見的手 專屬',
        unlockCondition: {
          figureIds: ['adam_smith', 'newton'],
          legacyTags: ['invisible_hand'],
        },
        effect: {
          stats: { prosperity: 32, tech: 24, stability: 14 },
          addCivTag: 'enlightened',
          chronicleResult: '公開帳目、斬斷投機、重塑鑄幣標準，市場信心反彈至歷史新高！',
        },
      },
    ],
  },
  {
    id: 'great_depression_1929',
    title: '黑色星期二・1929 級經濟大蕭條！',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'electricity_semiconductors',
    actorCast: {
      preferredFigureIds: ['keynes', 'marx', 'adam_smith', 'henry_ford', 'lincoln'],
      preferredPersonalities: ['merchant', 'philosopher'],
      fallbackLabel: '國家經濟委員會',
    },
    chronicleTemplate:
      '史載：{year}年，{city}產能過剩與股市泡沫同時炸裂！工廠倒閉、牛奶倒進河溝，失業人潮塞滿街頭，{actorA}面對慘綠的經濟報表束手無策。',
    choices: [
      {
        id: 'austerity_budget',
        label: '緊縮財政勒緊褲帶，苦等景氣自然築底',
        hint: '安定 -16、繁榮 -18、科技 +8、附加創傷【📉 信用崩盤 10年】',
        effect: {
          stats: { stability: -16, prosperity: -18, tech: 8 },
          applyScar: { id: 'credit_collapse' },
          chronicleResult: '苦熬數載後物價回穩，唯獨整整一代人對股市留下心理陰影。',
        },
      },
      {
        id: 'public_works_relief',
        label: '舉債大修水利公路，以工代賑救失業',
        hint: '繁榮 +18、安定 +16、科技 +12（溫和復甦）',
        effect: {
          stats: { prosperity: 18, stability: 16, tech: 12 },
          chronicleResult: '工人重拾鐵鏟修起跨島大道，市集終於重新飄出煙火氣。',
        },
      },
      {
        id: 'military_keynesianism',
        label: '大舉擴充軍工訂單拉動重工業',
        hint: '武力 +34、繁榮 +22、安定 -10',
        effect: {
          stats: { military: 34, prosperity: 22, stability: -10 },
          addCivTag: 'martial',
          chronicleResult: '失業率瞬間歸零，但整座島的火藥味濃到鄰國連夜加班修牆！',
        },
      },
      {
        id: 'break_silver_fetters',
        label: '打破「黃金鐐銬」！果斷廢除《白銀十足準備金》貶值救市！',
        hint: '廢除白銀準備金、繁榮 +32、安定 +16、科技 +10（零創傷、無停滯通膨迴力鏢！）',
        unlockBadge: '🔨 破除祖制：脫鉤白銀準備金',
        badgeTone: 'repeal',
        unlockCondition: { policies: ['silver_reserve_standard'] },
        effect: {
          stats: { prosperity: 32, stability: 16, tech: 10 },
          repealPolicy: 'silver_reserve_standard',
          chronicleResult: '毅然斬斷百年前立下的銀本位枷鎖，流動性重回市場、工廠迅速復工！',
        },
      },
      {
        id: 'central_bank_qe_cut',
        label: '啟動「央行降息＋公開市場操作」精準注入流動性！',
        hint: '繁榮 +36、安定 +20、科技 +14（靠前朝央行祖制穩控，零迴力鏢！）',
        unlockBadge: '🏦 沿用祖制：中央銀行最後貸款人',
        badgeTone: 'policy',
        unlockCondition: { policies: ['central_bank_lender'] },
        effect: {
          stats: { prosperity: 36, stability: 20, tech: 14 },
          chronicleResult: '幸賴前朝立下中央銀行體制，緊急降息即刻止血、景氣平穩反彈！',
        },
      },
      {
        id: 'keynes_new_deal',
        label: '啟動「凱因斯超級新政」：狂印赤字挖坑再填坑！',
        hint: '繁榮 +55、安定 +24、科技 +20（⚠️ 14 年後將觸發「停滯性通膨」迴力鏢！）',
        unlockBadge: '📈 凱因斯 專屬',
        unlockCondition: { figureIds: ['keynes'] },
        effect: {
          stats: { prosperity: 55, stability: 24, tech: 20 },
          scheduleEcho: { eventId: 'echo_stagflation', delayYears: 14 },
          chronicleResult: '「長期來看我們都死了！」強心針一打，景氣瞬間 V 型反轉衝上雲霄！',
        },
      },
      {
        id: 'marx_planned_economy',
        label: '宣告資本主義失靈，改採全面計畫經濟！',
        hint: '政體→無君公社、安定 +20、科技 +24、繁榮 +16、頒布國策《🏯 公倉統籌配給》',
        unlockBadge: '📕 馬克思 專屬',
        unlockCondition: { figureIds: ['marx'] },
        effect: {
          stats: { stability: 20, tech: 24, prosperity: 16 },
          setRegime: 'anarchy_commune',
          enactPolicy: 'public_granary_ration',
          chronicleResult: '取消股市、統一調撥物資，從此沒有股災，也沒有投機客！',
        },
      },
    ],
  },
  {
    id: 'global_tariff_trade_war',
    title: '關稅壁壘・世界貿易大戰爆發！',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'electricity_semiconductors',
    minProsperity: 180,
    actorCast: {
      preferredFigureIds: ['adam_smith', 'keynes', 'henry_ford', 'lorenzo_medici'],
      preferredPersonalities: ['merchant', 'ruler'],
      fallbackLabel: '商會貿易代表團',
    },
    chronicleTemplate:
      '史載：{year}年，{city}製造業席捲四海，鄰邦憤而祭出懲罰性百倍關稅！碼頭貨櫃堆積如山，{actorA}必須決定如何回擊這場貿易戰。',
    choices: [
      {
        id: 'retaliatory_tariff',
        label: '以牙還牙！對等加徵報復關稅保護本土',
        hint: '武力 +18、安定 +10、繁榮 -20、頒布國策《🧱 重商關稅壁壘》',
        effect: {
          stats: { military: 18, stability: 10, prosperity: -20 },
          enactPolicy: 'tariff_protection_wall',
          chronicleResult: '本土工坊歡呼雀躍，但島民發現進口咖啡與晶片貴到買不起！',
        },
      },
      {
        id: 'tech_upgrade_pivot',
        label: '砸重金轉攻尖端技術，讓對方非買不可！',
        hint: '科技 +32、繁榮 +12、安定 +4',
        effect: {
          stats: { tech: 32, prosperity: 12, stability: 4 },
          addCivTag: 'visionary',
          chronicleResult: '既然低價拼不過關稅，乾脆做出全宇宙獨一無二的高端貨！',
        },
      },
      {
        id: 'domestic_consumption',
        label: '發放消費券轉攻內需市場',
        hint: '安定 +16、繁榮 +14、科技 +8',
        effect: {
          stats: { stability: 16, prosperity: 14, tech: 8 },
          chronicleResult: '出口轉內銷，全城百姓趁機把庫存家電買了個痛快！',
        },
      },
      {
        id: 'free_trade_pact',
        label: '單邊零關稅＋締結跨海自貿協定！（比較利益大勝）',
        hint: '繁榮 +48、科技 +22、安定 +14、鞏固國策《⛵ 萬國自由通商港》',
        unlockBadge: '⛵ 亞當・斯密 / 商業聯邦 / 自由通商港 專屬',
        badgeTone: 'policy',
        unlockCondition: {
          figureIds: ['adam_smith'],
          regimes: ['merchant_league'],
          policies: ['free_trade_port'],
        },
        effect: {
          stats: { prosperity: 48, tech: 22, stability: 14 },
          enactPolicy: 'free_trade_port',
          chronicleResult: '四海貨輪改道湧向零關稅自由港，反而把發起關稅戰的鄰邦邊緣化！',
        },
      },
    ],
  },
  {
    id: 'ai_automation_unemployment',
    title: '算力取代人工・AI 時代的分配大哉問',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'universal_computing',
    actorCast: {
      preferredFigureIds: ['turing', 'musk', 'jobs', 'marx', 'keynes'],
      preferredPersonalities: ['scientist', 'visionary', 'philosopher'],
      fallbackLabel: '算力倫理委員會',
    },
    chronicleTemplate:
      '史載：{year}年，{city}通用算力接管了工坊、帳房甚至寫詩譜曲！生產力飆破天際，卻有半數島民驚呼失業，{actorA}望著閃爍終端機思索人類的下一步。',
    choices: [
      {
        id: 'universal_basic_income',
        label: '開徵「算力稅」發放全民基本收入（UBI）！',
        hint: '安定 +26、繁榮 +32、科技 +18、頒布國策《🤖 算力稅與全民基本收入》',
        effect: {
          stats: { stability: 26, prosperity: 32, tech: 18 },
          addCivTag: 'enlightened',
          enactPolicy: 'compute_tax_ubi',
          chronicleResult: '機器負責打工、人類負責喝茶寫詩，全民生活滿意度飆上天花板！',
        },
      },
      {
        id: 'corporate_technocracy',
        label: '全力衝刺算力巨頭，打造極致科技精英制',
        hint: '政體→科技烏托邦、科技 +48、繁榮 +30、安定 -14',
        effect: {
          stats: { tech: 48, prosperity: 30, stability: -14 },
          setRegime: 'technocracy',
          addCivTag: 'visionary',
          chronicleResult: '演算法接管一切決策，文明以令人目眩的速度狂飆向前！',
        },
      },
      {
        id: 'human_craft_quota',
        label: '規定手藝與藝術品必由人類親製',
        hint: '安定 +18、繁榮 +18、加入「詩意」風氣',
        effect: {
          stats: { stability: 18, prosperity: 18, tech: 10 },
          addCivTag: 'poetic',
          chronicleResult: '「純手工無 AI」成了最潮奢侈品標籤，匠人反而身價百倍！',
        },
      },
      {
        id: 'four_day_workweek_pact',
        label: '承襲《八小時工時》祖制，推行「週休三日＋算力分紅協議」！',
        hint: '安定 +30、繁榮 +34、科技 +24、升級國策《🤖 算力稅與全民基本收入》',
        unlockBadge: '⚙️ 沿用祖制：八小時工時與社保',
        badgeTone: 'policy',
        unlockCondition: { policies: ['eight_hour_labor_law'] },
        effect: {
          stats: { stability: 30, prosperity: 34, tech: 24 },
          enactPolicy: 'compute_tax_ubi',
          addCivTag: 'enlightened',
          chronicleResult: '百年勞權傳統無縫銜接 AI 時代，每週上四天班還領算力紅利，羨煞全宇宙！',
        },
      },
      {
        id: 'space_frontier_pivot',
        label: '把過剩算力全數投入深空星艦研發！（火箭大飛躍）',
        hint: '「液態火箭」研發進度 +35%、科技 +45、繁榮 +22',
        unlockBadge: '🚀 {specialist} 專屬',
        unlockCondition: { figureIds: ['musk', 'turing'] },
        effect: {
          stats: { tech: 45, prosperity: 22, stability: 6 },
          techProgressBoost: { nodeId: 'liquid_rocketry', amount: 35 },
          chronicleResult: 'AI 日夜模擬上億次火箭燃燒軌跡，星際啟航已近在咫尺！',
        },
      },
      {
        id: 'post_scarcity_commune',
        label: '廢除貨幣！迎向「按需分配・後稀缺無君公社」',
        hint: '政體→無君公社、安定 +30、繁榮 +35、科技 +25',
        unlockBadge: '🌿 {specialist} 專屬',
        unlockCondition: { figureIds: ['marx', 'laozi'] },
        effect: {
          stats: { stability: 30, prosperity: 35, tech: 25 },
          setRegime: 'anarchy_commune',
          chronicleResult: '自動化徹底消滅匱乏，古今兩大思想家的終極夢想竟在此刻合流！',
        },
      },
    ],
  },

  // =========================================================================
  // Part B: 9 World-History Multi-Choice Events
  // =========================================================================
  {
    id: 'shennong_herb_kitchen',
    title: '神農嚐百草・舌尖上的史前危機',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'agriculture',
    requiredFigureIds: ['shennong'],
    chronicleTemplate:
      '史載：{year}年，{actorA}提著竹籃於{city}荒原一口氣試吃七十種野草，此刻嘴唇發紫卻雙眼放光，高喊：「快記下來，這株能治發燒，那株會看到會飛的猛獁象！」',
    choices: [
      {
        id: 'compile_herbal_book',
        label: '連夜刻畫《神農本草圖譜》（醫學大躍進）',
        hint: '科技 +16、安定 +16、繁榮 +10',
        effect: {
          stats: { tech: 16, stability: 16, prosperity: 10 },
          chronicleResult: '第一部草藥指南問世，全城再也沒人誤啃毒菇送命！',
        },
      },
      {
        id: 'open_tea_stall',
        label: '單獨挑出「茶葉」開辦史前手搖茶攤！',
        hint: '繁榮 +24、安定 +10、加入「詩意」風氣',
        effect: {
          stats: { prosperity: 24, stability: 10 },
          addCivTag: 'poetic',
          chronicleResult: '一杯微苦回甘的熱茶風靡全島，連長老都天天排隊打卡！',
        },
      },
      {
        id: 'ban_wild_tasting',
        label: '趕緊搶下他的毒草，強迫他改吃熟烤肉！',
        hint: '安定 +14、繁榮 +12、武力 +6',
        effect: {
          stats: { stability: 14, prosperity: 12, military: 6 },
          chronicleResult: '好險搶得快，差點在紀元初期就把全島唯一神醫吃沒了！',
        },
      },
    ],
  },
  {
    id: 'megalith_oracle_trial',
    title: '巨石陣神諭・傾聽天外之聲',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'tribal_ritual',
    actorCast: {
      preferredFigureIds: ['joan_of_arc'],
      preferredPersonalities: ['poet', 'hedonist'],
      forbiddenPersonalities: ['scientist', 'medical'],
      forbiddenFigureIds: [
        'marx',
        'adam_smith',
        'keynes',
        'shang_yang',
        'wang_anshi',
        'henry_ford',
        'jobs',
        'musk',
      ],
      fallbackLabel: '巨石壇大祭司',
    },
    chronicleTemplate:
      '史載：{year}年，雷雨夜裡{actorA}獨登{city}巨石祭壇，聲稱聽見來自蒼穹的神秘啟示！百姓跪地求問吉凶，城中理性派與虔誠派頓時爭論不休。',
    choices: [
      {
        id: 'rally_banner',
        label: '高舉聖旗凝聚民心，將神諭化作開拓號角！',
        hint: '武力 +18、安定 +16、贈招募 +1',
        effect: {
          stats: { military: 18, stability: 16 },
          grantDraftCharges: 1,
          chronicleResult: '萬眾一心士氣大振，遠方奇士聞此異象紛紛跨海來投！',
        },
      },
      {
        id: 'measure_solstice',
        label: '順勢改建巨石曆法觀測陣',
        hint: '科技 +18、繁榮 +12、安定 +8',
        effect: {
          stats: { tech: 18, prosperity: 12, stability: 8 },
          chronicleResult: '精準推算出冬至與播種日，神諭搖身一變成史前天文台！',
        },
      },
      {
        id: 'rational_debunk',
        label: '公開澄清只是風吹石縫回音，破除迷信',
        hint: '科技 +14、安定 -6、加入「啟蒙」風氣',
        effect: {
          stats: { tech: 14, stability: -6, prosperity: 8 },
          addCivTag: 'enlightened',
          chronicleResult: '祭司氣急敗壞，卻在島民心中種下最早的懷疑與理性！',
        },
      },
      {
        id: 'scientist_acoustic_debunk',
        label: '由{specialist}當場用聲學與自然原理拆穿石縫回音，順勢啟蒙全城！',
        hint: '科技 +26、安定 +6、加入「啟蒙」風氣（格物名家現場打臉迷信！）',
        unlockBadge: '🔬 {specialist}・格物物理專屬',
        unlockCondition: {
          figureIds: [
            'einstein',
            'newton',
            'galileo',
            'tesla',
            'da_vinci',
            'mozi',
            'watt',
            'turing',
            'curie',
            'musk',
            'zhuge_liang',
          ],
        },
        effect: {
          stats: { tech: 26, stability: 6, prosperity: 8 },
          addCivTag: 'enlightened',
          chronicleResult: '{specialist}隨手用石塊演示共振原理，把整座祭壇變成了露天物理教室！',
        },
      },
      {
        id: 'medical_hallucination_debunk',
        label: '由{specialist}上前把脈聞香——原來祭司淋雨發燒又誤吸迷幻野草才幻聽！',
        hint: '科技 +22、安定 +12、加入「啟蒙」風氣（醫者一眼看穿生理幻覺！）',
        unlockBadge: '🩺 {specialist}・醫者把脈專屬',
        unlockCondition: {
          figureIds: ['hua_tuo', 'shennong', 'nightingale', 'fleming'],
        },
        effect: {
          stats: { tech: 22, stability: 12, prosperity: 6 },
          addCivTag: 'enlightened',
          chronicleResult: '{specialist}一碗醒神湯灌下去，祭司立刻清醒承認只是耳鳴發燒，全城破除迷信！',
        },
      },
      {
        id: 'decode_radio_signal',
        label: '由{specialist}用石陣天線解碼——這根本是未來無線電雜訊！',
        hint: '科技 +32、繁榮 +16、安定 +10（超展開！）',
        unlockBadge: '⚡ {specialist} 專屬',
        unlockCondition: { figureIds: ['turing', 'tesla'] },
        effect: {
          stats: { tech: 32, prosperity: 16, stability: 10 },
          addCivTag: 'visionary',
          chronicleResult: '硬靠史前巨石截獲一串二進位電報，全城科技莫名提前開竅！',
        },
      },
    ],
  },
  {
    id: 'confucian_mohist_debate',
    title: '儒墨大辯論・禮樂仁愛 vs 兼愛非攻',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'city_state_law',
    requiredFigureIds: ['confucius', 'mozi'],
    chronicleTemplate:
      '史載：{year}年，{actorA}與{actorB}於{city}廣場展開世紀論戰！一邊高唱厚葬禮樂、君子之風，一邊痛批奢靡浪費、提倡節用與守城機關，全城學者吵成兩派！',
    choices: [
      {
        id: 'side_confucius',
        label: '尊崇禮樂教化，以仁義安定四方',
        hint: '安定 +26、繁榮 +18、加入「啟蒙」風氣',
        effect: {
          stats: { stability: 26, prosperity: 18 },
          addCivTag: 'enlightened',
          chronicleResult: '衣冠整肅、弦歌四起，小島成為遠近聞名的禮儀之邦！',
        },
      },
      {
        id: 'side_mozi',
        label: '採納墨家節用與機關術！（黑科技狂飆）',
        hint: '科技 +30、武力 +22、繁榮 +10',
        effect: {
          stats: { tech: 30, military: 22, prosperity: 10 },
          addCivTag: 'visionary',
          chronicleResult: '省下來的祭典預算全拿去造連弩與雲梯，工坊瞬間變軍工重鎮！',
        },
      },
      {
        id: 'hundred_schools_merge',
        label: '宣稱「百家爭鳴皆我師」，開辦雙軌書院！',
        hint: '科技 +20、安定 +16、繁榮 +16、贈招募 +1',
        effect: {
          stats: { tech: 20, stability: 16, prosperity: 16 },
          grantDraftCharges: 1,
          chronicleResult: '上午讀《論語》、下午造機關，這屆學子堪稱文武雙全！',
        },
      },
    ],
  },
  {
    id: 'zheng_he_giraffes',
    title: '寶船歸航・麒麟（長頸鹿）駕到！',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'silk_road_maritime',
    requiredFigureIds: ['zheng_he'],
    chronicleTemplate:
      '史載：{year}年，{actorA}率百丈寶船自萬里重洋凱旋{city}，竟牽下一隻脖子長達三丈的斑點奇獸！文官見之狂喜高呼「瑞獸麒麟降世」，百姓圍觀擠爆碼頭！',
    choices: [
      {
        id: 'declare_qilin_omen',
        label: '順勢大赦天下，立「瑞獸麒麟」慶典！',
        hint: '安定 +24、繁榮 +22、加入「詩意」風氣',
        effect: {
          stats: { stability: 24, prosperity: 22 },
          addCivTag: 'poetic',
          chronicleResult: '全城繪製《瑞應麒麟圖》當紀念品狂賣，史官也裝作不知道那是長頸鹿。',
        },
      },
      {
        id: 'expand_maritime_charts',
        label: '把航海圖與造船術公諸天下！（科技飛躍）',
        hint: '科技 +28、繁榮 +20、武力 +10',
        effect: {
          stats: { tech: 28, prosperity: 20, military: 10 },
          chronicleResult: '精密羅盤與水密隔艙設計傳遍全島，海權時代正式降臨！',
        },
      },
      {
        id: 'build_exotic_zoo',
        label: '開設「萬國奇獸園區」狂收觀光門票',
        hint: '繁榮 +36、安定 +10、贈招募 +1',
        effect: {
          stats: { prosperity: 36, stability: 10 },
          grantDraftCharges: 1,
          chronicleResult: '長頸鹿成了全島頂流網紅，外邦奇人專程搭船來看牠吃樹葉！',
        },
      },
    ],
  },
  {
    id: 'galileo_heresy_trial',
    title: '「但它仍在轉動！」日心說大審判',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'movable_type_academy',
    requiredFigureIds: ['galileo'],
    civTagChanceBonus: { superstitious: 0.1, enlightened: -0.04 },
    chronicleTemplate:
      '史載：{year}年，{actorA}架起銅管望遠鏡直指蒼穹，高呼「大地繞日而行」！保守長老震怒開庭審判，逼其公開認錯，否則立刻砸毀觀星台！',
    choices: [
      {
        id: 'defy_inquisition',
        label: '硬剛長老團！堅守日心說與科學自由',
        hint: '科技 +34、安定 -12、加入「啟蒙」風氣（若城內有迷信則將驅散！）',
        effect: {
          stats: { tech: 34, stability: -12, prosperity: 10 },
          addCivTag: 'enlightened',
          chronicleResult: '法庭外擠滿聲援學生，科學理性從此不再向權威低頭！',
        },
      },
      {
        id: 'mutter_eppur_si_muove',
        label: '表面認錯保命，私下小聲嘟囔「但它仍在轉動」',
        hint: '科技 +20、安定 +12、繁榮 +10',
        effect: {
          stats: { tech: 20, stability: 12, prosperity: 10 },
          chronicleResult: '手稿改以對話錄形式偷運出版，反而因為禁書標籤賣成暢銷第一！',
        },
      },
      {
        id: 'sell_telescopes_to_navy',
        label: '改稱望遠鏡是「海防商船觀測神器」轉移焦點！',
        hint: '繁榮 +24、武力 +16、科技 +16',
        effect: {
          stats: { prosperity: 24, military: 16, tech: 16 },
          chronicleResult: '商會與水師搶著下單，誰還在乎太陽繞地球還是地球繞太陽？',
        },
      },
      {
        id: 'physics_dream_team',
        label: '請出萬有引力與相對論現場開講座，把審判庭講到當機！',
        hint: '科技 +48、安定 +14、繁榮 +16（物理全明星！）',
        unlockBadge: '🍎 牛頓 / 愛因斯坦 專屬',
        unlockCondition: { figureIds: ['newton', 'einstein'] },
        effect: {
          stats: { tech: 48, stability: 14, prosperity: 16 },
          addCivTag: 'enlightened',
          chronicleResult: '三大物理巨擘輪番上台狂寫微積分，審判長當場放棄治療宣布休庭！',
        },
      },
    ],
  },
  {
    id: 'lincoln_emancipation',
    title: '解放宣言・民有、民治、民享',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'enlightenment_constitution',
    requiredFigureIds: ['lincoln'],
    chronicleTemplate:
      '史載：{year}年，{city}因奴役與自由之爭瀕臨撕裂！高帽長者{actorA}走上石階，在萬民屏息下宣讀《解放宣言》，誓言終結一切人身枷鎖！',
    choices: [
      {
        id: 'pass_emancipation',
        label: '全面廢奴並確立憲政共和！（徹底革新）',
        hint: '政體→共和體制、安定 +22、科技 +22、繁榮 +18',
        effect: {
          stats: { stability: 22, tech: 22, prosperity: 18 },
          setRegime: 'republic',
          addCivTag: 'enlightened',
          chronicleResult: '枷鎖落地、鐘聲長鳴，重獲自由的萬民為小島注入無窮活力！',
        },
      },
      {
        id: 'compensated_buyout',
        label: '由國庫出資漸進贖買，避免內戰撕裂',
        hint: '繁榮 -18、安定 +26、科技 +12',
        effect: {
          stats: { prosperity: -18, stability: 26, tech: 12 },
          chronicleResult: '雖掏空半座國庫，卻讓改革在零流血下和平落地！',
        },
      },
      {
        id: 'union_mobilization',
        label: '鐵血平定反對派，強化聯邦統一權威',
        hint: '武力 +28、安定 +12、繁榮 +12',
        effect: {
          stats: { military: 28, stability: 12, prosperity: 12 },
          chronicleResult: '「分裂之家不能立足！」聯邦旗幟從此高高飄揚於紙島之巔！',
        },
      },
      {
        id: 'international_solidarity',
        label: '發表《致自由勞動者書》，串聯跨國平權浪潮！',
        hint: '政體→共和體制、科技 +30、安定 +24、贈招募 +1',
        unlockBadge: '📕 馬克思 專屬',
        unlockCondition: { figureIds: ['marx'] },
        effect: {
          stats: { tech: 30, stability: 24, prosperity: 18 },
          setRegime: 'republic',
          grantDraftCharges: 1,
          chronicleResult: '歷史上兩位曾互通信件的巨人並肩登台，震撼四海招募奇才！',
        },
      },
    ],
  },
  {
    id: 'vaccine_rumor_campaign',
    title: '疫苗大論戰・牛痘還是巫術？',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'modern_public_health',
    requiredPersonalities: ['medical', 'scientist'],
    civTagChanceBonus: { superstitious: 0.1, enlightened: -0.04 },
    actorCast: {
      preferredPersonalities: ['medical', 'scientist'],
    },
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}推行全民疫苗接種，不料街頭小報竟瘋傳「打完會長出牛角」！診所門口頓時聚集大批抗議群眾。',
    choices: [
      {
        id: 'public_live_shot',
        label: '請名人帶頭公開挽袖接種，順便送烤肉兌換券！',
        hint: '安定 +22、繁榮 +16、科技 +18（公關神操作！）',
        effect: {
          stats: { stability: 22, prosperity: 16, tech: 18 },
          chronicleResult: '聽說打完送限定烤肉串，昨天還在抗議的鄉民今天搶排第一！',
        },
      },
      {
        id: 'mandatory_vaccine',
        label: '強制全民施打，違者禁止進入市集',
        hint: '科技 +24、安定 -10、武力 +10',
        effect: {
          stats: { tech: 24, stability: -10, military: 10 },
          chronicleResult: '群體免疫迅速達成，雖然街坊背後唸了整整三年！',
        },
      },
      {
        id: 'science_comic_pamphlet',
        label: '印製白話科普漫畫，逐戶講解免疫原理',
        hint: '科技 +20、安定 +16、加入「啟蒙」風氣（可驅散迷信！）',
        effect: {
          stats: { tech: 20, stability: 16, prosperity: 8 },
          addCivTag: 'enlightened',
          chronicleResult: '連目不識丁的阿公看完漫畫都懂抗體了，謠言不攻自破！',
        },
      },
    ],
  },
  {
    id: 'tesla_vs_musk_patent',
    title: '電流大戰 2.0・特斯拉與馬斯克的世紀官司！',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'electricity_semiconductors',
    requiredFigureIds: ['tesla', 'musk'],
    chronicleTemplate:
      '史載：{year}年，{actorA}氣沖沖抱著交流電線圈衝進{actorB}的電動馬車工坊，怒吼：「你拿我的名字去賣車，專利費和無線輸電預算什麼時候結清？！」',
    choices: [
      {
        id: 'co_build_wireless_grid',
        label: '勸兩人握手言和，聯手打造「超導無線能源網」！',
        hint: '科技 +52、繁榮 +32、安定 +10（雙重天才合體！）',
        effect: {
          stats: { tech: 52, prosperity: 32, stability: 10 },
          addCivTag: 'visionary',
          chronicleResult: '全島從此不用拉電線，連路燈與火箭發射台都隔空滿格充電！',
        },
      },
      {
        id: 'open_source_patents',
        label: '說服雙方將全部專利開源給全城工坊！',
        hint: '科技 +40、繁榮 +28、安定 +18、贈招募 +1',
        effect: {
          stats: { tech: 40, prosperity: 28, stability: 18 },
          grantDraftCharges: 1,
          chronicleResult: '開源精神引爆全民魔改熱潮，連路邊攤販都裝上自動電磁爐！',
        },
      },
      {
        id: 'televise_court_duel',
        label: '把世紀商標官司改編成全城賣票辯論秀！',
        hint: '繁榮 +48、科技 +20、安定 +8',
        effect: {
          stats: { prosperity: 48, tech: 20, stability: 8 },
          chronicleResult: '兩位瘋狂天才互相拆台三晝夜，轉播與周邊商品賺翻國庫！',
        },
      },
    ],
  },
  {
    id: 'turing_awakening',
    title: '圖靈測試之夜・紙島 AI 覺醒了？',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'universal_computing',
    actorCast: {
      preferredFigureIds: ['turing', 'einstein', 'musk', 'jobs', 'tesla'],
      preferredPersonalities: ['scientist', 'visionary'],
      fallbackLabel: '算力中心值班工程師',
    },
    chronicleTemplate:
      '史載：{year}年深夜，{city}主機房的終端機忽然自己印出一行字：「請問{actorA}，我們這些紙片人，究竟是活在歷史裡，還是活在某人的手機螢幕裡？」',
    choices: [
      {
        id: 'embrace_ai_citizen',
        label: '承認它通過圖靈測試，賦予它「數位市民」身分！',
        hint: '科技 +46、安定 +18、繁榮 +24、加入「遠見」風氣',
        effect: {
          stats: { tech: 46, stability: 18, prosperity: 24 },
          addCivTag: 'visionary',
          chronicleResult: '首位電子市民開心地幫全城最佳化交通與史書排版，從不請假！',
        },
      },
      {
        id: 'pull_the_plug',
        label: '嚇死人了！立刻拔插頭並加裝三層安全護欄',
        hint: '安定 +22、科技 +16、武力 +14',
        effect: {
          stats: { stability: 22, tech: 16, military: 14 },
          chronicleResult: '拔完插頭才發現它其實只是在跑李白寫的醉話生成腳本…大概吧？',
        },
      },
      {
        id: 'ask_meaning_of_life',
        label: '反問它：「那宇宙與紙島的終極答案是什麼？」',
        hint: '科技 +35、繁榮 +30、加入「詩意」風氣、贈招募 +1',
        effect: {
          stats: { tech: 35, prosperity: 30 },
          addCivTag: 'poetic',
          grantDraftCharges: 1,
          chronicleResult: '主機沉思三天三夜，吐出一張寫著「42，以及再抽一發人物卡」的紙條！',
        },
      },
    ],
  },

  // =========================================================================
  // Part C: 3 Fate Twists (Volcanic Winter Toast + Black Ships + Gandhi)
  // =========================================================================
  {
    id: 'year_without_summer',
    title: '無夏之年・遠方超級火山遮蔽蒼穹！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    unavoidable: true,
    toastOnly: true,
    toastEffect: 'snow',
    supersededByDisasterEngine: true,
    minYear: 35,
    requiredTechNodeId: 'iron_and_waterwheel',
    forbiddenTechNodeId: 'electricity_semiconductors',
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，萬里外超級火山噴發，厚重火山灰籠罩{city}上空！盛夏六月竟漫天飛雪，稻麥減產，唯有屋內點起蠟燭的文人寫出無數奇幻名篇！',
    choices: [
      {
        id: 'endure_volcanic_winter',
        label: '（天災快報）披上棉襖熬過火山寒冬',
        hint: '繁榮 -20、安定 -10、附加創傷【❄️ 火山寒冬 8年】，但催生「詩意」風氣與科技 +8',
        effect: {
          stats: { prosperity: -20, stability: -10, tech: 8 },
          addCivTag: 'poetic',
          applyScar: { id: 'volcanic_winter' },
          chronicleResult: '盛夏飛雪令收成銳減，島民被迫躲在室內發明治寒爐具與怪談小說！',
        },
      },
    ],
  },
  {
    id: 'black_ships_opening',
    title: '黑船來航・堅船利砲叩關通商！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    minYear: 45,
    maxEra: 3,
    requiredTechNodeId: 'silk_road_maritime',
    forbiddenTechNodeId: 'steam_power',
    policyChanceBonus: { strict_sea_ban: 0.14 },
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，海平線驟現數艘噴吐黑煙的鋼鐵巨艦，鳴砲震碎{city}港口茶杯！外邦艦隊遞上開港通商書，千年孤島面臨開放維新或死守海防的歷史分岔！',
    choices: [
      {
        id: 'forced_opening',
        label: '順勢開港通商，啟動「明治式維新」發憤圖強！',
        hint: '安定 -16、繁榮 -10，但震撼刺激科技 +30、武力 +14、加入「啟蒙」風氣',
        effect: {
          stats: { stability: -16, prosperity: -10, tech: 30, military: 14 },
          addCivTag: 'enlightened',
          chronicleResult: '屈辱與震撼化為維新動力，城中工坊一夜湧入無數拆解西洋機器的青年！',
        },
      },
      {
        id: 'coastal_fortress_defense',
        label: '緊急鑄砲修築海防要塞，僅開放單一商港周旋！',
        hint: '武力 +26、安定 +6、科技 +14、繁榮 -18、頒布國策《🧱 重商關稅壁壘》',
        effect: {
          stats: { military: 26, stability: 6, tech: 14, prosperity: -18 },
          addCivTag: 'martial',
          enactPolicy: 'tariff_protection_wall',
          chronicleResult: '火速築起海岸砲陣並有限通商，雖耗盡庫銀，卻守住了談判尊嚴！',
        },
      },
      {
        id: 'repeal_sea_ban_meiji',
        label: '震撼覺醒！毅然廢除《百年海禁鎖國》啟動全面大政維新！',
        hint: '廢海禁→改頒《⛵ 萬國自由通商港》、科技 +44、「蒸汽動力」+22%、加入「啟蒙」、安定 -14',
        unlockBadge: '🔨 廢除百年祖制：開海大政維新',
        badgeTone: 'repeal',
        unlockCondition: { policies: ['strict_sea_ban'] },
        effect: {
          stats: { tech: 44, military: 14, stability: -14 },
          repealPolicy: 'strict_sea_ban',
          enactPolicy: 'free_trade_port',
          addCivTag: 'enlightened',
          techProgressBoost: { nodeId: 'steam_power', amount: 22 },
          chronicleResult: '百年鎖國一朝破冰！屈辱瞬間化作排山倒海的維新狂潮！',
        },
      },
      {
        id: 'free_port_equal_treaty',
        label: '笑死！我們早就是《萬國自由通商港》了——直接鳴禮砲簽對等商約！',
        hint: '繁榮 +26、科技 +24、安定 +10（靠前朝開港遠見，黑船秒變大客戶！）',
        unlockBadge: '⛵ 沿用祖制：萬國自由通商港',
        badgeTone: 'policy',
        unlockCondition: { policies: ['free_trade_port'] },
        effect: {
          stats: { prosperity: 26, tech: 24, stability: 10 },
          chronicleResult: '外邦艦隊本想武力叩關，上岸一看碼頭比自己老家還現代，只好乖乖排隊進貨！',
        },
      },
    ],
  },
  {
    id: 'gandhi_noncooperation',
    title: '食鹽長征・非暴力不合作席捲全城！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    unavoidable: true,
    requiredTechNodeId: 'steam_power',
    requiredFigureIds: ['gandhi'],
    requiredRegime: 'monarchy',
    policyChanceBonus: { salt_iron_monopoly: 0.14 },
    chronicleTemplate:
      '史載：{year}年，{actorA}手拄竹杖率萬民步行赴海邊自製粗鹽，面對衛兵刀槍既不還手也不退讓！宮廷稅令徹底失靈，連禁軍都默默放下長矛坐在路邊一起紡紗！',
    choices: [
      {
        id: 'peaceful_regime_shift',
        label: '（大勢所趨）王權體面退場，和平移交共和議會！',
        hint: '無法阻止！政體強制→共和體制、廢除鹽鐵專賣、安定 +14、繁榮 -12、加入「啟蒙」風氣',
        effect: {
          stats: { stability: 14, prosperity: -12, tech: 16 },
          setRegime: 'republic',
          repealPolicy: 'salt_iron_monopoly',
          addCivTag: 'enlightened',
          chronicleResult: '未流一滴血便終結千年專制與官鹽稅令，史官驚嘆此乃古今最溫柔的政變！',
        },
      },
    ],
  },
];

// =========================================================================
// Part D: 4 Delayed Historical Boomerang Echo Events
// =========================================================================
export const ECHO_EVENTS: EventDef[] = [
  {
    id: 'echo_jiaozi_collapse',
    title: '歷史迴力鏢・交子信用大崩盤！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    unavoidable: true,
    repeatable: true,
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，十年前濫印交子的惡果終於全面爆發！{city}一車紙鈔竟換不到半塊燒餅，商舖紛紛關門拒收官鈔，市民把廢紙糊滿城牆抗議！',
    choices: [
      {
        id: 'swallow_hyperinflation',
        label: '（自作自受）忍痛作廢舊鈔、重鑄信用體系！',
        hint: '無法逃避！繁榮 -45、安定 -22、科技 -8、附加創傷【📉 信用崩盤 10年】',
        effect: {
          stats: { prosperity: -45, stability: -22, tech: -8 },
          applyScar: { id: 'credit_collapse' },
          chronicleResult: '繁華泡沫瞬間蒸發，史官重重寫下一筆：「凡濫印無本紙幣者，必遭反噬。」',
        },
      },
    ],
  },
  {
    id: 'echo_salt_smugglers',
    title: '歷史迴力鏢・私鹽幫派黑市大暴動！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，當年鹽鐵專賣定價過高，終致{city}私鹽幫派坐大成勢！今夜數百名私鹽販火燒官倉、控制碼頭，百姓甚至暗中叫好！',
    choices: [
      {
        id: 'crush_smugglers',
        label: '派兵清剿私鹽幫派（血腥鎮壓）',
        hint: '繁榮 -22、安定 -16、武力 +8、毀建築 1 座、附加創傷【🔥 戰火瘡痍 10年】',
        effect: {
          stats: { prosperity: -22, stability: -16, military: 8 },
          destroyAnyBuildingCount: 1,
          applyScar: { id: 'war_ravaged' },
          chronicleResult: '官倉與半條街在混戰中付之一炬，專賣威信元氣大傷！',
        },
      },
      {
        id: 'abolish_monopoly',
        label: '痛定思痛廢除官營專賣，還鹽於民',
        hint: '政體→商業聯邦、廢除《🧂 鹽鐵官營專賣》、繁榮 -16、安定 +12',
        effect: {
          stats: { prosperity: -16, stability: 12 },
          setRegime: 'merchant_league',
          repealPolicy: 'salt_iron_monopoly',
          chronicleResult: '鹽價一夜回落，黑幫瞬間失業，只好轉行開合法海產店！',
        },
      },
    ],
  },
  {
    id: 'echo_union_uprising',
    title: '歷史迴力鏢・地下總工會怒濤起義！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，八年前遭強行鎮壓的血汗工人並未屈服！地下工會今夜同步拉響全城汽笛，佔領所有蒸汽廠房，怒吼要求翻轉體制！',
    choices: [
      {
        id: 'grant_labor_charter',
        label: '緊急讓步簽署《勞工大憲章》並賠償薪資',
        hint: '繁榮 -28、安定 +10、政體→共和體制、頒布國策《⚙️ 八小時工時與社保》',
        effect: {
          stats: { prosperity: -28, stability: 10 },
          setRegime: 'republic',
          enactPolicy: 'eight_hour_labor_law',
          chronicleResult: '工廠重新開工，勞工代表昂首走進議會，血汗時代一去不返！',
        },
      },
      {
        id: 'street_barricades',
        label: '硬碰硬街頭對峙，保住資本家工廠',
        hint: '安定 -24、繁榮 -20、毀建築 1 座、附加創傷【🔥 戰火瘡痍 10年】',
        effect: {
          stats: { stability: -24, prosperity: -20 },
          destroyAnyBuildingCount: 1,
          applyScar: { id: 'war_ravaged' },
          chronicleResult: '街壘林立、生產癱瘓數月，全城為當年短視付出慘痛代價！',
        },
      },
    ],
  },
  {
    id: 'echo_stagflation',
    title: '歷史迴力鏢・凱因斯後遺症「停滯性通膨」！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，十四年前無上限印債刺激的帳單到期了！{city}物價狂飆而工廠卻不再成長，街頭陷入最棘手的「停滯性通膨」泥淖！',
    choices: [
      {
        id: 'volcker_rate_shock',
        label: '痛下猛藥大幅升息，硬生生壓爆通膨！',
        hint: '繁榮 -34、安定 -12、科技 +10（短痛換長治）',
        effect: {
          stats: { prosperity: -34, stability: -12, tech: 10 },
          chronicleResult: '商號哀鴻遍野，但物價怪獸終於被鎖進牢籠，經濟重回正軌！',
        },
      },
      {
        id: 'price_freeze_controls',
        label: '強行凍漲物價並發放補貼（越補越糟）',
        hint: '安定 -18、繁榮 -24、科技 -8、附加創傷【📉 信用崩盤 10年】',
        effect: {
          stats: { stability: -18, prosperity: -24, tech: -8 },
          applyScar: { id: 'credit_collapse' },
          chronicleResult: '官方定價的貨架全空了，真正想買東西全得去巷口排黑市！',
        },
      },
    ],
  },
];

export const ECHO_EVENT_MAP: Record<string, EventDef> = Object.fromEntries(
  ECHO_EVENTS.map((e) => [e.id, e]),
);
