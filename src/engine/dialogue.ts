import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import {
  ARCHETYPE_SCENES,
  CRISIS_DEBATE_SCENES,
  CROSS_DOMAIN_SCENES,
  ICONIC_PAIR_SCENES,
} from '../data/pairScenes';
import { TECH_NODES } from '../data/techTree';
import type { YearlyEconomyBreakdown } from './economy';
import type { MismatchEvaluation } from './mismatch';
import { computeDynamicRaidPower } from './raids';
import { getHybridInheritedBubble } from './relay';
import type {
  ActiveInteractionScene,
  BuildingInstance,
  CityState,
  FigureInstance,
  Relation,
  RngFn,
} from './types';

export const SCENE_COOLDOWN_YEARS = 8;

function collectLiveCityBubbles(
  fig: FigureInstance,
  state: CityState,
  economy: YearlyEconomyBreakdown,
): string[] {
  const def = FIGURE_MAP[fig.figureId];
  if (!def) return [];
  const tags = def.personalityTags;
  const is = (t: (typeof tags)[number]) => tags.includes(t);
  const pool: string[] = [];

  // 1. Border Beacon / Incoming Foreign Raid warning
  if (state.raidWarning) {
    const yrsLeft = Math.max(1, state.raidWarning.arrivalYear - state.year);
    if (is('general') || is('ruler')) {
      pool.push(`「${state.raidWarning.enemyName}」${yrsLeft} 年後兵臨城下，快整軍備戰！`);
    } else if (is('merchant')) {
      pool.push(`外敵 ${yrsLeft} 年後殺到，國庫可得先留筆保命錢！`);
    } else {
      pool.push(`邊境烽火連天，但願${state.cityName}百姓能平安渡劫…`);
    }
  } else if (state.year >= 14 && state.stats.military < computeDynamicRaidPower(state) * 0.78) {
    if (is('general') || is('ruler')) {
      pool.push('城防武備太虛了，外敵殺來難道拿竹簡砸嗎？');
    }
  }

  // 2. Fiscal Deficit (Guns vs Butter / Upkeep pressure)
  if (economy.netProsperity < -0.25) {
    if (economy.militaryUpkeep > 0.6 && (is('merchant') || is('philosopher'))) {
      pool.push('養兵太燒錢了！軍費快把國庫老本吃光啦！');
    } else if (is('merchant') || is('philosopher') || is('ruler')) {
      pool.push('國庫入不敷出，市政開銷得想辦法開源節流！');
    }
  }

  // 3. Low Stability Crisis
  if (state.stats.stability < 38) {
    if (is('revolutionary')) {
      pool.push('民怨沸騰至此，再不變法廣場就要起義啦！');
    } else if (is('philosopher') || is('medical')) {
      pool.push('街坊人心惶惶，當務之急是休養生息！');
    } else if (is('ruler')) {
      pool.push('城裡不太平啊，必須立刻穩住局面！');
    }
  }

  // 4. Era Tech Soft-Cap Bottleneck
  if (economy.techSoftCapActive && (is('scientist') || is('visionary'))) {
    pool.push('理論早寫好了，就等全城跨入下一個時代量產！');
  }

  // 5. Active Historical Scars
  const scars = state.activeScars ?? [];
  if (scars.some((s) => s.id === 'plague_shadow') && is('medical')) {
    pool.push('疫癘未散，快勤洗手、隔離病患、煮沸飲水！');
  }
  if (scars.some((s) => s.id === 'war_ravaged') && (is('general') || is('ruler') || is('merchant'))) {
    pool.push('戰火餘燼未熄，先搶修城坊要緊！');
  }
  if (scars.some((s) => s.id === 'factional_paranoia')) {
    pool.push('城裡流言蜚語滿天飛，出門可得當心背後…');
  }

  // 6. Regime & Decadent Ethos Reactions
  if (state.regime === 'divided') {
    pool.push('全島南北割據，何時才能重歸一統？');
  } else if (state.regime === 'anarchy_commune' && (is('ruler') || is('ambitious'))) {
    pool.push('居然沒人當老大？這自治公社遲早得有個強人管！');
  }
  if (state.civTags.includes('decadent') && (is('philosopher') || is('merchant'))) {
    pool.push('城裡奢靡成風、酒肉揮霍，再不整頓財政要出大事！');
  }

  // 7. Wonder-specific dynamic reaction (only if that wonder ACTUALLY exists in this town!)
  if (fig.figureId === 'li_bai' && state.wondersBuilt.includes('stone_rocket')) {
    pool.push('舉杯邀明月…咦，還真有人在城裡造了木頭火箭想上去？');
  }

  return pool;
}

