import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { TECH_NODE_MAP } from '../data/techTree';
import type {
  BuildingInstance,
  CityState,
  EraId,
  FigureInstance,
  LegacyTagId,
  PersonalityTag,
  TechNodeId,
} from './types';

export interface WonderEvolutionStageSpec {
  name: string;
  note: string;
  minEra: EraId;
  boostTechNodeId?: TechNodeId;
  boostAmount?: number;
  preferredFigureIds?: string[];
  preferredPersonalities?: PersonalityTag[];
}

export interface WonderEvolutionChain {
  stage2: WonderEvolutionStageSpec;
  stage3: WonderEvolutionStageSpec;
}

/**
 * All 17 regular wonders support full Stage 1 -> 2 -> 3 generational relay.
 * (`starship_pad` is intentionally excluded as the Era 5 victory wonder.)
 */
export const WONDER_EVOLUTION_CHAINS: Record<string, WonderEvolutionChain> = {
  stone_rocket: {
    stage2: {
      name: '火藥齒輪飛箭塔',
      note: '加裝齒輪與火藥推進筒，木頭火箭終於會冒煙離地！',
      minEra: 2,
      boostTechNodeId: 'iron_and_waterwheel',
      boostAmount: 18,
      preferredFigureIds: ['da_vinci', 'mozi', 'watt'],
      preferredPersonalities: ['visionary', 'scientist'],
    },
    stage3: {
      name: '蒸汽星艦試驗台',
      note: '包覆鉚釘鐵殼與高壓噴口，五代人的登月夢正式點火！',
      minEra: 4,
      boostTechNodeId: 'liquid_rocketry',
      boostAmount: 30,
      preferredFigureIds: ['watt', 'tesla', 'einstein', 'musk'],
      preferredPersonalities: ['scientist', 'visionary'],
    },
  },
  terracotta_army: {
    stage2: {
      name: '發條機關陶俑團',
      note: '以精密木齒輪改裝陶俑關節，竟然自己會列陣操演！',
      minEra: 3,
      boostTechNodeId: 'silk_road_maritime',
      boostAmount: 18,
      preferredFigureIds: ['mozi', 'zhuge_liang', 'da_vinci'],
      preferredPersonalities: ['general', 'scientist'],
    },
    stage3: {
      name: '蒸汽裝甲機兵陣',
      note: '換裝鋼鐵鎧甲與蒸汽核心，成為全島最強守護巨兵！',
      minEra: 4,
      boostTechNodeId: 'electricity_semiconductors',
      boostAmount: 20,
      preferredFigureIds: ['watt', 'henry_ford', 'napoleon'],
      preferredPersonalities: ['general', 'scientist'],
    },
  },
  grand_library: {
    stage2: {
      name: '活字百科學府',
      note: '把古卷全部活字重印分類，化為全城知識樞紐！',
      minEra: 3,
      boostTechNodeId: 'movable_type_academy',
      boostAmount: 20,
      preferredFigureIds: ['confucius', 'su_shi', 'da_vinci'],
      preferredPersonalities: ['philosopher', 'scientist'],
    },
    stage3: {
      name: '量子圖靈資料中心',
      note: '將千年藏書數位化接入算力主機，古今智慧瞬間檢索！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 22,
      preferredFigureIds: ['turing', 'einstein', 'jobs'],
      preferredPersonalities: ['scientist', 'visionary'],
    },
  },
  academy_gate: {
    stage2: {
      name: '杏壇萬世大學堂',
      note: '古樹杏壇擴建為跨學科大學堂，辯論聲日夜不絕！',
      minEra: 3,
      boostTechNodeId: 'movable_type_academy',
      boostAmount: 20,
      preferredFigureIds: ['su_shi', 'wang_anshi', 'galileo'],
      preferredPersonalities: ['philosopher', 'scientist'],
    },
    stage3: {
      name: '雲端聖賢書院',
      note: '升級為開放式雲端書院，人人皆可連線聽聖賢講課！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 22,
      preferredFigureIds: ['turing', 'einstein', 'lincoln'],
      preferredPersonalities: ['philosopher', 'scientist'],
    },
  },
  guanghan_pavilion: {
    stage2: {
      name: '萬國吟詩霓虹閣',
      note: '琉璃瓦配火樹銀花，成了四海文人朝聖地標！',
      minEra: 4,
      boostTechNodeId: 'electricity_semiconductors',
      boostAmount: 16,
      preferredFigureIds: ['su_shi', 'li_bai', 'lorenzo_medici'],
      preferredPersonalities: ['poet', 'hedonist'],
    },
    stage3: {
      name: '全息星光詩酒城',
      note: '月下飛簷投射全息詩句，浪漫與未來科技完美合體！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 20,
      preferredFigureIds: ['jobs', 'tesla', 'li_bai'],
      preferredPersonalities: ['poet', 'visionary'],
    },
  },
  penicillin_clinic: {
    stage2: {
      name: '無菌手術總院',
      note: '全面導入無菌病房與疫苗工坊，城民壽命大增！',
      minEra: 4,
      boostTechNodeId: 'modern_public_health',
      boostAmount: 22,
      preferredFigureIds: ['nightingale', 'fleming', 'curie'],
      preferredPersonalities: ['medical', 'scientist'],
    },
    stage3: {
      name: '基因生命方舟',
      note: '蛻變為現代生命科學中心，瘟疫從此絕跡！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 20,
      preferredFigureIds: ['fleming', 'curie', 'turing'],
      preferredPersonalities: ['medical', 'scientist'],
    },
  },
  chibi_array: {
    stage2: {
      name: '精密火砲要塞',
      note: '把八卦奇陣改裝成幾何稜堡與水力鑄砲陣地，外敵聞風喪膽！',
      minEra: 3,
      boostTechNodeId: 'silk_road_maritime',
      boostAmount: 18,
      preferredFigureIds: ['napoleon', 'mozi', 'cao_cao'],
      preferredPersonalities: ['general', 'scientist'],
    },
    stage3: {
      name: '量子戰略指揮台',
      note: '結合算力推演戰場風向，未出兵已算盡千里勝機！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 22,
      preferredFigureIds: ['turing', 'zhuge_liang', 'napoleon'],
      preferredPersonalities: ['general', 'scientist'],
    },
  },
  colosseum: {
    stage2: {
      name: '皇家歌劇大會堂',
      note: '從角鬥血戰翻修為市民交響與戲劇聖殿，全城文藝爆發！',
      minEra: 3,
      boostTechNodeId: 'movable_type_academy',
      boostAmount: 18,
      preferredFigureIds: ['lorenzo_medici', 'su_shi', 'yang_guifei'],
      preferredPersonalities: ['poet', 'hedonist', 'merchant'],
    },
    stage3: {
      name: '全息萬國競技巨蛋',
      note: '引入霓虹穹頂與實況轉播，成為跨時代文明文化地標！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 20,
      preferredFigureIds: ['jobs', 'tesla', 'caesar'],
      preferredPersonalities: ['visionary', 'merchant'],
    },
  },
  imperial_palace: {
    stage2: {
      name: '紫微憲政議事廳',
      note: '昔日深宮向議會敞開大門，留下兼具威儀與法治的朝堂！',
      minEra: 4,
      boostTechNodeId: 'enlightenment_constitution',
      boostAmount: 20,
      preferredFigureIds: ['lincoln', 'wang_anshi', 'wu_zetian'],
      preferredPersonalities: ['ruler', 'philosopher'],
    },
    stage3: {
      name: '文明記憶穹頂宮',
      note: '把歷代詔書與民意全數上雲典藏，化作星際時代行政中樞！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 20,
      preferredFigureIds: ['turing', 'lincoln', 'gandhi'],
      preferredPersonalities: ['ruler', 'visionary'],
    },
  },
  nomad_tent: {
    stage2: {
      name: '跨洲快馬商道樞紐',
      note: '金帳驛站升級為四通八達的商旅中轉城，稅收源源不絕！',
      minEra: 3,
      boostTechNodeId: 'silk_road_maritime',
      boostAmount: 22,
      preferredFigureIds: ['zheng_he', 'lorenzo_medici', 'adam_smith'],
      preferredPersonalities: ['merchant', 'general'],
    },
    stage3: {
      name: '洲際高速貨運港',
      note: '以蒸汽鐵道與標準貨櫃串聯全島貿易，物資日行千里！',
      minEra: 4,
      boostTechNodeId: 'electricity_semiconductors',
      boostAmount: 20,
      preferredFigureIds: ['henry_ford', 'watt', 'keynes'],
      preferredPersonalities: ['merchant', 'visionary'],
    },
  },
  davinci_wing: {
    stage2: {
      name: '蒸汽飛艇機庫',
      note: '將手繪木翼裝上蒸汽螺旋槳，紙島迎來第一支飛艇隊！',
      minEra: 4,
      boostTechNodeId: 'electricity_semiconductors',
      boostAmount: 20,
      preferredFigureIds: ['watt', 'henry_ford', 'da_vinci'],
      preferredPersonalities: ['scientist', 'visionary'],
    },
    stage3: {
      name: '軌道滑翔實驗港',
      note: '從飛翼直衝近地軌道，成為星際發射前的最佳空氣動力基地！',
      minEra: 5,
      boostTechNodeId: 'liquid_rocketry',
      boostAmount: 25,
      preferredFigureIds: ['musk', 'einstein', 'tesla'],
      preferredPersonalities: ['visionary', 'scientist'],
    },
  },
  observatory: {
    stage2: {
      name: '折射望遠鏡天文台',
      note: '研磨出巨型無色差透鏡，精準測繪星圖與潮汐曆法！',
      minEra: 4,
      boostTechNodeId: 'electricity_semiconductors',
      boostAmount: 18,
      preferredFigureIds: ['galileo', 'newton', 'curie'],
      preferredPersonalities: ['scientist'],
    },
    stage3: {
      name: '深空射電觀測陣列',
      note: '架起巨型碟形天線傾聽宇宙微波，大幅校準星艦航道！',
      minEra: 5,
      boostTechNodeId: 'liquid_rocketry',
      boostAmount: 24,
      preferredFigureIds: ['einstein', 'tesla', 'musk'],
      preferredPersonalities: ['scientist', 'visionary'],
    },
  },
  liberty_plaza: {
    stage2: {
      name: '公民議會與權利殿堂',
      note: '廣場立起成文憲章石碑，辯論與選舉制度從此長青！',
      minEra: 4,
      boostTechNodeId: 'enlightenment_constitution',
      boostAmount: 22,
      preferredFigureIds: ['lincoln', 'gandhi', 'robespierre'],
      preferredPersonalities: ['revolutionary', 'philosopher'],
    },
    stage3: {
      name: '全球數位公民廣場',
      note: '全民連線即時參與公共提案，成為透明自治的現代燈塔！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 20,
      preferredFigureIds: ['turing', 'jobs', 'gandhi'],
      preferredPersonalities: ['philosopher', 'visionary'],
    },
  },
  steam_tower: {
    stage2: {
      name: '交流電發電高塔',
      note: '把蒸汽渦輪接上多相交流發電機，整座紙島夜如白晝！',
      minEra: 4,
      boostTechNodeId: 'electricity_semiconductors',
      boostAmount: 24,
      preferredFigureIds: ['tesla', 'curie', 'watt'],
      preferredPersonalities: ['scientist', 'visionary'],
    },
    stage3: {
      name: '清潔聚變能源中樞',
      note: '告別濃煙煤渣，以潔淨高密度能源支撐全島算力與星艦！',
      minEra: 5,
      boostTechNodeId: 'liquid_rocketry',
      boostAmount: 22,
      preferredFigureIds: ['einstein', 'curie', 'musk'],
      preferredPersonalities: ['scientist', 'visionary'],
    },
  },
  printing_press: {
    stage2: {
      name: '跨海電報新聞總社',
      note: '鉛字報社鋪設海底電報線，天下大事半小時傳遍街巷！',
      minEra: 4,
      boostTechNodeId: 'electricity_semiconductors',
      boostAmount: 20,
      preferredFigureIds: ['tesla', 'lincoln', 'marx'],
      preferredPersonalities: ['revolutionary', 'philosopher', 'scientist'],
    },
    stage3: {
      name: '全球開源知識網',
      note: '人人皆可檢索與共編百科，科學與文化呈指數級擴散！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 22,
      preferredFigureIds: ['turing', 'jobs', 'einstein'],
      preferredPersonalities: ['visionary', 'scientist'],
    },
  },
  turing_hall: {
    stage2: {
      name: '神經網路超算中心',
      note: '把機械繼電器全面升級為分散式矩陣算力，解題快如閃電！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 24,
      preferredFigureIds: ['turing', 'jobs', 'musk'],
      preferredPersonalities: ['scientist', 'visionary'],
    },
    stage3: {
      name: '紙上通用奇點核心',
      note: '超算核心協助模擬星艦燃燒與新材料，文明逼近奇點！',
      minEra: 5,
      boostTechNodeId: 'liquid_rocketry',
      boostAmount: 24,
      preferredFigureIds: ['musk', 'einstein', 'turing'],
      preferredPersonalities: ['visionary', 'scientist'],
    },
  },
  minimalist_cube: {
    stage2: {
      name: '全生態設計旗艦館',
      note: '以極致圓角與模組化工藝重塑全城日常器物，繁榮度暴增！',
      minEra: 5,
      boostTechNodeId: 'universal_computing',
      boostAmount: 20,
      preferredFigureIds: ['jobs', 'da_vinci', 'henry_ford'],
      preferredPersonalities: ['visionary', 'merchant'],
    },
    stage3: {
      name: '無界光影美學殿堂',
      note: '把玻璃立方升華為沉浸式光影空間，成為全宇宙的工業美學範本！',
      minEra: 5,
      boostTechNodeId: 'liquid_rocketry',
      boostAmount: 20,
      preferredFigureIds: ['jobs', 'musk', 'da_vinci'],
      preferredPersonalities: ['visionary', 'poet'],
    },
  },
};

