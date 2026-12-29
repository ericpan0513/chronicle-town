import { getEraDef } from '../data/eras';
import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { findBestApprentice } from './relations';
import type {
  CityMonument,
  CityState,
  EraId,
  FigureDef,
  FigureInstance,
  LegacyTagId,
  LogEntry,
  RngFn,
} from './types';

export const MAX_CITY_MONUMENTS = 5;

export function computeInitialLifespan(
  def: FigureDef,
  cityEra: EraId,
  perkLifespanBonus: number,
): number {
  const eraDef = getEraDef(cityEra);
  return Math.round(eraDef.baseLifespan * def.constitution * (1 + perkLifespanBonus));
}

function chooseTagToRelay(dying: FigureInstance): LegacyTagId {
  if (!dying.inheritedTag) return dying.nativeTag;
  const inheritedTier = LEGACY_TAG_DEFS[dying.inheritedTag]?.tier ?? 1;
  const nativeTier = LEGACY_TAG_DEFS[dying.nativeTag]?.tier ?? 1;
  // Prefer existing cross-era inherited lineage when tier is equal or higher
  return inheritedTier >= nativeTier ? dying.inheritedTag : dying.nativeTag;
}

export function crystallizeOrRelayLegacy(
  state: CityState,
  dying: FigureInstance,
): LogEntry {
  const tagToPass = chooseTagToRelay(dying);
  const tagDef = LEGACY_TAG_DEFS[tagToPass];
  const apprentice = findBestApprentice(state, dying.uid);

  if (apprentice) {
    apprentice.inheritedTag = tagToPass;
    apprentice.inheritedFromName = dying.name;
    return {
      id: `log_${state.nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'death',
      highlight: true,
      text: `史載：${dying.name}臨終，以「${tagDef.name}」遺念託付門徒${apprentice.name}，火種跨越世代不滅。`,
    };
  }

  const monument: CityMonument = {
    id: `mon_${state.nextUid++}`,
    tagId: tagToPass,
    founderName: dying.name,
    year: state.year,
    inscription: `${dying.name}遺碑・${tagDef.name}`,
  };
  state.legacyMonuments.push(monument);
  if (state.legacyMonuments.length > MAX_CITY_MONUMENTS) {
    state.legacyMonuments.splice(0, state.legacyMonuments.length - MAX_CITY_MONUMENTS);
  }

  return {
    id: `log_${state.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'death',
    highlight: true,
    text: `史載：${dying.name}壽終正寢，島民為其立碑於岸畔，永留「${tagDef.name}」遺風。`,
  };
}

export function advanceLifespans(
  state: CityState,
  _rng: RngFn,
): { died: FigureInstance[]; inheritedLogs: LogEntry[] } {
  const living = state.figures.filter((f) => f.alive);
  const medicalCount = living.filter((f) =>
    FIGURE_MAP[f.figureId]?.personalityTags.includes('medical'),
  ).length;
  const hasClinic = state.wondersBuilt.includes('penicillin_clinic');
  const medicalCapBonus = medicalCount * 4 + (hasClinic ? 6 : 0);

  const died: FigureInstance[] = [];
  const inheritedLogs: LogEntry[] = [];

  for (const fig of living) {
    fig.age += 1;
    if (fig.immortal) {
      continue;
    }

    const effectiveMax = fig.maxLifespan + medicalCapBonus;
    if (fig.age >= effectiveMax) {
      fig.alive = false;
      fig.deathYear = state.year;
      fig.deathCause = '壽終正寢';
      died.push(fig);
      const log = crystallizeOrRelayLegacy(state, fig);
      inheritedLogs.push(log);
    }
  }

  return { died, inheritedLogs };
}
