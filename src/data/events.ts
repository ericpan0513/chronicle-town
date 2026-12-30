import type { EventDef, WonderDef } from '../engine/types';
import { CHAOS_INTRIGUE_EVENTS } from './chaosEvents';
import { DESTINY_EVENTS, PERSONALITY_CLASH_EVENTS } from './destinyEvents';
import { ECHO_EVENT_MAP, ECHO_EVENTS, V2_EVENTS } from './eventsV2';
import { POLICY_RECKONING_EVENTS } from './policyEvents';
import { CROSS_DOMAIN_EVENTS_V5, SOLO_SIGNATURE_EVENTS_V5 } from './signatureEventsV5';

export {
  CHAOS_INTRIGUE_EVENTS,
  CROSS_DOMAIN_EVENTS_V5,
  DESTINY_EVENTS,
  ECHO_EVENT_MAP,
  ECHO_EVENTS,
  PERSONALITY_CLASH_EVENTS,
  POLICY_RECKONING_EVENTS,
  SOLO_SIGNATURE_EVENTS_V5,
  V2_EVENTS,
};

export const WONDERS_CATALOG: WonderDef[] = [
  {
    id: 'stone_rocket',
    name: '史前獵鷹 0.1 號',
    eraHint: 1,
    description: '馬斯克在原始時代用巨木與藤蔓打造的超前投石火箭。',
    statBonus: { tech: 4, prosperity: 1 },
    visualType: 'stone_rocket',
  },
  {
    id: 'terracotta_army',
    name: '紙藝兵馬俑陣',
    eraHint: 2,
    description: '氣勢磅礴的陶土軍團，鎮守小島並大幅提升武力。',
    statBonus: { military: 4, stability: 2 },
    visualType: 'terracotta',
  },
  {
    id: 'academy_gate',
    name: '杏壇萬世書院',
    eraHint: 2,
    description: '百家爭鳴的古雅學宮，大幅提升城內安定與師徒傳承。',
    statBonus: { stability: 3, tech: 2 },
    visualType: 'academy_gate',
  },
  {
    id: 'chibi_array',
    name: '八卦奇門陣台',
    eraHint: 2,
    description: '結合奇謀與氣象的陣法高台，武力與科技雙修。',
    statBonus: { military: 3, tech: 3 },
    visualType: 'chibi_array',
  },
  {
    id: 'colosseum',
    name: '紙上圓形競技場',
    eraHint: 2,
    description: '羅馬式榮耀圓環，麵包與馬戲讓全城繁榮飆升。',
    statBonus: { prosperity: 4, military: 2 },
    visualType: 'colosseum',
  },
  {
    id: 'grand_library',
    name: '亞歷山大藏書閣',
    eraHint: 2,
    description: '匯聚古今羊皮紙卷軸的智慧殿堂。',
    statBonus: { tech: 3, prosperity: 3 },
    visualType: 'grand_library',
  },
  {
    id: 'guanghan_pavilion',
    name: '醉月梨園閣',
    eraHint: 3,
    description: '盛唐飛簷樓閣，夜夜笙歌吟詩，繁榮極高。',
    statBonus: { prosperity: 5 },
    visualType: 'guanghan_pavilion',
  },
  {
    id: 'imperial_palace',
    name: '大明宮無字碑闕',
    eraHint: 3,
    description: '巍峨皇城與無字巨碑，象徵至高王權與秩序。',
    statBonus: { stability: 3, prosperity: 3 },
    visualType: 'imperial_palace',
  },
  {
    id: 'nomad_tent',
    name: '天可汗金帳驛站',
    eraHint: 3,
    description: '連通歐亞商道與鐵騎的黃金大帳。',
    statBonus: { military: 4, prosperity: 3 },
    visualType: 'nomad_tent',
  },
  {
    id: 'davinci_wing',
    name: '達文西飛翼工坊',
    eraHint: 3,
    description: '滿屋齒輪與木製滑翔翼的文藝復興奇蹟工坊。',
    statBonus: { tech: 4, prosperity: 2 },
    visualType: 'davinci_wing',
  },
  {
    id: 'observatory',
    name: '格物星象台',
    eraHint: 4,
    description: '裝配銅製望遠鏡與單擺的古典物理殿堂。',
    statBonus: { tech: 5 },
    visualType: 'observatory',
  },
  {
    id: 'liberty_plaza',
    name: '自由廣場紀念碑',
    eraHint: 4,
    description: '大革命後豎立的共和廣場，見證政體翻轉與啟蒙覺醒。',
    statBonus: { tech: 3, prosperity: 3 },
    visualType: 'liberty_plaza',
  },
  {
    id: 'steam_tower',
    name: '巨型蒸汽鐘塔',
    eraHint: 4,
    description: '白煙滾滾的工業心臟，推動全城機械化躍進。',
    statBonus: { tech: 4, prosperity: 4 },
    visualType: 'steam_tower',
  },
  {
    id: 'printing_press',
    name: '啟蒙大報社',
    eraHint: 4,
    description: '日夜印製小冊子與歪史特刊的思想炸藥庫。',
    statBonus: { tech: 3, prosperity: 2 },
    visualType: 'printing_press',
  },
  {
    id: 'penicillin_clinic',
    name: '提燈公衛醫館',
    eraHint: 4,
    description: '潔淨明亮的現代防疫醫館，守護全城壽命與安定。',
    statBonus: { stability: 4, prosperity: 2 },
    visualType: 'penicillin_clinic',
  },
  {
    id: 'turing_hall',
    name: '圖靈算力聖殿',
    eraHint: 5,
    description: '紙帶與電子管交織的巨型計算中樞。',
    statBonus: { tech: 6 },
    visualType: 'turing_hall',
  },
  {
    id: 'minimalist_cube',
    name: '極簡玻璃立方館',
    eraHint: 5,
    description: '沒有多餘稜角的發表會聖殿，讓全島搶著排隊朝聖。',
    statBonus: { prosperity: 5, tech: 3 },
    visualType: 'minimalist_cube',
  },
  {
    id: 'starship_pad',
    name: '紙上星際發射台',
    eraHint: 5,
    description: '矗立在紙島上的巨型火箭發射塔，直指深空！',
    statBonus: { tech: 8, prosperity: 3 },
    visualType: 'starship_pad',
  },
];

export const WONDER_MAP: Record<string, WonderDef> = Object.fromEntries(
  WONDERS_CATALOG.map((w) => [w.id, w]),
);

