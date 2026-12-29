import type {
  BuildingKind,
  CityState,
  CivScarId,
  CivTag,
  DisasterId,
  DisasterVfxType,
  EraId,
  PersonalityTag,
  PolicyId,
  RegimeTag,
  TechNodeId,
} from '../engine/types';

export interface DisasterModuleDef {
  id: DisasterId;
  title: string;
  vfx: DisasterVfxType;
  minEra: EraId;
  maxEra: EraId;
  minYear: number;
  baseWeight: number;
  requiredTechNodeId?: TechNodeId;
  requiredAnyTechOrEra?: { techNodeId: TechNodeId; era: EraId };
  forbiddenTechNodeId?: TechNodeId;
  canBeCataclysm: boolean;
  nonDestructive?: boolean;
  targetBuildingKinds: Array<Exclude<BuildingKind, 'campfire' | 'wonder'>>;
  structureBonuses: Array<{
    buildingKind?: Exclude<BuildingKind, 'campfire' | 'wonder'>;
    minBuildings?: number;
    minWonders?: number;
    minCitizenPop?: number;
    eraLte?: EraId;
    eraIn?: EraId[];
    civTag?: CivTag;
    regime?: RegimeTag;
    policy?: PolicyId;
    techNode?: TechNodeId;
    delta: number;
  }>;
  heroMitigators: {
    figureIds?: string[];
    personalities?: PersonalityTag[];
    rescueIcon: string;
    rescueVerb: string;
    upsideHint: string;
    upsideStats: { tech?: number; prosperity?: number; military?: number; stability?: number };
  };
  policyMitigators: PolicyId[];
  scarId?: CivScarId;
  scarYears?: number;
  toastTemplates: string[];
  heroSavedTemplates: string[];
  cataclysmTitle: string;
  cataclysmChronicle: string;
  cataclysmChoices: {
    containLabel: string;
    containHint: string;
    containResult: string;
    gambleLabel: string;
    gambleHint: string;
    gambleSuccess: string;
    gambleFail: string;
  };
}

