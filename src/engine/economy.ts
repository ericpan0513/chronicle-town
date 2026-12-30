import { WONDER_MAP } from '../data/events';
import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { getRunSeedDef } from '../data/runSeeds';
import { CIV_SCAR_MAP } from '../data/scars';
import { computeGovernanceModifiers } from './governance';
import { evaluateEraMismatch, type MismatchEvaluation } from './mismatch';
import { computeRelationSynergies, type RelationSynergySummary } from './relations';
import { getWonderRelayMultiplier } from './relay';
import type { CityState, EraId } from './types';

export const ERA_TECH_SOFT_CAP: Record<EraId, number> = {
  1: 80,
  2: 195,
  3: 345,
  4: 530,
  5: 760,
};

export const ERA_PROS_SOFT_CAP: Record<EraId, number> = {
  1: 70,
  2: 140,
  3: 210,
  4: 280,
  5: 350,
};

export const ERA_FREE_GARRISON: Record<EraId, number> = {
  1: 33,
  2: 51,
  3: 69,
  4: 87,
  5: 105,
};

export const ERA_MIL_OBSOLESCENCE_FLOOR: Record<EraId, number> = {
  1: 12,
  2: 26,
  3: 48,
  4: 72,
  5: 100,
};

export interface YearlyEconomyBreakdown {
  // Tech
  grossTech: number;
  techSoftCap: number;
  techSoftCapActive: boolean;
  netTech: number;
  // Prosperity (Flow: Gross - Civic Upkeep - Military Upkeep - Inflation Drag)
  grossProsperity: number;
  civicUpkeep: number;
  militaryUpkeep: number;
  inflationDrag: number;
  prosSoftCap: number;
  freeGarrison: number;
  netProsperity: number;
  // Military (Readiness: Gross - Peacetime Decay)
  grossMilitary: number;
  milDecayRate: number;
  milDecay: number;
  netMilitary: number;
  // Stability (Tension: Gross - Size Entropy - Hubris Drag)
  grossStability: number;
  sizeEntropy: number;
  hubrisDrag: number;
  netStability: number;
  // Draft multiplier
  scarDraftMult: number;
  combinedDraftMult: number;
  // Capped B2 relation synergies
  relationSynergy: RelationSynergySummary;
  // Per-figure yearly contribution score for simulation
  figureContributions: Record<string, number>;
}

/**
 * Single source of truth for yearly economy, upkeep, readiness decay, and stability entropy.
 * Used identically by simulation.ts (yearly tick) and TopHud / GovernanceModal (UI display).
 */