// 18 Curated Iconic Historical Events & Wonders
export const CURATED_EVENTS: EventDef[] = [
  {
    id: 'stone_age_falcon',
    title: '史前獵鷹 0.1 號',
    category: 'curated',
    rarity: 'SSR',
    maxEra: 2,
    requiredFigureIds: ['musk'],
    wonderId: 'stone_rocket',
    chronicleTemplate:
      '史載：{year}年，奇人{actorA}於{city}營火之側，縛巨木與藤蔓為衝天巨器，號曰「獵鷹零號」，揚言欲飛往天上紅星。鄉人觀之大駭，疑其通妖。',
    choices: [
      {
        id: 'launch_it',
        label: '全力點火試射！（加速前期科技）',
        hint: '建造「史前獵鷹 0.1 號」、科技 +16、安定 -8',
        effect: {
          stats: { tech: 16, stability: -8, prosperity: 8 },
          buildWonderId: 'stone_rocket',
          addCivTag: 'visionary',
          chronicleResult: '巨木火箭轟然升空三丈旋即炸成煙火，然全城工具靈感大開！',
        },
      },
      {
        id: 'calm_elders',
        label: '改稱「豐收圖騰」安撫長老',
        hint: '建造「史前獵鷹 0.1 號」、科技 +10、安定 +8',
        effect: {
          stats: { tech: 10, stability: 8 },
          buildWonderId: 'stone_rocket',
          chronicleResult: '眾長老信以為神柱，日日膜拜，{actorA}趁機暗中改良推進劑。',
        },
      },
    ],
  },
  {
    id: 'an_lushan_rebellion',
    title: '安史之亂・漁陽鼙鼓',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'iron_and_waterwheel',
    requiredFigureIds: ['tang_xuanzong', 'an_lushan'],
    optionalBonusFigureId: 'yang_guifei',
    maxStability: 68,
    chronicleTemplate:
      '史載：{year}年，{city}歌舞昇平之際，節度使{actorB}忽舉重兵反叛，漁陽鼙鼓動地而來，驚破{actorA}霓裳羽衣曲！城中一時火光沖天。',
    choices: [
      {
        id: 'flee_west',
        label: '棄宮西狩，改制藩鎮割據',
        hint: '政體→藩鎮割據、武力 +28、繁榮 -18、毀民宅 1 座、贈招募 +1、附加創傷【🔥 戰火瘡痍 10年】',
        effect: {
          stats: { military: 28, prosperity: -18, stability: -14 },
          setRegime: 'feudal',
          addCivTag: 'martial',
          destroyHousingCount: 1,
          grantDraftCharges: 1,
          applyScar: { id: 'war_ravaged' },
          chronicleResult: '朝廷倉皇轉進，城中諸侯並起，雖損繁榮卻迎來尚武新局！',
        },
      },
      {
        id: 'counterattack',
        label: '重金募兵，血戰平亂中興',
        hint: '繁榮 -24、安定 +12、武力 +18、科技 +15',
        effect: {
          stats: { prosperity: -24, stability: 12, military: 18, tech: 15 },
          removeCivTag: 'decadent',
          chronicleResult: '傾全城府庫平定叛軍，盛世雖受創，卻意外淬鍊出中興氣象。',
        },
      },
      {
        id: 'mawei_sacrifice',
        label: '馬嵬坡禁軍兵變，忍痛禪位平眾怒',
        hint: '安定 +18、繁榮 -14、加入「詩意」風氣（長恨歌傳唱千古）',
        effect: {
          stats: { stability: 18, prosperity: -14, military: 8 },
          addCivTag: 'poetic',
          removeCivTag: 'decadent',
          chronicleResult: '「天長地久有時盡，此恨綿綿無絕期」——悲劇換得禁軍回心轉意。',
        },
      },
      {
        id: 'preemptive_arrest',
        label: '神機妙算提前截獲密報，夜宴生擒叛將！',
        hint: '武力 +26、安定 +22、繁榮 +10（盛唐零戰損！）',
        unlockBadge: '🪭 諸葛亮 / 曹操 / 武則天 專屬',
        unlockCondition: { figureIds: ['zhuge_liang', 'cao_cao', 'wu_zetian'] },
        effect: {
          stats: { military: 26, stability: 22, prosperity: 10 },
          removeCivTag: 'decadent',
          chronicleResult: '漁陽鼙鼓還沒敲響便被甕中捉鱉，大唐盛世絲毫未損！',
        },
      },
    ],
  },
  {
    id: 'french_revolution',
    title: '法國大革命・攻佔巴士底',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'movable_type_academy',
    requiredFigureIds: ['louis_xvi', 'robespierre'],
    requiredRegime: 'monarchy',
    maxStability: 60,
    wonderId: 'liberty_plaza',
    chronicleTemplate:
      '史載：{year}年，{city}市民不滿君權奢靡，{actorB}登高一呼，眾人推翻{actorA}宮門，高唱自由之歌，千年王權一朝翻覆！',
    choices: [
      {
        id: 'declare_republic',
        label: '宣告成立共和國！（直接破格點亮憲政啟蒙！）',
        hint: '政體→共和體制、建「自由廣場」、直接解鎖「憲政與啟蒙思潮」、科技 +28',
        effect: {
          stats: { tech: 28, prosperity: 12, stability: -8 },
          setRegime: 'republic',
          addCivTag: 'enlightened',
          buildWonderId: 'liberty_plaza',
          unlockTechNodeId: 'enlightenment_constitution',
          chronicleResult: '共和憲法頒布！自由思想席捲小島，直接破格完成憲政啟蒙！',
        },
      },
      {
        id: 'constitutional_compromise',
        label: '改行君主立憲，保留鎖匠國王',
        hint: '政體→商業聯邦、建「自由廣場」、安定 +12、繁榮 +20',
        effect: {
          stats: { prosperity: 20, stability: 12, tech: 18 },
          setRegime: 'merchant_league',
          buildWonderId: 'liberty_plaza',
          chronicleResult: '{actorA}欣然交出實權專心開鎖店，全城和平轉型！',
        },
      },
      {
        id: 'jacobin_terror',
        label: '啟動雅各賓恐怖統治，押送舊王上廣場！',
        hint: '政體→共和體制、建「自由廣場」、科技 +32、武力 +20、安定 -18，{actorA} 殞命、附加創傷【🗡️ 派系猜忌 9年】',
        effect: {
          stats: { tech: 32, military: 20, stability: -18 },
          setRegime: 'republic',
          addCivTag: 'enlightened',
          buildWonderId: 'liberty_plaza',
          unlockTechNodeId: 'enlightenment_constitution',
          killActorRole: 'primary',
          applyScar: { id: 'factional_paranoia' },
          chronicleResult: '廣場刀光落定，舊時代徹底終結，激進共和國在血與火中誕生！',
        },
      },
      {
        id: 'napoleon_brumaire',
        label: '霧月政變！由拿破崙率砲兵接管革命並頒布民法典！',
        hint: '建「自由廣場」、直接解鎖「憲政與啟蒙思潮」、武力 +36、科技 +28、安定 +16',
        unlockBadge: '🎖️ 拿破崙 專屬',
        unlockCondition: { figureIds: ['napoleon'] },
        effect: {
          stats: { military: 36, tech: 28, stability: 16, prosperity: 12 },
          addCivTag: 'martial',
          buildWonderId: 'liberty_plaza',
          unlockTechNodeId: 'enlightenment_constitution',
          chronicleResult: '砲聲平息街頭混亂，《小島民法典》讓革命成果與鐵血秩序合二為一！',
        },
      },
    ],
  },
  {
    id: 'qin_immortal_elixir',
    title: '秦皇求仙・長生不老丹',
    category: 'curated',
    rarity: 'SSR',
    repeatable: true,
    requiredTechNodeId: 'bronze_metallurgy',
    requiredFigureIds: ['qin_shihuang'],
    wonderId: 'terracotta_army',
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}設九鼎丹爐，遍徵方士與神醫煉製長生金丹。丹成之日異香滿城，然色澤微紫，眾人莫敢先嘗。',
    choices: [
      {
        id: 'drink_elixir',
        label: '朕親自服下金丹！（高風險賭永生）',
        hint: '25% 真・長生不老 / 45% 延壽 30 年 / 30% 暴斃，並推進兵馬俑',
        effect: {
          stats: { tech: 8, military: 10 },
          buildWonderId: 'terracotta_army',
          alchemyGamble: true,
          chronicleResult: '金丹入腹，天地變色——史官屏息記下結果。',
        },
      },
      {
        id: 'build_terracotta',
        label: '先別亂吃！改把銀兩拿去燒兵馬俑',
        hint: '建「紙藝兵馬俑陣」、武力 +22、安定 +10',
        effect: {
          stats: { military: 22, stability: 10 },
          buildWonderId: 'terracotta_army',
          setRegime: 'monarchy',
          chronicleResult: '千尊紙藝陶俑列陣出世，威震四方，安全又氣派！',
        },
      },
      {
        id: 'xu_fu_expedition',
        label: '派徐福帶三千童男童女出海找蓬萊仙島！',
        hint: '建「紙藝兵馬俑陣」、繁榮 -10、科技 +18、贈招募 +1（順便帶回海外奇才！）',
        effect: {
          stats: { prosperity: -10, tech: 18, stability: 6 },
          buildWonderId: 'terracotta_army',
          grantDraftCharges: 1,
          chronicleResult: '徐福一去不返，倒是飄回來一艘載滿新技術與奇人的異國航船！',
        },
      },
      {
        id: 'heavy_metal_lab',
        label: '先送去化驗！揭穿水銀超標並改煉科學養生丸！',
        hint: '建「紙藝兵馬俑陣」、科技 +28、安定 +18、零暴斃風險！',
        unlockBadge: '⚗️ 華佗 / 居禮夫人 / 佛萊明 / 神農 專屬',
        unlockCondition: { figureIds: ['hua_tuo', 'curie', 'fleming', 'shennong'] },
        effect: {
          stats: { tech: 28, stability: 18, prosperity: 12 },
          buildWonderId: 'terracotta_army',
          chronicleResult: '「陛下這顆汞含量破表啊！」一語救下帝王，順便開創化學檢驗學！',
        },
      },
    ],
  },
  {
    id: 'red_cliffs_duel',
    title: '赤壁智謀・借東風大對決',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'bronze_metallurgy',
    requiredFigureIds: ['zhuge_liang', 'cao_cao'],
    wonderId: 'chibi_array',
    chronicleTemplate:
      '史載：{year}年，{actorA}與{actorB}於{city}水畔對弈論兵，雙方各布連環奇陣，全城百姓圍觀如看大戲，江風忽起。',
    choices: [
      {
        id: 'borrow_east_wind',
        label: '借東風火攻演示！（武力與科技雙收）',
        hint: '建「八卦奇門陣台」、科技 +18、武力 +22、安定 -5',
        effect: {
          stats: { tech: 18, military: 22, stability: -5 },
          buildWonderId: 'chibi_array',
          addCivTag: 'martial',
          chronicleResult: '東南風大作，火龍映照紙島，兩位奇才惺惺相惜！',
        },
      },
      {
        id: 'peaceful_debate',
        label: '改辦兵法論壇收門票',
        hint: '建「八卦奇門陣台」、繁榮 +24、安定 +10',
        effect: {
          stats: { prosperity: 24, stability: 10, tech: 10 },
          buildWonderId: 'chibi_array',
          chronicleResult: '兩大軍師現場舌戰三天三夜，門票收入塞爆市庫！',
        },
      },
      {
        id: 'iron_chain_counter',
        label: '勸曹操千萬別把船綁在一起！（改寫三國史！）',
        hint: '建「八卦奇門陣台」、武力 +26、繁榮 +14、安定 +6',
        effect: {
          stats: { military: 26, prosperity: 14, stability: 6 },
          buildWonderId: 'chibi_array',
          chronicleResult: '火船撲了個空！曹操大喜：「多虧這句提醒，今天改請全軍吃烤肉！」',
        },
      },
      {
        id: 'fluid_mechanics_win',
        label: '開班講解「季風氣象學與暈船藥」，把水戰變科學研討會！',
        hint: '建「八卦奇門陣台」、科技 +34、繁榮 +20、安定 +12',
        unlockBadge: '🍎 華佗 / 牛頓 專屬',
        unlockCondition: { figureIds: ['hua_tuo', 'newton'] },
        effect: {
          stats: { tech: 34, prosperity: 20, stability: 12 },
          buildWonderId: 'chibi_array',
          addCivTag: 'enlightened',
          chronicleResult: '又是暈船藥又是流體力學，兩位軍師聽得入迷，乾脆聯手出書！',
        },
      },
    ],
  },
  {
    id: 'confucian_academy',
    title: '杏壇講學・有教無類',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'writing_chronicles',
    requiredFigureIds: ['confucius'],
    wonderId: 'academy_gate',
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}古樹下設壇講學，不論古今中西人物皆可聽講，一時弦歌不絕，禮樂大興。',
    choices: [
      {
        id: 'build_academy',
        label: '興建「杏壇萬世書院」',
        hint: '建書院奇觀、安定 +20、科技 +14',
        effect: {
          stats: { stability: 20, tech: 14 },
          buildWonderId: 'academy_gate',
          addCivTag: 'enlightened',
          chronicleResult: '書院落成，城中拜師風氣大盛，紛爭頓減。',
        },
      },
      {
        id: 'open_debate',
        label: '廣邀各派辯論（加速抽卡）',
        hint: '建書院奇觀、安定 +10、繁榮 +15、贈招募 +1',
        effect: {
          stats: { stability: 10, prosperity: 15 },
          buildWonderId: 'academy_gate',
          grantDraftCharges: 1,
          chronicleResult: '名聲遠播四海，各時代奇人聞風而至！',
        },
      },
    ],
  },
  {
    id: 'roman_colosseum',
    title: '麵包與馬戲・凱撒的榮耀',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'city_state_law',
    requiredFigureIds: ['caesar'],
    wonderId: 'colosseum',
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}號令全城修築巨型圓環劇場，宣稱「只要有烤肉與賽事，市民永不叛亂」。',
    choices: [
      {
        id: 'grand_games',
        label: '舉辦七日嘉年華！',
        hint: '建「紙上圓形競技場」、繁榮 +26、安定 +12',
        effect: {
          stats: { prosperity: 26, stability: 12 },
          buildWonderId: 'colosseum',
          setRegime: 'monarchy',
          chronicleResult: '歡呼聲震徹紙島，商旅雲集，羅馬榮光再現！',
        },
      },
      {
        id: 'legion_drill',
        label: '改作羅馬軍團演武場',
        hint: '建「紙上圓形競技場」、武力 +26、繁榮 +12',
        effect: {
          stats: { military: 26, prosperity: 12 },
          buildWonderId: 'colosseum',
          addCivTag: 'martial',
          chronicleResult: '方陣操演整齊劃一，城防銅牆鐵壁！',
        },
      },
    ],
  },
  {
    id: 'alexandria_library',
    title: '尼羅河卷軸・藏書大殿',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'writing_chronicles',
    requiredFigureIds: ['cleopatra'],
    wonderId: 'grand_library',
    chronicleTemplate:
      '史載：{year}年，{actorA}命船隊搜羅四海羊皮卷軸，欲於{city}重現亞歷山大藏書盛景。',
    choices: [
      {
        id: 'open_library',
        label: '向全城開放藏書閣',
        hint: '建「亞歷山大藏書閣」、科技 +20、繁榮 +16',
        effect: {
          stats: { tech: 20, prosperity: 16 },
          buildWonderId: 'grand_library',
          addCivTag: 'enlightened',
          chronicleResult: '古今學說交會於此，各路學者日夜抄書！',
        },
      },
      {
        id: 'diplomatic_banquet',
        label: '舉辦外交金宴招攬名士',
        hint: '建「亞歷山大藏書閣」、繁榮 +24、贈招募 +1',
        effect: {
          stats: { prosperity: 24 },
          buildWonderId: 'grand_library',
          grantDraftCharges: 1,
          chronicleResult: '盛宴震驚四鄰，又有傳奇人物慕名來投！',
        },
      },
    ],
  },
  {
    id: 'li_bai_moon_feast',
    title: '詩仙醉月・將進酒狂潮',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'writing_chronicles',
    requiredFigureIds: ['li_bai'],
    wonderId: 'guanghan_pavilion',
    chronicleTemplate:
      '史載：{year}年，詩仙{actorA}於{city}連飲三百杯，揮毫題壁，全城工匠竟放下錘斧集體跟風作詩，酒價一夜翻倍！',
    choices: [
      {
        id: 'build_pavilion',
        label: '蓋一座「醉月梨園閣」助興！',
        hint: '建「醉月梨園閣」、繁榮 +30、加入「詩意」風氣',
        effect: {
          stats: { prosperity: 30, stability: 10 },
          buildWonderId: 'guanghan_pavilion',
          addCivTag: 'poetic',
          chronicleResult: '月下飛簷倒映酒杯，全城陷入極致浪漫的詩酒狂歡！',
        },
      },
      {
        id: 'tax_wine',
        label: '開徵酒稅補貼科技研發',
        hint: '建「醉月梨園閣」、繁榮 +16、科技 +14',
        effect: {
          stats: { prosperity: 16, tech: 14 },
          buildWonderId: 'guanghan_pavilion',
          addCivTag: 'poetic',
          chronicleResult: '{actorA}大笑「千金散盡還復來」，欣然替稅官寫了首廣告詩。',
        },
      },
    ],
  },
  {
    id: 'wu_zetian_stele',
    title: '女皇登基・無字巨碑',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'iron_and_waterwheel',
    requiredFigureIds: ['wu_zetian'],
    wonderId: 'imperial_palace',
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}力排眾議改元稱帝，開殿試、立無字碑，直言千秋功過任由史官評說。',
    choices: [
      {
        id: 'imperial_exam',
        label: '大開科舉拔擢奇才',
        hint: '建「大明宮無字碑闕」、政體→君主專制、科技 +18、贈招募 +1',
        effect: {
          stats: { tech: 18, stability: 10 },
          setRegime: 'monarchy',
          buildWonderId: 'imperial_palace',
          grantDraftCharges: 1,
          chronicleResult: '科舉金榜題名，不論出身時代，奇才盡入朝堂！',
        },
      },
      {
        id: 'iron_order',
        label: '強化中央集權與秩序',
        hint: '建「大明宮無字碑闕」、安定 +24、繁榮 +18',
        effect: {
          stats: { stability: 24, prosperity: 18 },
          setRegime: 'monarchy',
          buildWonderId: 'imperial_palace',
          chronicleResult: '朝綱肅然，小島迎來井然有序的盛唐氣象。',
        },
      },
    ],
  },
  {
    id: 'mongol_express',
    title: '草原金帳・歐亞特快驛站',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'iron_and_waterwheel',
    requiredFigureIds: ['genghis_khan'],
    wonderId: 'nomad_tent',
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}立起黃金大帳，號令鐵騎開通四方驛道，凡持金牌者日行千里。',
    choices: [
      {
        id: 'trade_corridor',
        label: '主打跨洲商路與物流',
        hint: '建「天可汗金帳驛站」、繁榮 +28、武力 +15',
        effect: {
          stats: { prosperity: 28, military: 15 },
          buildWonderId: 'nomad_tent',
          chronicleResult: '香料、絲綢與奇器川流不息，小島成了交通樞紐！',
        },
      },
      {
        id: 'cavalry_conquest',
        label: '擴編鐵騎稱霸四方',
        hint: '建「天可汗金帳驛站」、武力 +32、安定 -6',
        effect: {
          stats: { military: 32, stability: -6, prosperity: 12 },
          buildWonderId: 'nomad_tent',
          addCivTag: 'martial',
          chronicleResult: '馬蹄聲震撼古地圖，無敵鐵騎威震八方！',
        },
      },
    ],
  },
  {
    id: 'davinci_workshop',
    title: '文藝復興・木翼試飛日',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'iron_and_waterwheel',
    requiredFigureIds: ['da_vinci'],
    wonderId: 'davinci_wing',
    chronicleTemplate:
      '史載：{year}年，全才{actorA}於{city}鐘樓頂端背負巨型木製羽翼，高喊「人類終將飛翔」，全城仰首屏息。',
    choices: [
      {
        id: 'fund_atelier',
        label: '重金贊助達文西工坊',
        hint: '建「達文西飛翼工坊」、科技 +24、繁榮 +14',
        effect: {
          stats: { tech: 24, prosperity: 14 },
          buildWonderId: 'davinci_wing',
          addCivTag: 'visionary',
          chronicleResult: '雖只滑翔三十步便落入草堆，卻點燃全城工程奇想！',
        },
      },
      {
        id: 'sell_paintings',
        label: '拜託他先把蒙娜麗莎畫完賣錢',
        hint: '建「達文西飛翼工坊」、繁榮 +30、安定 +8',
        effect: {
          stats: { prosperity: 30, stability: 8, tech: 10 },
          buildWonderId: 'davinci_wing',
          chronicleResult: '神秘微笑風靡全島，藝術品拍賣價屢創新高！',
        },
      },
    ],
  },
  {
    id: 'newton_apple_observatory',
    title: '蘋果墜地・格物星象台',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'movable_type_academy',
    requiredFigureIds: ['newton'],
    wonderId: 'observatory',
    chronicleTemplate:
      '史載：{year}年，{actorA}靜坐{city}果樹下，忽為落果擊頂，遂悟萬有引力與微積分，市民聞公式皆頭昏眼花。',
    choices: [
      {
        id: 'publish_principia',
        label: '印行《自然哲學的數學原理》',
        hint: '建「格物星象台」、科技 +28、加入「啟蒙」風氣',
        effect: {
          stats: { tech: 28, stability: 4 },
          buildWonderId: 'observatory',
          addCivTag: 'enlightened',
          chronicleResult: '物理定律照亮愚昧，小島近代科學正式啟航！',
        },
      },
      {
        id: 'royal_mint',
        label: '順便請他兼任造幣廠長抓假幣',
        hint: '建「格物星象台」、科技 +18、繁榮 +22',
        effect: {
          stats: { tech: 18, prosperity: 22 },
          buildWonderId: 'observatory',
          chronicleResult: '{actorA}用數學把假幣販子抓得一乾二淨，國庫大豐！',
        },
      },
    ],
  },
  {
    id: 'watt_steam_revolution',
    title: '水壺怒吼・蒸汽時代降臨',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'steam_power',
    requiredFigureIds: ['watt'],
    wonderId: 'steam_tower',
    chronicleTemplate:
      '史載：{year}年，工匠{actorA}於{city}架設巨型鐵鍋與飛輪，煤煙直衝雲霄，紡織與鍛造之速一夜倍增！',
    choices: [
      {
        id: 'full_industrialize',
        label: '全面蒸汽機械化！',
        hint: '建「巨型蒸汽鐘塔」、科技 +28、繁榮 +26、安定 -8',
        effect: {
          stats: { tech: 28, prosperity: 26, stability: -8 },
          buildWonderId: 'steam_tower',
          chronicleResult: '齒輪轟鳴響徹小島，工業浪潮勢不可擋！',
        },
      },
      {
        id: 'green_regulation',
        label: '設工時規範與煙囪濾網',
        hint: '建「巨型蒸汽鐘塔」、科技 +20、繁榮 +16、安定 +10',
        effect: {
          stats: { tech: 20, prosperity: 16, stability: 10 },
          buildWonderId: 'steam_tower',
          chronicleResult: '兼顧機械效能與工人福祉，紙島天空依舊清朗！',
        },
      },
    ],
  },
  {
    id: 'public_health_miracle',
    title: '提燈與青黴・公衛奇蹟',
    category: 'curated',
    rarity: 'SR',
    requiredPersonalities: ['medical'],
    requiredTechNodeId: 'steam_power',
    wonderId: 'penicillin_clinic',
    chronicleTemplate:
      '史載：{year}年，城中疫氣蠢動，醫者{actorA}提燈巡坊、推廣淨水與奇藥，力挽狂瀾於既倒！',
    choices: [
      {
        id: 'free_clinic',
        label: '興建「提燈公衛醫館」（直接點亮現代公衛！）',
        hint: '建醫館奇觀、直接解鎖「現代醫學與公共衛生」、安定 +22',
        effect: {
          stats: { stability: 22, prosperity: 12, tech: 14 },
          buildWonderId: 'penicillin_clinic',
          unlockTechNodeId: 'modern_public_health',
          chronicleResult: '瘟疫迅速退散，百姓感激涕零，現代公衛體系提前落成！',
        },
      },
      {
        id: 'medical_research',
        label: '投入臨床實驗加速醫藥科技',
        hint: '建醫館奇觀、直接解鎖「現代醫學與公共衛生」、科技 +24',
        effect: {
          stats: { tech: 24, stability: 14 },
          buildWonderId: 'penicillin_clinic',
          unlockTechNodeId: 'modern_public_health',
          chronicleResult: '醫學統計與抗生素技術跨時代躍進！',
        },
      },
    ],
  },
  {
    id: 'enlightenment_press',
    title: '思想炸藥・啟蒙大報社',
    category: 'curated',
    rarity: 'SR',
    requiredTags: ['enlightenment_revolution'],
    requiredTechNodeId: 'movable_type_academy',
    wonderId: 'printing_press',
    actorCast: {
      preferredPersonalities: ['revolutionary', 'philosopher', 'poet'],
      forbiddenFigureIds: ['qin_shihuang', 'tang_xuanzong', 'louis_xvi', 'wu_zetian', 'genghis_khan'],
      fallbackLabel: '城中啟蒙學社',
    },
    chronicleTemplate:
      '史載：{year}年，{actorA}於{city}架設活字印機，日印歪史社論與革命小冊，茶館街巷議論沸騰。',
    choices: [
      {
        id: 'press_freedom',
        label: '開放言論自由與市民辯論',
        hint: '建「啟蒙大報社」、科技 +22、繁榮 +16、安定 -6、頒布國策《📰 言論報業自由法》',
        effect: {
          stats: { tech: 22, prosperity: 16, stability: -6 },
          buildWonderId: 'printing_press',
          addCivTag: 'enlightened',
          enactPolicy: 'free_press_charter',
          chronicleResult: '新思想如野火燎原，人人爭當評論家！',
        },
      },
      {
        id: 'official_gazette',
        label: '改印《紙上日報》娛樂副刊',
        hint: '建「啟蒙大報社」、繁榮 +24、安定 +10',
        effect: {
          stats: { prosperity: 24, stability: 10, tech: 10 },
          buildWonderId: 'printing_press',
          chronicleResult: '八卦專欄天天熱賣，名人的日常吐槽成了全城最愛！',
        },
      },
    ],
  },
  {
    id: 'jobs_keynote',
    title: 'One More Thing・極簡發表會',
    category: 'curated',
    rarity: 'SR',
    requiredTechNodeId: 'electricity_semiconductors',
    requiredFigureIds: ['jobs'],
    wonderId: 'minimalist_cube',
    chronicleTemplate:
      '史載：{year}年，黑衣奇人{actorA}於{city}搭起無縫透明方館，手持神秘黑板高呼「此乃重新發明世界之物」，萬民排隊搶購。',
    choices: [
      {
        id: 'launch_keynote',
        label: '全球首發！引爆排隊潮',
        hint: '建「極簡玻璃立方館」、繁榮 +40、科技 +22',
        effect: {
          stats: { prosperity: 40, tech: 22 },
          buildWonderId: 'minimalist_cube',
          addCivTag: 'visionary',
          chronicleResult: '排隊人龍繞了小島三圈，國庫瞬間被果粉塞滿！',
        },
      },
      {
        id: 'open_design_school',
        label: '開辦美學設計學院',
        hint: '建「極簡玻璃立方館」、科技 +28、安定 +12',
        effect: {
          stats: { tech: 28, stability: 12, prosperity: 15 },
          buildWonderId: 'minimalist_cube',
          chronicleResult: '全城建築瞬間變得超有質感，連告示牌都換成極簡字體！',
        },
      },
    ],
  },
  {
    id: 'singularity_debate',
    title: '科學奇點大辯論・通天之路',
    category: 'curated',
    rarity: 'SSR',
    requiredTechNodeId: 'electricity_semiconductors',
    requiredTags: ['scientific_method', 'digital_logic', 'starship_dream'],
    wonderId: 'turing_hall',
    actorCast: {
      preferredFigureIds: ['turing', 'einstein', 'musk', 'curie', 'tesla', 'newton'],
      preferredPersonalities: ['scientist', 'visionary'],
      fallbackLabel: '皇家科學學會',
    },
    chronicleTemplate:
      '史載：{year}年，{actorA}與諸賢承襲先人科學遺念，於{city}展開世紀大辯論，算力、物理與星艦藍圖竟合而為一！',
    choices: [
      {
        id: 'ignite_singularity',
        label: '啟動「星際奇點計劃」！（直接點亮通用算力！）',
        hint: '建「圖靈算力聖殿」、直接解鎖「通用算力」、政體→科技烏托邦、科技 +55！',
        effect: {
          stats: { tech: 55, prosperity: 20, stability: 5 },
          setRegime: 'technocracy',
          addCivTag: 'visionary',
          buildWonderId: 'turing_hall',
          unlockTechNodeId: 'universal_computing',
          chronicleResult: '算力聖殿轟然啟動，人類文明正式踏入星穹倒數！',
        },
      },
      {
        id: 'steady_academy',
        label: '穩健推進開放科學聯盟',
        hint: '建「圖靈算力聖殿」、直接解鎖「通用算力」、科技 +38、安定 +18、贈招募 +1',
        effect: {
          stats: { tech: 38, stability: 18, prosperity: 18 },
          buildWonderId: 'turing_hall',
          unlockTechNodeId: 'universal_computing',
          grantDraftCharges: 1,
          chronicleResult: '科學成果惠及萬民，全城攜手邁向未來！',
        },
      },
    ],
  },
];