function collectCoResidentBanter(fig: FigureInstance, state: CityState): string[] {
  const def = FIGURE_MAP[fig.figureId];
  if (!def) return [];
  const livingOthers = state.figures.filter((f) => f.alive && f.uid !== fig.uid);
  if (livingOthers.length === 0) return [];

  const pool: string[] = [];

  // A) Character-specific pairBanter — strictly gated on target being ALIVE in this city!
  if (def.pairBanter) {
    const livingIds = new Set(livingOthers.map((f) => f.figureId));
    for (const [targetId, lines] of Object.entries(def.pairBanter)) {
      if (livingIds.has(targetId)) {
        pool.push(...lines);
      }
    }
  }

  // B) Dynamic live relationship banter (works for ANY pair in the city, including 2nd-gen names!)
  for (const rel of state.relations) {
    const otherUid =
      rel.aUid === fig.uid ? rel.bUid : rel.bUid === fig.uid ? rel.aUid : null;
    if (!otherUid) continue;
    const other = livingOthers.find((f) => f.uid === otherUid);
    if (!other) continue;
    if (rel.type === 'rival') {
      pool.push(`剛在街口又跟${other.name}吵到面紅耳赤！`);
      if (rel.strength >= 55) {
        pool.push(`只要${other.name}贊成的提案，我一律反對！`);
      }
    } else if (rel.type === 'ally') {
      pool.push(`昨晚跟${other.name}促膝長談到天亮，收穫頗豐！`);
    } else if (rel.type === 'mentor') {
      if (rel.mentorUid === fig.uid) {
        pool.push(`得趕緊把一身絕學傳給徒弟${other.name}才行。`);
      } else {
        pool.push(`師父${other.name}教的招數，我得好好鑽研！`);
      }
    }
  }

  return pool;
}

/**
 * 3-Layer Dynamic Speech Bubble Engine:
 * - Priority: Elder warning / Inherited mentor hybrid / Era mismatch
 * - Layer 1: Live City-State Crisis & Economy Reactions (diegetic HUD!)
 * - Layer 2: Strictly Living Co-Resident Pair Banter & Live Relations
 * - Layer 3: Pure Solo Casual Bubbles (zero hardcoded absent figures)
 */
export function pickDynamicBubble(
  fig: FigureInstance,
  state: CityState,
  mismatch: MismatchEvaluation,
  economy: YearlyEconomyBreakdown,
  rng: RngFn = Math.random,
): string {
  const def = FIGURE_MAP[fig.figureId];
  if (!def) return '今天天氣不錯。';

  if (fig.maxLifespan - fig.age <= 10 && !fig.immortal) {
    return '歲月不饒人，該找個徒弟傳承遺志了…';
  }

  if (fig.inheritedTag && rng() < 0.35) {
    const hybrid = getHybridInheritedBubble(fig, rng);
    if (hybrid) return hybrid;
  }

  if (mismatch.bubble && rng() < 0.45) {
    return mismatch.bubble;
  }

  const cityReactions = collectLiveCityBubbles(fig, state, economy);
  if (cityReactions.length > 0 && rng() < 0.42) {
    return cityReactions[Math.floor(rng() * cityReactions.length)];
  }

  const pairLines = collectCoResidentBanter(fig, state);
  if (pairLines.length > 0 && rng() < 0.52) {
    return pairLines[Math.floor(rng() * pairLines.length)];
  }

  const solo = def.casualBubbles[Math.floor(rng() * def.casualBubbles.length)] ?? '且看今日城中風雲！';
  return solo.replaceAll('{city}', state.cityName);
}

