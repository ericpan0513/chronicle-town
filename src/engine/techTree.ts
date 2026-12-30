import { FIGURE_MAP } from '../data/figures';
import { getRunSeedDef } from '../data/runSeeds';
import { CIV_SCAR_MAP } from '../data/scars';
import { TECH_NODE_MAP, TECH_NODES } from '../data/techTree';
import { computeGovernanceModifiers } from './governance';
import { computeRelationSynergies } from './relations';
import type { CityState, EraId, LogEntry, TechNodeDef, TechNodeId } from './types';

export type TechNodeStatus = 'unlocked' | 'researching' | 'waiting_conditions' | 'locked';

export interface TechNodeEvaluation {
  status: TechNodeStatus;
  progress: number; // 0-100
  missingReasons: string[];
  speedMultiplier: number;
}

export function evaluateTechNode(state: CityState, node: TechNodeDef): TechNodeEvaluation {
  if (state.unlockedTechNodes.includes(node.id)) {
    return { status: 'unlocked', progress: 100, missingReasons: [], speedMultiplier: 1 };
  }

  const prereqsMet = node.prereqs.every((pre) => state.unlockedTechNodes.includes(pre));
  const progress = Math.min(100, Math.round(state.techProgress[node.id] ?? 0));

  if (!prereqsMet) {
    const missingPreNames = node.prereqs
      .filter((pre) => !state.unlockedTechNodes.includes(pre))
      .map((pre) => TECH_NODE_MAP[pre].name);
    return {
      status: 'locked',
      progress,
      missingReasons: [`需前置：${missingPreNames.join('、')}`],
      speedMultiplier: 0,
    };
  }

  const missingReasons: string[] = [];
  if (state.year < node.minYear) {
    missingReasons.push(`需歷史沉澱至第 ${node.minYear} 年（目前 ${state.year} 年）`);
  }
  const c = node.conditions;
  if (c.minTech !== undefined && state.stats.tech < c.minTech) {
    missingReasons.push(`科技需達 ${c.minTech}（目前 ${Math.floor(state.stats.tech)}）`);
  }
  if (c.minProsperity !== undefined && state.stats.prosperity < c.minProsperity) {
    missingReasons.push(`繁榮需達 ${c.minProsperity}（目前 ${Math.floor(state.stats.prosperity)}）`);
  }
  if (c.minMilitary !== undefined && state.stats.military < c.minMilitary) {
    missingReasons.push(`武力需達 ${c.minMilitary}（目前 ${Math.floor(state.stats.military)}）`);
  }
  if (c.minStability !== undefined && state.stats.stability < c.minStability) {
    missingReasons.push(`安定需達 ${c.minStability}（目前 ${Math.floor(state.stats.stability)}）`);
  }
  if (c.minBuildings !== undefined && state.buildings.length < c.minBuildings) {
    missingReasons.push(`建築需達 ${c.minBuildings} 座（目前 ${state.buildings.length}）`);
  }

  if (missingReasons.length > 0) {
    return { status: 'waiting_conditions', progress, missingReasons, speedMultiplier: 0 };
  }

  // Compute specialist acceleration from living figures & legacy monuments
  const living = state.figures.filter((f) => f.alive);

  // An uninhabited island with zero living figures and zero monuments cannot research tech on its own!
  if (living.length === 0 && state.legacyMonuments.length === 0 && state.regime !== 'anarchy_commune') {
    return {
      status: 'waiting_conditions',
      progress,
      missingReasons: ['島上尚無在世名人主持研發（請點擊右下角招募人物）'],
      speedMultiplier: 0,
    };
  }

  let bonus = 0;

  for (const fig of living) {
    const def = FIGURE_MAP[fig.figureId];
    if (!def) continue;
    const matchesPersonality = node.acceleratorPersonalities.some((p) =>
      def.personalityTags.includes(p),
    );
    const matchesTag = node.acceleratorTags
      ? node.acceleratorTags.includes(fig.nativeTag) ||
        (fig.inheritedTag ? node.acceleratorTags.includes(fig.inheritedTag) : false)
      : false;

    if (matchesTag) {
      bonus += 0.45;
    } else if (matchesPersonality) {
      // Cross-era visionaries accelerate early foundations without skipping year gates!
      const eraGap = def.nativeEra - state.era;
      bonus += eraGap >= 2 ? 0.35 : 0.22;
    }
  }

  if (node.acceleratorTags && node.acceleratorTags.length > 0) {
    for (const mon of state.legacyMonuments) {
      if (node.acceleratorTags.includes(mon.tagId)) {
        bonus += 0.2;
      }
    }
  }

  if (state.startingPerkId === 'wonder_crafter') {
    bonus += 0.18;
  }

  // Apply active ethos (civTags), policies, and Run Seed research speed delta
  const gov = computeGovernanceModifiers(state);
  bonus += gov.techTreeSpeedDelta;
  bonus += computeRelationSynergies(state).techTreeSpeedBonus;
  bonus += getRunSeedDef(state.runSeedId)?.techTreeSpeedDelta ?? 0;

  // Apply active historical scar research drag (e.g. cultural_rupture) & upside node boosts (e.g. plague_shadow -> public health)
  let scarSpeedMult = 1.0;
  for (const scar of state.activeScars ?? []) {
    const sDef = CIV_SCAR_MAP[scar.id];
    if (!sDef) continue;
    if (sDef.techTreeSpeedMult) {
      scarSpeedMult *= sDef.techTreeSpeedMult;
    }
    if (sDef.bonusTechNodeId === node.id) {
      bonus += 0.25;
    }
  }

  const boomBonus = (state.citizenBoomYears ?? 0) > 0 ? 0.1 : 0;
  const baseRate =
    living.length > 0 ? 1.0 : state.regime === 'anarchy_commune' ? 0.45 : 0.2;
  const minFloor = living.length > 0 ? 0.35 : 0.15;
  const speedMultiplier = Math.max(
    minFloor,
    Math.min(
      2.6,
      Number(
        ((baseRate + bonus + boomBonus) * Math.max(0.45, scarSpeedMult) * gov.citizenVitalityMult).toFixed(2),
      ),
    ),
  );
  return { status: 'researching', progress, missingReasons: [], speedMultiplier };
}