// Emergent Alt-History Events (dynamic actor binding based on stats + tags)
export const EMERGENT_EVENTS: EventDef[] = [
  {
    id: 'emergent_revolution',
    title: '歪史大革命・推翻舊王朝',
    category: 'emergent',
    rarity: 'SR',
    repeatable: true,
    requiredRegime: 'monarchy',
    maxStability: 38,
    requiredTags: ['enlightenment_revolution'],
    actorCast: {
      preferredPersonalities: ['revolutionary', 'philosopher'],
      forbiddenFigureIds: ['qin_shihuang', 'tang_xuanzong', 'louis_xvi', 'wu_zetian', 'caesar', 'genghis_khan'],
      fallbackLabel: '覺醒市民代表',
    },
    chronicleTemplate:
      '史載：{year}年，{city}怨聲載道，{actorA}竟承啟蒙遺風振臂一呼，率眾衝入宮門，掀起一場出人意表的「{city}大革命」！',
    choices: [
      {
        id: 'flip_republic',
        label: '推翻王權，改建共和體制！',
        hint: '政體→共和體制、科技 +20、安定 +14（若已進工業則點亮憲政思潮）',
        effect: {
          stats: { tech: 20, stability: 14, prosperity: 10 },
          setRegime: 'republic',
          addCivTag: 'enlightened',
          chronicleResult: '舊王冠滾落石階，共和新紀元於歡呼中開啟！',
        },
      },
      {
        id: 'suppress_revolt',
        label: '鐵腕鎮壓，重申王權威嚴',
        hint: '武力 +18、安定 +16、繁榮 -14',
        effect: {
          stats: { military: 18, stability: 16, prosperity: -14 },
          addCivTag: 'martial',
          chronicleResult: '街頭重歸肅靜，然革命的火種已暗埋於酒館之中。',
        },
      },
    ],
  },
  {
    id: 'emergent_warlord_coup',
    title: '藩鎮兵變・武將坐大',
    category: 'emergent',
    rarity: 'SR',
    repeatable: true,
    minMilitary: 45,
    maxStability: 42,
    requiredPersonalities: ['general'],
    actorCast: {
      forbiddenFigureIds: ['zhuge_liang', 'mozi', 'zheng_he', 'joan_of_arc', 'gandhi', 'lincoln', 'shennong'],
    },
    chronicleTemplate:
      '史載：{year}年，{city}兵甲過盛而政令鬆弛，悍將{actorA}擁兵自重，城頭旗幟一夜變色！',
    choices: [
      {
        id: 'accept_feudal',
        label: '順勢封王，轉為藩鎮割據',
        hint: '政體→藩鎮割據、武力 +20、安定 +14、繁榮 -12',
        effect: {
          stats: { military: 20, stability: 14, prosperity: -12 },
          setRegime: 'feudal',
          chronicleResult: '承認諸將自治，兵鋒暫息，小島進入群雄割據時代。',
        },
      },
      {
        id: 'bribe_army',
        label: '大撒銀幣收編禁軍',
        hint: '繁榮 -22、安定 +20、武力 -8',
        effect: {
          stats: { prosperity: -22, stability: 20, military: -8 },
          chronicleResult: '金幣比刀劍更有說服力，士兵收了紅包紛紛回家吃飯。',
        },
      },
    ],
  },
  {
    id: 'emergent_merchant_boom',
    title: '黃金商會・紙島大航海',
    category: 'emergent',
    rarity: 'R',
    repeatable: true,
    minProsperity: 55,
    requiredTechNodeId: 'bronze_metallurgy',
    actorCast: {
      preferredFigureIds: ['lorenzo_medici', 'adam_smith', 'zheng_he', 'cleopatra', 'henry_ford'],
      preferredPersonalities: ['merchant', 'hedonist'],
      forbiddenFigureIds: ['shang_yang', 'marx', 'laozi', 'gandhi', 'confucius'],
      fallbackLabel: '城中跨海商幫',
    },
    chronicleTemplate:
      '史載：{year}年，{city}市集車水馬龍，{actorA}提議組建跨海商隊，把小島的怪奇發明賣向古地圖彼端！',
    choices: [
      {
        id: 'form_merchant_league',
        label: '成立「商業聯邦」大賺一筆',
        hint: '政體→商業聯邦、繁榮 +24、贈招募 +1',
        effect: {
          stats: { prosperity: 24, stability: 6 },
          setRegime: 'merchant_league',
          grantDraftCharges: 1,
          chronicleResult: '商船滿載歸來，還順便載回一位迷路的歷史名人！',
        },
      },
      {
        id: 'invest_science',
        label: '把商貿利潤全砸進科技',
        hint: '科技 +18、繁榮 +10',
        effect: {
          stats: { tech: 18, prosperity: 10 },
          chronicleResult: '重賞之下必有奇器，工坊日夜燈火通明！',
        },
      },
    ],
  },
  {
    id: 'emergent_rival_clash',
    title: '宿敵交鋒・全城站隊',
    category: 'emergent',
    rarity: 'R',
    repeatable: true,
    requireRivals: true,
    chronicleTemplate:
      '史載：{year}年，宿敵{actorA}與{actorB}於{city}廣場爆發激烈爭辯，雙方支持者互相丟擲羊皮紙團，場面幾近失控！',
    choices: [
      {
        id: 'turn_into_contest',
        label: '辦成公開對決大賽！（化衝突為進步）',
        hint: '科技 +14、武力 +14、安定 -4',
        effect: {
          stats: { tech: 14, military: 14, stability: -4 },
          chronicleResult: '兩位死對頭為了壓過對方拼命端出成果，意外帶飛全城！',
        },
      },
      {
        id: 'treat_wine',
        label: '請兩人喝和解酒平息風波',
        hint: '繁榮 -10、安定 +16',
        effect: {
          stats: { prosperity: -10, stability: 16 },
          chronicleResult: '酒過三巡雖仍互瞪，至少不再在街上砸東西了。',
        },
      },
    ],
  },
  {
    id: 'era5_starship_project',
    title: '最終倒數・紙上星際發射台',
    category: 'emergent',
    rarity: 'SSR',
    requiredTechNodeId: 'liquid_rocketry',
    wonderId: 'starship_pad',
    actorCast: {
      preferredFigureIds: ['musk', 'turing', 'einstein', 'tesla', 'curie'],
      preferredPersonalities: ['scientist', 'visionary'],
      fallbackLabel: '星際工程總署',
    },
    chronicleTemplate:
      '史載：{year}年，{city}已掌握液態推進與算力！{actorA}帶領全城豎起直指蒼穹的巨型發射塔，準備寫下紙島最壯麗的終章！',
    choices: [
      {
        id: 'build_starship_pad',
        label: '點火！建成「紙上星際發射台」',
        hint: '建「紙上星際發射台」、科技 +50，邁向星際啟航！',
        effect: {
          stats: { tech: 50, prosperity: 20, stability: 10 },
          buildWonderId: 'starship_pad',
          chronicleResult: '銀白星艦巍然矗立，全城齊聲倒數十、九、八…！',
        },
      },
      {
        id: 'delay_for_party',
        label: '先開一場慶功大典再出發',
        hint: '建「紙上星際發射台」、科技 +25、繁榮 +30、贈招募 +1',
        effect: {
          stats: { tech: 25, prosperity: 30, stability: 10 },
          buildWonderId: 'starship_pad',
          grantDraftCharges: 1,
          chronicleResult: '先讓大家拍完世紀合照再上太空也不遲！',
        },
      },
    ],
  },
  {
    id: 'citizen_petition_reform',
    title: '街頭聯署・市民興學減稅陳情！',
    category: 'emergent',
    rarity: 'SR',
    repeatable: true,
    minEra: 2,
    minCitizenPop: 180,
    chronicleTemplate:
      '史載：{year}年，{city}商販與手工業者連夜於十字街頭聯署千人血書，懇請減免苛稅、開辦庶民學堂，讓尋常子弟也能識字學藝！',
    choices: [
      {
        id: 'petition_accept',
        label: '順應民意・減稅興學培育庶民！',
        hint: '繁榮 -10、安定 +14、科技 +12、人口 +45、民風→啟蒙',
        effect: {
          stats: { prosperity: -10, stability: 14, tech: 12 },
          citizenPopDelta: 45,
          addCivTag: 'enlightened',
          chronicleResult: '學堂鐘聲響徹街巷，百姓拍手稱慶，四方流民紛紛慕名遷入！',
        },
      },
      {
        id: 'petition_reject',
        label: '公庫吃緊・婉拒聯署維持原稅',
        hint: '繁榮 +14、安定 -10、市民失望外流 -30 人',
        effect: {
          stats: { prosperity: 14, stability: -10 },
          citizenPopDelta: -30,
          chronicleResult: '聯署書被高閣束之，稅收暫保充裕，但不少工匠嘆息收拾包袱離去。',
        },
      },
      {
        id: 'petition_market_deal',
        label: '推出「公私合營與市集減免方案」，官民雙贏！',
        hint: '繁榮 +16、安定 +12、科技 +8、人口 +55（免稅又賺錢！）',
        unlockBadge: '💰 亞當斯密 / 凱因斯 / 王安石 / 梅第奇 專屬',
        unlockCondition: { figureIds: ['adam_smith', 'keynes', 'wang_anshi', 'lorenzo_medici'] },
        badgeTone: 'figure',
        effect: {
          stats: { prosperity: 16, stability: 12, tech: 8 },
          citizenPopDelta: 55,
          chronicleResult: '{specialist}巧算稅基彈性，既減輕百姓負擔又引爆商市繁榮，全城口碑爆棚！',
        },
      },
    ],
  },
];

