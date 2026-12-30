import type { EventDef } from '../engine/types';

/**
 * v5.1 — 19 Bespoke Solo Signature Events (1 for EVERY single v5.0 new figure!)
 * Ensures recruiting ANY new figure immediately unlocks unique historical drama even without their destiny partner.
 */
export const SOLO_SIGNATURE_EVENTS_V5: EventDef[] = [
  {
    id: 'solo_trump_tariff_summit',
    title: '關稅談判秀・海湖紙島交易峰會',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['trump'],
    chronicleTemplate:
      '史載：{year}年，{actorA}在{city}碼頭架起鍍金講台，高舉巨幅關稅看板向鄰邦商船喊話：「要進我們這座最棒的紙島做生意，先坐下來重新談判！」全城商戶屏息靜待結果。',
    choices: [
      {
        id: 'tariff_hardball',
        label: '極限施壓！加徵懲罰性關稅保護本土工坊',
        hint: '繁榮 +22、武力 +10、實施【🛡️ 保護關稅壁壘】，但鄰邦外交惡化',
        effect: {
          stats: { prosperity: 22, military: 10, stability: -4 },
          enactPolicy: 'tariff_protection_wall',
          diplomacyShift: 'worsen',
          chronicleResult: '本土工坊訂單暴增，外邦商團氣急敗壞卻也無可奈何！',
        },
      },
      {
        id: 'golden_tower_deal',
        label: '改簽「免稅投資換地標開發」雙贏協議！',
        hint: '繁榮 +18、市民 +30 人、民心 +8、外交轉向友善',
        effect: {
          stats: { prosperity: 18, stability: 6 },
          citizenPopDelta: 30,
          citizenMoraleDelta: 8,
          diplomacyShift: 'improve',
          chronicleResult: '外資湧入蓋起金光閃閃的商旅大樓，{actorA}盛讚這是「世紀最佳交易」！',
        },
      },
    ],
  },
  {
    id: 'solo_thatcher_big_bang',
    title: '鐵娘子金融大改革・私有化震撼彈',
    category: 'curated',
    rarity: 'SR',
    requiredFigureIds: ['thatcher'],
    chronicleTemplate:
      '史載：{year}年，{actorA}翻開{city}連年虧損的官營帳本，語氣堅定宣布「大鬆綁計畫」：開放金融市場、釋出官營工坊股權、嚴控赤字，引來商界歡呼與工會怒吼。',
    choices: [
      {
        id: 'full_big_bang',
        label: '鐵腕推行徹底私有化與金融自由港！',
        hint: '繁榮 +26、科技 +10、安定 -8、市民民心 -8',
        effect: {
          stats: { prosperity: 26, tech: 10, stability: -8 },
          citizenMoraleDelta: -8,
          chronicleResult: '資金如潮水湧入紙島交易所，商貿爆發式成長，但也留下尖銳的貧富爭論。',
        },
      },
      {
        id: 'employee_shares',
        label: '推行「員工認股制」，讓市民一同分享私有化紅利！',
        hint: '繁榮 +16、安定 +10、市民民心 +10',
        effect: {
          stats: { prosperity: 16, stability: 10, tech: 6 },
          citizenMoraleDelta: 10,
          chronicleResult: '街坊百姓人人握有工坊股票，改革阻力頓時化為全民創業熱潮！',
        },
      },
    ],
  },
  {
    id: 'solo_leekuanyew_garden_city',
    title: '花園法治島・廉政與雙語學堂大計',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['lee_kuan_yew'],
    chronicleTemplate:
      '史載：{year}年，{actorA}巡視{city}窄巷後拍案定調：「小島沒有天然資源，唯有法治、廉潔、綠化與雙語教育，方能在強敵環伺的汪洋中脫穎而出！」',
    choices: [
      {
        id: 'clean_efficient_state',
        label: '頒行「高薪養廉＋嚴罰貪腐＋組屋安居」全套新政！',
        hint: '安定 +18、繁榮 +18、市民民心 +12、市民 +35 人',
        effect: {
          stats: { stability: 18, prosperity: 18, tech: 8 },
          citizenMoraleDelta: 12,
          citizenPopDelta: 35,
          chronicleResult: '貪墨絕跡、街巷綠樹成蔭，外邦商團讚譽紙島為世界最宜居的秩序之港！',
        },
      },
      {
        id: 'global_talent_hub',
        label: '重金興辦雙語科技書院，全面吸引四海人才！',
        hint: '科技 +18、繁榮 +14、當前科技進度 +25%、贈招募 +1',
        effect: {
          stats: { tech: 18, prosperity: 14, stability: 8 },
          activeTechBoost: 25,
          grantDraftCharges: 1,
          chronicleResult: '四海英才慕名而來，紙島學府成為東西智慧交匯的閃亮樞紐！',
        },
      },
    ],
  },
  {
    id: 'solo_churchill_war_room',
    title: '地下作戰室・熱血廣播凝聚全島！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['churchill'],
    chronicleTemplate:
      '史載：{year}年，外海局勢風雲莫測，叼著雪茄的{actorA}在{city}地窖架起全島大聲公，慷慨陳詞：「我所能奉獻的只有熱血、辛勞、眼淚與汗水！」全島百姓聞聲熱淚盈眶。',
    choices: [
      {
        id: 'finest_hour_rally',
        label: '號召「最光輝時刻」全民民防總動員！',
        hint: '武力 +24、安定 +12、市民民心 +14、民風→尚武',
        effect: {
          stats: { military: 24, stability: 12 },
          citizenMoraleDelta: 14,
          addCivTag: 'martial',
          chronicleResult: '市民自發組織巡防與後勤，紙島上下一心，外敵偵察船見狀悄然退避！',
        },
      },
      {
        id: 'iron_diplomacy',
        label: '以強大軍備為後盾，展開靈活合縱外交！',
        hint: '武力 +14、繁榮 +14、外交好轉、安定 +8',
        effect: {
          stats: { military: 14, prosperity: 14, stability: 8 },
          diplomacyShift: 'improve',
          chronicleResult: '「沒有永遠的敵人，只有永遠的利益」——紙島在列強夾縫中贏得尊重！',
        },
      },
    ],
  },
  {
    id: 'solo_fdr_fireside_new_deal',
    title: '爐邊談話・百日新政點亮希望！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['fdr'],
    chronicleTemplate:
      '史載：{year}年，{actorA}於夜色中開啟溫厚誠懇的「爐邊談話」，向{city}千家萬戶解釋財政與基建藍圖，呼籲百姓重拾信心、以工代賑共度時艱。',
    choices: [
      {
        id: 'public_works_boom',
        label: '啟動「紙島百日大基建」・修橋鋪路加建公屋！',
        hint: '繁榮 +18、安定 +14、市民 +45 人、市民繁榮熱潮 6 年',
        effect: {
          stats: { prosperity: 18, stability: 14, tech: 6 },
          citizenPopDelta: 45,
          citizenMoraleDelta: 12,
          citizenBoomYears: 6,
          chronicleResult: '工地歌聲四起、百業復甦，市民從此把爐邊廣播奉為最溫暖的夜曲！',
        },
      },
      {
        id: 'social_safety_charter',
        label: '簽署《市民保障與工時憲章》，長治久安！',
        hint: '安定 +18、市民民心 +14、民風→開明',
        effect: {
          stats: { stability: 18, prosperity: 10 },
          citizenMoraleDelta: 14,
          addCivTag: 'enlightened',
          chronicleResult: '完善保障消弭了動盪陰影，百姓安居樂業，城市凝聚力達至空前高度。',
        },
      },
    ],
  },
  {
    id: 'solo_che_grassroots_clinic',
    title: '摩托車義診行・草根掃盲與民心火種',
    category: 'curated',
    rarity: 'SR',
    requiredFigureIds: ['che_guevara'],
    chronicleTemplate:
      '史載：{year}年，原為醫者的{actorA}背起藥箱走遍{city}最偏遠的漁村與貧巷，一面免費替百姓看診，一面在油燈下教農工讀書識字，街坊青年紛紛自發追隨。',
    choices: [
      {
        id: 'rural_clinic_literacy',
        label: '撥款支持全島巡迴義診與免費夜校！',
        hint: '市民民心 +16、安定 +12、市民 +35 人、科技 +8（繁榮 -8）',
        effect: {
          stats: { stability: 12, tech: 8, prosperity: -8 },
          citizenMoraleDelta: 16,
          citizenPopDelta: 35,
          chronicleResult: '識字率與健康度雙雙飆升，底層街坊對城邦充滿自豪與歸屬感！',
        },
      },
      {
        id: 'people_militia_spark',
        label: '順勢組建熱血青年護衛隊，打破權貴壟斷！',
        hint: '武力 +18、科技 +10、政體→民主共和（安定 -6）',
        effect: {
          stats: { military: 18, tech: 10, stability: -6 },
          setRegime: 'republic',
          citizenMoraleDelta: 8,
          chronicleResult: '理想主義浪潮席捲議事廣場，舊權貴乖乖讓出特權席位！',
        },
      },
    ],
  },
  {
    id: 'solo_jensen_keynote',
    title: '皮衣教主算力發表會・夜市巡禮奇景！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['jensen_huang'],
    chronicleTemplate:
      '史載：{year}年，身著黑皮衣的{actorA}在{city}廣場搭起巨幕，一口氣端出劃時代平行運算架構，會後還熱情逛遍夜市請全體街坊吃熱炒，全島掀起了「算力狂潮」！',
    choices: [
      {
        id: 'build_compute_cluster',
        label: '全力加碼萬卡算力中樞！買越多、省越多！',
        hint: '科技 +26、當前科技進度 +35%、民風→前瞻（繁榮 -8）',
        effect: {
          stats: { tech: 26, prosperity: -8, stability: 4 },
          activeTechBoost: 35,
          addCivTag: 'visionary',
          chronicleResult: '「The more you buy, the more you save!」科研進度一日千里，外邦學界爭相朝聖！',
        },
      },
      {
        id: 'night_market_tech_fest',
        label: '合辦「夜市科技嘉年華」，讓算力紅利惠及市井！',
        hint: '科技 +16、繁榮 +18、市民民心 +14、市民繁榮熱潮 5 年',
        effect: {
          stats: { tech: 16, prosperity: 18, stability: 6 },
          citizenMoraleDelta: 14,
          citizenBoomYears: 5,
          chronicleResult: '從麵攤老闆到學童都在聊平行運算，紙島成了最接地氣的科技之都！',
        },
      },
    ],
  },
  {
    id: 'solo_gates_desktop_foundation',
    title: '每張書桌一台機器・軟體霸業與公益基金',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['bill_gates'],
    chronicleTemplate:
      '史載：{year}年，{actorA}提出宏大願景：「讓{city}每家書桌都跑起同一套開放視窗作業標準」，同時宣布願把半數財富投入疫病防治與淨水公益基金！',
    choices: [
      {
        id: 'universal_os_standard',
        label: '推廣全島統一標準軟體生態，讓百業數位起飛！',
        hint: '科技 +22、繁榮 +20、當前科技進度 +25%',
        effect: {
          stats: { tech: 22, prosperity: 20, stability: 4 },
          activeTechBoost: 25,
          chronicleResult: '書院、商會與帳房全數無縫互通，行政與研發效率翻倍跳升！',
        },
      },
      {
        id: 'global_health_foundation',
        label: '主推「紙島公衛公益基金會」，根絕疫病陰霾！',
        hint: '安定 +16、科技 +14、市民民心 +14、市民 +35 人',
        effect: {
          stats: { stability: 16, tech: 14, prosperity: 8 },
          citizenMoraleDelta: 14,
          citizenPopDelta: 35,
          chronicleResult: '免費疫苗與淨水設施覆蓋全島，百姓壽命與幸福感創下歷史新高！',
        },
      },
    ],
  },
  {
    id: 'solo_buffett_shareholder_feast',
    title: '奧馬哈紙島股東大會・複利護城河宣言',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['buffett'],
    chronicleTemplate:
      '史載：{year}年，{actorA}在{city}市集擺開長桌開講年度投資信，手拿漢堡與可樂微笑提醒：「別追逐熱錢泡沫，把國庫押在有寬闊護城河的民生實業上，時間會替我們變魔術。」',
    choices: [
      {
        id: 'moat_sovereign_fund',
        label: '成立「長期實業護城河基金」，穩健滾雪球！',
        hint: '繁榮 +24、安定 +14、市民民心 +8',
        effect: {
          stats: { prosperity: 24, stability: 14 },
          citizenMoraleDelta: 8,
          chronicleResult: '紙島躲過三次外邦金融泡沫，國庫厚實得令列強稱羨！',
        },
      },
      {
        id: 'citizen_savings_education',
        label: '開辦全民理財學堂，教街坊遠離高利貸與龐氏騙局！',
        hint: '繁榮 +14、安定 +16、市民民心 +14、外交好轉',
        effect: {
          stats: { prosperity: 14, stability: 16 },
          citizenMoraleDelta: 14,
          diplomacyShift: 'improve',
          chronicleResult: '家家戶戶養成穩健儲蓄與實業投資習慣，紙島信用評級登上天下第一！',
        },
      },
    ],
  },
  {
    id: 'solo_bezos_prime_network',
    title: '隔日達商業飛輪・全島極速物流網！',
    category: 'curated',
    rarity: 'SR',
    requiredFigureIds: ['bezos'],
    chronicleTemplate:
      '史載：{year}年，{actorA}把城裡一間小書店改造成覆蓋全島的「隔日達」倉儲物流網，更順手把多餘的帳房算力租給各國商號，整個商界瞬間天翻地覆！',
    choices: [
      {
        id: 'prime_logistics_empire',
        label: '全面打通「全島極速快遞＋雲端帳房」雙飛輪！',
        hint: '繁榮 +24、科技 +16、市民繁榮熱潮 5 年（民心 -4）',
        effect: {
          stats: { prosperity: 24, tech: 16, stability: 2 },
          citizenBoomYears: 5,
          citizenMoraleDelta: -4,
          chronicleResult: '早上點單、傍晚送到門口，全島消費熱度炸裂，唯獨送貨夥計直呼腿軟！',
        },
      },
      {
        id: 'fair_courier_bonus',
        label: '給倉儲與快遞夥計加發高薪與休假，穩健擴張！',
        hint: '繁榮 +16、科技 +12、市民民心 +10、安定 +10',
        effect: {
          stats: { prosperity: 16, tech: 12, stability: 10 },
          citizenMoraleDelta: 10,
          chronicleResult: '口碑與效率雙收，外邦商團搶著加盟紙島物流網路！',
        },
      },
    ],
  },
  {
    id: 'solo_morris_foundry_yield',
    title: '無塵室良率奇蹟・專注代工護國神山！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['morris_chang'],
    chronicleTemplate:
      '史載：{year}年，{actorA}在{city}立下震撼業界的鐵律：「我們絕不自己做品牌跟客戶搶飯碗，只把最困難的精密製程良率做到天下第一！」全球工坊紛紛捧著設計圖上門排隊。',
    choices: [
      {
        id: 'pure_play_foundry',
        label: '堅持純代工與最高誠信，把全天下客戶全綁進紙島！',
        hint: '科技 +24、繁榮 +22、安定 +10、外交大幅好轉',
        effect: {
          stats: { tech: 24, prosperity: 22, stability: 10 },
          diplomacyShift: 'improve',
          activeTechBoost: 25,
          chronicleResult: '各國為確保晶片不斷鏈，主動維護紙島和平，真正築起「護國神山」！',
        },
      },
      {
        id: 'craftsman_apprentice_school',
        label: '建立「精密製程師徒學院」，培養百年工程紀律！',
        hint: '科技 +18、安定 +14、市民 +35 人、民心 +10',
        effect: {
          stats: { tech: 18, stability: 14, prosperity: 12 },
          citizenPopDelta: 35,
          citizenMoraleDelta: 10,
          chronicleResult: '精益求精的職人文化深植人心，任何複雜奇器在紙島都能穩定量產！',
        },
      },
    ],
  },
  {
    id: 'solo_disney_storybook_studio',
    title: '紙島夢想影城・童話樂園盛大開幕！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['disney'],
    chronicleTemplate:
      '史載：{year}年，{actorA}將{city}的古今傳奇全畫成會動的有聲動畫，更提議在島心打造一座「大人小孩都會忘記煩惱的童話夢想王國」，全城男女老少瞬間沸騰！',
    choices: [
      {
        id: 'open_dream_kingdom',
        label: '全力興建「紙上童話夢想樂園」與每夜煙火秀！',
        hint: '繁榮 +24、市民民心 +16、民風→詩意、市民繁榮熱潮 6 年',
        effect: {
          stats: { prosperity: 24, stability: 10 },
          citizenMoraleDelta: 16,
          citizenBoomYears: 6,
          addCivTag: 'poetic',
          diplomacyShift: 'improve',
          chronicleResult: '外邦旅人搭船蜂擁而來，歡笑與煙火讓紙島成為世人嚮往的快樂王國！',
        },
      },
      {
        id: 'cultural_export_studio',
        label: '把紙島歪史拍成系列動畫遠銷四海，打造文化軟實力！',
        hint: '繁榮 +18、科技 +12、安定 +12、贈招募 +1',
        effect: {
          stats: { prosperity: 18, tech: 12, stability: 12 },
          grantDraftCharges: 1,
          addCivTag: 'poetic',
          chronicleResult: '連鄰國皇室都追著催更下一集，紙島文化影響力瞬間紅遍天下！',
        },
      },
    ],
  },
  {
    id: 'solo_soros_currency_blitz',
    title: '金融巨鱷狙擊戰・反身性匯率風暴！',
    category: 'curated',
    rarity: 'SR',
    requiredFigureIds: ['soros'],
    chronicleTemplate:
      '史載：{year}年，{actorA}盯著外邦僵化的固定匯率冷笑一聲：「他們的央行外匯存底早就虛有其表，只要我們籌組基金大舉做空，一夜便能賺進十年國庫！」',
    choices: [
      {
        id: 'launch_currency_raid',
        label: '放手豪賭！發動跨海匯率狙擊戰！（高風險高回報）',
        hint: '65% 狂賺繁榮 +38、科技 +8｜35% 反遭夾空（繁榮 -18、安定 -12）',
        effect: {
          gamble: [
            {
              weight: 65,
              outcomeBadge: '💰 擊穿外邦央行！',
              stats: { prosperity: 38, tech: 8, stability: 2 },
              diplomacyShift: 'worsen',
              chronicleResult: '外邦匯率一夕崩盤，{actorA}微笑收網，紙島國庫湧入天文數字盈餘！',
            },
            {
              weight: 35,
              outcomeBadge: '📉 慘遭多國聯手軋空！',
              stats: { prosperity: -18, stability: -12 },
              citizenMoraleDelta: -8,
              chronicleResult: '鄰國央行緊急注資反殺，紙島對沖基金認賠收場，街頭一片嘩然！',
            },
          ],
          chronicleResult: '跨海金融戰鐘聲敲響！',
        },
      },
      {
        id: 'open_society_grant',
        label: '放棄狙擊，改以「開放社會獎學金」培育啟蒙與外交！',
        hint: '科技 +14、安定 +12、民風→開明、外交好轉',
        effect: {
          stats: { tech: 14, stability: 12, prosperity: 8 },
          addCivTag: 'enlightened',
          diplomacyShift: 'improve',
          chronicleResult: '跨國學者與記者齊聚紙島交流，換來難得的和平聲譽與思想繁榮。',
        },
      },
    ],
  },
  {
    id: 'solo_zhuyuanzhang_undercover',
    title: '洪武微服私訪・鐵血查辦糧倉碩鼠！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['zhu_yuanzhang'],
    chronicleTemplate:
      '史載：{year}年，{actorA}換上布衣微服走進{city}糧市，當場抓包倉官剋扣民糧、虛報帳冊！他龍顏大怒拍案喝道：「咱最恨貪官污吏，今日定要殺雞儆猴！」',
    choices: [
      {
        id: 'iron_anti_corruption',
        label: '抄沒貪官私產全數發給百姓，重修黃冊與魚鱗圖冊！',
        hint: '繁榮 +20、安定 +12、市民民心 +14、市民 +30 人',
        effect: {
          stats: { prosperity: 20, stability: 12 },
          citizenMoraleDelta: 14,
          citizenPopDelta: 30,
          chronicleResult: '百姓高呼青天大老爺，田賦帳冊從此清清楚楚，再無人敢中飽私囊！',
        },
      },
      {
        id: 'coastal_patrol_guard',
        label: '整肅軍紀並擴編衛所屯田，寓兵於農！',
        hint: '武力 +20、安定 +12、繁榮 +10',
        effect: {
          stats: { military: 20, stability: 12, prosperity: 10 },
          chronicleResult: '衛所軍士農忙耕作、農閒操練，不花額外軍費就養出精銳守軍！',
        },
      },
    ],
  },
  {
    id: 'solo_dongzhuo_meiwu_vault',
    title: '郿塢黃金庫・西涼鐵騎與民怨暗潮',
    category: 'curated',
    rarity: 'SR',
    requiredFigureIds: ['dong_zhuo'],
    chronicleTemplate:
      '史載：{year}年，{actorA}在{city}郊外圈地築起高牆堡壘「郿塢」，宣稱裡面囤了夠吃三十年的金銀糧草，手下西涼鐵騎氣焰熏天，街坊百姓卻暗自咬牙切齒。',
    choices: [
      {
        id: 'open_meiwu_for_defense',
        label: '勒令把郿塢改成「官民共享戰備金庫」並約束西涼軍紀！',
        hint: '武力 +18、繁榮 +14、安定 +6、市民民心 +6',
        effect: {
          stats: { military: 18, prosperity: 14, stability: 6 },
          citizenMoraleDelta: 6,
          chronicleResult: '高牆堡壘化為城邦後盾，西涼兵見軍法嚴明也收斂了跋扈氣焰！',
        },
      },
      {
        id: 'mint_small_coins',
        label: '默許 {actorA} 橫徵暴斂鑄五銖小錢，急速擴充鐵騎！',
        hint: '武力 +28、繁榮 +12，但安定 -14、市民民心 -14',
        effect: {
          stats: { military: 28, prosperity: 12, stability: -14 },
          citizenMoraleDelta: -14,
          addCivTag: 'martial',
          chronicleResult: '鐵騎威震四方、無人敢犯，但城中物價飛漲、街頭怨聲載道！',
        },
      },
    ],
  },
  {
    id: 'solo_lubu_red_hare_arena',
    title: '轅門射戟・天下無雙演武大會！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['lu_bu'],
    chronicleTemplate:
      '史載：{year}年，{actorA}策赤兔馬立於{city}校場，一百五十步外一箭精準射中畫戟小支，滿場將士與圍觀百姓爆出雷鳴歡呼：「真乃人中呂布、馬中赤兔！」',
    choices: [
      {
        id: 'grand_martial_tournament',
        label: '順勢開辦「全島神射演武祭」，揚威四鄰！',
        hint: '武力 +24、市民民心 +10、安定 +8、繁榮 +8',
        effect: {
          stats: { military: 24, stability: 8, prosperity: 8 },
          citizenMoraleDelta: 10,
          chronicleResult: '武林豪傑與鄰邦使節皆為之震懾，全城軍心士氣直衝雲霄！',
        },
      },
      {
        id: 'mediate_border_feud',
        label: '請 {actorA} 親自出面「轅門射戟」替鄰邦調停邊界糾紛！',
        hint: '武力 +14、外交好轉、解除封鎖、安定 +10',
        effect: {
          stats: { military: 14, stability: 10, prosperity: 10 },
          diplomacyShift: 'improve',
          clearBlockade: true,
          chronicleResult: '一箭定乾坤！鄰國將領看傻眼後連忙撤兵簽和，紙島商路暢通無阻！',
        },
      },
    ],
  },
  {
    id: 'solo_edison_menlo_lab',
    title: '門羅公園發明工廠・點亮紙島不夜城！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['edison'],
    chronicleTemplate:
      '史載：{year}年，{actorA}在{city}建成世界第一座「流水線式工業研發實驗室」，帶領數十名工匠日夜測試千種燈絲與留聲機，立誓每十天推出一項小發明、每半年來一場大突破！',
    choices: [
      {
        id: 'patent_factory_boom',
        label: '全力投資實驗室量產電燈與留聲機，點亮紙島夜市！',
        hint: '科技 +22、繁榮 +22、當前科技進度 +30%、市民民心 +10',
        effect: {
          stats: { tech: 22, prosperity: 22, stability: 4 },
          activeTechBoost: 30,
          citizenMoraleDelta: 10,
          chronicleResult: '整條長街入夜後亮如白晝，茶館響起留聲機樂聲，商業產值衝上雲霄！',
        },
      },
      {
        id: 'open_apprentice_patents',
        label: '開放部分基礎專利授權全城工坊，激發全民發明熱！',
        hint: '科技 +18、安定 +12、市民 +30 人、贈招募 +1',
        effect: {
          stats: { tech: 18, stability: 12, prosperity: 10 },
          citizenPopDelta: 30,
          grantDraftCharges: 1,
          chronicleResult: '城中大小工匠爭相改良機械，紙島從此成了名副其實的發明之島！',
        },
      },
    ],
  },
  {
    id: 'solo_oppenheimer_trinity_lab',
    title: '荒漠秘密實驗室・原子時代的黎明',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['oppenheimer'],
    chronicleTemplate:
      '史載：{year}年，{actorA}集結全島頂尖數理英才深入荒漠山谷，推演出足以釋放恆星能量的鏈式反應理論，深夜裡他望著滿天星斗低語：「這份力量將考驗整個文明的智慧。」',
    choices: [
      {
        id: 'clean_nuclear_power',
        label: '將全部算力轉化為和平能源與基礎物理學院！',
        hint: '科技 +28、繁榮 +16、安定 +10、當前科技進度 +35%',
        effect: {
          stats: { tech: 28, prosperity: 16, stability: 10 },
          activeTechBoost: 35,
          addCivTag: 'enlightened',
          chronicleResult: '源源不絕的潔淨電力照亮每座工坊，紙島科研躍居世界之巔！',
        },
      },
      {
        id: 'ultimate_deterrence_shield',
        label: '秘密打造終極戰略威懾，永絕外敵入侵之患！',
        hint: '武力 +34、科技 +16，但外交惡化、市民民心 -8',
        effect: {
          stats: { military: 34, tech: 16, stability: -6 },
          diplomacyShift: 'worsen',
          citizenMoraleDelta: -8,
          chronicleResult: '沒有任何外敵再敢輕言犯境，但冷戰般的緊張氣氛也在海面上蔓延。',
        },
      },
    ],
  },
  {
    id: 'solo_columbus_uncharted_charter',
    title: '未知海域遠征特許狀・向西直航新世界！',
    category: 'curated',
    rarity: 'SR',
    requiredFigureIds: ['columbus'],
    chronicleTemplate:
      '史載：{year}年，{actorA}捧著親繪海圖求見城邦議事廳，堅稱向西橫渡無人敢闖的「暗黑之海」必能發現滿載黃金與新作物的富饒新大陸，懇請資助三艘遠洋帆船！',
    choices: [
      {
        id: 'sponsor_west_voyage',
        label: '豪氣出資贊助遠洋船隊！（大航海探險賭局）',
        hint: '70% 滿載香料新作物凱旋（繁榮 +34、科技 +16、市民 +40）｜30% 遇風暴折返（繁榮 -12）',
        effect: {
          gamble: [
            {
              weight: 70,
              outcomeBadge: '⛵ 發現新航路滿載歸來！',
              stats: { prosperity: 34, tech: 16, stability: 4 },
              citizenPopDelta: 40,
              citizenMoraleDelta: 10,
              chronicleResult: '三艘帆船帶回高產作物與遠洋海圖，紙島港口瞬間成為世界航運中心！',
            },
            {
              weight: 30,
              outcomeBadge: '🌊 遭遇大風暴狼狽返航',
              stats: { prosperity: -12, tech: 8 },
              chronicleResult: '雖未抵達新大陸，但水手帶回的洋流紀錄讓航海術大進一步！',
            },
          ],
          chronicleResult: '三艘帆船迎著海風揚帆起航！',
        },
      },
      {
        id: 'chart_coastal_trade',
        label: '穩健起見，先繪製周邊群島海圖開闢近海商路！',
        hint: '繁榮 +18、科技 +10、外交好轉、解除封鎖',
        effect: {
          stats: { prosperity: 18, tech: 10, stability: 6 },
          diplomacyShift: 'improve',
          clearBlockade: true,
          chronicleResult: '精準海圖讓商船再無暗礁之憂，周邊島嶼紛紛前來通商！',
        },
      },
    ],
  },
];