export function getWonderRelayMultiplier(building: BuildingInstance): number {
  const stage = building.relayStage ?? 1;
  if (stage >= 3) return 1.9;
  if (stage === 2) return 1.45;
  return 1.0;
}

export function pickBestWonderSuccessor(
  wonderId: string | undefined,
  candidates: FigureInstance[],
  nextStage: 2 | 3,
): FigureInstance | undefined {
  if (candidates.length === 0) return undefined;
  const chain = wonderId ? WONDER_EVOLUTION_CHAINS[wonderId] : undefined;
  const spec = chain ? (nextStage === 2 ? chain.stage2 : chain.stage3) : undefined;
  if (spec) {
    if (spec.preferredFigureIds?.length) {
      const byId = candidates.find((f) => spec.preferredFigureIds!.includes(f.figureId));
      if (byId) return byId;
    }
    if (spec.preferredPersonalities?.length) {
      const byTag = candidates.find((f) => {
        const def = FIGURE_MAP[f.figureId];
        return Boolean(def && spec.preferredPersonalities!.some((t) => def.personalityTags.includes(t)));
      });
      if (byTag) return byTag;
    }
  }
  return candidates.find((f) => Boolean(f.inheritedTag)) ?? candidates[0];
}

export function findUpgradableWonder(state: CityState): BuildingInstance | null {
  const candidates = state.buildings.filter((b) => {
    if (b.kind !== 'wonder' || b.wonderId === 'starship_pad') return false;
    const prevStage = b.relayStage ?? 1;
    if (prevStage >= 3) return false;
    const nextStage: 2 | 3 = prevStage === 1 ? 2 : 3;
    const chain = b.wonderId ? WONDER_EVOLUTION_CHAINS[b.wonderId] : undefined;
    const minEra = chain ? (nextStage === 2 ? chain.stage2.minEra : chain.stage3.minEra) : 2;
    if (state.era < minEra) return false;
    if (b.eraBuilt < state.era) return true;
    // Allow Era 4/5 wonders already in current era to advance after 12 years of accumulation
    const lastYr = b.lastRelayYear ?? b.builtYear;
    return state.era >= 4 && state.year - lastYr >= 12;
  });
  if (candidates.length === 0) return null;
  // Explicitly prioritize flagship stone_rocket before other evolving wonders
  const rocket = candidates.find((b) => b.wonderId === 'stone_rocket');
  if (rocket) return rocket;
  const flagship = candidates.find((b) => b.wonderId && WONDER_EVOLUTION_CHAINS[b.wonderId]);
  return flagship ?? candidates[0];
}