// One-time Stability = 0 last-chance crisis rescue modal
export const STABILITY_CRISIS_EVENT: EventDef = {
  id: 'stability_crisis_rescue',
  title: '王朝末日危機・社稷危在旦夕！',
  category: 'crisis',
  rarity: 'SSR',
  chronicleTemplate:
    '史載：{year}年，{city}安定徹底歸零，街頭火把四起、秩序瀕臨瓦解！若不立刻斷腕求生，王朝今日便將覆滅！',
  choices: [
    {
      id: 'emergency_relief',
      label: '開倉放糧並徵調兵力止亂（斷腕救亡）',
      hint: '繁榮 -30、武力 -15，強行將安定救回 24！',
      effect: {
        stats: { prosperity: -30, military: -15, stability: 24 },
        chronicleResult: '傾盡庫存緊急賑濟，總算暫時穩住搖搖欲墜的紙島社稷！',
      },
    },
    {
      id: 'abdicate_reform',
      label: '罪己改制，拆毀一座建築謝罪',
      hint: '政體→共和體制、拆民宅 1 座，將安定救回 20！',
      effect: {
        stats: { stability: 20, tech: 10 },
        setRegime: 'republic',
        destroyHousingCount: 1,
        chronicleResult: '忍痛改制重開新局，市民暫息怒火，留得青山在！',
      },
    },
  ],
};

