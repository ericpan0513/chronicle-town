import { CIV_TAG_MAP } from '../data/civTags';
import { POLICY_MAP } from '../data/policies';
import { getCitizenVitalityMultiplier } from './citizens';
import type { CityState, RegimeTag } from './types';

export interface GovernanceSummary {
  regimeTechMult: number;
  regimeProsMult: number;
  regimeMilMult: number;
  regimeStabDelta: number;
  // Additive deltas from civTags + activePolicies + elected leader aura (already clamped)
  techDelta: number;
  prosperityDelta: number;
  militaryDelta: number;
  stabilityDelta: number;
  techTreeSpeedDelta: number;
  draftChargeDelta: number;
  // Combined institutional multipliers (regime + civTags + policies, clamped [0.55, 1.85])
  techMult: number;
  prosperityMult: number;
  militaryMult: number;
  totalStabilityDelta: number;
  draftChargeMult: number;
  citizenVitalityMult: number;
  hasElectedLeader: boolean;
}

export interface RegimeEconomicProfile {
  techMult: number;
  prosperityMult: number;
  militaryMult: number;
  stabilityDelta: number;
  summary: string;
}

export const REGIME_PROFILES: Record<RegimeTag, RegimeEconomicProfile> = {
  tribal: {
    techMult: 1.0,
    prosperityMult: 1.0,
    militaryMult: 1.0,
    stabilityDelta: 0,
    summary: '原始部落均衡發展，尚無固定官僚與體制紅利。',
  },
  monarchy: {
    techMult: 0.94,
    prosperityMult: 1.0,
    militaryMult: 1.15,
    stabilityDelta: 0.35,
    summary: '武力 +15%、安定 +0.35/年；科技 -6%（無君主時有權力真空減益）。',
  },
  merchant_league: {
    techMult: 1.1,
    prosperityMult: 1.28,
    militaryMult: 0.85,
    stabilityDelta: -0.1,
    summary: '繁榮 +28%、科技 +10%；武力 -15%、安定 -0.10/年。',
  },
  republic: {
    techMult: 1.18,
    prosperityMult: 1.08,
    militaryMult: 1.0,
    stabilityDelta: 0.25,
    summary: '科技 +18%、繁榮 +8%、安定 +0.25/年，且終身免疫「焚書坑儒」。',
  },
  feudal: {
    techMult: 0.88,
    prosperityMult: 0.88,
    militaryMult: 1.28,
    stabilityDelta: -0.2,
    summary: '武力 +28%；繁榮 -12%、科技 -12%、安定 -0.20/年。',
  },
  anarchy_commune: {
    techMult: 1.0,
    prosperityMult: 1.15,
    militaryMult: 0.72,
    stabilityDelta: 0.45,
    summary: '繁榮 +15%、安定 +0.45/年、免疫焚書；武力 -28%（空城仍可慢速自治）。',
  },
  technocracy: {
    techMult: 1.32,
    prosperityMult: 1.12,
    militaryMult: 1.0,
    stabilityDelta: -0.25,
    summary: '科技 +32%、繁榮 +12%；安定 -0.25/年（極致科研衝刺體制）。',
  },
  divided: {
    techMult: 0.65,
    prosperityMult: 0.65,
    militaryMult: 1.0,
    stabilityDelta: -0.8,
    summary: '科技 -35%、繁榮 -35%、安定 -0.80/年（內耗分裂，待重歸一統！）。',
  },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function computeGovernanceModifiers(state: CityState): GovernanceSummary {
  const rp = REGIME_PROFILES[state.regime] ?? REGIME_PROFILES.tribal;
  const isAutocratic = state.regime === 'monarchy' || state.regime === 'feudal';

  let rawTechDelta = 0;
  let rawProsDelta = 0;
  let rawMilDelta = 0;
  let rawStabDelta = 0;
  let rawTreeDelta = 0;
  let rawDraftDelta = 0;

  for (const tag of state.civTags ?? []) {
    const def = CIV_TAG_MAP[tag];
    if (!def) continue;
    rawTechDelta += def.techDelta ?? 0;
    rawProsDelta += def.prosperityDelta ?? 0;
    rawMilDelta += def.militaryDelta ?? 0;
    rawStabDelta += def.stabilityDelta ?? 0;
    if (isAutocratic && def.monarchyStabilityDelta) {
      rawStabDelta += def.monarchyStabilityDelta;
    }
    rawTreeDelta += def.techTreeSpeedDelta ?? 0;
    rawDraftDelta += def.draftChargeDelta ?? 0;
  }

  for (const pol of state.activePolicies ?? []) {
    const def = POLICY_MAP[pol.id];
    if (!def) continue;
    rawTechDelta += def.techDelta ?? 0;
    rawProsDelta += def.prosperityDelta ?? 0;
    rawMilDelta += def.militaryDelta ?? 0;
    rawStabDelta += def.stabilityDelta ?? 0;
    if (isAutocratic && def.monarchyStabilityDelta) {
      rawStabDelta += def.monarchyStabilityDelta;
    }
    rawTreeDelta += def.techTreeSpeedDelta ?? 0;
    rawDraftDelta += def.draftChargeDelta ?? 0;
  }

  const hasElectedLeader = Boolean(
    state.electedLeaderUid &&
      state.figures.some((f) => f.alive && f.uid === state.electedLeaderUid),
  );
  if (hasElectedLeader) {
    rawStabDelta += 0.25;
    rawTreeDelta += 0.08;
    rawProsDelta += 0.06;
  }

  // Guardrails against runaway stacking or stability death spirals
  const techDelta = clamp(Number(rawTechDelta.toFixed(3)), -0.3, 0.45);
  const prosperityDelta = clamp(Number(rawProsDelta.toFixed(3)), -0.3, 0.45);
  const militaryDelta = clamp(Number(rawMilDelta.toFixed(3)), -0.3, 0.45);
  const stabilityDelta = clamp(Number(rawStabDelta.toFixed(3)), -0.45, 0.55);
  const techTreeSpeedDelta = clamp(Number(rawTreeDelta.toFixed(3)), -0.25, 0.4);
  const draftChargeDelta = clamp(Number(rawDraftDelta.toFixed(3)), -0.25, 0.35);
  const citizenVitalityMult = getCitizenVitalityMultiplier(state);

  return {
    regimeTechMult: rp.techMult,
    regimeProsMult: rp.prosperityMult,
    regimeMilMult: rp.militaryMult,
    regimeStabDelta: rp.stabilityDelta,
    techDelta,
    prosperityDelta,
    militaryDelta,
    stabilityDelta,
    techTreeSpeedDelta,
    draftChargeDelta,
    techMult: clamp(Number((rp.techMult + techDelta).toFixed(3)), 0.55, 1.85),
    prosperityMult: clamp(Number((rp.prosperityMult + prosperityDelta).toFixed(3)), 0.55, 1.85),
    militaryMult: clamp(Number((rp.militaryMult + militaryDelta).toFixed(3)), 0.55, 1.85),
    totalStabilityDelta: Number((rp.stabilityDelta + stabilityDelta).toFixed(3)),
    draftChargeMult: clamp(Number((1 + draftChargeDelta).toFixed(3)), 0.7, 1.4),
    citizenVitalityMult,
    hasElectedLeader,
  };
}