export function upgradeWonderInPlace(
  state: CityState,
  buildingId: string | undefined,
  successorName: string,
): { upgraded: BuildingInstance; nextStage: 2 | 3; note: string } | null {
  const target =
    (buildingId
      ? state.buildings.find(
          (b) => b.id === buildingId && b.kind === 'wonder' && b.wonderId !== 'starship_pad',
        )
      : null) ?? findUpgradableWonder(state);
  if (!target) return null;

  const prevStage = target.relayStage ?? 1;
  if (prevStage >= 3) return null;

  const nextStage: 2 | 3 = prevStage === 1 ? 2 : 3;
  const originLabel = `${target.builderName ?? '初代先賢'}（${target.name}）`;
  const history =
    target.relayHistory && target.relayHistory.length > 0
      ? [...target.relayHistory]
      : [originLabel];

  const chain = target.wonderId ? WONDER_EVOLUTION_CHAINS[target.wonderId] : undefined;
  const spec = chain ? (nextStage === 2 ? chain.stage2 : chain.stage3) : undefined;
  let newName: string;
  let note: string;
  if (spec) {
    newName = spec.name;
    note = spec.note;
  } else {
    newName =
      nextStage === 2
        ? `二代目・${target.name.replace(/^二代目・|^百年傳奇・/, '')}`
        : `百年傳奇・${target.name.replace(/^二代目・|^百年傳奇・/, '')}`;
    note = `${successorName}結合當代工藝大幅擴建翻新，令前輩奇觀威力倍增！`;
  }

  history.push(`${successorName}（${newName}）`);
  target.name = newName;
  target.eraBuilt = state.era;
  target.relayStage = nextStage;
  target.relayHistory = history;
  target.lastRelayYear = state.year;
  target.popAnim = 0;

  // Apply stage-specific tech tree research boost when node is not yet unlocked
  if (spec?.boostTechNodeId && spec.boostAmount && state.era >= spec.minEra) {
    const nodeId = spec.boostTechNodeId;
    if (!state.unlockedTechNodes.includes(nodeId)) {
      const cur = state.techProgress[nodeId] ?? 0;
      state.techProgress[nodeId] = Math.min(99, Number((cur + spec.boostAmount).toFixed(1)));
      const nodeName = TECH_NODE_MAP[nodeId]?.name;
      if (nodeName) {
        note = `${note}（推進「${nodeName}」+${spec.boostAmount}%）`;
      }
    }
  }

  return { upgraded: target, nextStage, note };
}

