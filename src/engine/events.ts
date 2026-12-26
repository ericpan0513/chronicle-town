import {
  CURATED_EVENTS,
  EMERGENT_EVENTS,
  STABILITY_CRISIS_EVENT,
  WONDER_MAP,
} from '../data/events';
import { FIGURE_MAP } from '../data/figures';
import { crystallizeOrRelayLegacy } from './lifespan';
import { unlockTechNodeImmediately } from './techTree';
import type {
  ActiveEventModal,
  BuildingInstance,
  CityState,
  EventDef,
  FigureInstance,
  LegacyTagId,
  RngFn,
} from './types';

function fillTemplate(
  template: string,
  vars: { city: string; year: number; actorA: string; actorB: string },
): string {
  return template
    .replaceAll('{city}', vars.city)
    .replaceAll('{year}', String(vars.year))
    .replaceAll('{actorA}', vars.actorA)
    .replaceAll('{actorB}', vars.actorB);
}

function getTagWeight(state: CityState, tag: LegacyTagId): number {
  let weight = 0;
  for (const fig of state.figures) {
    if (!fig.alive) continue;
    if (fig.nativeTag === tag || fig.inheritedTag === tag) {
      weight += 1.0;
    }
  }
  for (const mon of state.legacyMonuments) {
    if (mon.tagId === tag) {
      weight += 0.5; // City Monuments count at half weight for emergent/singularity checks
    }
  }
  return weight;
}

function findActorsForEvent(state: CityState, ev: EventDef): FigureInstance[] | null {
  const living = state.figures.filter((f) => f.alive);
  if (living.length === 0) return null;

  if (ev.minEra && state.era < ev.minEra) return null;
  if (ev.maxEra && state.era > ev.maxEra) return null;
  if (ev.requiredTechNodeId && !state.unlockedTechNodes.includes(ev.requiredTechNodeId)) {
    return null;
  }
  if (ev.requiredRegime && state.regime !== ev.requiredRegime) return null;
  if (ev.maxStability !== undefined && state.stats.stability > ev.maxStability) return null;
  if (ev.minTech !== undefined && state.stats.tech < ev.minTech) return null;
  if (ev.minMilitary !== undefined && state.stats.military < ev.minMilitary) return null;
  if (ev.minProsperity !== undefined && state.stats.prosperity < ev.minProsperity) return null;

  if (ev.wonderId && state.wondersBuilt.includes(ev.wonderId) && !ev.repeatable) {
    return null;
  }

  const matchedActors: FigureInstance[] = [];

  if (ev.requiredFigureIds && ev.requiredFigureIds.length > 0) {
    for (const reqId of ev.requiredFigureIds) {
      const fig = living.find((f) => f.figureId === reqId);
      if (!fig) return null;
      matchedActors.push(fig);
    }
  }

  if (ev.requiredTags && ev.requiredTags.length > 0) {
    // For multi-tag singularity event, require combined weight >= 1.5 across required tags and at least 1 living actor
    const totalWeight = ev.requiredTags.reduce((sum, t) => sum + getTagWeight(state, t), 0);
    const minNeeded = ev.requiredTags.length > 1 ? 1.5 : 1.0;
    if (totalWeight < minNeeded) return null;

    const tagActor = living.find(
      (f) =>
        ev.requiredTags!.includes(f.nativeTag) ||
        (f.inheritedTag ? ev.requiredTags!.includes(f.inheritedTag) : false),
    );
    if (tagActor && !matchedActors.includes(tagActor)) {
      matchedActors.push(tagActor);
    }
  }

  if (ev.requiredPersonalities && ev.requiredPersonalities.length > 0) {
    const pActor = living.find((f) => {
      const def = FIGURE_MAP[f.figureId];
      return def && ev.requiredPersonalities!.some((p) => def.personalityTags.includes(p));
    });
    if (!pActor) return null;
    if (!matchedActors.includes(pActor)) matchedActors.push(pActor);
  }

  if (ev.requireRivals) {
    const rivalRel = state.relations.find((r) => {
      if (r.type !== 'rival') return false;
      const a = living.find((f) => f.uid === r.aUid);
      const b = living.find((f) => f.uid === r.bUid);
      return Boolean(a && b);
    });
    if (!rivalRel) return null;
    const a = living.find((f) => f.uid === rivalRel.aUid)!;
    const b = living.find((f) => f.uid === rivalRel.bUid)!;
    matchedActors.push(a, b);
  }

  if (matchedActors.length === 0) {
    matchedActors.push(living[0]);
  }
  return matchedActors;
}