function formatSceneText(
  tpl: string,
  state: CityState,
  a: FigureInstance,
  b: FigureInstance,
): string {
  const aDef = FIGURE_MAP[a.figureId];
  const bDef = FIGURE_MAP[b.figureId];
  const enemy = state.raidWarning?.enemyName ?? '邊境強敵';
  const yrsLeft = state.raidWarning ? Math.max(1, state.raidWarning.arrivalYear - state.year) : 3;
  return tpl
    .replaceAll('{a}', a.name)
    .replaceAll('{b}', b.name)
    .replaceAll('{city}', state.cityName)
    .replaceAll('{aInvention}', aDef?.downgradedInvention ?? '奇器')
    .replaceAll('{bInvention}', bDef?.downgradedInvention ?? '奇器')
    .replaceAll('{aTag}', LEGACY_TAG_DEFS[a.nativeTag]?.name ?? '遺志')
    .replaceAll('{bTag}', LEGACY_TAG_DEFS[b.nativeTag]?.name ?? '遺志')
    .replaceAll('{enemy}', enemy)
    .replaceAll('{yrsLeft}', String(yrsLeft));
}

function getActiveCrisisTrigger(
  state: CityState,
  economy: YearlyEconomyBreakdown,
): Array<'raid' | 'deficit' | 'low_stability' | 'scar_plague' | 'scar_war' | 'tech_cap'> {
  const triggers: Array<'raid' | 'deficit' | 'low_stability' | 'scar_plague' | 'scar_war' | 'tech_cap'> = [];
  if (state.raidWarning) triggers.push('raid');
  if (economy.netProsperity < -0.15) triggers.push('deficit');
  if (state.stats.stability < 42) triggers.push('low_stability');
  if ((state.activeScars ?? []).some((s) => s.id === 'plague_shadow')) triggers.push('scar_plague');
  if ((state.activeScars ?? []).some((s) => s.id === 'war_ravaged')) triggers.push('scar_war');
  if (economy.techSoftCapActive) triggers.push('tech_cap');
  return triggers;
}

/**
 * v5.1 2-Person Call-and-Response Theatre Picker:
 * - Calmer 8-year cooldown (5+ quiet years between scenes) so the map never spams.
 * - Zero generic fallback boilerplate! Only fires bespoke iconic pairs, crisis debates,
 *   invention/tag-injected cross-domain banter, or fresh relation archetypes.
 * - Every scene grants tangible micro-rewards!
 */
