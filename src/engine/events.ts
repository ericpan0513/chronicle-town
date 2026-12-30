import { CIV_TAG_MAP, applyCivTagChange } from '../data/civTags';
import { DESTINY_EVENT_ID_SET } from '../data/destinyEvents';
import {
  CHAOS_INTRIGUE_EVENTS,
  CROSS_DOMAIN_EVENTS_V5,
  CURATED_EVENTS,
  DESTINY_EVENTS,
  ECHO_EVENT_MAP,
  EMERGENT_EVENTS,
  IMPERIAL_AUTOCRAT_IDS,
  NEGATIVE_EVENTS,
  PERSONALITY_CLASH_EVENTS,
  REUNIFY_EVENT,
  SOLO_SIGNATURE_EVENTS_V5,
  STABILITY_CRISIS_EVENT,
  V2_EVENTS,
  WONDER_MAP,
} from '../data/events';
import { FIGURE_MAP } from '../data/figures';
import { POLICY_MAP, applyPolicyMutation } from '../data/policies';
import { POLICY_RECKONING_EVENTS } from '../data/policyEvents';
import { CIV_SCAR_MAP } from '../data/scars';
import { TECH_NODES } from '../data/techTree';
import { getCitizenMoraleValue } from './citizens';
import {
  getDiplomacyState,
  getNeighborName,
  lightBorderBeaconNow,
  shiftDiplomacyPosture,
} from './crises';
import { crystallizeOrRelayLegacy } from './lifespan';
import { findUpgradableWonder, pickBestWonderSuccessor, upgradeWonderInPlace } from './relay';
import { unlockTechNodeImmediately } from './techTree';
import {
  GRID_SIZE,
  type ActiveEventModal,
  type ActiveToastBanner,
  type BuildingInstance,
  type ChoiceUnlockCondition,
  type CityState,
  type EventChoiceEffect,
  type EventDef,
  type EventGambleOutcome,
  type FigureInstance,
  type LegacyTagId,
  type RngFn,
  type TechNodeId,
} from './types';

function fillTemplate(
  template: string,
  vars: {
    city: string;
    year: number;
    actorA: string;
    actorB: string;
    specialist?: string;
    wonder?: string;
  },
): string {
  return template
    .replaceAll('{city}', vars.city)
    .replaceAll('{year}', String(vars.year))
    .replaceAll('{actorA}', vars.actorA)
    .replaceAll('{actorB}', vars.actorB)
    .replaceAll('{specialist}', vars.specialist ?? '城中專家')
    .replaceAll('{wonder}', vars.wonder ?? '前朝奇觀');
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
      weight += 0.5;
    }
  }
  return weight;
}

function isFigureAllowedForEvent(fig: FigureInstance, ev: EventDef): boolean {
  const rule = ev.actorCast;
  if (!rule) return true;
  if (rule.forbiddenFigureIds?.includes(fig.figureId)) return false;
  if (rule.forbiddenPersonalities && rule.forbiddenPersonalities.length > 0) {
    const def = FIGURE_MAP[fig.figureId];
    if (def && rule.forbiddenPersonalities.some((p) => def.personalityTags.includes(p))) {
      return false;
    }
  }
  return true;
}

function hasPositiveUnlockGate(cond?: ChoiceUnlockCondition): boolean {
  if (!cond) return false;
  return Boolean(
    cond.figureIds?.length ||
      cond.personalities?.length ||
      cond.legacyTags?.length ||
      cond.regimes?.length ||
      cond.techNodes?.length ||
      cond.civTags?.length ||
      cond.policies?.length,
  );
}

export function isChoiceUnlocked(state: CityState, cond?: ChoiceUnlockCondition): boolean {
  if (!cond) return true;
  const activePolicyIds = (state.activePolicies ?? []).map((p) => p.id);

  // Hard AND-NOT exclusions checked first
  if (cond.forbiddenPolicies?.some((pid) => activePolicyIds.includes(pid))) {
    return false;
  }
  if (cond.forbiddenCivTags?.some((tag) => state.civTags.includes(tag))) {
    return false;
  }

  // If the condition only has exclusions and no positive unlock gates, it's unlocked
  if (!hasPositiveUnlockGate(cond)) {
    return true;
  }

  const living = state.figures.filter((f) => f.alive);

  if (cond.policies && cond.policies.length > 0) {
    if (cond.policies.some((pid) => activePolicyIds.includes(pid))) return true;
  }
  if (cond.civTags && cond.civTags.length > 0) {
    if (cond.civTags.some((tag) => state.civTags.includes(tag))) return true;
  }
  if (cond.figureIds && cond.figureIds.length > 0) {
    if (living.some((f) => cond.figureIds!.includes(f.figureId))) return true;
  }
  if (cond.personalities && cond.personalities.length > 0) {
    const hasP = living.some((f) => {
      const def = FIGURE_MAP[f.figureId];
      return def && cond.personalities!.some((p) => def.personalityTags.includes(p));
    });
    if (hasP) return true;
  }
  if (cond.legacyTags && cond.legacyTags.length > 0) {
    if (cond.legacyTags.some((tag) => getTagWeight(state, tag) > 0)) return true;
  }
  if (cond.regimes && cond.regimes.length > 0) {
    if (cond.regimes.includes(state.regime)) return true;
  }
  if (cond.techNodes && cond.techNodes.length > 0) {
    if (cond.techNodes.some((node) => state.unlockedTechNodes.includes(node))) return true;
  }

  return false;
}

function resolveChoiceSpecialistName(state: CityState, cond?: ChoiceUnlockCondition): string {
  if (!cond) return '城中專家';
  const living = state.figures.filter((f) => f.alive);
  if (cond.figureIds && cond.figureIds.length > 0) {
    for (const id of cond.figureIds) {
      const hit = living.find((f) => f.figureId === id);
      if (hit) return hit.name;
    }
  }
  if (cond.personalities && cond.personalities.length > 0) {
    for (const p of cond.personalities) {
      const hit = living.find((f) => FIGURE_MAP[f.figureId]?.personalityTags.includes(p));
      if (hit) return hit.name;
    }
  }
  if (cond.legacyTags && cond.legacyTags.length > 0) {
    const hit = living.find(
      (f) =>
        cond.legacyTags!.includes(f.nativeTag) ||
        (f.inheritedTag ? cond.legacyTags!.includes(f.inheritedTag) : false),
    );
    if (hit) return hit.name;
  }
  return '城中專家';
}