export function buildEventModal(
  state: CityState,
  ev: EventDef,
  actors: FigureInstance[],
): ActiveEventModal {
  const actorA = actors[0]?.name ?? '城中奇士';
  const actorB = actors[1]?.name ?? '眾市民';
  let chronicleText = fillTemplate(ev.chronicleTemplate, {
    city: state.cityName,
    year: state.year,
    actorA,
    actorB,
  });

  if (
    ev.optionalBonusFigureId &&
    state.figures.some((f) => f.alive && f.figureId === ev.optionalBonusFigureId)
  ) {
    const bonusName = FIGURE_MAP[ev.optionalBonusFigureId]?.name;
    if (bonusName) {
      chronicleText += `（${bonusName}正於帳中賞舞，戲劇張力直接拉滿！）`;
    }
  }

  return {
    eventId: ev.id,
    title: ev.title,
    category: ev.category,
    rarity: ev.rarity,
    chronicleText,
    actorNames: actors.map((a) => a.name),
    actorUids: actors.map((a) => a.uid),
    choices: ev.choices,
    isCrisis: ev.category === 'crisis',
  };
}

export function checkAndTriggerEvents(
  state: CityState,
  rng: RngFn,
): ActiveEventModal | null {
  const canTrigger = (ev: EventDef) => {
    if (!ev.repeatable && state.triggeredEvents.includes(ev.id)) return false;
    const cd = state.eventCooldowns[ev.id] ?? 0;
    return cd <= 0;
  };

  // 1. Check Curated Combos first (higher trigger chance so signature history fires reliably)
  const eligibleCurated: Array<{ ev: EventDef; actors: FigureInstance[]; chance: number }> = [];
  for (const ev of CURATED_EVENTS) {
    if (!canTrigger(ev)) continue;
    const actors = findActorsForEvent(state, ev);
    if (!actors) continue;
    let chance = ev.requiredFigureIds && ev.requiredFigureIds.length >= 2 ? 0.55 : 0.28;
    if (
      ev.optionalBonusFigureId &&
      state.figures.some((f) => f.alive && f.figureId === ev.optionalBonusFigureId)
    ) {
      chance = Math.min(0.85, chance * 1.6);
    }
    eligibleCurated.push({ ev, actors, chance });
  }

  if (eligibleCurated.length > 0) {
    const pick = eligibleCurated[Math.floor(rng() * eligibleCurated.length)];
    if (rng() < pick.chance) {
      return buildEventModal(state, pick.ev, pick.actors);
    }
  }

  // 2. Check Emergent Alt-History Variants
  const eligibleEmergent: Array<{ ev: EventDef; actors: FigureInstance[] }> = [];
  for (const ev of EMERGENT_EVENTS) {
    if (!canTrigger(ev)) continue;
    const actors = findActorsForEvent(state, ev);
    if (!actors) continue;
    eligibleEmergent.push({ ev, actors });
  }

  if (eligibleEmergent.length > 0) {
    const pick = eligibleEmergent[Math.floor(rng() * eligibleEmergent.length)];
    const chance = pick.ev.id === 'era5_starship_project' ? 0.65 : 0.24;
    if (rng() < chance) {
      return buildEventModal(state, pick.ev, pick.actors);
    }
  }

  return null;
}