export function advanceTechTree(state: CityState): {
  newlyUnlocked: TechNodeId[];
  advancedToEra: EraId | null;
  logs: LogEntry[];
} {
  const newlyUnlocked: TechNodeId[] = [];
  const logs: LogEntry[] = [];
  let advancedToEra: EraId | null = null;

  for (const node of TECH_NODES) {
    if (state.unlockedTechNodes.includes(node.id)) continue;
    const evalRes = evaluateTechNode(state, node);
    if (evalRes.status !== 'researching') continue;

    const yearlyGain = (100 / node.baseResearchYears) * evalRes.speedMultiplier;
    const nextPct = Math.min(100, (state.techProgress[node.id] ?? 0) + yearlyGain);
    state.techProgress[node.id] = Number(nextPct.toFixed(1));

    if (nextPct >= 100) {
      state.unlockedTechNodes.push(node.id);
      state.techProgress[node.id] = 100;
      newlyUnlocked.push(node.id);

      if (node.rewardStats) {
        state.stats.tech = Math.max(0, state.stats.tech + (node.rewardStats.tech ?? 0));
        state.stats.prosperity = Math.max(
          0,
          state.stats.prosperity + (node.rewardStats.prosperity ?? 0),
        );
        state.stats.military = Math.max(
          0,
          state.stats.military + (node.rewardStats.military ?? 0),
        );
        state.stats.stability = Math.max(
          0,
          Math.min(100, state.stats.stability + (node.rewardStats.stability ?? 0)),
        );
      }

      if (node.advancesToEra && node.advancesToEra > state.era) {
        advancedToEra = node.advancesToEra;
      }

      logs.push({
        id: `log_${state.nextUid++}`,
        year: state.year,
        era: advancedToEra ?? state.era,
        kind: node.advancesToEra ? 'era' : 'chronicle',
        highlight: true,
        text: node.chronicleOnUnlock,
      });
    }
  }

  return { newlyUnlocked, advancedToEra, logs };
}

export function unlockTechNodeImmediately(
  state: CityState,
  nodeId: TechNodeId,
  sourceTitle: string,
): LogEntry | null {
  if (state.unlockedTechNodes.includes(nodeId)) return null;
  const node = TECH_NODE_MAP[nodeId];
  if (!node) return null;

  state.unlockedTechNodes.push(nodeId);
  state.techProgress[nodeId] = 100;

  return {
    id: `log_${state.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'chronicle',
    highlight: true,
    text: `史載：因「${sourceTitle}」之變，${state.cityName}破格點亮文明節點「${node.icon} ${node.name}」！`,
  };
}

export function getPrimaryNextNode(state: CityState): {
  node: TechNodeDef;
  evaluation: TechNodeEvaluation;
} | null {
  // Prioritize actively researching node first, then waiting_conditions node with lowest era/minYear
  let waitingCandidate: { node: TechNodeDef; evaluation: TechNodeEvaluation } | null = null;
  for (const node of TECH_NODES) {
    if (state.unlockedTechNodes.includes(node.id)) continue;
    const evaluation = evaluateTechNode(state, node);
    if (evaluation.status === 'researching') {
      return { node, evaluation };
    }
    if (evaluation.status === 'waiting_conditions' && !waitingCandidate) {
      waitingCandidate = { node, evaluation };
    }
  }
  return waitingCandidate;
}