export function computeYearlyEconomyBreakdown(
  state: CityState,
  mismatchMap?: Map<string, MismatchEvaluation>,
): YearlyEconomyBreakdown {
  const living = state.figures.filter((f) => f.alive);
  const wonderCrafterMult = state.startingPerkId === 'wonder_crafter' ? 1.18 : 1;

  let rawTech = living.length > 0 ? 0.32 : 0.08;
  let rawPros = living.length > 0 ? 0.45 : 0.1;
  let rawMil = living.length > 0 ? 0.14 : 0.04;
  let rawStab = living.length > 0 ? 0.08 : -0.15;

  const figureContributions: Record<string, number> = {};

  for (const fig of living) {
    const def = FIGURE_MAP[fig.figureId];
    if (!def) continue;
    const mismatch =
      mismatchMap?.get(fig.uid) ?? evaluateEraMismatch(fig, state, () => 0.99);

    const fTech = def.stats.tech * 0.14 * mismatch.techMultiplier * wonderCrafterMult;
    const fPros = def.stats.prosperity * 0.155;
    // Only figures with military >= 5 actively contribute to standing military readiness
    const fMil = Math.max(0, def.stats.military - 4) * 0.2;
    // Neutral stability line calibrated to 6.5 (full roster avg is ~6.39)
    const fStab = (def.stats.stability - 6.5) * 0.16 - mismatch.stabilityDrag;

    rawTech += fTech;
    rawPros += fPros;
    rawMil += fMil;
    rawStab += fStab;
    figureContributions[fig.uid] = fTech + fPros;
  }

  // Buildings, Co-Created Landmarks & Wonders
  for (const b of state.buildings) {
    const coMult = b.coCreators ? 1.4 : 1.0;
    if (b.kind === 'workshop') rawTech += 0.34 * coMult;
    if (b.kind === 'market') rawPros += 0.42 * coMult;
    if (b.kind === 'barracks') rawMil += 0.6 * coMult;
    if (b.kind === 'academy') rawStab += 0.25 * coMult;
    if (b.kind === 'housing' && b.coCreators) {
      rawPros += 0.2;
      rawStab += 0.15;
    }
    if (b.kind === 'wonder' && b.wonderId) {
      const wDef = WONDER_MAP[b.wonderId];
      if (wDef) {
        const relayMult = getWonderRelayMultiplier(b);
        rawTech += (wDef.statBonus.tech ?? 0) * 0.2 * relayMult;
        rawPros += (wDef.statBonus.prosperity ?? 0) * 0.2 * relayMult;
        rawMil += (wDef.statBonus.military ?? 0) * 0.18 * relayMult;
        rawStab += (wDef.statBonus.stability ?? 0) * 0.12 * relayMult;
      }
    }
  }

  // Legacy Monuments
  for (const mon of state.legacyMonuments) {
    const tDef = LEGACY_TAG_DEFS[mon.tagId];
    if (!tDef) continue;
    rawTech += (tDef.statBonus.tech ?? 0) * 0.15;
    rawPros += (tDef.statBonus.prosperity ?? 0) * 0.15;
    rawMil += (tDef.statBonus.military ?? 0) * 0.13;
    rawStab += (tDef.statBonus.stability ?? 0) * 0.1;
  }

  // Capped B2 live relation synergies (allies, mentors, rivals)
  const relationSynergy = computeRelationSynergies(state);
  rawTech += relationSynergy.techDelta;
  rawPros += relationSynergy.prosperityDelta;
  rawMil += relationSynergy.militaryDelta;
  rawStab += relationSynergy.stabilityDelta;

  // Institutional governance modifiers
  const gov = computeGovernanceModifiers(state);
  let techMult = gov.techMult;
  let prosMult = gov.prosperityMult;
  let milMult = gov.militaryMult;
  rawStab += gov.totalStabilityDelta;

  // Empty town / Power vacuum penalties
  if (living.length === 0) {
    if (state.regime === 'anarchy_commune') {
      techMult *= 0.35;
      prosMult *= 0.65;
      milMult *= 0.25;
      rawStab = Math.max(rawStab, 0);
    } else {
      techMult *= 0.25;
      prosMult *= 0.25;
      milMult *= 0.15;
    }
  } else {
    const hasLivingRulerNow = living.some((f) =>
      FIGURE_MAP[f.figureId]?.personalityTags.includes('ruler'),
    );
    const hasLivingWarlordNow =
      hasLivingRulerNow ||
      living.some((f) => FIGURE_MAP[f.figureId]?.personalityTags.includes('general'));
    if (state.regime === 'monarchy' && !hasLivingRulerNow) {
      rawStab -= 0.45;
      milMult *= 0.82;
      prosMult *= 0.88;
    } else if (state.regime === 'feudal' && !hasLivingWarlordNow) {
      rawStab -= 0.35;
      milMult *= 0.9;
      prosMult *= 0.9;
    }
  }

  // Active Historical Scars (with 0.38x floor)
  let scarTechMult = 1;
  let scarProsMult = 1;
  let scarMilMult = 1;
  let scarDraftMult = 1;
  for (const scar of state.activeScars ?? []) {
    const sDef = CIV_SCAR_MAP[scar.id];
    if (!sDef) continue;
    if (sDef.techMult) scarTechMult *= sDef.techMult;
    if (sDef.prosperityMult) scarProsMult *= sDef.prosperityMult;
    if (sDef.militaryMult) scarMilMult *= sDef.militaryMult;
    if (sDef.stabilityDelta) rawStab += sDef.stabilityDelta;
    if (sDef.draftChargeMult) scarDraftMult *= sDef.draftChargeMult;
  }

  const clampMult = (v: number) =>
    living.length > 0 ? Math.max(0.35, Math.min(2.0, v)) : Math.max(0.15, Math.min(2.0, v));

  const runSeed = getRunSeedDef(state.runSeedId);
  const citizenBoomActive = (state.citizenBoomYears ?? 0) > 0;
  const citizenStrikeActive = (state.citizenStrikeYears ?? 0) > 0;
  const blockadeActive = (state.diplomacy?.blockadeYearsLeft ?? 0) > 0;
  const citizenPulseMult = (citizenBoomActive ? 1.15 : 1) * (citizenStrikeActive ? 0.8 : 1);
  const blockadeMult = blockadeActive ? 0.78 : 1;

  const grossTech =
    rawTech * clampMult(techMult * Math.max(0.38, scarTechMult) * (runSeed?.techMult ?? 1));
  const grossProsperity =
    rawPros *
    clampMult(
      prosMult *
        Math.max(0.38, scarProsMult) *
        gov.citizenVitalityMult *
        citizenPulseMult *
        blockadeMult *
        (runSeed?.prosperityMult ?? 1),
    );
  const grossMilitary =
    rawMil * clampMult(milMult * Math.max(0.38, scarMilMult) * (runSeed?.militaryMult ?? 1));

  // 1. Tech era soft-cap (prevents Era 1 from grinding Era 5 tech; unlocks immediately on Era advance!)
  const techSoftCap = ERA_TECH_SOFT_CAP[state.era];
  const techSoftCapActive = state.stats.tech > techSoftCap;
  const netTech = techSoftCapActive ? grossTech * 0.28 : grossTech;

  // 2. Prosperity upkeep & Guns-vs-Butter trade-off (can go negative during scars / over-militarization!)
  const civicBuildings = state.buildings.filter(
    (b) => b.kind !== 'campfire' && b.kind !== 'housing',
  ).length;
  const civicUpkeep =
    Math.max(0, living.length - 2) * 0.22 + Math.max(0, civicBuildings - 3) * 0.12;
  const freeGarrison = ERA_FREE_GARRISON[state.era];
  const militaryUpkeep = Math.max(0, state.stats.military - freeGarrison) * 0.032;
  const prosSoftCap = ERA_PROS_SOFT_CAP[state.era];
  const inflationDrag = Math.max(0, state.stats.prosperity - prosSoftCap) * 0.022;
  const netProsperity = grossProsperity - civicUpkeep - militaryUpkeep - inflationDrag;

  // 3. Military peacetime readiness decay
  const milDecayRate =
    0.025 +
    (state.civTags.includes('decadent') ? 0.015 : 0) -
    (state.civTags.includes('martial') ? 0.008 : 0);
  const milDecay = state.stats.military * milDecayRate;
  const netMilitary = grossMilitary - milDecay;

  // 4. Stability size entropy & high-stability hubris regression
  let sizeEntropy =
    Math.max(0, living.length - 3) * 0.16 +
    Math.max(0, state.buildings.length - 7) * 0.035 +
    (state.era - 1) * 0.12;
  // Crisis elasticity: halve entropy below stability 30 to avoid unwinnable death spirals
  if (state.stats.stability < 30) {
    sizeEntropy *= 0.5;
  }
  const hubrisDrag = Math.max(0, state.stats.stability - 80) * 0.03;
  const rawNetStab = rawStab - sizeEntropy - hubrisDrag;
  const netStability =
    living.length > 0 ? Math.max(-2.4, Math.min(1.5, rawNetStab)) : rawNetStab;

  const combinedDraftMult = Math.max(
    0.6,
    Math.min(
      1.6,
      gov.draftChargeMult * Math.max(0.5, scarDraftMult) * (runSeed?.draftChargeMult ?? 1),
    ),
  );

  return {
    grossTech,
    techSoftCap,
    techSoftCapActive,
    netTech,
    grossProsperity,
    civicUpkeep,
    militaryUpkeep,
    inflationDrag,
    prosSoftCap,
    freeGarrison,
    netProsperity,
    grossMilitary,
    milDecayRate,
    milDecay,
    netMilitary,
    grossStability: rawStab,
    sizeEntropy,
    hubrisDrag,
    netStability,
    scarDraftMult,
    combinedDraftMult,
    relationSynergy,
    figureContributions,
  };
}