export function pickTwoPersonScene(
  state: CityState,
  economy: YearlyEconomyBreakdown,
  rng: RngFn = Math.random,
): ActiveInteractionScene | null {
  if (state.activeInteraction && state.activeInteraction.yearsLeft > 0) return null;
  if (state.lastInteractionYear && state.year - state.lastInteractionYear < SCENE_COOLDOWN_YEARS) {
    return null;
  }

  const living = state.figures.filter((f) => f.alive);
  if (living.length < 2) return null;

  const recent = new Set(state.recentSceneKeys ?? []);
  const livingByUid = new Map(living.map((f) => [f.uid, f]));

  // Build candidate living pairs (widened to dist <= 5 or any established relation since legends now spread out cleanly!)
  const pairs: Array<{ a: FigureInstance; b: FigureInstance; dist: number; rel?: Relation }> = [];
  for (let i = 0; i < living.length; i += 1) {
    for (let j = i + 1; j < living.length; j += 1) {
      const a = living[i];
      const b = living[j];
      const dist = Math.abs(a.gridX - b.gridX) + Math.abs(a.gridY - b.gridY);
      const rel = state.relations.find(
        (r) => (r.aUid === a.uid && r.bUid === b.uid) || (r.aUid === b.uid && r.bUid === a.uid),
      );
      if (dist <= 5 || rel) {
        pairs.push({ a, b, dist, rel });
      }
    }
  }
  if (pairs.length === 0) return null;

  // Shuffle lightly before sorting by proximity so different duos get screen time
  pairs.sort((p1, p2) => p1.dist - p2.dist + (rng() - 0.5) * 2);

  // 1) Iconic historical duo banter ALWAYS gets top billing (48 bespoke pairs!)
  for (const { a, b } of pairs) {
    const iconic = ICONIC_PAIR_SCENES.find(
      (s) =>
        !recent.has(s.key) &&
        ((s.aId === a.figureId && s.bId === b.figureId) ||
          (s.aId === b.figureId && s.bId === a.figureId)),
    );
    if (iconic) {
      const actorA = a.figureId === iconic.aId ? a : b;
      const actorB = actorA.uid === a.uid ? b : a;
      return {
        id: `scene_${state.nextUid}`,
        sceneKey: iconic.key,
        mood: iconic.mood,
        aUid: actorA.uid,
        bUid: actorB.uid,
        aName: actorA.name,
        bName: actorB.name,
        lineA: formatSceneText(iconic.lineA, state, actorA, actorB),
        lineB: formatSceneText(iconic.lineB, state, actorA, actorB),
        deltaLabel: iconic.deltaLabel,
        reward: iconic.reward,
        isSparkClickable: true,
        year: state.year,
        durationYears: 3,
        yearsLeft: 3,
      };
    }
  }

  // 2) Live city-state crisis debate (40% when a live crisis exists)
  const activeCrises = getActiveCrisisTrigger(state, economy);
  if (activeCrises.length > 0 && rng() < 0.4) {
    for (const crisis of activeCrises) {
      const sceneDef = CRISIS_DEBATE_SCENES.find((s) => s.trigger === crisis);
      if (!sceneDef || recent.has(sceneDef.key)) continue;

      const matchPair = pairs.find(({ a, b }) => {
        const aTags = FIGURE_MAP[a.figureId]?.personalityTags ?? [];
        const bTags = FIGURE_MAP[b.figureId]?.personalityTags ?? [];
        const aOk = !sceneDef.aTags || sceneDef.aTags.some((t) => aTags.includes(t));
        const bOk = !sceneDef.bTags || sceneDef.bTags.some((t) => bTags.includes(t));
        if (aOk && bOk) return true;
        const revA = !sceneDef.aTags || sceneDef.aTags.some((t) => bTags.includes(t));
        const revB = !sceneDef.bTags || sceneDef.bTags.some((t) => aTags.includes(t));
        return revA && revB;
      });
      if (!matchPair) continue;
      const aTags = FIGURE_MAP[matchPair.a.figureId]?.personalityTags ?? [];
      const swap = sceneDef.aTags && !sceneDef.aTags.some((t) => aTags.includes(t));
      const actorA = swap ? matchPair.b : matchPair.a;
      const actorB = swap ? matchPair.a : matchPair.b;
      if (!livingByUid.has(actorA.uid) || !livingByUid.has(actorB.uid)) continue;

      return {
        id: `scene_${state.nextUid}`,
        sceneKey: sceneDef.key,
        mood: sceneDef.mood,
        aUid: actorA.uid,
        bUid: actorB.uid,
        aName: actorA.name,
        bName: actorB.name,
        lineA: formatSceneText(sceneDef.lineA, state, actorA, actorB),
        lineB: formatSceneText(sceneDef.lineB, state, actorA, actorB),
        deltaLabel: sceneDef.deltaLabel,
        reward: sceneDef.reward,
        year: state.year,
        durationYears: 3,
        yearsLeft: 3,
      };
    }
  }

  // 3) Cross-Domain Dynamic Banter (12 invention/legacy/era-aware templates so ANY cast feels customized!)
  const domainMatches: Array<{
    sceneDef: (typeof CROSS_DOMAIN_SCENES)[number];
    actorA: FigureInstance;
    actorB: FigureInstance;
    dedupKey: string;
  }> = [];

  for (const { a, b } of pairs) {
    const aDef = FIGURE_MAP[a.figureId];
    const bDef = FIGURE_MAP[b.figureId];
    if (!aDef || !bDef) continue;

    for (const s of CROSS_DOMAIN_SCENES) {
      if (recent.has(s.key)) continue;
      if (s.requireDifferentOrigin && aDef.origin === bDef.origin) continue;
      if (s.requireEraGapAtLeast && Math.abs(aDef.nativeEra - bDef.nativeEra) < s.requireEraGapAtLeast) {
        continue;
      }

      const fwd =
        s.aTags.some((t) => aDef.personalityTags.includes(t)) &&
        s.bTags.some((t) => bDef.personalityTags.includes(t)) &&
        (!s.requireEraGapAtLeast || aDef.nativeEra >= bDef.nativeEra);
      const rev =
        s.aTags.some((t) => bDef.personalityTags.includes(t)) &&
        s.bTags.some((t) => aDef.personalityTags.includes(t)) &&
        (!s.requireEraGapAtLeast || bDef.nativeEra >= aDef.nativeEra);

      if (fwd) {
        domainMatches.push({ sceneDef: s, actorA: a, actorB: b, dedupKey: s.key });
      } else if (rev) {
        domainMatches.push({ sceneDef: s, actorA: b, actorB: a, dedupKey: s.key });
      }
    }
  }

  if (domainMatches.length > 0 && rng() < 0.72) {
    const picked = domainMatches[Math.floor(rng() * domainMatches.length)];
    return {
      id: `scene_${state.nextUid}`,
      sceneKey: picked.dedupKey,
      mood: picked.sceneDef.mood,
      aUid: picked.actorA.uid,
      bUid: picked.actorB.uid,
      aName: picked.actorA.name,
      bName: picked.actorB.name,
      lineA: formatSceneText(picked.sceneDef.lineA, state, picked.actorA, picked.actorB),
      lineB: formatSceneText(picked.sceneDef.lineB, state, picked.actorA, picked.actorB),
      deltaLabel: picked.sceneDef.deltaLabel,
      reward: picked.sceneDef.reward,
      isSparkClickable: true,
      year: state.year,
      durationYears: 3,
      yearsLeft: 3,
    };
  }

  // 4) Relation-specific archetype scene (strict mentor -> apprentice direction!)
  const relPairs = pairs.filter((p) => p.rel);
  if (relPairs.length > 0) {
    const chosenPair = relPairs[Math.floor(rng() * Math.min(3, relPairs.length))];
    const relType = chosenPair.rel!.type;
    let actorA = chosenPair.a;
    let actorB = chosenPair.b;
    if (relType === 'mentor' && chosenPair.rel?.mentorUid) {
      actorA = livingByUid.get(chosenPair.rel.mentorUid) ?? chosenPair.a;
      actorB = actorA.uid === chosenPair.a.uid ? chosenPair.b : chosenPair.a;
    }

    const aTags = FIGURE_MAP[actorA.figureId]?.personalityTags ?? [];
    const candidates = ARCHETYPE_SCENES.filter(
      (s) =>
        s.relationType === relType &&
        !recent.has(s.key) &&
        (!s.aTags || s.aTags.some((t) => aTags.includes(t))),
    );
    const picked = candidates[Math.floor(rng() * candidates.length)];
    if (picked) {
      return {
        id: `scene_${state.nextUid}`,
        sceneKey: picked.key,
        mood: relType,
        aUid: actorA.uid,
        bUid: actorB.uid,
        aName: actorA.name,
        bName: actorB.name,
        lineA: formatSceneText(picked.lineA, state, actorA, actorB),
        lineB: formatSceneText(picked.lineB, state, actorA, actorB),
        deltaLabel: picked.deltaLabel,
        reward: picked.reward,
        year: state.year,
        durationYears: 3,
        yearsLeft: 3,
      };
    }
  }

  // Zero boilerplate fallback: if nothing bespoke is ready, let the island stay peaceful!
  return null;
}