// Negative, Conflict & Unavoidable Fate Events (real setbacks, nation splits, purges, plagues!)
export const NEGATIVE_EVENTS: EventDef[] = [
  {
    id: 'empress_vs_khan',
    title: '女皇大戰天可汗・帝國強行分裂！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    unavoidable: true,
    requiredFigureIds: ['wu_zetian', 'genghis_khan'],
    chronicleTemplate:
      '史載：{year}年，{actorA}欲立無字碑號令{city}，{actorB}卻策馬闖入大殿直言「石碑與城牆皆該踏平」！二人一言不合全面開戰，玩家根本攔不住，半座紙島當場分裂為南北二朝！',
    choices: [
      {
        id: 'accept_split',
        label: '（無奈嘆氣）史官含淚記下：帝國正式一分為二！',
        hint: '無法阻止！政體→國家分裂、毀建築 2 座、繁榮 -30、安定 -20、研發進度倒退 15%、附加創傷【🔥 戰火瘡痍 10年】',
        effect: {
          stats: { prosperity: -30, stability: -20, tech: -12, military: 10 },
          setRegime: 'divided',
          addCivTag: 'martial',
          destroyAnyBuildingCount: 2,
          techProgressPenalty: 15,
          applyScar: { id: 'war_ravaged' },
          chronicleResult: '女皇與可汗各據半壁紙島，城內從此陷入分裂內耗，直到後世重歸一統！',
        },
      },
    ],
  },
  {
    id: 'assassination_ides',
    title: '元老院血案・突襲刺殺！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    unavoidable: true,
    repeatable: true,
    requireRulerRival: true,
    actorCast: {
      forbiddenFigureIds: [
        'gandhi',
        'confucius',
        'laozi',
        'nightingale',
        'fleming',
        'shennong',
        'einstein',
        'curie',
        'turing',
        'lincoln',
        'mozi',
        'zhuge_liang',
        'joan_of_arc',
        'hua_tuo',
      ],
    },
    chronicleTemplate:
      '史載：{year}年，議事廳暗影晃動，宿敵{actorB}竟趁眾人不備拔出匕首直刺{actorA}！{actorA}回首驚呼：「連你也要背叛我嗎？！」一切發生得太快，無人來得及阻止！',
    choices: [
      {
        id: 'witness_assassination',
        label: '（無力回天）眼睜睜看著君主殞命於血泊之中……',
        hint: '無法阻止！{actorA} 當場遇刺身亡（觸發遺產）、政體翻轉、安定 -18、繁榮 -18、附加創傷【🗡️ 派系猜忌 9年】',
        effect: {
          stats: { stability: -18, prosperity: -18 },
          setRegime: 'feudal',
          killActorRole: 'primary',
          applyScar: { id: 'factional_paranoia' },
          chronicleResult: '一代君主命喪議事廳，群龍無首之下，小島陷入動盪與權力洗牌！',
        },
      },
    ],
  },
  {
    id: 'empire_civil_war',
    title: '雙雄爭霸・全面內戰！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    repeatable: true,
    minYear: 14,
    requireTwoPersonalities: ['ambitious', 'general'],
    actorCast: {
      forbiddenFigureIds: [
        'zhuge_liang',
        'mozi',
        'zheng_he',
        'joan_of_arc',
        'gandhi',
        'lincoln',
        'shennong',
      ],
    },
    chronicleTemplate:
      '史載：{year}年，一山不容二虎！{actorA}與{actorB}為爭奪{city}霸權於街頭布陣交鋒，火光映紅紙頁，全城被迫選邊站！',
    choices: [
      {
        id: 'split_empire',
        label: '承認南北分治，割地停火保命',
        hint: '政體→國家分裂、毀建築 1 座、繁榮 -28、安定 -18、研發倒退 12%、附加創傷【🔥 戰火瘡痍 10年】',
        effect: {
          stats: { prosperity: -28, stability: -18, tech: -10 },
          setRegime: 'divided',
          addCivTag: 'martial',
          destroyAnyBuildingCount: 1,
          techProgressPenalty: 12,
          applyScar: { id: 'war_ravaged' },
          chronicleResult: '雙方畫街而治，小島正式分裂，商旅斷絕、民心惶惶！',
        },
      },
      {
        id: 'blood_war',
        label: '血戰到底！決出唯一霸主（極慘烈）',
        hint: '毀建築 2 座、繁榮 -24、安定 -22，{actorB} 戰敗退場、附加創傷【🔥 戰火瘡痍 10年】',
        effect: {
          stats: { prosperity: -24, stability: -22, military: 14 },
          destroyAnyBuildingCount: 2,
          killActorRole: 'secondary',
          applyScar: { id: 'war_ravaged' },
          chronicleResult: '血戰三日三夜，勝者踏過瓦礫獨掌大權，敗者黯然退出歷史舞台！',
        },
      },
    ],
  },
  {
    id: 'book_burning_purge',
    title: '焚書坑儒・思想大肅清！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minYear: 12,
    requiredTechNodeId: 'writing_chronicles',
    forbiddenRegimes: ['republic', 'anarchy_commune'],
    policyChanceBonus: { free_press_charter: -0.09 },
    civTagChanceBonus: { enlightened: -0.06, superstitious: 0.06 },
    requirePersonalityPair: [
      ['ambitious'],
      ['philosopher', 'scientist', 'poet'],
    ],
    chronicleTemplate:
      '史載：{year}年，{actorA}怒斥{actorB}「以古非今、妖言惑眾」，下令查封工坊與書肆，於廣場架起大火堆焚燒全城手稿與藍圖！',
    choices: [
      {
        id: 'burn_books',
        label: '執行焚書令，以高壓鐵腕換秩序',
        hint: '科技 -28、研發倒退 25%、毀建築 1 座、附加創傷【📚 文化斷層 11年】，換得安定 +8、武力 +10',
        effect: {
          stats: { tech: -28, stability: 8, military: 10 },
          destroyAnyBuildingCount: 1,
          techProgressPenalty: 25,
          applyScar: { id: 'cultural_rupture' },
          chronicleResult: '熊熊烈火吞噬數代手稿，全城科技大幅倒退，學者噤若寒蟬！',
        },
      },
      {
        id: 'resist_purge',
        label: '學者連夜抗命搶救典籍（民亂四起）',
        hint: '安定 -22、繁榮 -16，保住大半科技但朝野徹底撕裂',
        effect: {
          stats: { stability: -22, prosperity: -16, tech: -6 },
          chronicleResult: '眾人拼死從火場搶出殘卷，然城內對立激化、秩序大亂！',
        },
      },
      {
        id: 'hide_in_wall',
        label: '暗中將經典砌入「魯壁夾牆」，表面敷衍交差！',
        hint: '科技 -10、繁榮 -12、安定 -6（折衷止血，為後世留下火種）',
        effect: {
          stats: { tech: -10, prosperity: -12, stability: -6 },
          chronicleResult: '表面燒了一堆過期帳本交差，珍貴孤本悄悄藏進老宅夾牆！',
        },
      },
      {
        id: 'cloud_backup',
        label: '笑死！由{specialist}趁夜把全城典籍備份到雲端硬碟，隨你燒紙本！',
        hint: '科技 +16、安定 +8（零科技損失，順便氣死暴君！）',
        unlockBadge: '💾 {specialist} / 通用算力 專屬',
        unlockCondition: {
          figureIds: ['turing', 'jobs'],
          techNodes: ['universal_computing'],
        },
        effect: {
          stats: { tech: 16, stability: 8, prosperity: 6 },
          chronicleResult: '火堆剛燒完，每支手機就跳出「全城古籍 PDF 同步完成」通知！',
        },
      },
    ],
  },
  {
    id: 'black_plague_outbreak',
    title: '黑死病來襲・大瘟疫席捲紙島！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    supersededByDisasterEngine: true,
    repeatable: true,
    minYear: 22,
    minLivingPop: 3,
    forbiddenTechNodeId: 'modern_public_health',
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，異國商船帶來惡疾，{city}街巷驟起黑斑熱病！現代公衛未立，群醫束手無策，城內人心惶惶！',
    choices: [
      {
        id: 'lockdown_city',
        label: '果斷封城隔離，全面停工抗疫',
        hint: '繁榮 -32、科技 -14、安定 -10，但可保住名人壽命',
        effect: {
          stats: { prosperity: -32, tech: -14, stability: -10 },
          chronicleResult: '市集空無一人、工坊全面熄火，經濟元氣大傷，總算熬過疫潮。',
        },
      },
      {
        id: 'ignore_quarantine',
        label: '硬撐不停市，設壇祈求神明保佑',
        hint: '安定 -18、加入「迷信」、全體在世名人折壽 12 年、附加創傷【☠️ 瘟疫陰影 9年】',
        effect: {
          stats: { stability: -18, prosperity: -10 },
          addCivTag: 'superstitious',
          lifePenaltyAll: 12,
          applyScar: { id: 'plague_shadow' },
          chronicleResult: '疫病在人潮中迅速蔓延，多位先賢染疾折壽，街頭哀鴻遍野！',
        },
      },
      {
        id: 'medical_triage_ward',
        label: '交給{specialist}設立隔離醫坊、煮沸淨水與對症救治！',
        hint: '繁榮 -10、科技 +14、安定 +6（醫者出手，零折壽且推進公衛！）',
        unlockBadge: '🩺 {specialist}・醫者專屬',
        unlockCondition: { personalities: ['medical'] },
        effect: {
          stats: { prosperity: -10, tech: 14, stability: 6 },
          techProgressBoost: { nodeId: 'modern_public_health', amount: 25 },
          chronicleResult: '{specialist}以嚴謹隔離與淨水調藥迅速壓住疫情，全員安然無恙！',
        },
      },
    ],
  },
  {
    id: 'early_famine_drought',
    title: '赤地千里・大旱饑荒！',
    category: 'negative',
    rarity: 'R',
    isNegative: true,
    supersededByDisasterEngine: true,
    repeatable: true,
    minYear: 10,
    maxEra: 3,
    forbiddenTechNodeId: 'steam_power',
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，天降酷旱百日無雨，{city}河床龜裂、田畝顆粒無收，饑民湧上街頭搶糧！',
    choices: [
      {
        id: 'open_granary',
        label: '傾庫開倉賑災（經濟大失血）',
        hint: '繁榮 -26、科技 -8、安定 -4',
        effect: {
          stats: { prosperity: -26, tech: -8, stability: -4 },
          chronicleResult: '庫存銀糧見底、諸多工程被迫停擺，所幸未釀成大規模民變。',
        },
      },
      {
        id: 'levy_rations',
        label: '強徵口糧保住研發與軍備',
        hint: '安定 -22、毀建築 1 座、全體在世名人折壽 5 年',
        effect: {
          stats: { stability: -22 },
          destroyAnyBuildingCount: 1,
          lifePenaltyAll: 5,
          chronicleResult: '饑民憤而焚毀糧倉，城內怨聲載道，民生凋敝！',
        },
      },
      {
        id: 'open_ancestral_granary',
        label: '啟用前朝《公倉統籌配給》常平儲糧，平價放糧安民！',
        hint: '繁榮 -6、安定 +12、科技 +6（幸賴早期公倉祖制完美擋下饑荒！）',
        unlockBadge: '🏯 沿用祖制：公倉統籌配給',
        badgeTone: 'policy',
        unlockCondition: { policies: ['public_granary_ration'] },
        effect: {
          stats: { prosperity: -6, stability: 12, tech: 6 },
          chronicleResult: '百年常平公倉大開，災年竟無一人餓殍，百姓紛紛感念前朝遠見！',
        },
      },
      {
        id: 'irrigation_relief_plan',
        label: '由{specialist}親自主持引水灌溉與施粥救荒！',
        hint: '繁榮 -8、安定 +10、科技 +10（以工代賑、化災為機！）',
        unlockBadge: '🌾 {specialist}・農醫／治世專屬',
        unlockCondition: { figureIds: ['shennong', 'zhuge_liang', 'su_shi', 'wang_anshi'] },
        effect: {
          stats: { prosperity: -8, stability: 10, tech: 10 },
          chronicleResult: '{specialist}帶頭開渠掘井並設法賑濟，百姓感恩戴德、旱象大緩！',
        },
      },
    ],
  },
  {
    id: 'financial_bubble_crash',
    title: '鬱金香泡沫・金融大崩盤！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minYear: 35,
    minProsperity: 90,
    requiredTechNodeId: 'bronze_metallurgy',
    policyChanceBonus: { free_trade_port: 0.05, silver_reserve_standard: -0.04 },
    actorCast: {
      preferredFigureIds: ['newton', 'lorenzo_medici', 'keynes', 'musk', 'cleopatra', 'tang_xuanzong'],
      preferredPersonalities: ['merchant', 'hedonist'],
      forbiddenFigureIds: [
        'confucius',
        'gandhi',
        'laozi',
        'nightingale',
        'marx',
        'lincoln',
        'mozi',
        'shennong',
        'hua_tuo',
        'fleming',
      ],
      fallbackLabel: '城中投機商幫',
    },
    chronicleTemplate:
      '史載：{year}年，{actorA}帶頭炒作「奇異球莖與商號憑票」，全民借貸梭哈，不料一夜泡沫破滅，市集哀號震天！',
    choices: [
      {
        id: 'print_money',
        label: '官府濫發憑票救市（惡性通膨）',
        hint: '繁榮 -42、安定 -16、科技 -8、附加創傷【📉 信用崩盤 10年】',
        effect: {
          stats: { prosperity: -42, stability: -16, tech: -8 },
          applyScar: { id: 'credit_collapse' },
          chronicleResult: '物價一夜暴漲十倍，買塊烤肉得推一車廢票！',
        },
      },
      {
        id: 'let_bankrupt',
        label: '任其破產清算（商號接連倒閉）',
        hint: '繁榮 -28、毀建築 1 座、安定 -14、附加創傷【📉 信用崩盤 10年】',
        effect: {
          stats: { prosperity: -28, stability: -14 },
          destroyAnyBuildingCount: 1,
          applyScar: { id: 'credit_collapse' },
          chronicleResult: '投機商舖紛紛拉下鐵門倒閉，繁華街景瞬間冷清大半！',
        },
      },
      {
        id: 'central_bank_discount_window',
        label: '開啟《中央銀行》貼現窗口接管壞帳，保住商街信用！',
        hint: '繁榮 -14、安定 +6、科技 +8（靠前朝央行祖制免除毀建築與信用崩盤創傷！）',
        unlockBadge: '🏦 沿用祖制：中央銀行最後貸款人',
        badgeTone: 'policy',
        unlockCondition: { policies: ['central_bank_lender'] },
        effect: {
          stats: { prosperity: -14, stability: 6, tech: 8 },
          chronicleResult: '中央銀行火速接管違約票號並穩定拆款利率，危機成功軟著陸！',
        },
      },
      {
        id: 'orderly_circuit_breaker',
        label: '請{specialist}主導清查帳目、暫停借貸炒作並分期重組債務！',
        hint: '繁榮 -12、科技 +14、安定 +4（財經專家精準拆彈、保住商街！）',
        unlockBadge: '📊 {specialist}・財經專家專屬',
        unlockCondition: {
          figureIds: ['adam_smith', 'keynes', 'lorenzo_medici', 'wang_anshi', 'henry_ford'],
        },
        effect: {
          stats: { prosperity: -12, tech: 14, stability: 4 },
          chronicleResult: '{specialist}火速凍結投機帳冊並分期清算，硬生生把崩盤壓成軟著陸！',
        },
      },
    ],
  },
  {
    id: 'meteor_earthquake',
    title: '天降災厄・地動山搖！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    unavoidable: true,
    toastOnly: true,
    toastEffect: 'quake',
    supersededByDisasterEngine: true,
    repeatable: true,
    minYear: 28,
    maxEra: 4,
    actorCast: { fallbackLabel: '' },
    chronicleTemplate:
      '史載：{year}年，地底忽傳雷鳴，整座{city}紙島劇烈震顫、折痕迸裂！天災無情，屋舍倒塌一座，島民於煙塵中互相扶持。',
    choices: [
      {
        id: 'endure_quake',
        label: '（天災快報）全城含淚清理瓦礫重建家園',
        hint: '毀建築 1 座、繁榮 -16、安定 -12、附加創傷【🏚️ 斷垣殘壁 6年】',
        effect: {
          stats: { prosperity: -16, stability: -12 },
          destroyAnyBuildingCount: 1,
          applyScar: { id: 'quake_ruins' },
          chronicleResult: '地動過後屋舍受損，幸存島民於瓦礫堆重新點起火把。',
        },
      },
    ],
  },
  {
    id: 'citizen_general_strike',
    title: '全城罷市・底層庶民抗議！',
    category: 'negative',
    rarity: 'SR',
    isNegative: true,
    repeatable: true,
    minEra: 2,
    minCitizenPop: 150,
    maxStability: 45,
    forbiddenRegimes: ['anarchy_commune'],
    chronicleTemplate:
      '史載：{year}年，{city}連年動盪不安，全城店鋪一夜齊刷刷拉下門板！上百名百姓高舉「要飯碗、要公道」木牌聚集廣場罷市抗議！',
    choices: [
      {
        id: 'strike_concede',
        label: '退讓妥協・開倉賑濟安撫民心',
        hint: '繁榮 -18、安定 +16、人口 +20（平息街頭風暴）',
        effect: {
          stats: { prosperity: -18, stability: 16 },
          citizenPopDelta: 20,
          chronicleResult: '賑濟糧車緩緩駛入街坊，商戶陸續重新開張，民怨漸漸平息。',
        },
      },
      {
        id: 'strike_crackdown',
        label: '派兵強行驅散開市！',
        hint: '武力 +8、安定 -14、市民外逃 -60 人、附加創傷【🗡️ 派系猜忌】',
        effect: {
          stats: { military: 8, stability: -14 },
          citizenPopDelta: -60,
          applyScar: { id: 'factional_paranoia' },
          chronicleResult: '鐵騎踏過冷清街頭，鋪子雖被迫開門，卻滿城鴉雀無聲、人心盡散！',
        },
      },
      {
        id: 'strike_civic_charter',
        label: '請出 {specialist} 親赴街頭對話，簽訂《市民公約》！',
        hint: '安定 +20、科技 +10、繁榮 +6、人口 +35、民風→啟蒙',
        unlockBadge: '🕊️ 聖雄甘地 / 林肯 / 馬克思 / 孔子 專屬',
        unlockCondition: { figureIds: ['gandhi', 'lincoln', 'marx', 'confucius'] },
        badgeTone: 'figure',
        effect: {
          stats: { stability: 20, tech: 10, prosperity: 6 },
          citizenPopDelta: 35,
          addCivTag: 'enlightened',
          chronicleResult: '{specialist}赤手走入抗議人群促膝長談，雙方當場簽下公約，街市重現歡聲笑語！',
        },
      },
    ],
  },
];