export const DISASTER_MODULES: DisasterModuleDef[] = [
  {
    id: 'wildfire_conflagration',
    title: '祝融走水・城坊祝融災',
    vfx: 'wildfire',
    minEra: 1,
    maxEra: 4,
    minYear: 16,
    baseWeight: 1.15,
    canBeCataclysm: false,
    targetBuildingKinds: ['workshop', 'housing', 'market'],
    structureBonuses: [
      { buildingKind: 'housing', delta: 0.45 },
      { buildingKind: 'workshop', delta: 0.45 },
      { eraLte: 3, delta: 0.6 },
      { civTag: 'decadent', delta: 0.5 },
    ],
    heroMitigators: {
      figureIds: ['mozi', 'zhuge_liang', 'su_shi', 'da_vinci'],
      rescueIcon: '🧯',
      rescueVerb: '急築防火隔離巷並引水撲救',
      upsideHint: '救災反獲工程經驗：科技 +6',
      upsideStats: { tech: 6, stability: 2 },
    },
    policyMitigators: ['public_granary_ration', 'eight_hour_labor_law'],
    scarId: 'quake_ruins',
    scarYears: 4,
    toastTemplates: [
      '史載：{year}年，天乾物燥，{city}「{target}」突起火舌！黑煙遮天，街坊急提木桶奔走搶救！',
      '史載：{year}年，夜風捲火，「{target}」瓦木焦黑，全城敲鑼示警，幸賴百姓連夜開溝防火！',
    ],
    heroSavedTemplates: [
      '{hero}連夜指揮拆屋隔火，硬生生在烈焰邊緣守住「{target}」主體，街坊齊聲喝采！',
    ],
    cataclysmTitle: '',
    cataclysmChronicle: '',
    cataclysmChoices: {
      containLabel: '',
      containHint: '',
      containResult: '',
      gambleLabel: '',
      gambleHint: '',
      gambleSuccess: '',
      gambleFail: '',
    },
  },
  {
    id: 'river_flood_deluge',
    title: '江河決堤・暴雨洪患',
    vfx: 'monsoon',
    minEra: 1,
    maxEra: 3,
    minYear: 18,
    baseWeight: 1.15,
    canBeCataclysm: false,
    targetBuildingKinds: ['housing', 'market', 'workshop'],
    structureBonuses: [
      { buildingKind: 'housing', delta: 0.5 },
      { buildingKind: 'market', delta: 0.5 },
      { minCitizenPop: 220, delta: 0.5 },
      { techNode: 'iron_and_waterwheel', delta: -0.5 },
    ],
    heroMitigators: {
      figureIds: ['shennong', 'su_shi', 'zhuge_liang', 'wang_anshi', 'da_vinci'],
      rescueIcon: '🌊',
      rescueVerb: '搶修堤防與分洪渠道',
      upsideHint: '淤泥肥田：來年繁榮 +8',
      upsideStats: { prosperity: 8, stability: 2 },
    },
    policyMitigators: ['public_granary_ration', 'salt_iron_monopoly'],
    scarId: 'quake_ruins',
    scarYears: 4,
    toastTemplates: [
      '史載：{year}年，傾盆暴雨連下七晝夜，潮水倒灌{city}低窪處，「{target}」門前一片澤國！',
      '史載：{year}年，紙島江水暴漲沒過碼頭，「{target}」積水齊腰，船夫撐筏逐戶轉移百姓！',
    ],
    heroSavedTemplates: [
      '{hero}親赴岸邊督築沙袋與導水溝，成功將洪峰分流，保住「{target}」免於沖毀！',
    ],
    cataclysmTitle: '',
    cataclysmChronicle: '',
    cataclysmChoices: {
      containLabel: '',
      containHint: '',
      containResult: '',
      gambleLabel: '',
      gambleHint: '',
      gambleSuccess: '',
      gambleFail: '',
    },
  },
  {
    id: 'scorching_drought_famine',
    title: '赤地千里・大旱饑荒',
    vfx: 'drought',
    minEra: 1,
    maxEra: 3,
    minYear: 18,
    baseWeight: 1.1,
    forbiddenTechNodeId: 'steam_power',
    canBeCataclysm: true,
    targetBuildingKinds: ['housing', 'market'],
    structureBonuses: [
      { buildingKind: 'housing', delta: 0.45 },
      { minCitizenPop: 250, delta: 0.5 },
      { civTag: 'martial', delta: 0.5 },
      { policy: 'public_granary_ration', delta: -0.4 },
    ],
    heroMitigators: {
      figureIds: ['shennong', 'zhuge_liang', 'su_shi', 'wang_anshi'],
      rescueIcon: '🌾',
      rescueVerb: '開井引泉、配給抗旱雜糧',
      upsideHint: '農政革新：科技 +5、安定 +3',
      upsideStats: { tech: 5, stability: 3 },
    },
    policyMitigators: ['public_granary_ration'],
    scarId: 'volcanic_winter',
    scarYears: 5,
    toastTemplates: [
      '史載：{year}年，酷暑連三月無雨，{city}河床龜裂，連「{target}」旁的老柳樹都枯黃垂枝！',
      '史載：{year}年，赤日當空，米價一夜翻倍，「{target}」前排起求水的長龍。',
    ],
    heroSavedTemplates: [
      '{hero}連夜開鑿深井並推廣耐旱作物，「{target}」周邊終於保住生計與秩序！',
    ],
    cataclysmTitle: '大災變・千里赤地與饑民圍城！',
    cataclysmChronicle:
      '史載：{year}年，百年罕見酷旱席捲{city}！井水見底、「{target}」囤糧將盡，飢餓流民湧入街市，如何決斷將決定本朝命運！',
    cataclysmChoices: {
      containLabel: '開倉平糶・縮食共度',
      containHint: '繁榮 -24、安定 -4（穩健度過災變，不傷根本）',
      containResult: '朝野勒緊褲帶開倉放糧，雖損耗重資，總算守住了城中人心。',
      gambleLabel: '豪賭祈雨開渠・孤注一擲',
      gambleHint: '50% 大成功：獲 科技+14 與繁榮；50% 失手：創傷延長且安定 -12',
      gambleSuccess: '新渠奇蹟般引出地下水脈，全城歡騰轉危為安！',
      gambleFail: '工程塌陷雪上加霜，飢民沸騰令秩序大幅受挫…',
    },
  },
  {
    id: 'locust_swarm_blight',
    title: '蝗雲蔽日・飛蝗過境',
    vfx: 'locust',
    minEra: 1,
    maxEra: 3,
    minYear: 22,
    baseWeight: 0.95,
    canBeCataclysm: false,
    targetBuildingKinds: ['housing', 'market'],
    structureBonuses: [
      { buildingKind: 'housing', delta: 0.4 },
      { civTag: 'superstitious', delta: 0.55 },
      { regime: 'feudal', delta: 0.4 },
      { regime: 'divided', delta: 0.4 },
    ],
    heroMitigators: {
      figureIds: ['shennong', 'wang_anshi', 'cao_cao', 'zhuge_liang', 'confucius'],
      rescueIcon: '🥁',
      rescueVerb: '鳴鑼驅蝗並組織捕蝗賞糧',
      upsideHint: '高效動員：安定 +4、武力 +3',
      upsideStats: { stability: 4, military: 3 },
    },
    policyMitigators: ['public_granary_ration', 'private_land_deed'],
    toastTemplates: [
      '史載：{year}年，遠方黃雲遮蔽烈日，千萬飛蝗席捲{city}田野，連「{target}」屋頂都嗡嗡作響！',
      '史載：{year}年，蝗群如急雨落入市集，「{target}」菜攤眨眼被啃個精光，農夫氣得跺腳！',
    ],
    heroSavedTemplates: [
      '{hero}立下捕蝗換米之賞，全城老少齊上陣，將「{target}」周邊田畝搶救下來！',
    ],
    cataclysmTitle: '',
    cataclysmChronicle: '',
    cataclysmChoices: {
      containLabel: '',
      containHint: '',
      containResult: '',
      gambleLabel: '',
      gambleHint: '',
      gambleSuccess: '',
      gambleFail: '',
    },
  },
  {
    id: 'tectonic_megaquake',
    title: '地動山搖・紙島折痕裂震',
    vfx: 'quake',
    minEra: 1,
    maxEra: 5,
    minYear: 26,
    baseWeight: 1.0,
    canBeCataclysm: true,
    targetBuildingKinds: ['workshop', 'academy', 'barracks', 'housing'],
    structureBonuses: [
      { minBuildings: 6, delta: 0.3 },
      { minBuildings: 9, delta: 0.3 },
      { minWonders: 2, delta: 0.5 },
    ],
    heroMitigators: {
      figureIds: ['mozi', 'da_vinci', 'zhuge_liang', 'henry_ford'],
      rescueIcon: '🧱',
      rescueVerb: '緊急支撐樑柱並加固榫卯',
      upsideHint: '抗震工學突破：科技 +8',
      upsideStats: { tech: 8, stability: 2 },
    },
    policyMitigators: ['tariff_protection_wall', 'public_granary_ration'],
    scarId: 'quake_ruins',
    scarYears: 5,
    toastTemplates: [
      '史載：{year}年，地底雷鳴乍起，{city}整座紙島劇烈震顫，「{target}」梁瓦齊鳴！',
      '史載：{year}年，地脈翻湧折痕迸裂，「{target}」煙塵漫天，島民於餘震中互相攙扶。',
    ],
    heroSavedTemplates: [
      '{hero}迅速以三角斜撐穩住「{target}」結構，餘震過後竟屹立不倒！',
    ],
    cataclysmTitle: '大災變・紙島大地震！',
    cataclysmChronicle:
      '史載：{year}年，罕見強震貫穿{city}地脈，「{target}」牆體龜裂、全島折痕險些崩斷，這場天劫正考驗著治理者的韌性！',
    cataclysmChoices: {
      containLabel: '全城搶險・穩步重建',
      containHint: '繁榮 -26、安定 -5（保住建築與人心，減少餘波）',
      containResult: '工匠與百姓連夜清瓦撐樑，雖耗財甚鉅，紙島很快恢復秩序。',
      gambleLabel: '藉機翻新全城基礎結構',
      gambleHint: '55% 奇蹟翻新：科技 +16、繁榮 -10；45% 失誤：毀損建築並傷安定',
      gambleSuccess: '災後全面改用防震榫卯與新式基礎，城建水準逆勢躍升！',
      gambleFail: '搶建期餘震再襲，現場一片混亂，代價遠超預期…',
    },
  },
  {
    id: 'black_plague_pestilence',
    title: '黑斑疫潮・商船惡疾',
    vfx: 'plague',
    minEra: 2,
    maxEra: 4,
    minYear: 30,
    baseWeight: 1.05,
    forbiddenTechNodeId: 'modern_public_health',
    canBeCataclysm: true,
    targetBuildingKinds: ['market', 'housing'],
    structureBonuses: [
      { buildingKind: 'market', delta: 0.55 },
      { policy: 'free_trade_port', delta: 0.6 },
      { civTag: 'superstitious', delta: 0.5 },
      { minCitizenPop: 350, delta: 0.4 },
      { policy: 'strict_sea_ban', delta: -0.5 },
    ],
    heroMitigators: {
      personalities: ['medical'],
      rescueIcon: '🩺',
      rescueVerb: '實施分區隔離、煮沸飲水與草藥施救',
      upsideHint: '公衛覺醒：科技 +8、安定 +4',
      upsideStats: { tech: 8, stability: 4 },
    },
    policyMitigators: ['strict_sea_ban'],
    scarId: 'plague_shadow',
    scarYears: 6,
    toastTemplates: [
      '史載：{year}年，異國商船帶來熱病，{city}「{target}」門可羅雀，城內急煮艾草避疫。',
      '史載：{year}年，疫癘悄然蔓延，「{target}」周邊挂起白布隔離，百姓彼此拱手保距。',
    ],
    heroSavedTemplates: [
      '{hero}親赴「{target}」設隔離醫棚、強制沸水洗手，奇蹟般掐斷了疫病傳播鏈！',
    ],
    cataclysmTitle: '大災變・黑死病大流行！',
    cataclysmChronicle:
      '史載：{year}年，致命黑斑惡疾從「{target}」迅速擴散全島，現代公衛尚未成形，醫館床位爆滿，全城都在等待你的決斷！',
    cataclysmChoices: {
      containLabel: '果斷封城・停市護民',
      containHint: '繁榮 -28、安定 -6（守住百姓性命，壓低創傷風險）',
      containResult: '全城停市封港四十日，經濟重挫卻守住了大多數街坊的性命。',
      gambleLabel: '維持通商・搶研防疫方',
      gambleHint: '45% 成功：科技 +18 且免損繁榮；55% 失控：瘟疫加劇、人口重挫',
      gambleSuccess: '在通商藥材支持下意外萃取出抑菌良方，全城轉危為安！',
      gambleFail: '未封閉的市集成了溫床，疫情失控蔓延，代價慘重…',
    },
  },
  {
    id: 'volcanic_ash_winter',
    title: '無夏之年・火山灰寒冬',
    vfx: 'snow',
    minEra: 2,
    maxEra: 4,
    minYear: 50,
    baseWeight: 0.9,
    forbiddenTechNodeId: 'electricity_semiconductors',
    canBeCataclysm: false,
    nonDestructive: true,
    targetBuildingKinds: ['market', 'housing'],
    structureBonuses: [
      { eraIn: [3, 4], delta: 0.5 },
      { civTag: 'poetic', delta: 0.4 },
      { civTag: 'visionary', delta: 0.4 },
    ],
    heroMitigators: {
      figureIds: ['watt', 'su_shi', 'li_bai', 'shennong', 'da_vinci'],
      rescueIcon: '🕯️',
      rescueVerb: '統籌爐炭供暖與室內著述計畫',
      upsideHint: '燭火靈感：科技 +6、安定 +3',
      upsideStats: { tech: 6, stability: 3 },
    },
    policyMitigators: ['public_granary_ration', 'eight_hour_labor_law'],
    scarId: 'volcanic_winter',
    scarYears: 5,
    toastTemplates: [
      '史載：{year}年，萬里外超級火山噴發，火山灰蔽日，盛夏的{city}「{target}」竟飄起鵝毛飛雪！',
      '史載：{year}年，終年不散的灰霧籠罩紙島，「{target}」點起長明燈，文人們圍爐寫下奇譚。',
    ],
    heroSavedTemplates: [
      '{hero}連忙分配薪炭與保溫棚，「{target}」裡外暖意融融，反催生出一波創作熱潮！',
    ],
    cataclysmTitle: '',
    cataclysmChronicle: '',
    cataclysmChoices: {
      containLabel: '',
      containHint: '',
      containResult: '',
      gambleLabel: '',
      gambleHint: '',
      gambleSuccess: '',
      gambleFail: '',
    },
  },
  {
    id: 'industrial_smog_choke',
    title: '黃霧鎖城・工業煙霾',
    vfx: 'smog',
    minEra: 4,
    maxEra: 5,
    minYear: 180,
    baseWeight: 1.05,
    requiredTechNodeId: 'steam_power',
    canBeCataclysm: false,
    targetBuildingKinds: ['workshop', 'housing'],
    structureBonuses: [
      { buildingKind: 'workshop', delta: 0.6 },
      { regime: 'technocracy', delta: 0.6 },
      { policy: 'private_land_deed', delta: 0.6 },
      { policy: 'eight_hour_labor_law', delta: -0.5 },
    ],
    heroMitigators: {
      figureIds: ['watt', 'nightingale', 'curie', 'tesla', 'gandhi'],
      rescueIcon: '💨',
      rescueVerb: '加裝高煙囪濾網並縮減夜間燃煤',
      upsideHint: '清潔技術進展：科技 +9',
      upsideStats: { tech: 9, stability: 2 },
    },
    policyMitigators: ['eight_hour_labor_law', 'free_press_charter'],
    scarId: 'plague_shadow',
    scarYears: 5,
    toastTemplates: [
      '史載：{year}年，煤煙與大霧在{city}上空凝成厚重黃幕，「{target}」日間竟得點燈照明！',
      '史載：{year}年，煙囪晝夜吐出濃煙，「{target}」周邊咳嗽聲此起彼落，報紙呼籲整頓環保。',
    ],
    heroSavedTemplates: [
      '{hero}親自主持改裝淨煙設備與通風規範，「{target}」的空氣迅速恢復清明！',
    ],
    cataclysmTitle: '',
    cataclysmChronicle: '',
    cataclysmChoices: {
      containLabel: '',
      containHint: '',
      containResult: '',
      gambleLabel: '',
      gambleHint: '',
      gambleSuccess: '',
      gambleFail: '',
    },
  },
  {
    id: 'carrington_solar_emp',
    title: '卡靈頓磁暴・太陽風暴癱瘓電網',
    vfx: 'solar_storm',
    minEra: 4,
    maxEra: 5,
    minYear: 215,
    baseWeight: 1.0,
    requiredAnyTechOrEra: { techNodeId: 'electricity_semiconductors', era: 5 },
    canBeCataclysm: true,
    targetBuildingKinds: ['workshop', 'academy', 'market'],
    structureBonuses: [
      { buildingKind: 'workshop', delta: 0.55 },
      { buildingKind: 'academy', delta: 0.55 },
      { regime: 'technocracy', delta: 0.6 },
      { techNode: 'universal_computing', delta: 0.5 },
      { civTag: 'visionary', delta: 0.4 },
    ],
    heroMitigators: {
      figureIds: ['tesla', 'turing', 'einstein', 'musk', 'curie'],
      rescueIcon: '🧲',
      rescueVerb: '切斷主變壓器並啟動法拉第屏蔽',
      upsideHint: '抗磁冗餘升級：科技 +12',
      upsideStats: { tech: 12, stability: 2 },
    },
    policyMitigators: ['compute_tax_ubi', 'central_bank_lender'],
    scarId: 'credit_collapse',
    scarYears: 6,
    toastTemplates: [
      '史載：{year}年，赤道上空竟現詭麗極光，太陽風暴掃過{city}，「{target}」儀表集體火花四濺！',
      '史載：{year}年，強烈磁暴襲擊紙島，「{target}」電報與算機全部當機，街燈在藍光中熄滅。',
    ],
    heroSavedTemplates: [
      '{hero}搶在磁暴峰值前切斷母線並啟用屏蔽網，完美保住「{target}」的核心機組！',
    ],
    cataclysmTitle: '大災變・卡靈頓超級太陽風暴！',
    cataclysmChronicle:
      '史載：{year}年，史上最強地磁風暴直撲{city}，血紅極光燃遍夜空，「{target}」與金融結算網面臨全面燒毀危機！',
    cataclysmChoices: {
      containLabel: '主動斷電・護住核心機組',
      containHint: '繁榮 -30、安定 -5（全島停擺數日，保住硬體與秩序）',
      containResult: '果斷拉閘停機讓紙島度過一週燭光之夜，但核心資產完整無損。',
      gambleLabel: '強撐算力捕捉極光數據',
      gambleHint: '50% 大捷：科技 +22、繁榮 -6；50% 熔毀：信用崩盤且安定 -12',
      gambleSuccess: '奇蹟捕捉到珍貴磁場數據，為跨時代能源科技鋪平道路！',
      gambleFail: '變壓器連環起火，結算停擺引爆市場恐慌…',
    },
  },
];

export const DISASTER_MAP: Record<DisasterId, DisasterModuleDef> = Object.fromEntries(
  DISASTER_MODULES.map((d) => [d.id, d]),
) as Record<DisasterId, DisasterModuleDef>;

export function isDisasterEligible(def: DisasterModuleDef, state: CityState): boolean {
  if (state.era < def.minEra || state.era > def.maxEra) return false;
  if (state.year < def.minYear) return false;
  if (def.requiredTechNodeId && !state.unlockedTechNodes.includes(def.requiredTechNodeId)) {
    return false;
  }
  if (
    def.requiredAnyTechOrEra &&
    !state.unlockedTechNodes.includes(def.requiredAnyTechOrEra.techNodeId) &&
    state.era < def.requiredAnyTechOrEra.era
  ) {
    return false;
  }
  if (def.forbiddenTechNodeId && state.unlockedTechNodes.includes(def.forbiddenTechNodeId)) {
    return false;
  }
  const cd = state.disasterCooldowns?.[def.id] ?? 0;
  return cd <= 0;
}