const HYBRID_TAG_QUIPS: Partial<Record<LegacyTagId, string[]>> = {
  starship_dream: [
    '承{mentor}遺志，我也要造能上天的玩意！',
    '師父{mentor}說過：地球只是起點，衝啊！',
  ],
  imperial_unity: [
    '承{mentor}遺願，全城度量衡與規矩通通統一！',
    '照{mentor}教的鐵腕章法，效率果然翻倍！',
  ],
  poetic_spirit: [
    '受{mentor}薰陶，今天先飲酒作詩再幹活！',
    '師父{mentor}說得好：人生得意須盡歡！',
  ],
  scientific_method: [
    '照{mentor}留下的實驗筆記，我要再測一次！',
    '承{mentor}格物之道，凡事都要算個明白！',
  ],
  medical_mercy: [
    '承{mentor}仁心，先替全城百姓把脈開藥！',
    '師父{mentor}叮囑過：防疫絕不可鬆懈！',
  ],
  enlightenment_revolution: [
    '繼承{mentor}火種，公道與憲章絕不能忘！',
    '師父{mentor}教我：權力必須關進籠子！',
  ],
  steam_industry: [
    '把{mentor}的蒸汽藍圖再改大兩倍功率！',
    '承{mentor}工匠魂，齒輪轉起來才痛快！',
  ],
  digital_logic: [
    '照{mentor}的演算法思路，這事能自動化！',
    '承{mentor}算力遺念，先寫一套邏輯推演！',
  ],
};

export function getHybridInheritedBubble(
  fig: FigureInstance,
  rng: () => number = Math.random,
): string | null {
  if (!fig.inheritedTag) return null;
  const mentor = fig.inheritedFromName ?? '先師';
  const custom = HYBRID_TAG_QUIPS[fig.inheritedTag];
  if (custom && custom.length > 0) {
    const tpl = custom[Math.floor(rng() * custom.length)];
    return tpl.replaceAll('{mentor}', mentor);
  }
  const tagDef = LEGACY_TAG_DEFS[fig.inheritedTag];
  const def = FIGURE_MAP[fig.figureId];
  if (!tagDef) return null;
  if (def?.personalityTags.includes('poet')) {
    return `受${mentor}「${tagDef.name}」啟發，寫成一首跨世奇詩！`;
  }
  if (def?.personalityTags.includes('scientist')) {
    return `正把${mentor}的「${tagDef.name}」畫成新一代藍圖！`;
  }
  return `承${mentor}「${tagDef.name}」遺志，絕不讓心血斷代！`;
}