// Reunification event to recover from 'divided' nation split
export const REUNIFY_EVENT: EventDef = {
  id: 'reunify_divided_nation',
  title: '分久必合・重歸一統之機！',
  category: 'emergent',
  rarity: 'SR',
  repeatable: true,
  requiredRegime: 'divided',
  actorCast: {
    preferredFigureIds: ['lincoln', 'qin_shihuang', 'cao_cao', 'wu_zetian', 'napoleon', 'caesar', 'zhuge_liang'],
    preferredPersonalities: ['ruler', 'general', 'philosopher'],
    fallbackLabel: '南北和談使團',
  },
  chronicleTemplate:
    '史載：{year}年，{city}歷經分裂內耗，百姓厭戰已久！{actorA}見時機成熟，提出結束南北對峙的最終方案。',
  choices: [
    {
      id: 'military_reunify',
      label: '以武力雷霆統一！（恢復中央集權）',
      hint: '政體→君主專制、安定 +18、武力 -10、結束分裂減益',
      effect: {
        stats: { stability: 18, military: -10 },
        setRegime: 'monarchy',
        chronicleResult: '鐵騎掃平割據，破碎紙島終於重歸一統！',
      },
    },
    {
      id: 'peace_federation',
      label: '簽訂和平聯邦條約',
      hint: '政體→共和體制、安定 +16、繁榮 -14、結束分裂減益',
      effect: {
        stats: { stability: 16, prosperity: -14, tech: 10 },
        setRegime: 'republic',
        chronicleResult: '南北雙方握手言和，化干戈為玉帛，共同重建家園！',
      },
    },
  ],
};

