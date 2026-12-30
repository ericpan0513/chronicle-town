import type { RngFn, RunSeedDef, RunSeedId } from '../engine/types';

/**
 * v5.0 Phase 2 — 6 Geopolitical Run Seed Modifiers (開局地緣風雲)
 * Each run rolls a distinct starting geopolitical setup so consecutive runs feel strategically unique.
 */
export const RUN_SEEDS: RunSeedDef[] = [
  {
    id: 'maritime_hub',
    name: '海貿要衝',
    icon: '🌊',
    tagline: '四海商船必經的良港島嶼，貿易繁盛卻也容易引來外邦覬覦。',
    buffText: '繁榮產出 +14%｜開局繁榮 +12、市民 +25',
    twistText: '鄰邦開局外交「緊張」，須提防海上摩擦',
    startingStats: { prosperity: 12 },
    startingCitizenDelta: 25,
    startingDiplomacyPosture: 'tense',
    prosperityMult: 1.14,
  },
  {
    id: 'border_frontier',
    name: '亂世邊關',
    icon: '⚔️',
    tagline: '扼守群雄必爭的險要隘口，尚武成風且英豪輩出。',
    buffText: '武力產出 +18%｜開局武力 +10、招募次數 +1',
    twistText: '鄰邦開局外交「緊張」、市民初始民心 -5',
    startingStats: { military: 10 },
    startingDraftChargesDelta: 1,
    startingMoraleDelta: -5,
    startingDiplomacyPosture: 'tense',
    militaryMult: 1.18,
  },
  {
    id: 'fertile_basin',
    name: '沃土樂土',
    icon: '🌾',
    tagline: '四季豐饒的河谷盆地，百姓安居樂業、人口興旺。',
    buffText: '開局市民 +40、民心 +10、安定 +6｜繁榮 +6%',
    twistText: '承平已久，武力產出 -8%',
    startingStats: { stability: 6 },
    startingCitizenDelta: 40,
    startingMoraleDelta: 10,
    prosperityMult: 1.06,
    militaryMult: 0.92,
  },
  {
    id: 'academy_crossroads',
    name: '百家爭鳴地',
    icon: '🏛️',
    tagline: '各方學派交匯的思想綠洲，新思潮與科技日新月異。',
    buffText: '科技產出 +14%、科技樹研發 +10%｜開局科技 +10',
    twistText: '思潮碰撞劇烈，開局安定 -4',
    startingStats: { tech: 10, stability: -4 },
    techMult: 1.14,
    techTreeSpeedDelta: 0.1,
  },
  {
    id: 'volcanic_leyline',
    name: '靈脈險島',
    icon: '🌋',
    tagline: '地熱豐沛卻暗藏天災的奇異之島，高風險伴隨高回報。',
    buffText: '科技 +10%、繁榮 +10%、招募充能 +15%',
    twistText: '天災發生機率提高 +25%',
    techMult: 1.1,
    prosperityMult: 1.1,
    draftChargeMult: 1.15,
    disasterChanceMult: 1.25,
  },
  {
    id: 'ancient_ruins',
    name: '古帝國廢墟',
    icon: '📜',
    tagline: '島下埋藏失落文明的石碑與工坊遺跡，等待奇才喚醒。',
    buffText: '開局科技 +8、繁榮 +8、研發 +6%、招募充能 +12%',
    twistText: '古城地基殘破，開局安定 -5',
    startingStats: { tech: 8, prosperity: 8, military: 4, stability: -5 },
    draftChargeMult: 1.12,
    techTreeSpeedDelta: 0.06,
  },
];

export const RUN_SEED_MAP: Record<RunSeedId, RunSeedDef> = Object.fromEntries(
  RUN_SEEDS.map((s) => [s.id, s]),
) as Record<RunSeedId, RunSeedDef>;

export function getRunSeedDef(id?: RunSeedId | null): RunSeedDef | null {
  if (!id) return null;
  return RUN_SEED_MAP[id] ?? null;
}

export function pickRandomRunSeed(rng: RngFn = Math.random, excludeId?: RunSeedId | null): RunSeedDef {
  const pool = excludeId ? RUN_SEEDS.filter((s) => s.id !== excludeId) : RUN_SEEDS;
  const list = pool.length > 0 ? pool : RUN_SEEDS;
  return list[Math.floor(rng() * list.length)];
}
