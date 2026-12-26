import { FIGURE_MAP } from '../data/figures';
import type { CityState, EraId, FigureDef, FigureInstance, RngFn } from './types';

export interface MismatchEvaluation {
  eraGap: number;
  techMultiplier: number;
  triggerFriction: boolean;
  reverseShock: boolean;
  bubble?: string;
}

export function getEraGap(figure: FigureDef, cityEra: EraId): number {
  return figure.nativeEra - cityEra;
}

export function evaluateEraMismatch(
  inst: FigureInstance,
  city: CityState,
  rng: RngFn,
): MismatchEvaluation {
  const def = FIGURE_MAP[inst.figureId];
  if (!def) {
    return { eraGap: 0, techMultiplier: 1, triggerFriction: false, reverseShock: false };
  }

  const eraGap = getEraGap(def, city.era);

  if (eraGap >= 2) {
    const isShockProne =
      eraGap >= 3 ||
      def.personalityTags.some(
        (t) => t === 'scientist' || t === 'visionary' || t === 'revolutionary',
      );
    const hasSuperstition = city.civTags.includes('superstitious');
    const lowStabilityPenalty = city.stats.stability < 45 ? 0.04 : 0;
    const frictionChance = isShockProne
      ? Math.min(0.16, (eraGap - 1) * 0.025 + (hasSuperstition ? 0.04 : 0) + lowStabilityPenalty)
      : 0;
    const triggerFriction = frictionChance > 0 && rng() < frictionChance;
    return {
      eraGap,
      techMultiplier: 1.45,
      triggerFriction,
      reverseShock: false,
      bubble: triggerFriction ? def.frictionQuip : `土法煉鋼中：${def.downgradedInvention}`,
    };
  }

  if (eraGap === 1) {
    return {
      eraGap,
      techMultiplier: 1.15,
      triggerFriction: false,
      reverseShock: false,
    };
  }

  if (eraGap <= -2) {
    return {
      eraGap,
      techMultiplier: 1,
      triggerFriction: false,
      reverseShock: true,
      bubble: def.reverseShockQuip,
    };
  }

  return {
    eraGap,
    techMultiplier: 1,
    triggerFriction: false,
    reverseShock: false,
  };
}