// Interregnum & Leaderless Era Branch Events
export const MONUMENT_CULT_EVENT: EventDef = {
  id: 'monument_cult_interregnum',
  title: '空城遺碑顯靈・民間歪理創教！',
  category: 'emergent',
  rarity: 'SR',
  repeatable: true,
  chronicleTemplate:
    '史載：{year}年，{city}無賢空窗已五載！島民日日圍著先賢石碑「{actorA}」焚香腦補，竟自行解讀出一套離譜神秘教義！',
  choices: [
    {
      id: 'found_monument_cult',
      label: '順水推舟成立「遺碑崇拜教派」（凝聚民心）',
      hint: '安定 +14、繁榮 +10、加入「迷信」風氣，靠先賢精神續命！',
      effect: {
        stats: { stability: 14, prosperity: 10 },
        addCivTag: 'superstitious',
        chronicleResult: '香火鼎盛！雖然教義把先賢的話曲解得面目全非，百姓倒是很安心。',
      },
    },
    {
      id: 'reverse_engineer_tablet',
      label: '鄉民集體拆解石碑暗藏公式（土法研發！）',
      hint: '科技 +18、安定 -8，沒有名人也能硬靠遺碑推進文明！',
      effect: {
        stats: { tech: 18, stability: -8 },
        chronicleResult: '草民工匠竟從石碑刻痕中悟出奇技，沒半個名人科技照樣漲！',
      },
    },
  ],
};