/**
 * Applies tangible micro-rewards from an active 2-person scene (tech, prosperity, military, stability, morale, or tech progress).
 */
export function applyInteractionReward(state: CityState, scene: ActiveInteractionScene): void {
  const r = scene.reward;
  if (!r) return;
  if (r.tech) {
    state.stats.tech = Math.max(0, Number((state.stats.tech + r.tech).toFixed(1)));
  }
  if (r.prosperity) {
    state.stats.prosperity = Math.max(
      0,
      Number((state.stats.prosperity + r.prosperity).toFixed(1)),
    );
  }
  if (r.military) {
    state.stats.military = Math.max(0, Number((state.stats.military + r.military).toFixed(1)));
  }
  if (r.stability) {
    state.stats.stability = Math.max(
      0,
      Math.min(100, Number((state.stats.stability + r.stability).toFixed(1))),
    );
  }
  if (r.morale) {
    state.citizenMorale = Math.max(
      0,
      Math.min(100, Number(((state.citizenMorale ?? 64) + r.morale).toFixed(1))),
    );
  }
  if (r.techBoost) {
    const candidate = TECH_NODES.find(
      (n) =>
        !state.unlockedTechNodes.includes(n.id) &&
        n.prereqs.every((pre) => state.unlockedTechNodes.includes(pre)),
    );
    if (candidate) {
      state.techProgress[candidate.id] = Math.min(
        99,
        Number(((state.techProgress[candidate.id] ?? 0) + r.techBoost).toFixed(1)),
      );
    }
  }
}

