import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import type { BuildingInstance, CityState, FigureInstance, LegacyTagId } from './types';

interface WonderEvolutionChain {
  stage2Name: string;
  stage3Name: string;
  stage2Note: string;
  stage3Note: string;
}

const WONDER_EVOLUTION_CHAINS: Record<string, WonderEvolutionChain> = {
  stone_rocket: {
    stage2Name: '火藥齒輪飛箭塔',
    stage3Name: '蒸汽星艦試驗台',
    stage2Note: '加裝齒輪與火藥推進筒，木頭火箭終於會冒煙離地！',
    stage3Note: '包覆鉚釘鐵殼與高壓噴口，五代人的登月夢正式點火！',
  },
  terracotta_army: {
    stage2Name: '發條機關陶俑團',
    stage3Name: '蒸汽裝甲機兵陣',
    stage2Note: '以精密木齒輪改裝陶俑關節，竟然自己會列陣操演！',
    stage3Note: '換裝鋼鐵鎧甲與蒸汽核心，成為全島最強守護巨兵！',
  },
  grand_library: {
    stage2Name: '活字百科學府',
    stage3Name: '量子圖靈資料中心',
    stage2Note: '把古卷全部活字重印分類，化為全城知識樞紐！',
    stage3Note: '將千年藏書數位化接入算力主機，古今智慧瞬間檢索！',
  },
  academy_gate: {
    stage2Name: '活字百科學府',
    stage3Name: '量子圖靈資料中心',
    stage2Note: '古樹杏壇擴建為跨學科大學堂，辯論聲日夜不絕！',
    stage3Note: '升級為開放式雲端書院，人人皆可連線聽聖賢講課！',
  },
  guanghan_pavilion: {
    stage2Name: '萬國吟詩霓虹閣',
    stage3Name: '全息星光詩酒城',
    stage2Note: '琉璃瓦配火樹銀花，成了四海文人朝聖地標！',
    stage3Note: '月下飛簷投射全息詩句，浪漫與未來科技完美合體！',
  },
  penicillin_clinic: {
    stage2Name: '無菌手術總院',
    stage3Name: '基因生命方舟',
    stage2Note: '全面導入無菌病房與疫苗工坊，城民壽命大增！',
    stage3Note: '蛻變為現代生命科學中心，瘟疫從此絕跡！',
  },
};

export function getWonderRelayMultiplier(building: BuildingInstance): number {
  const stage = building.relayStage ?? 1;
  if (stage >= 3) return 1.9;
  if (stage === 2) return 1.45;
  return 1.0;
}

export function findUpgradableWonder(state: CityState): BuildingInstance | null {
  const candidates = state.buildings.filter((b) => {
    if (b.kind !== 'wonder' || (b.relayStage ?? 1) >= 3) return false;
    if (b.eraBuilt < state.era) return true;
    // Allow Era 4/5 wonders already upgraded in Era 5 to complete Stage 3 after 12 years
    const lastYr = b.lastRelayYear ?? b.builtYear;
    return state.era === 5 && state.year - lastYr >= 12;
  });
  if (candidates.length === 0) return null;
  // Prioritize flagship evolving wonders like stone_rocket first!
  const flagship = candidates.find((b) => b.wonderId && WONDER_EVOLUTION_CHAINS[b.wonderId]);
  return flagship ?? candidates[0];
}

export function upgradeWonderInPlace(
  state: CityState,
  buildingId: string | undefined,
  successorName: string,
): { upgraded: BuildingInstance; nextStage: 2 | 3; note: string } | null {
  const target =
    (buildingId ? state.buildings.find((b) => b.id === buildingId && b.kind === 'wonder') : null) ??
    findUpgradableWonder(state);
  if (!target) return null;

  const prevStage = target.relayStage ?? 1;
  if (prevStage >= 3) return null;

  const nextStage: 2 | 3 = prevStage === 1 ? 2 : 3;
  const originLabel = `${target.builderName ?? '初代先賢'}（${target.name}）`;
  const history = target.relayHistory && target.relayHistory.length > 0 ? [...target.relayHistory] : [originLabel];

  const chain = target.wonderId ? WONDER_EVOLUTION_CHAINS[target.wonderId] : undefined;
  let newName: string;
  let note: string;
  if (chain) {
    newName = nextStage === 2 ? chain.stage2Name : chain.stage3Name;
    note = nextStage === 2 ? chain.stage2Note : chain.stage3Note;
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

  // Special flagship synergy: Stage 3 Stone Rocket in Era 5 accelerates liquid_rocketry by +30%!
  if (target.wonderId === 'stone_rocket' && nextStage === 3 && state.era >= 4) {
    const cur = state.techProgress.liquid_rocketry ?? 0;
    if (!state.unlockedTechNodes.includes('liquid_rocketry')) {
      state.techProgress.liquid_rocketry = Math.min(99, Number((cur + 30).toFixed(1)));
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