export const LEADERLESS_COMMUNE_EVENT: EventDef = {
  id: 'leaderless_commune_event',
  title: '無王之年・紙島里民大會！',
  category: 'emergent',
  rarity: 'SSR',
  chronicleTemplate:
    '史載：{year}年，{city}走出蠻荒後竟已逾三十載無君無相！街坊百姓於廣場自發召開「里民大會」，驚覺少了帝王收重稅與奪嫡內戰，日子竟然出奇太平！',
  choices: [
    {
      id: 'form_commune',
      label: '成立「無君公社」！（開啟無君更快活支線）',
      hint: '政體→無君公社、繁榮 +22、安定 +16，須於 Era 3+ 維持無君 65 年且安定≥70、繁榮≥180 才解鎖隱藏結局！',
      effect: {
        stats: { prosperity: 22, stability: 16 },
        setRegime: 'anarchy_commune',
        addCivTag: 'enlightened',
        chronicleResult: '百姓高呼「誰要皇帝，我們自己管自己！」，無君自治大實驗正式展開！',
      },
    },
    {
      id: 'let_warlords_rise',
      label: '放任豪強趁虛而入（亂世出梟雄！）',
      hint: '政體→藩鎮割據、武力 +20、安定 -16、立刻贈送免費招募 +1',
      effect: {
        stats: { military: 20, stability: -16 },
        setRegime: 'feudal',
        grantDraftCharges: 1,
        chronicleResult: '權力真空引來各方野心家蠢動，亂世之中新奇才應運而生！',
      },
    },
  ],
};

// Ambitious imperial strongmen / warlords who actively seek to restore autocracy/monarchy when living in a commune or unstable republic.
// Democratic/constitutional leaders (Lincoln, Gandhi, Medici, etc.) are intentionally excluded!
export const IMPERIAL_AUTOCRAT_IDS: readonly string[] = [
  'qin_shihuang',
  'cao_cao',
  'caesar',
  'wu_zetian',
  'genghis_khan',
  'napoleon',
  'alexander',
  'an_lushan',
];

export const STRONGMAN_RESTORATION_CRISIS_EVENT: EventDef = {
  id: 'strongman_restoration_crisis',
  title: '強人問鼎・公社復辟危機！',
  category: 'negative',
  rarity: 'SSR',
  isNegative: true,
  repeatable: true,
  chronicleTemplate:
    '史載：{year}年，{actorA}於{city}無君公社蟄伏數載後終難耐眾議紛紜，竟率親衛直闖里民大會，拔劍高呼：「烏合之眾豈能成大業？速速尊吾為帝，重整山河！」全城頓時陷入對峙！',
  choices: [
    {
      id: 'crown_strongman',
      label: '順水推舟・擁立 {actorA} 黃袍加身！',
      hint: '政體→君主專制（終結無君公社）、武力 +14、安定 +10、繁榮 -8、民風→尚武',
      effect: {
        stats: { military: 14, stability: 10, prosperity: -8 },
        setRegime: 'monarchy',
        addCivTag: 'martial',
        chronicleResult: '里民大會旗幟應聲落地，{actorA}登壇受冕，紙島重返中央集權帝制！',
      },
    },
    {
      id: 'militia_exile_strongman',
      label: '公社民兵護憲・將 {actorA} 罷免流放！',
      hint: '守住無君公社，但安定 -14、繁榮 -12、武力 -8、{actorA} 遭流放退場、附加創傷【🗡️ 派系猜忌】',
      effect: {
        stats: { stability: -14, prosperity: -12, military: -8 },
        killActorRole: 'primary',
        killDeathCause: '遭公社民兵罷免流放',
        applyScar: { id: 'factional_paranoia' },
        chronicleResult: '街坊民兵連夜鳴鑼包圍議事廳，強行將{actorA}逐出孤島，但城內互信已大受重創！',
      },
    },
    {
      id: 'constitutional_compromise',
      label: '憲政制衡：請出 {specialist} 主持修憲，改組共和議會！',
      hint: '政體→共和體制、安定 +12、科技 +10、繁榮 +8、民風→啟蒙，和平收編強人且零流血！',
      unlockBadge: '🏛️ 林肯 / 孔子 / 墨子 / 馬克思 / 羅伯斯比爾 專屬',
      unlockCondition: { figureIds: ['lincoln', 'confucius', 'mozi', 'marx', 'robespierre'] },
      badgeTone: 'figure',
      effect: {
        stats: { stability: 12, tech: 10, prosperity: 8 },
        setRegime: 'republic',
        addCivTag: 'enlightened',
        chronicleResult: '{specialist}連夜擬定權力制衡憲章，說服{actorA}改任民選執政官，一場帝制復辟化為共和新局！',
      },
    },
    {
      id: 'nonviolent_sit_in',
      label: '非暴力不合作：由 {specialist} 率全城靜坐，感化強人收兵！',
      hint: '和平保住無君公社且不流放 {actorA}！安定 +14、繁榮 +10、武力 -6、民風→啟蒙',
      unlockBadge: '🕊️ 聖雄甘地 / 老子 專屬',
      unlockCondition: { figureIds: ['gandhi', 'laozi'] },
      badgeTone: 'figure',
      effect: {
        stats: { stability: 14, prosperity: 10, military: -6 },
        addCivTag: 'enlightened',
        chronicleResult: '{specialist}帶領百姓於廣場席地靜坐，{actorA}拔劍四顧卻無敵可斬，只能無奈收兵退場！',
      },
    },
  ],
};

export const FORCED_IMPERIAL_COUP_EVENT: EventDef = {
  id: 'forced_imperial_coup',
  title: '霧月政變・黃袍加身不可抗力！',
  category: 'negative',
  rarity: 'SSR',
  isNegative: true,
  unavoidable: true,
  repeatable: true,
  chronicleTemplate:
    '史載：{year}年，{city}時局動盪失序或強權雲集，民間自治已無力抗衡！{actorA}果斷發動兵變渡河入城，鐵甲包圍議事廣場宣布接管政權——正如凱撒渡過盧比孔河、拿破崙霧月稱帝，歷史浪潮已無人能擋！',
  choices: [
    {
      id: 'accept_imperial_coup',
      label: '（無力回天）軍旗插上議事廳，帝制強勢復辟！',
      hint: '無法阻止！政體強制翻轉→君主專制、武力 +16、安定 +8、繁榮 -14、民風→尚武、附加創傷【🗡️ 派系猜忌】',
      effect: {
        stats: { military: 16, stability: 8, prosperity: -14 },
        setRegime: 'monarchy',
        addCivTag: 'martial',
        applyScar: { id: 'factional_paranoia' },
        chronicleResult: '議會與公社一夜瓦解，{actorA}身披龍袍登基稱帝，紙島正式重回鐵腕君主專制！',
      },
    },
  ],
};

export const CITY_ELECTION_EVENT: EventDef = {
  id: 'city_election_event',
  title: '紙島市民大選・萬民投票！',
  category: 'emergent',
  rarity: 'SSR',
  repeatable: true,
  chronicleTemplate:
    '史載：{year}年，{city}街坊百姓群聚廣場搭起木台，自發對城中雙雄【{actorA}】與【{actorB}】投下神聖一票，決定誰來出任本屆民選執政領袖！',
  choices: [
    {
      id: 'accept_election_winner',
      label: '順應民意・擁戴 {actorA} 就任民選領袖！',
      hint: '{actorA} 獲頒 ★民選領袖光環（安定 +0.25/年・研發 +8%・繁榮 +6%），安定 +10、繁榮 +10、科技 +6',
      effect: {
        stats: { stability: 10, prosperity: 10, tech: 6 },
        setElectedLeaderRole: 'primary',
        chronicleResult: '歡呼聲震徹紙島，{actorA}戴上民選桂冠，承諾不負萬民所託！',
      },
    },
    {
      id: 'override_election_runnerup',
      label: '暗中護盤・力挺 {actorB} 爆冷翻盤！',
      hint: '{actorB} 獲頒 ★民選領袖光環，武力 +8，但市民議論作票導致安定 -10、繁榮 -6',
      effect: {
        stats: { stability: -10, prosperity: -6, military: 8 },
        setElectedLeaderRole: 'secondary',
        chronicleResult: '驗票箱傳來詭異翻盤聲，{actorB}驚險奪魁，街頭百姓交頭接耳議論紛紛！',
      },
    },
    {
      id: 'cancel_election_autocracy',
      label: '沒收選票・宣布欽定統治，取消市民選舉！',
      hint: '清除民選領袖、武力 +12、安定 -12、市民外逃 -30 人',
      unlockBadge: '👑 君主專制 / 藩鎮割據 專屬',
      unlockCondition: { regimes: ['monarchy', 'feudal'] },
      badgeTone: 'policy',
      effect: {
        stats: { military: 12, stability: -12 },
        clearElectedLeader: true,
        citizenPopDelta: -30,
        chronicleResult: '衛兵當場封箱散場，百姓憤而收攤返家，不少商戶連夜乘舟離去！',
      },
    },
  ],
};

// Unified catalog of curated, v2, reckoning, and negative events for Codex tracking & tech-node coverage
export const ALL_TRACKED_EVENTS: EventDef[] = [
  ...CURATED_EVENTS,
  ...V2_EVENTS,
  ...DESTINY_EVENTS,
  ...SOLO_SIGNATURE_EVENTS_V5,
  ...PERSONALITY_CLASH_EVENTS,
  ...CROSS_DOMAIN_EVENTS_V5,
  ...POLICY_RECKONING_EVENTS,
  ...NEGATIVE_EVENTS,
  ...CHAOS_INTRIGUE_EVENTS,
  STRONGMAN_RESTORATION_CRISIS_EVENT,
  FORCED_IMPERIAL_COUP_EVENT,
  CITY_ELECTION_EVENT,
];