export function findActorsForEvent(state: CityState, ev: EventDef): FigureInstance[] | null {
  const living = state.figures.filter((f) => f.alive);
  if (living.length === 0) return null;

  if (ev.minEra && state.era < ev.minEra) return null;
  if (ev.maxEra && state.era > ev.maxEra) return null;
  if (ev.minYear !== undefined && state.year < ev.minYear) return null;
  if (ev.minLivingPop !== undefined && living.length < ev.minLivingPop) return null;
  if (ev.minCitizenPop !== undefined && (state.citizenPop ?? 120) < ev.minCitizenPop) return null;
  if (ev.requiredTechNodeId && !state.unlockedTechNodes.includes(ev.requiredTechNodeId)) {
    return null;
  }
  if (ev.forbiddenTechNodeId && state.unlockedTechNodes.includes(ev.forbiddenTechNodeId)) {
    return null;
  }
  if (ev.requiredRegime && state.regime !== ev.requiredRegime) return null;
  if (ev.forbiddenRegimes && ev.forbiddenRegimes.includes(state.regime)) return null;

  const activePolicies = state.activePolicies ?? [];
  const activePolicyIds = activePolicies.map((p) => p.id);
  if (ev.requiredCivTags && !ev.requiredCivTags.some((t) => state.civTags.includes(t))) {
    return null;
  }
  if (ev.forbiddenCivTags && ev.forbiddenCivTags.some((t) => state.civTags.includes(t))) {
    return null;
  }
  if (ev.requiredPolicies && !ev.requiredPolicies.some((pid) => activePolicyIds.includes(pid))) {
    return null;
  }
  if (
    ev.requiredEntrenchedPolicies &&
    !ev.requiredEntrenchedPolicies.some((pid) =>
      activePolicies.some((p) => p.id === pid && p.entrenched),
    )
  ) {
    return null;
  }
  if (ev.forbiddenPolicies && ev.forbiddenPolicies.some((pid) => activePolicyIds.includes(pid))) {
    return null;
  }

  if (ev.maxStability !== undefined && state.stats.stability > ev.maxStability) return null;
  if (ev.minStability !== undefined && state.stats.stability < ev.minStability) return null;
  if (ev.minTech !== undefined && state.stats.tech < ev.minTech) return null;
  if (ev.minMilitary !== undefined && state.stats.military < ev.minMilitary) return null;
  if (ev.minProsperity !== undefined && state.stats.prosperity < ev.minProsperity) return null;
  if (ev.requireWorkshop && !state.buildings.some((b) => b.kind === 'workshop')) return null;
  if (ev.requireWonder && !state.buildings.some((b) => b.kind === 'wonder')) return null;
  if (ev.requireUpgradableWonder && !findUpgradableWonder(state)) return null;

  if (ev.wonderId && state.wondersBuilt.includes(ev.wonderId) && !ev.repeatable) {
    return null;
  }

  const allowedLiving = living.filter((f) => isFigureAllowedForEvent(f, ev));
  const matchedActors: FigureInstance[] = [];

  if (ev.requiredFigureIds && ev.requiredFigureIds.length > 0) {
    for (const reqId of ev.requiredFigureIds) {
      const fig = living.find((f) => f.figureId === reqId);
      if (!fig) return null;
      matchedActors.push(fig);
    }
  }

  if (ev.requireAnyRival) {
    const hasParanoia = (state.activeScars ?? []).some((s) => s.id === 'factional_paranoia');
    const baseMin = ev.requireAnyRival.minStrength ?? 50;
    const minStr = hasParanoia ? Math.min(baseMin, 35) : baseMin;
    const instigatorTags = new Set(['ambitious', 'ruler', 'general', 'revolutionary']);
    const rel = state.relations.find((r) => {
      if (r.type !== 'rival' || r.strength < minStr) return false;
      const a = living.find((f) => f.uid === r.aUid);
      const b = living.find((f) => f.uid === r.bUid);
      if (!a || !b) return false;
      if (!ev.requireAnyRival!.requireInstigatorTag) return true;
      const aOk =
        isFigureAllowedForEvent(a, ev) &&
        Boolean(FIGURE_MAP[a.figureId]?.personalityTags.some((t) => instigatorTags.has(t)));
      const bOk =
        isFigureAllowedForEvent(b, ev) &&
        Boolean(FIGURE_MAP[b.figureId]?.personalityTags.some((t) => instigatorTags.has(t)));
      return aOk || bOk;
    });
    if (!rel) return null;
    const a = living.find((f) => f.uid === rel.aUid)!;
    const b = living.find((f) => f.uid === rel.bUid)!;
    if (ev.requireAnyRival.requireInstigatorTag) {
      const aOk =
        isFigureAllowedForEvent(a, ev) &&
        Boolean(FIGURE_MAP[a.figureId]?.personalityTags.some((t) => instigatorTags.has(t)));
      matchedActors.push(aOk ? a : b, aOk ? b : a);
    } else {
      matchedActors.push(a, b);
    }
  }

  if (ev.requireAgingRuler) {
    const { minTenure, minAge } = ev.requireAgingRuler;
    const tyrant = allowedLiving.find(
      (f) =>
        FIGURE_MAP[f.figureId]?.personalityTags.includes('ruler') &&
        (state.year - f.spawnYear >= minTenure || f.age >= minAge),
    );
    if (!tyrant) return null;
    const victim = living.find((f) => f.uid !== tyrant.uid);
    if (!victim) return null;
    matchedActors.push(tyrant, victim);
  }

  if (ev.requireUpgradableWonder) {
    const wonderBld = findUpgradableWonder(state);
    if (!wonderBld) return null;
    // Strictly require a successor different from the original wonder builder (no self-succession)
    const nonBuilder = allowedLiving.filter((f) => f.name !== wonderBld.builderName);
    if (nonBuilder.length === 0) return null;
    const nextStage: 2 | 3 = (wonderBld.relayStage ?? 1) === 1 ? 2 : 3;
    const heir = pickBestWonderSuccessor(wonderBld.wonderId, nonBuilder, nextStage) ?? nonBuilder[0];
    if (!matchedActors.includes(heir)) matchedActors.push(heir);
  }

  if (ev.requireTwoPersonalities && ev.requireTwoPersonalities.length > 0) {
    const matching = allowedLiving.filter((f) => {
      const def = FIGURE_MAP[f.figureId];
      return def && ev.requireTwoPersonalities!.some((p) => def.personalityTags.includes(p));
    });
    if (matching.length < 2) return null;
    matchedActors.push(matching[0], matching[1]);
  }

  if (ev.requirePersonalityPair) {
    const [groupA, groupB] = ev.requirePersonalityPair;
    const actorA = allowedLiving.find((f) => {
      const def = FIGURE_MAP[f.figureId];
      return def && groupA.some((p) => def.personalityTags.includes(p));
    });
    if (!actorA) return null;
    const actorB = living.find((f) => {
      if (f.uid === actorA.uid) return false;
      const def = FIGURE_MAP[f.figureId];
      return def && groupB.some((p) => def.personalityTags.includes(p));
    });
    if (!actorB) return null;
    matchedActors.push(actorA, actorB);
  }

  if (ev.requireRulerRival) {
    const assassinTags = new Set(['ambitious', 'general', 'ruler', 'revolutionary']);
    const rulerRivalRel = state.relations.find((r) => {
      if (r.type !== 'rival') return false;
      const a = living.find((f) => f.uid === r.aUid);
      const b = living.find((f) => f.uid === r.bUid);
      if (!a || !b) return false;
      const aIsRuler = FIGURE_MAP[a.figureId]?.personalityTags.includes('ruler');
      const bIsRuler = FIGURE_MAP[b.figureId]?.personalityTags.includes('ruler');
      if (!aIsRuler && !bIsRuler) return false;
      const assassin = aIsRuler ? b : a;
      if (!isFigureAllowedForEvent(assassin, ev)) return false;
      const assassinDef = FIGURE_MAP[assassin.figureId];
      return Boolean(assassinDef?.personalityTags.some((t) => assassinTags.has(t)));
    });
    if (!rulerRivalRel) return null;
    const a = living.find((f) => f.uid === rulerRivalRel.aUid)!;
    const b = living.find((f) => f.uid === rulerRivalRel.bUid)!;
    const aIsRuler = FIGURE_MAP[a.figureId]?.personalityTags.includes('ruler');
    matchedActors.push(aIsRuler ? a : b, aIsRuler ? b : a);
  }

  if (ev.requiredTags && ev.requiredTags.length > 0) {
    const totalWeight = ev.requiredTags.reduce((sum, t) => sum + getTagWeight(state, t), 0);
    const minNeeded = ev.requiredTags.length > 1 ? 1.5 : 1.0;
    if (totalWeight < minNeeded) return null;

    const tagActor = allowedLiving.find(
      (f) =>
        ev.requiredTags!.includes(f.nativeTag) ||
        (f.inheritedTag ? ev.requiredTags!.includes(f.inheritedTag) : false),
    );
    if (tagActor && !matchedActors.includes(tagActor)) {
      matchedActors.push(tagActor);
    }
  }

  if (ev.requiredPersonalities && ev.requiredPersonalities.length > 0) {
    const matching = allowedLiving.filter((f) =>
      ev.requiredPersonalities!.some((p) => FIGURE_MAP[f.figureId]?.personalityTags.includes(p)),
    );
    if (matching.length === 0) return null;
    let pActor: FigureInstance | undefined;
    if (ev.actorCast?.preferredFigureIds) {
      for (const prefId of ev.actorCast.preferredFigureIds) {
        pActor = matching.find((f) => f.figureId === prefId);
        if (pActor) break;
      }
    }
    pActor = pActor ?? matching[0];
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

  // Smart Casting for macro / institutional / tag-monument events (NO blind living[0] miscast!)
  if (matchedActors.length === 0) {
    const rule = ev.actorCast;
    let cast: FigureInstance | undefined;

    if (rule?.preferredFigureIds) {
      for (const prefId of rule.preferredFigureIds) {
        cast = allowedLiving.find((f) => f.figureId === prefId);
        if (cast) break;
      }
    }
    // Priority 2: any allowed living figure who unlocks a secret figure choice on this event
    if (!cast && rule?.fallbackLabel !== '') {
      const secretFigureIds = ev.choices.flatMap((c) => c.unlockCondition?.figureIds ?? []);
      for (const sId of secretFigureIds) {
        cast = allowedLiving.find((f) => f.figureId === sId);
        if (cast) break;
      }
    }
    if (!cast && rule?.preferredPersonalities) {
      for (const p of rule.preferredPersonalities) {
        cast = allowedLiving.find((f) => FIGURE_MAP[f.figureId]?.personalityTags.includes(p));
        if (cast) break;
      }
    }

    if (cast) {
      matchedActors.push(cast);
    } else if (rule?.fallbackLabel !== undefined) {
      // Intentionally return [] so buildEventModal uses fallbackLabel and hides bogus "關鍵人物"
      return [];
    } else if (allowedLiving.length > 0) {
      matchedActors.push(allowedLiving[0]);
    }
  }
  return matchedActors;
}

export function buildEventModal(
  state: CityState,
  ev: EventDef,
  actors: FigureInstance[],
): ActiveEventModal {
  const fallbackActorA = ev.actorCast?.fallbackLabel || '城中議事會';
  const actorA = actors[0]?.name ?? fallbackActorA;
  const actorB = actors[1]?.name ?? '眾市民';
  const targetWonder = ev.requireUpgradableWonder
    ? findUpgradableWonder(state)
    : ev.requireWonder
      ? state.buildings.find((b) => b.kind === 'wonder') ?? null
      : null;
  const wonderName = targetWonder?.name ?? '前朝奇觀';

  let chronicleText = fillTemplate(ev.chronicleTemplate, {
    city: state.cityName,
    year: state.year,
    actorA,
    actorB,
    wonder: wonderName,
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

  // Filter conditional secret choices & resolve dynamic {specialist} names
  const unlockedAll = ev.choices.filter((ch) => isChoiceUnlocked(state, ch.unlockCondition));
  const baseChoices = unlockedAll.filter((ch) => !hasPositiveUnlockGate(ch.unlockCondition));
  const secretChoices = unlockedAll
    .filter((ch) => hasPositiveUnlockGate(ch.unlockCondition))
    // Prioritize Policy/Ancestral choices (3) > specific Figure Easter eggs (2) > generic archetypes/ethos (1)
    .sort((a, b) => {
      const score = (c: typeof a) => {
        if (c.unlockCondition?.policies?.length) return 3;
        if (c.unlockCondition?.figureIds?.length) return 2;
        return 1;
      };
      return score(b) - score(a);
    })
    .slice(0, 2);

  const activePolicies = state.activePolicies ?? [];
  const choices = [...baseChoices, ...secretChoices].map((ch) => {
    const specialist = resolveChoiceSpecialistName(state, ch.unlockCondition);
    const vars = {
      city: state.cityName,
      year: state.year,
      actorA,
      actorB,
      specialist,
      wonder: wonderName,
    };
    let hintText = fillTemplate(ch.hint, vars);
    if (ch.effect.enactPolicy) {
      const targetDef = POLICY_MAP[ch.effect.enactPolicy];
      if (targetDef) {
        const sameCat = activePolicies.find(
          (p) => p.id !== targetDef.id && POLICY_MAP[p.id]?.category === targetDef.category,
        );
        if (sameCat) {
          hintText += `（將取代現行《${POLICY_MAP[sameCat.id].name}》）`;
        }
      }
    }
    return {
      ...ch,
      unlockBadge: ch.unlockBadge ? fillTemplate(ch.unlockBadge, vars) : undefined,
      label: fillTemplate(ch.label, vars),
      hint: hintText,
      effect: {
        ...ch.effect,
        chronicleResult: fillTemplate(ch.effect.chronicleResult, vars),
        gamble: ch.effect.gamble?.map((g) => ({
          ...g,
          chronicleResult: fillTemplate(g.chronicleResult, vars),
        })),
      },
    };
  });

  return {
    eventId: ev.id,
    title: ev.title,
    category: ev.category,
    rarity: ev.rarity,
    isNegative: ev.isNegative || ev.category === 'negative' || ev.category === 'crisis',
    unavoidable: ev.unavoidable,
    toastOnly: ev.toastOnly,
    toastEffect: ev.toastEffect,
    chronicleText,
    actorNames: actors.map((a) => a.name),
    actorUids: actors.map((a) => a.uid),
    targetBuildingId: targetWonder?.id,
    choices,
    isCrisis: ev.category === 'crisis',
  };
}

export function adjustEventChance(state: CityState, ev: EventDef, baseChance: number): number {
  let chance = baseChance;
  if (ev.civTagChanceBonus) {
    for (const tag of state.civTags) {
      chance += ev.civTagChanceBonus[tag] ?? 0;
    }
  }
  if (ev.policyChanceBonus) {
    for (const pol of state.activePolicies ?? []) {
      chance += ev.policyChanceBonus[pol.id] ?? 0;
    }
  }
  const isIconicDestiny =
    DESTINY_EVENT_ID_SET.has(ev.id) || (ev.requiredFigureIds?.length ?? 0) >= 2;
  if (!isIconicDestiny && state.recentGenericEventIds?.includes(ev.id)) {
    chance *= 0.35;
  }
  return Math.max(0.02, Math.min(0.65, chance));
}

function pickWeightedCandidate<T extends { chance: number }>(items: T[], rng: RngFn): T {
  const total = items.reduce((acc, item) => acc + Math.max(0.001, item.chance), 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= Math.max(0.001, item.chance);
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

export function checkDueEchoEvent(
  state: CityState,
): { modal: ActiveEventModal; echoId: string } | null {
  const due = state.delayedEchoes.find((e) => e.triggerYear <= state.year);
  if (!due) return null;
  const ev = ECHO_EVENT_MAP[due.eventId];
  if (!ev) return null;
  return {
    echoId: due.id,
    modal: buildEventModal(state, ev, []),
  };
}

export const GLOBAL_EVENT_COOLDOWN_KEY = '__global';
export const GLOBAL_EVENT_COOLDOWN_YEARS = 8;

export function checkAndTriggerEvents(
  state: CityState,
  rng: RngFn,
  options?: { onlyIconicDuos?: boolean },
): ActiveEventModal | null {
  const globalCd = state.eventCooldowns[GLOBAL_EVENT_COOLDOWN_KEY] ?? 0;
  // Hard breathing window (at least 5 years after an 8-year cooldown starts); iconic 2-figure combos can break through when <= 3 so legends don't die waiting!
  if (globalCd > 3) {
    return null;
  }
  const onlyIconicDuos = Boolean(options?.onlyIconicDuos) || globalCd > 0;

  const canTrigger = (ev: EventDef) => {
    if (ev.supersededByDisasterEngine) return false;
    if (!ev.repeatable && state.triggeredEvents.includes(ev.id)) return false;
    const cd = state.eventCooldowns[ev.id] ?? 0;
    return cd <= 0;
  };

  const v2NegativeEvents = V2_EVENTS.filter((e) => e.isNegative || e.category === 'negative');
  const v2CuratedEvents = V2_EVENTS.filter((e) => !e.isNegative && e.category !== 'negative');
  const destinyNegativeEvents = DESTINY_EVENTS.filter(
    (e) => e.isNegative || e.category === 'negative',
  );
  const destinyCuratedEvents = DESTINY_EVENTS.filter(
    (e) => !e.isNegative && e.category !== 'negative',
  );
  const policyNegativeEvents = POLICY_RECKONING_EVENTS.filter(
    (e) => e.isNegative || e.category === 'negative',
  );
  const policyEmergentEvents = POLICY_RECKONING_EVENTS.filter(
    (e) => !e.isNegative && e.category !== 'negative',
  );
  const chaosNegativeEvents = CHAOS_INTRIGUE_EVENTS.filter(
    (e) => e.isNegative || e.category === 'negative',
  );
  const chaosEmergentEvents = CHAOS_INTRIGUE_EVENTS.filter(
    (e) => !e.isNegative && e.category !== 'negative',
  );
  const allNegativePool = [
    ...NEGATIVE_EVENTS,
    ...v2NegativeEvents,
    ...destinyNegativeEvents,
    ...policyNegativeEvents,
    ...chaosNegativeEvents,
  ];
  const allCuratedPool = [
    ...CURATED_EVENTS,
    ...v2CuratedEvents,
    ...destinyCuratedEvents,
    ...SOLO_SIGNATURE_EVENTS_V5,
  ];
  const allEmergentPool = [
    ...EMERGENT_EVENTS,
    ...PERSONALITY_CLASH_EVENTS,
    ...CROSS_DOMAIN_EVENTS_V5,
    ...policyEmergentEvents,
    ...chaosEmergentEvents,
  ];

  // 0. Iconic 2+ Figure Combos (24 classic + v5.0 destinies) ALWAYS get top billing so player-built combos never miss!
  const iconicDuoPool = [...allNegativePool, ...allCuratedPool].filter(
    (ev) => ev.requiredFigureIds && ev.requiredFigureIds.length >= 2,
  );
  const eligibleDuos: Array<{ ev: EventDef; actors: FigureInstance[]; chance: number }> = [];
  for (const ev of iconicDuoPool) {
    if (!canTrigger(ev)) continue;
    const actors = findActorsForEvent(state, ev);
    if (!actors) continue;
    let chance = ev.isNegative ? 0.34 : 0.4;
    if (
      ev.optionalBonusFigureId &&
      state.figures.some((f) => f.alive && f.figureId === ev.optionalBonusFigureId)
    ) {
      chance = Math.min(0.65, chance * 1.5);
    }
    eligibleDuos.push({ ev, actors, chance });
  }
  if (eligibleDuos.length > 0) {
    const pick = eligibleDuos[Math.floor(rng() * eligibleDuos.length)];
    if (rng() < pick.chance) {
      return buildEventModal(state, pick.ev, pick.actors);
    }
  }

  if (onlyIconicDuos) {
    return null;
  }

  // 1. If currently divided, check reunification opportunity after cooldown
  if (state.regime === 'divided' && canTrigger(REUNIFY_EVENT)) {
    const actors = findActorsForEvent(state, REUNIFY_EVENT);
    if (actors && rng() < 0.14) {
      return buildEventModal(state, REUNIFY_EVENT, actors);
    }
  }

  // 2. Check remaining Negative, Conflict, Intrigue & Environmental Disaster Events
  const eligibleNegative: Array<{ ev: EventDef; actors: FigureInstance[]; chance: number }> = [];
  for (const ev of allNegativePool) {
    if (ev.requiredFigureIds && ev.requiredFigureIds.length >= 2) continue;
    if (!canTrigger(ev)) continue;
    const actors = findActorsForEvent(state, ev);
    if (!actors) continue;
    const isHighDrama = Boolean(
      ev.requiredFigureIds?.length ||
        ev.requireRulerRival ||
        ev.requireAnyRival ||
        ev.requireAgingRuler,
    );
    const base = isHighDrama ? 0.32 : 0.22;
    eligibleNegative.push({ ev, actors, chance: adjustEventChance(state, ev, base) });
  }

  if (eligibleNegative.length > 0) {
    const pick = pickWeightedCandidate(eligibleNegative, rng);
    if (rng() < pick.chance) {
      return buildEventModal(state, pick.ev, pick.actors);
    }
  }

  // 3. Check Curated Positive, Single-Figure & v2 Economic/Institutional Events
  const eligibleCurated: Array<{ ev: EventDef; actors: FigureInstance[]; chance: number }> = [];
  for (const ev of allCuratedPool) {
    if (ev.requiredFigureIds && ev.requiredFigureIds.length >= 2) continue;
    if (!canTrigger(ev)) continue;
    const actors = findActorsForEvent(state, ev);
    if (!actors) continue;
    const base = ev.requiredFigureIds && ev.requiredFigureIds.length === 1 ? 0.24 : 0.14;
    eligibleCurated.push({ ev, actors, chance: adjustEventChance(state, ev, base) });
  }

  if (eligibleCurated.length > 0) {
    const pick = pickWeightedCandidate(eligibleCurated, rng);
    if (rng() < pick.chance) {
      return buildEventModal(state, pick.ev, pick.actors);
    }
  }

  // 4. Check Emergent Alt-History, Cross-Personality Clashes, Legacy Wonder Relay & Entrenched Policy Reckoning Variants
  const eligibleEmergent: Array<{ ev: EventDef; actors: FigureInstance[]; chance: number }> = [];
  for (const ev of allEmergentPool) {
    if (!canTrigger(ev)) continue;
    const actors = findActorsForEvent(state, ev);
    if (!actors) continue;
    const base =
      ev.id === 'era5_starship_project'
        ? 0.5
        : ev.id === 'legacy_wonder_relay'
          ? 0.28
          : ev.requirePersonalityPair
            ? 0.2
            : ev.requiredEntrenchedPolicies?.length
              ? 0.18
              : 0.14;
    eligibleEmergent.push({ ev, actors, chance: adjustEventChance(state, ev, base) });
  }

  if (eligibleEmergent.length > 0) {
    const pick = pickWeightedCandidate(eligibleEmergent, rng);
    if (rng() < pick.chance) {
      return buildEventModal(state, pick.ev, pick.actors);
    }
  }

  return null;
}

export function findFreeBuildTile(state: CityState, rng: RngFn): { x: number; y: number } | null {
  const occupied = new Set(state.buildings.map((b) => `${b.gridX},${b.gridY}`));
  const free: Array<{ x: number; y: number }> = [];
  for (let x = 0; x < GRID_SIZE; x += 1) {
    for (let y = 0; y < GRID_SIZE; y += 1) {
      if (!occupied.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(rng() * free.length)];
}

function rollGambleOutcome(
  outcomes: EventGambleOutcome[],
  rng: RngFn,
): EventGambleOutcome {
  const total = outcomes.reduce((acc, o) => acc + Math.max(0, o.weight), 0);
  if (total <= 0) return outcomes[0];
  let roll = rng() * total;
  for (const o of outcomes) {
    roll -= Math.max(0, o.weight);
    if (roll <= 0) return o;
  }
  return outcomes[outcomes.length - 1];
}

export function applyEventChoice(
  state: CityState,
  choiceId: string,
  rng: RngFn,
): CityState {
  const modal = state.activeEvent;
  if (!modal) return state;

  const choice = modal.choices.find((c) => c.id === choiceId) ?? modal.choices[0];
  const baseEff = choice.effect;
  const rolledGamble =
    baseEff.gamble && baseEff.gamble.length > 0 ? rollGambleOutcome(baseEff.gamble, rng) : null;

  const eff: EventChoiceEffect = rolledGamble
    ? {
        ...baseEff,
        stats: {
          tech: (baseEff.stats?.tech ?? 0) + (rolledGamble.stats?.tech ?? 0),
          prosperity: (baseEff.stats?.prosperity ?? 0) + (rolledGamble.stats?.prosperity ?? 0),
          military: (baseEff.stats?.military ?? 0) + (rolledGamble.stats?.military ?? 0),
          stability: (baseEff.stats?.stability ?? 0) + (rolledGamble.stats?.stability ?? 0),
        },
        setRegime: rolledGamble.setRegime ?? baseEff.setRegime,
        addCivTag: rolledGamble.addCivTag ?? baseEff.addCivTag,
        removeCivTag: rolledGamble.removeCivTag ?? baseEff.removeCivTag,
        applyScar: rolledGamble.applyScar ?? baseEff.applyScar,
        destroyAnyBuildingCount:
          (baseEff.destroyAnyBuildingCount ?? 0) + (rolledGamble.destroyAnyBuildingCount ?? 0) ||
          undefined,
        killActorRole: rolledGamble.killActorRole ?? baseEff.killActorRole,
        killDeathCause: rolledGamble.killDeathCause ?? baseEff.killDeathCause,
        citizenPopDelta:
          (baseEff.citizenPopDelta ?? 0) + (rolledGamble.citizenPopDelta ?? 0) || undefined,
        citizenMoraleDelta:
          (baseEff.citizenMoraleDelta ?? 0) + (rolledGamble.citizenMoraleDelta ?? 0) || undefined,
        diplomacyShift: rolledGamble.diplomacyShift ?? baseEff.diplomacyShift,
        applyBlockadeYears: rolledGamble.applyBlockadeYears ?? baseEff.applyBlockadeYears,
        clearBlockade: rolledGamble.clearBlockade ?? baseEff.clearBlockade,
        triggerBorderBeacon: rolledGamble.triggerBorderBeacon ?? baseEff.triggerBorderBeacon,
        citizenBoomYears: rolledGamble.citizenBoomYears ?? baseEff.citizenBoomYears,
        citizenStrikeYears: rolledGamble.citizenStrikeYears ?? baseEff.citizenStrikeYears,
        activeTechBoost:
          (baseEff.activeTechBoost ?? 0) + (rolledGamble.activeTechBoost ?? 0) || undefined,
        techProgressPenalty:
          (baseEff.techProgressPenalty ?? 0) + (rolledGamble.techProgressPenalty ?? 0) || undefined,
        grantDraftCharges:
          (baseEff.grantDraftCharges ?? 0) + (rolledGamble.grantDraftCharges ?? 0) || undefined,
        setRelationType: rolledGamble.setRelationType ?? baseEff.setRelationType,
        raidDefeatDelta:
          (baseEff.raidDefeatDelta ?? 0) + (rolledGamble.raidDefeatDelta ?? 0) || undefined,
        upgradeWonderRelay: rolledGamble.upgradeWonderRelay ?? baseEff.upgradeWonderRelay,
        chronicleResult: rolledGamble.chronicleResult,
      }
    : baseEff;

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

  const { nextTags: civTags, dispelledTag } = applyCivTagChange(
    state.civTags,
    eff.addCivTag,
    eff.removeCivTag,
  );

  let buildings: BuildingInstance[] = state.buildings.map((b) => ({
    ...b,
    relayHistory: b.relayHistory ? [...b.relayHistory] : undefined,
  }));
  let wondersBuilt = [...state.wondersBuilt];
  const logs = [...state.logs];
  let nextUid = state.nextUid;

  if (dispelledTag && eff.addCivTag) {
    const newDef = CIV_TAG_MAP[eff.addCivTag];
    const oldDef = CIV_TAG_MAP[dispelledTag];
    logs.push({
      id: `log_${nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'chronicle',
      highlight: true,
      text: `⚖️ 民風更迭：「${newDef.icon} ${newDef.name}」風氣席捲全島，徹底驅散了舊日「${oldDef.icon} ${oldDef.name}」心態！`,
    });
  }

  const policyResult = applyPolicyMutation(state.activePolicies ?? [], {
    enact: eff.enactPolicy,
    repeal: eff.repealPolicy,
    repealCategory: eff.repealPolicyCategory,
    repealAnyEntrenched: eff.repealAnyEntrenched,
    year: state.year,
    era: state.era,
    sourceTitle: modal.title,
  });
  const activePolicies = policyResult.nextPolicies;

  if (policyResult.repealed && !policyResult.enacted) {
    logs.push({
      id: `log_${nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'chronicle',
      highlight: true,
      text: `🔨 廢法革故：本朝正式廢除舊制《${policyResult.repealed.icon} ${policyResult.repealed.name}》！`,
    });
  }
  if (policyResult.enacted) {
    const replaceNote = policyResult.replaced
      ? `（取代舊制《${policyResult.replaced.name}》）`
      : '';
    logs.push({
      id: `log_${nextUid++}`,
      year: state.year,
      era: state.era,
      kind: 'chronicle',
      highlight: true,
      text: `📜 頒布國策：《${policyResult.enacted.icon} ${policyResult.enacted.name}》正式寫入本朝法典${replaceNote}！`,
    });
  }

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

  if (eff.destroyAnyBuildingCount && eff.destroyAnyBuildingCount > 0) {
    let remaining = eff.destroyAnyBuildingCount;
    if (modal.targetBuildingId && remaining > 0) {
      const idx = buildings.findIndex(
        (b) => b.id === modal.targetBuildingId && b.kind !== 'campfire' && b.kind !== 'wonder',
      );
      if (idx >= 0) {
        buildings.splice(idx, 1);
        remaining -= 1;
      }
    }
    while (remaining > 0) {
      const candidates = buildings
        .map((b, i) => ({ b, i }))
        .filter(({ b }) => b.kind !== 'campfire' && b.kind !== 'wonder');
      if (candidates.length === 0) break;
      const pick = candidates[Math.floor(rng() * candidates.length)];
      buildings.splice(pick.i, 1);
      remaining -= 1;
    }
  }

  if (eff.buildWonderId && !wondersBuilt.includes(eff.buildWonderId)) {
    const wDef = WONDER_MAP[eff.buildWonderId];
    if (wDef) {
      wondersBuilt.push(wDef.id);
      let tile = findFreeBuildTile({ ...state, buildings }, rng);
      if (!tile) {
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

  // Roll back active in-progress tech nodes when book burning / nation split hits!
  const nextTechProgress: Partial<Record<TechNodeId, number>> = { ...state.techProgress };
  if (eff.techProgressPenalty && eff.techProgressPenalty > 0) {
    for (const key of Object.keys(nextTechProgress) as TechNodeId[]) {
      if (state.unlockedTechNodes.includes(key)) continue;
      const cur = nextTechProgress[key] ?? 0;
      if (cur > 0) {
        nextTechProgress[key] = Math.max(0, Number((cur - eff.techProgressPenalty).toFixed(1)));
      }
    }
  }

  // Apply targeted techProgressBoost or generic activeTechBoost (e.g. mad-science miracle!)
  if (eff.techProgressBoost) {
    const { nodeId, amount } = eff.techProgressBoost;
    if (!state.unlockedTechNodes.includes(nodeId)) {
      const cur = nextTechProgress[nodeId] ?? 0;
      nextTechProgress[nodeId] = Math.min(100, Number((cur + amount).toFixed(1)));
    }
  }
  if (eff.activeTechBoost && eff.activeTechBoost > 0) {
    const activeNode = TECH_NODES.find(
      (n) =>
        !state.unlockedTechNodes.includes(n.id) &&
        n.prereqs.every((p) => state.unlockedTechNodes.includes(p)) &&
        state.year >= n.minYear &&
        (!n.conditions?.minTech || nextStats.tech >= n.conditions.minTech),
    );
    if (activeNode) {
      const cur = nextTechProgress[activeNode.id] ?? 0;
      nextTechProgress[activeNode.id] = Math.min(
        99,
        Number((cur + eff.activeTechBoost).toFixed(1)),
      );
    }
  }

  // Handle destroyTargetWonder (hostile successor sabotaging a legacy wonder!)
  if (eff.destroyTargetWonder) {
    const wIdx = modal.targetBuildingId
      ? buildings.findIndex((b) => b.id === modal.targetBuildingId && b.kind === 'wonder')
      : buildings.findIndex((b) => b.kind === 'wonder');
    if (wIdx >= 0) {
      const doomed = buildings[wIdx];
      buildings.splice(wIdx, 1);
      if (doomed.wonderId) {
        wondersBuilt = wondersBuilt.filter((wid) => wid !== doomed.wonderId);
      }
      logs.push({
        id: `log_${nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'chronicle',
        highlight: true,
        text: `🔥 傳承斷裂：前朝奇觀「${doomed.name}」在火光中化為瓦礫，百年心血付之一炬！`,
      });
    }
  }

  const figures = state.figures.map((f) => ({ ...f }));
  let extraResultText = '';
  const shouldRecordEvent =
    !modal.eventId.startsWith('friction_') && !state.triggeredEvents.includes(modal.eventId);

  const eventCooldowns: Record<string, number> = {
    ...state.eventCooldowns,
    [GLOBAL_EVENT_COOLDOWN_KEY]:
      modal.toastOnly || modal.eventId === 'city_election_event'
        ? 6
        : modal.category === 'friction'
          ? 6
          : GLOBAL_EVENT_COOLDOWN_YEARS,
    [modal.eventId]:
      modal.eventId === 'qin_immortal_elixir'
        ? 24
        : modal.eventId === 'strongman_restoration_crisis'
          ? 24
          : modal.eventId === 'forced_imperial_coup'
            ? 28
            : modal.eventId === 'city_election_event'
              ? 10
              : modal.eventId === 'legacy_wonder_relay'
                ? 16
                : modal.eventId === 'foreign_raid_event'
                  ? 18
                  : modal.category === 'negative'
                    ? 24
                    : 32,
  };
  // Give reunification event a 12-year grace cooldown right after splitting so division actually bites!
  if (eff.setRegime === 'divided') {
    eventCooldowns[REUNIFY_EVENT.id] = 12;
  }

  const delayedEchoes = state.delayedEchoes.map((e) => ({ ...e }));
  if (eff.scheduleEcho) {
    delayedEchoes.push({
      id: `echo_${nextUid++}`,
      eventId: eff.scheduleEcho.eventId,
      triggerYear: state.year + eff.scheduleEcho.delayYears,
      originTitle: modal.title,
    });
  }

  const activeScars = (state.activeScars ?? []).map((s) => ({ ...s }));
  if (eff.applyScar) {
    const scarDef = CIV_SCAR_MAP[eff.applyScar.id];
    if (scarDef) {
      const duration = eff.applyScar.years ?? scarDef.defaultYears;
      const existingIdx = activeScars.findIndex((s) => s.id === eff.applyScar!.id);
      if (existingIdx >= 0) {
        activeScars[existingIdx].yearsLeft = Math.max(activeScars[existingIdx].yearsLeft, duration);
      } else {
        // v3.0 cap: up to 3 simultaneous scars (replace oldest if full)
        if (activeScars.length >= 3) {
          activeScars.shift();
        }
        activeScars.push({
          id: scarDef.id,
          yearsLeft: duration,
          sourceTitle: modal.title,
          startedYear: state.year,
        });
      }
      logs.push({
        id: `log_${nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'chronicle',
        highlight: true,
        text: `⚠️ 文明創傷「${scarDef.icon} ${scarDef.name}」浮現（持續 ${duration} 年）：${scarDef.penaltySummary}；${scarDef.upsideSummary}。`,
      });
    }
  }

  const citizenPop = Math.max(
    40,
    Math.round((Number.isFinite(state.citizenPop) ? state.citizenPop : 120) + (eff.citizenPopDelta ?? 0)),
  );
  const citizenMorale = Math.max(
    0,
    Math.min(100, Math.round(getCitizenMoraleValue(state) + (eff.citizenMoraleDelta ?? 0))),
  );
  const citizenBoomYears =
    eff.citizenBoomYears !== undefined
      ? Math.max(0, eff.citizenBoomYears)
      : (state.citizenBoomYears ?? 0);
  const citizenStrikeYears =
    eff.citizenStrikeYears !== undefined
      ? Math.max(0, eff.citizenStrikeYears)
      : (state.citizenStrikeYears ?? 0);

  const nextDiplomacy = { ...getDiplomacyState(state) };
  if (eff.diplomacyShift) {
    nextDiplomacy.posture = shiftDiplomacyPosture(nextDiplomacy.posture, eff.diplomacyShift);
  }
  if (eff.clearBlockade) {
    nextDiplomacy.blockadeYearsLeft = 0;
  } else if (eff.applyBlockadeYears && eff.applyBlockadeYears > 0) {
    nextDiplomacy.blockadeYearsLeft = Math.max(
      nextDiplomacy.blockadeYearsLeft,
      eff.applyBlockadeYears,
    );
  }

  let electedLeaderUid = state.electedLeaderUid ?? null;
  let lastElectionYear = state.lastElectionYear ?? 0;
  const lastRaidYear =
    modal.eventId === 'foreign_raid_event' ? state.year : (state.lastRaidYear ?? 0);
  const raidDefeats = (state.raidDefeats ?? 0) + (eff.raidDefeatDelta ?? 0);
  const relations = state.relations.map((r) => ({ ...r }));

  if (eff.setRelationType && modal.actorUids.length >= 2) {
    const [uA, uB] = modal.actorUids;
    const existingRel = relations.find(
      (r) => (r.aUid === uA && r.bUid === uB) || (r.aUid === uB && r.bUid === uA),
    );
    if (existingRel) {
      existingRel.type = eff.setRelationType;
      existingRel.strength = eff.setRelationType === 'rival' ? 65 : 70;
    } else {
      relations.push({
        id: `rel_${nextUid++}`,
        aUid: uA,
        bUid: uB,
        type: eff.setRelationType,
        strength: 65,
        formedYear: state.year,
      });
    }
  }

  if (modal.eventId === 'city_election_event') {
    lastElectionYear = state.year;
  }
  if (eff.clearElectedLeader) {
    electedLeaderUid = null;
  } else if (eff.setElectedLeaderRole) {
    const idx = eff.setElectedLeaderRole === 'primary' ? 0 : 1;
    const chosenUid = modal.actorUids[idx];
    if (chosenUid && figures.some((f) => f.uid === chosenUid && f.alive)) {
      electedLeaderUid = chosenUid;
    }
    // If an ambitious autocrat lost the civic vote, record simmering rivalry tension!
    const loserUid = modal.actorUids[idx === 0 ? 1 : 0];
    const loserFig = loserUid ? figures.find((f) => f.uid === loserUid && f.alive) : undefined;
    const winnerFig = chosenUid ? figures.find((f) => f.uid === chosenUid && f.alive) : undefined;
    if (
      winnerFig &&
      loserFig &&
      IMPERIAL_AUTOCRAT_IDS.includes(loserFig.figureId)
    ) {
      const existingRel = relations.find(
        (r) =>
          (r.aUid === winnerFig.uid && r.bUid === loserFig.uid) ||
          (r.aUid === loserFig.uid && r.bUid === winnerFig.uid),
      );
      if (existingRel) {
        existingRel.type = 'rival';
        existingRel.strength = Math.min(100, existingRel.strength + 25);
      } else {
        relations.push({
          id: `rel_${nextUid++}`,
          aUid: winnerFig.uid,
          bUid: loserFig.uid,
          type: 'rival',
          strength: 55,
          formedYear: state.year,
        });
      }
      logs.push({
        id: `log_${nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'relation',
        highlight: true,
        text: `⚡ 選舉餘波：落選的${loserFig.name}怒拂衣袖，對民選領袖${winnerFig.name}心生怨懟！`,
      });
    }
  } else if (electedLeaderUid) {
    // Coup / revolution / division invalidates the previous civic mandate
    const isMandateInvalidated =
      eff.setRegime === 'divided' ||
      modal.eventId === 'forced_imperial_coup' ||
      (modal.eventId === 'strongman_restoration_crisis' && eff.setRegime === 'monarchy') ||
      (modal.eventId === 'french_revolution' && eff.setRegime === 'republic') ||
      (modal.eventId === 'an_lushan_rebellion' &&
        (eff.setRegime === 'feudal' || choice.id === 'mawei_sacrifice'));
    if (isMandateInvalidated) {
      electedLeaderUid = null;
      logs.push({
        id: `log_${nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'chronicle',
        highlight: true,
        text: `🏛️ 政局劇變，原民選領袖任期隨之中斷！`,
      });
    }
  }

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
    techProgress: nextTechProgress,
    figures,
    relations,
    legacyMonuments: state.legacyMonuments.map((m) => ({ ...m })),
    logs,
    draftCharges: state.draftCharges + (eff.grantDraftCharges ?? 0),
    triggeredEvents: shouldRecordEvent
      ? [...state.triggeredEvents, modal.eventId]
      : [...state.triggeredEvents],
    eventCooldowns,
    delayedEchoes,
    activeScars,
    activePolicies,
    citizenPop,
    citizenMorale,
    citizenBoomYears,
    citizenStrikeYears,
    diplomacy: nextDiplomacy,
    electedLeaderUid,
    lastElectionYear,
    lastRaidYear,
    raidDefeats,
    activeEvent: null,
  };

  if (eff.triggerBorderBeacon) {
    lightBorderBeaconNow(nextStateWorking, {
      enemyName: getNeighborName(nextStateWorking),
      reasonNote: `外交破局：「${getNeighborName(nextStateWorking)}」震怒集結大軍`,
    });
  }

  // Handle generational wonder relay upgrade (Stage 1 -> 2 -> 3)
  if (eff.upgradeWonderRelay) {
    const relayRes = upgradeWonderInPlace(
      nextStateWorking,
      modal.targetBuildingId,
      modal.actorNames[0] ?? '後世傳人',
    );
    if (relayRes) {
      nextStateWorking.logs.push({
        id: `log_${nextStateWorking.nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'wonder',
        highlight: true,
        text: `🌟 百年接棒（${relayRes.nextStage}階奇觀）：${relayRes.upgraded.name}誕生！${relayRes.note}`,
      });
    }
  }

  // Handle killActorRole (primary / secondary / both / random living figure)
  let killedNames: string[] = [];
  if (eff.killActorRole) {
    const victims: FigureInstance[] = [];
    if (eff.killActorRole === 'both') {
      for (const uid of modal.actorUids.slice(0, 2)) {
        const hit = figures.find((f) => f.uid === uid && f.alive);
        if (hit) victims.push(hit);
      }
    } else if (eff.killActorRole === 'random') {
      const aliveNow = figures.filter((f) => f.alive);
      if (aliveNow.length > 0) {
        victims.push(aliveNow[Math.floor(rng() * aliveNow.length)]);
      }
    } else {
      const idx = eff.killActorRole === 'primary' ? 0 : 1;
      const victimUid = modal.actorUids[idx];
      const hit = victimUid ? figures.find((f) => f.uid === victimUid && f.alive) : undefined;
      if (hit) victims.push(hit);
    }

    for (const victim of victims) {
      victim.alive = false;
      victim.deathYear = state.year;
      victim.deathCause =
        eff.killDeathCause ??
        (eff.killActorRole === 'primary' ? '於政變刺殺中殞命' : '於動盪中意外退場');
      if (nextStateWorking.electedLeaderUid === victim.uid) {
        nextStateWorking.electedLeaderUid = null;
      }
      killedNames.push(victim.name);
    }
    for (const victim of victims) {
      const deathLog = crystallizeOrRelayLegacy(nextStateWorking, victim);
      nextStateWorking.logs.push(deathLog);
    }
  }

  // Handle plague/famine life penalty across all living figures
  if (eff.lifePenaltyAll && eff.lifePenaltyAll > 0) {
    const plagueVictims: FigureInstance[] = [];
    for (const fig of figures) {
      if (!fig.alive || fig.immortal) continue;
      fig.maxLifespan = Math.max(fig.age, fig.maxLifespan - eff.lifePenaltyAll);
      if (fig.age >= fig.maxLifespan) {
        fig.alive = false;
        fig.deathYear = state.year;
        fig.deathCause = '染疫／饑荒病逝';
        if (nextStateWorking.electedLeaderUid === fig.uid) {
          nextStateWorking.electedLeaderUid = null;
        }
        plagueVictims.push(fig);
      }
    }
    for (const pv of plagueVictims) {
      const deathLog = crystallizeOrRelayLegacy(nextStateWorking, pv);
      nextStateWorking.logs.push(deathLog);
    }
  }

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
        if (nextStateWorking.electedLeaderUid === target.uid) {
          nextStateWorking.electedLeaderUid = null;
        }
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
  const victimNote =
    eff.killActorRole === 'random' && killedNames.length > 0
      ? `（不幸罹難者：${killedNames.join('、')}！）`
      : '';
  const badgePrefix = rolledGamble ? `【${rolledGamble.outcomeBadge}】` : '';

  nextStateWorking.logs.push({
    id: `log_${nextStateWorking.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'chronicle',
    highlight: true,
    text: `史載：${modal.title}——${badgePrefix}${extraResultText || resultSummary}${victimNote}`,
  });

  // Surface a punchy non-blocking toast when a gamble rolls so players immediately feel the dice outcome!
  if (rolledGamble && !modal.toastOnly) {
    const isBrutal = Boolean(
      killedNames.length > 0 ||
        eff.destroyAnyBuildingCount ||
        eff.raidDefeatDelta ||
        eff.applyScar,
    );
    const toast: ActiveToastBanner = {
      id: `toast_${nextStateWorking.nextUid++}`,
      eventId: modal.eventId,
      title: `🎲 開獎：${rolledGamble.outcomeBadge}`,
      text: `${resultSummary}${victimNote}`,
      summaryHint: isBrutal ? '歷史無情，亂世考驗仍在繼續！' : '險中求勝，史官連忙記下神展開！',
      effect: isBrutal ? 'quake' : undefined,
      tone: 'gamble',
      year: state.year,
    };
    nextStateWorking.activeToast = toast;
  }

  // Clear any active B2 dual-scene if one of its actors died in this event
  if (nextStateWorking.activeInteraction) {
    const { aUid, bUid } = nextStateWorking.activeInteraction;
    const aAlive = nextStateWorking.figures.some((f) => f.uid === aUid && f.alive);
    const bAlive = nextStateWorking.figures.some((f) => f.uid === bUid && f.alive);
    if (!aAlive || !bAlive) {
      nextStateWorking.activeInteraction = null;
    }
  }

  // Check catastrophic Foreign Raid defeat -> Conquered Fall ending!
  if (
    eff.raidDefeatDelta &&
    eff.raidDefeatDelta > 0 &&
    !nextStateWorking.completedEndingId &&
    (nextStateWorking.raidDefeats >= 3 ||
      nextStateWorking.stats.stability <= 15 ||
      (nextStateWorking.buildings.length <= 1 &&
        (state.era >= 2 || nextStateWorking.stats.stability <= 30 || nextStateWorking.raidDefeats >= 2)))
  ) {
    const reasons: string[] = [];
    if (nextStateWorking.raidDefeats >= 3) {
      reasons.push(`累積外患敗績達 ${nextStateWorking.raidDefeats}/3 次`);
    }
    if (nextStateWorking.stats.stability <= 15) {
      reasons.push(
        `戰敗重創導致安定跌至 ${Math.floor(nextStateWorking.stats.stability)}（≤ 15 臨界值）`,
      );
    }
    if (
      nextStateWorking.buildings.length <= 1 &&
      (state.era >= 2 || nextStateWorking.stats.stability <= 30 || nextStateWorking.raidDefeats >= 2)
    ) {
      reasons.push('城內建築焚毀僅剩營火（≤ 1 座）');
    }
    nextStateWorking.raidWarning = null;
    nextStateWorking.completedEndingId = 'conquered_fall';
    nextStateWorking.endingCause = {
      headline: `${modal.title.replace(/^外患壓境・/, '')} 擊穿城防（${rolledGamble?.outcomeBadge ?? '城破慘敗'}）`,
      conditionMet: `觸發條件：外患戰敗並觸發亡國紅線（${reasons.join('、')}）。`,
      summary: `第 ${state.year} 年，面對「${modal.title}」選擇「${choice.label}」後擲骰落敗：${resultSummary}${victimNote}`,
      advice:
        '下局建議：頂部「🔥 烽火預警」會提前 4 年提示敵軍戰力，若我軍武力低於敵軍 0.9×，請優先招募武將或選擇「割地賠款」保命，切忌低安定時硬賭！',
      year: state.year,
    };
    nextStateWorking.pendingEvents = [];
    return nextStateWorking;
  }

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