/**
 * 6 Bespoke Cross-Domain Dynamic Events (ZERO hardcoded character names!).
 * Ensures ANY mix of figures (e.g., Disney + Keynes + Da Vinci + Galileo + Louis XVI + Edison)
 * constantly generates tailored, high-flavor dilemmas using real living actors!
 */
export const CROSS_DOMAIN_EVENTS_V5: EventDef[] = [
  {
    id: 'xdom_tycoon_monarch_charter',
    title: '商界大亨×當政領袖・皇家特許公司之約',
    category: 'emergent',
    rarity: 'SR',
    minEra: 2,
    minLivingPop: 2,
    requirePersonalityPair: [['merchant'], ['ruler']],
    chronicleTemplate:
      '史載：{year}年，商業奇才{actorA}帶著滿箱金幣拜見主政的{actorB}，提議合組「{city}特許大商社」——由官府授予專營權，商社包辦修路與稅收，引爆街頭熱議！',
    choices: [
      {
        id: 'grant_royal_charter',
        label: '批准官商特許專營，把財稅與基建一口氣做大！',
        hint: '繁榮 +22、安定 +6，但小商販不滿（市民民心 -6）',
        effect: {
          stats: { prosperity: 22, stability: 6 },
          citizenMoraleDelta: -6,
          setRelationType: 'ally',
          chronicleResult: '大商社船隊遮天蔽日，國庫充盈，但巷口小店感嘆生意全被巨頭搶光！',
        },
      },
      {
        id: 'open_competition_law',
        label: '拒絕壟斷！改推公平稅制讓大小商戶自由競爭',
        hint: '繁榮 +12、市民民心 +10、安定 +10、市民 +25 人',
        effect: {
          stats: { prosperity: 12, stability: 10 },
          citizenMoraleDelta: 10,
          citizenPopDelta: 25,
          chronicleResult: '百業競放、創意湧現，街頭巷尾處處都是熱鬧的小老闆！',
        },
      },
    ],
  },
  {
    id: 'xdom_scientist_artist_expo',
    title: '科學×藝術萬國博覽會・紙島奇幻之夜！',
    category: 'emergent',
    rarity: 'SR',
    minEra: 2,
    minLivingPop: 2,
    requirePersonalityPair: [['scientist', 'visionary'], ['poet', 'hedonist']],
    chronicleTemplate:
      '史載：{year}年，{actorA}拿出最新巧奪天工的實驗奇器，與深諳美學的{actorB}一拍即合，決心在{city}舉辦一場結合光影、樂舞與機關奇觀的「紙島萬國博覽會」！',
    choices: [
      {
        id: 'host_world_expo',
        label: '盛大開幕！廣邀四海使節與百姓共襄盛舉！',
        hint: '科技 +16、繁榮 +20、市民民心 +14、外交好轉、民風→詩意',
        effect: {
          stats: { tech: 16, prosperity: 20, stability: 6 },
          citizenMoraleDelta: 14,
          diplomacyShift: 'improve',
          addCivTag: 'poetic',
          setRelationType: 'ally',
          chronicleResult: '奇幻光影與科學奇蹟讓外邦賓客嘆為觀止，博覽會成為史冊最璀璨的一頁！',
        },
      },
      {
        id: 'turn_into_tech_academy',
        label: '將展品全數留作常設科學藝術館，啟蒙下一代！',
        hint: '科技 +22、安定 +10、當前科技進度 +25%',
        effect: {
          stats: { tech: 22, stability: 10, prosperity: 8 },
          activeTechBoost: 25,
          setRelationType: 'ally',
          chronicleResult: '孩子們天天排隊看展，播下無數未來的發明與藝術種子！',
        },
      },
    ],
  },
  {
    id: 'xdom_scientist_merchant_ipo',
    title: '工坊上市募資潮・開源共享還是專利獨佔？',
    category: 'emergent',
    rarity: 'SR',
    minEra: 2,
    minLivingPop: 2,
    requirePersonalityPair: [['scientist', 'visionary'], ['merchant']],
    chronicleTemplate:
      '史載：{year}年，{actorA}的突破性研究震動全城，精明的{actorB}立刻捧著合約提議將其包裝上市、獨佔專利十年；學界卻高喊知識理應開源造福天下！',
    choices: [
      {
        id: 'commercial_patent_ipo',
        label: '支持 {actorB} 商業專利上市，狂吸四海資金反哺研發！',
        hint: '繁榮 +24、科技 +14、安定 -4',
        effect: {
          stats: { prosperity: 24, tech: 14, stability: -4 },
          setRelationType: 'ally',
          chronicleResult: '認購熱潮擠爆交易所，巨額資金讓後續實驗設備一應俱全！',
        },
      },
      {
        id: 'open_source_commons',
        label: '採納開源共享協議，讓全城工坊免費改良！',
        hint: '科技 +24、當前科技進度 +30%、市民民心 +10',
        effect: {
          stats: { tech: 24, stability: 8 },
          activeTechBoost: 30,
          citizenMoraleDelta: 10,
          chronicleResult: '民間巧匠百花齊放，衍生出的改良版本比原作還厲害三倍！',
        },
      },
    ],
  },
  {
    id: 'xdom_medical_merchant_pharma',
    title: '救命良方定價風暴・平價公費或重金研發？',
    category: 'emergent',
    rarity: 'SR',
    minEra: 2,
    minLivingPop: 2,
    requirePersonalityPair: [['medical'], ['merchant']],
    chronicleTemplate:
      '史載：{year}年，醫家{actorA}新研製出奇效藥方，商賈{actorB}提議定高價賣給外邦富豪以籌措龐大醫藥基金，{actorA}卻堅持救命之藥豈可論價賣給富人！',
    choices: [
      {
        id: 'free_public_medicine',
        label: '官府補貼平價發放全城百姓，救人為先！',
        hint: '市民民心 +16、安定 +14、市民 +35 人（繁榮 -10）',
        effect: {
          stats: { stability: 14, prosperity: -10, tech: 6 },
          citizenMoraleDelta: 16,
          citizenPopDelta: 35,
          chronicleResult: '貧富皆得良藥醫治，街坊感念在心，城中人口蒸蒸日上！',
        },
      },
      {
        id: 'tiered_pricing_export',
        label: '採取「內銷平價、外銷高價」雙軌定價策略！',
        hint: '繁榮 +20、科技 +12、市民民心 +8、安定 +6',
        effect: {
          stats: { prosperity: 20, tech: 12, stability: 6 },
          citizenMoraleDelta: 8,
          setRelationType: 'ally',
          chronicleResult: '外邦貴族搶破頭買單，反哺紙島免費診所，兩人難得拍手叫好！',
        },
      },
    ],
  },
  {
    id: 'xdom_general_visionary_arms',
    title: '跨代奇器軍工化・守城神兵秘密試裝！',
    category: 'emergent',
    rarity: 'SR',
    minEra: 2,
    minLivingPop: 2,
    requirePersonalityPair: [['general'], ['visionary', 'scientist']],
    chronicleTemplate:
      '史載：{year}年，統帥{actorA}盯上{actorB}工坊裡的古怪發明，眼睛一亮喊道：「這玩意兒裝上城牆肯定能把外敵嚇破膽！」兩人連夜在演武場展開秘密軍工測試。',
    choices: [
      {
        id: 'deploy_secret_weapons',
        label: '全力列裝新式守城奇兵，築起科技鋼鐵防線！',
        hint: '武力 +24、科技 +12（繁榮 -8）',
        effect: {
          stats: { military: 24, tech: 12, prosperity: -8 },
          setRelationType: 'ally',
          chronicleResult: '新裝備震天動地，試射當天連三里外的偵察敵哨都嚇得掉頭逃竄！',
        },
      },
      {
        id: 'dual_use_engineering',
        label: '改走「軍民兩用工程團」路線，平時修路戰時守城！',
        hint: '武力 +14、繁榮 +14、科技 +10、安定 +6',
        effect: {
          stats: { military: 14, prosperity: 14, tech: 10, stability: 6 },
          setRelationType: 'ally',
          chronicleResult: '平時疏通運河與貨運、戰時秒變工兵堡壘，實用得令人拍案叫絕！',
        },
      },
    ],
  },
  {
    id: 'xdom_philosopher_merchant_guild',
    title: '義利之辯・商會捐學興館還是輕稅自由？',
    category: 'emergent',
    rarity: 'SR',
    minEra: 1,
    minLivingPop: 2,
    requirePersonalityPair: [['philosopher'], ['merchant']],
    chronicleTemplate:
      '史載：{year}年，學界泰斗{actorA}與富商領袖{actorB}在{city}廣場展開公開辯論：商賈積累萬貫家財，究竟應興建義學書院回饋鄉里，還是輕稅放手再投資？',
    choices: [
      {
        id: 'merchant_endow_academy',
        label: '促成商會冠名捐建義學與獎學金，儒商並進！',
        hint: '安定 +14、科技 +14、市民民心 +10、民風→開明',
        effect: {
          stats: { stability: 14, tech: 14, prosperity: 6 },
          citizenMoraleDelta: 10,
          addCivTag: 'enlightened',
          setRelationType: 'ally',
          chronicleResult: '商會贏得清譽、書院桃李滿門，成為紙島世代傳頌的佳話！',
        },
      },
      {
        id: 'light_tax_reinvest',
        label: '採納輕稅再投資路線，先做大整座小島的餅！',
        hint: '繁榮 +22、安定 +4、贈招募 +1',
        effect: {
          stats: { prosperity: 22, stability: 4 },
          grantDraftCharges: 1,
          chronicleResult: '市集規模翻倍擴張，各方奇人聞風前來投奔這座財富熱土！',
        },
      },
    ],
  },
];