export function findFreeBuildTile(state: CityState, rng: RngFn): { x: number; y: number } | null {
  const occupied = new Set(state.buildings.map((b) => `${b.gridX},${b.gridY}`));
  const free: Array<{ x: number; y: number }> = [];
  for (let x = 0; x < 7; x += 1) {
    for (let y = 0; y < 7; y += 1) {
      if (!occupied.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(rng() * free.length)];
}

export function applyEventChoice(
  state: CityState,
  choiceId: string,
  rng: RngFn,
): CityState {
  const modal = state.activeEvent;
  if (!modal) return state;

  const choice = modal.choices.find((c) => c.id === choiceId) ?? modal.choices[0];
  const eff = choice.effect;

  const nextStats = {
    tech: Math.max(0, state.stats.tech + (eff.stats?.tech ?? 0)),
    prosperity: Math.max(0, state.stats.prosperity + (eff.stats?.prosperity ?? 0)),
    military: Math.max(0, state.stats.military + (eff.stats?.military ?? 0)),
    stability: Math.max(0, Math.min(100, state.stats.stability + (eff.stats?.stability ?? 0))),
  };

  let regime = state.regime;
  let regimeFlipCount = state.regimeFlipCount;
  if (eff.setRegime && eff.setRegime !== regime) {
    regime = eff.setRegime;
    regimeFlipCount += 1;
  }

  let civTags = [...state.civTags];
  if (eff.removeCivTag) {
    civTags = civTags.filter((t) => t !== eff.removeCivTag);
  }
  if (eff.addCivTag && !civTags.includes(eff.addCivTag)) {
    civTags.push(eff.addCivTag);
    if (civTags.length > 3) civTags = civTags.slice(-3);
  }

  let buildings = [...state.buildings];
  let wondersBuilt = [...state.wondersBuilt];
  const logs = [...state.logs];
  let nextUid = state.nextUid;

  if (eff.destroyHousingCount && eff.destroyHousingCount > 0) {
    let removed = 0;
    buildings = buildings.filter((b) => {
      if (removed < eff.destroyHousingCount! && b.kind === 'housing') {
        removed += 1;
        return false;
      }
      return true;
    });
  }

  if (eff.buildWonderId && !wondersBuilt.includes(eff.buildWonderId)) {
    const wDef = WONDER_MAP[eff.buildWonderId];
    if (wDef) {
      wondersBuilt.push(wDef.id);
      let tile = findFreeBuildTile({ ...state, buildings }, rng);
      if (!tile) {
        // Replace a generic housing tile to make room for the Wonder
        const housingIdx = buildings.findIndex((b) => b.kind === 'housing');
        if (housingIdx >= 0) {
          tile = { x: buildings[housingIdx].gridX, y: buildings[housingIdx].gridY };
          buildings.splice(housingIdx, 1);
        }
      }
      if (tile) {
        const wonderBuilding: BuildingInstance = {
          id: `bld_${nextUid++}`,
          kind: 'wonder',
          name: wDef.name,
          wonderId: wDef.id,
          eraBuilt: state.era,
          gridX: tile.x,
          gridY: tile.y,
          builtYear: state.year,
          builderName: modal.actorNames[0],
          popAnim: 0,
        };
        buildings.push(wonderBuilding);
      }
      logs.push({
        id: `log_${nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'wonder',
        highlight: true,
        text: `史載：奇觀「${wDef.name}」於${state.cityName}拔紙而起，萬民仰止！`,
      });
    }
  }

  // Handle Qin Shi Huang repeatable immortality alchemy gamble
  const figures = state.figures.map((f) => ({ ...f }));
  let extraResultText = '';
  const shouldRecordEvent =
    !modal.eventId.startsWith('friction_') && !state.triggeredEvents.includes(modal.eventId);

  const nextStateWorking: CityState = {
    ...state,
    nextUid,
    stats: nextStats,
    regime,
    regimeFlipCount,
    civTags,
    buildings,
    wondersBuilt,
    unlockedTechNodes: [...state.unlockedTechNodes],
    techProgress: { ...state.techProgress },
    figures,
    legacyMonuments: state.legacyMonuments.map((m) => ({ ...m })),
    logs,
    draftCharges: state.draftCharges + (eff.grantDraftCharges ?? 0),
    triggeredEvents: shouldRecordEvent
      ? [...state.triggeredEvents, modal.eventId]
      : [...state.triggeredEvents],
    eventCooldowns: {
      ...state.eventCooldowns,
      [modal.eventId]: modal.eventId === 'qin_immortal_elixir' ? 18 : 26,
    },
    activeEvent: null,
  };

  if (eff.unlockTechNodeId) {
    const breakLog = unlockTechNodeImmediately(
      nextStateWorking,
      eff.unlockTechNodeId,
      modal.title,
    );
    if (breakLog) nextStateWorking.logs.push(breakLog);
  } else if (
    modal.eventId === 'emergent_revolution' &&
    choice.id === 'flip_republic' &&
    nextStateWorking.unlockedTechNodes.includes('steam_power')
  ) {
    const breakLog = unlockTechNodeImmediately(
      nextStateWorking,
      'enlightenment_constitution',
      modal.title,
    );
    if (breakLog) nextStateWorking.logs.push(breakLog);
  }

  if (eff.alchemyGamble) {
    const target =
      figures.find((f) => f.uid === modal.actorUids[0] && f.alive) ??
      figures.find((f) => f.figureId === 'qin_shihuang' && f.alive);
    if (target) {
      const roll = rng();
      if (roll < 0.25) {
        target.immortal = true;
        extraResultText = `奇蹟降臨！${target.name}竟然真的煉成真・長生不老藥，從此停止老化！`;
      } else if (roll < 0.7) {
        target.maxLifespan += 30;
        extraResultText = `金丹雖微苦，竟令${target.name}精神抖擻，壽元暴增 30 年！`;
      } else {
        target.alive = false;
        target.deathYear = state.year;
        target.deathCause = '誤服水銀仙丹駕崩';
        extraResultText = `大悲劇！金丹水銀超標，${target.name}當場駕崩！`;
        const deathLog = crystallizeOrRelayLegacy(nextStateWorking, target);
        nextStateWorking.logs.push(deathLog);
      }
    }
  }

  const actorA = modal.actorNames[0] ?? '先賢';
  const resultSummary = fillTemplate(eff.chronicleResult, {
    city: state.cityName,
    year: state.year,
    actorA,
    actorB: modal.actorNames[1] ?? '眾人',
  });

  nextStateWorking.logs.push({
    id: `log_${nextStateWorking.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'chronicle',
    highlight: true,
    text: `史載：${modal.title}——${extraResultText || resultSummary}`,
  });

  // Pop next queued event if any
  if (nextStateWorking.pendingEvents.length > 0) {
    const [nextEv, ...rest] = nextStateWorking.pendingEvents;
    nextStateWorking.activeEvent = nextEv;
    nextStateWorking.pendingEvents = rest;
  }

  return nextStateWorking;
}

export function createCrisisModal(state: CityState): ActiveEventModal {
  const living = state.figures.filter((f) => f.alive);
  return buildEventModal(state, STABILITY_CRISIS_EVENT, living.slice(0, 1));
}