const CO_CREATION_SUFFIX: Record<
  Exclude<BuildingInstance['kind'], 'campfire' | 'wonder'>,
  { suffix: string; bonusText: string }
> = {
  workshop: { suffix: '跨界奇想工坊', bonusText: '科技產出 +40% · 聯名地標' },
  market: { suffix: '聯名繁華商會', bonusText: '繁榮產出 +40% · 聯名地標' },
  academy: { suffix: '跨世思想學苑', bonusText: '安定與啟蒙 +40% · 聯名地標' },
  barracks: { suffix: '精銳聯防要塞', bonusText: '武力戰備 +40% · 聯名地標' },
  housing: { suffix: '人文示範新坊', bonusText: '安定與繁榮 +40% · 聯名地標' },
};

/**
 * Co-Created Cross-Domain Landmarks (跨界聯名地標):
 * When two collaborating legends spark a high-chemistry scene (ally/mentor/iconic),
 * they can co-brand an existing town building into a permanent boosted Co-Created Landmark!
 */
export function maybeCreateCoCreatedLandmark(
  state: CityState,
  actorA: FigureInstance,
  actorB: FigureInstance,
  rng: RngFn,
): BuildingInstance | null {
  const existingCoCreated = state.buildings.filter((b) => Boolean(b.coCreators));
  if (existingCoCreated.length >= 3) return null;
  if (rng() >= 0.32) return null;

  const eligible = state.buildings.filter(
    (b) => b.kind !== 'campfire' && b.kind !== 'wonder' && !b.coCreators,
  );
  if (eligible.length === 0) return null;

  // Prefer workshop / market / academy / barracks over housing
  const nonHousing = eligible.filter((b) => b.kind !== 'housing');
  const pool = nonHousing.length > 0 ? nonHousing : eligible;
  const target = pool[Math.floor(rng() * pool.length)];
  if (target.kind === 'campfire' || target.kind === 'wonder') return null;

  const meta = CO_CREATION_SUFFIX[target.kind];
  const title = `⭐ ${actorA.name}×${actorB.name}・${meta.suffix}`;
  target.coCreators = [actorA.name, actorB.name];
  target.coCreatedTitle = title;
  target.coCreatedBonusText = meta.bonusText;
  target.name = title;
  target.popAnim = 0;

  state.logs.push({
    id: `log_${state.nextUid++}`,
    year: state.year,
    era: state.era,
    kind: 'wonder',
    highlight: true,
    text: `🌟 跨界聯名落成！${actorA.name}與${actorB.name}聯手改造城坊，打造出【${title}】（${meta.bonusText}）！`,
  });

  return target;
}


