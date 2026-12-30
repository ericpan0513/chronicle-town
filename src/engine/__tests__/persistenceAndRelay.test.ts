import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ENDINGS } from '../../data/endings';
import { WONDERS_CATALOG } from '../../data/events';
import { FIGURE_MAP } from '../../data/figures';
import { TECH_NODE_MAP } from '../../data/techTree';
import { getCityDisasterRiskProfile } from '../disasters';
import { buildEndingReview } from '../endingReview';
import { createDraftOffer } from '../gacha';
import {
  findUpgradableWonder,
  pickBestWonderSuccessor,
  upgradeWonderInPlace,
  WONDER_EVOLUTION_CHAINS,
} from '../relay';
import { createInitialState, tickYear } from '../simulation';
import {
  ACTIVE_RUN_KEY,
  ACTIVE_RUN_SCHEMA_VERSION,
  clearActiveRun,
  loadActiveRun,
  saveActiveRun,
} from '../storage';
import type { CityState, FigureInstance } from '../types';

function makeMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };
}

function addLiving(state: CityState, figureId: string): FigureInstance {
  const def = FIGURE_MAP[figureId]!;
  const fig: FigureInstance = {
    uid: `fig_${state.nextUid++}`,
    figureId,
    name: def.name,
    generation: 1,
    age: 28,
    maxLifespan: 72,
    immortal: false,
    alive: true,
    nativeTag: def.nativeTag,
    gridX: 4,
    gridY: 4,
    targetX: 4,
    targetY: 4,
    bubbleTimer: 0,
    contributionScore: 0,
    spawnYear: state.year,
  };
  state.figures.push(fig);
  return fig;
}

describe('v4.1 Mid-Run Auto-Save, 17-Wonder Relay, Risk Dashboard & Poetic Balance', () => {
  const origLocalStorage = globalThis.localStorage;

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: makeMemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: origLocalStorage,
      configurable: true,
      writable: true,
    });
  });

  it('persists and restores mid-run state, strips transient toasts, preserves active drafts/events, and clears on ending', () => {
    const s = createInitialState({ cityName: '長安測試島', rng: () => 0.5 });
    s.year = 14;
    s.activeDraft = createDraftOffer(s, () => 0.25);
    s.activeToast = {
      id: 'toast_stale',
      eventId: 'disaster_wildfire_conflagration',
      title: '祝融走水',
      text: 'stale',
      summaryHint: 'stale',
      effect: 'wildfire',
      year: 14,
    };

    saveActiveRun(s);
    const loaded = loadActiveRun();
    expect(loaded).not.toBeNull();
    expect(loaded?.schemaVersion).toBe(ACTIVE_RUN_SCHEMA_VERSION);
    expect(loaded?.state.cityName).toBe('長安測試島');
    expect(loaded?.state.year).toBe(14);
    expect(loaded?.state.activeDraft?.options).toHaveLength(3);
    expect(loaded?.state.activeToast).toBeNull();

    // Corrupt JSON, outdated schema, invalid era/NaN stats, and invalid regime safely return null
    localStorage.setItem(ACTIVE_RUN_KEY, '{bad json');
    expect(loadActiveRun()).toBeNull();

    localStorage.setItem(
      ACTIVE_RUN_KEY,
      JSON.stringify({ schemaVersion: 1, savedAt: Date.now(), state: s }),
    );
    expect(loadActiveRun()).toBeNull();

    localStorage.setItem(
      ACTIVE_RUN_KEY,
      JSON.stringify({
        schemaVersion: ACTIVE_RUN_SCHEMA_VERSION,
        savedAt: Date.now(),
        state: { ...s, era: 2.5 },
      }),
    );
    expect(loadActiveRun()).toBeNull();

    localStorage.setItem(
      ACTIVE_RUN_KEY,
      JSON.stringify({
        schemaVersion: ACTIVE_RUN_SCHEMA_VERSION,
        savedAt: Date.now(),
        state: { ...s, regime: 'invalid_regime' },
      }),
    );
    expect(loadActiveRun()).toBeNull();

    // Saving a completed run automatically clears active run storage
    saveActiveRun(s);
    expect(loadActiveRun()).not.toBeNull();
    saveActiveRun({ ...s, completedEndingId: 'starship_ascension' });
    expect(loadActiveRun()).toBeNull();

    clearActiveRun();
    expect(loadActiveRun()).toBeNull();
  });

  it('covers all 17 regular wonders with reachable non-gate tech boosts, excludes starship_pad, and boosts tech on upgrade', () => {
    const regularWonders = WONDERS_CATALOG.filter((w) => w.id !== 'starship_pad');
    expect(regularWonders).toHaveLength(17);

    for (const w of regularWonders) {
      const chain = WONDER_EVOLUTION_CHAINS[w.id];
      expect(chain, `Missing evolution chain for wonder ${w.id}`).toBeDefined();
      for (const spec of [chain.stage2, chain.stage3]) {
        expect(spec.name.length).toBeGreaterThan(0);
        expect(spec.note.length).toBeGreaterThan(0);
        if (spec.boostTechNodeId) {
          const node = TECH_NODE_MAP[spec.boostTechNodeId];
          expect(node).toBeDefined();
          // Ensure no stage boosts a gate node already guaranteed unlocked at spec.minEra
          expect(
            node.advancesToEra !== undefined && node.advancesToEra <= spec.minEra,
            `Unreachable tech boost ${spec.boostTechNodeId} for ${w.id} at minEra ${spec.minEra}`,
          ).toBe(false);
        }
        for (const fId of spec.preferredFigureIds ?? []) {
          expect(FIGURE_MAP[fId], `Unknown figure ${fId} in ${w.id}`).toBeDefined();
        }
      }
    }

    // starship_pad must never be picked as upgradable
    const s = createInitialState({ rng: () => 0.5 });
    s.era = 5;
    s.year = 260;
    s.buildings.push({
      id: 'b_pad',
      kind: 'wonder',
      wonderId: 'starship_pad',
      name: '紙上星際發射台',
      eraBuilt: 4,
      gridX: 2,
      gridY: 2,
      builtYear: 220,
      popAnim: 1,
    });
    expect(findUpgradableWonder(s)).toBeNull();

    // davinci_wing upgrades 1 -> 2 -> 3 and boosts electricity_semiconductors & liquid_rocketry
    s.era = 4;
    s.buildings.push({
      id: 'b_wing',
      kind: 'wonder',
      wonderId: 'davinci_wing',
      name: '達文西飛翼工坊',
      eraBuilt: 3,
      gridX: 3,
      gridY: 3,
      builtYear: 120,
      builderName: '達文西',
      popAnim: 1,
    });
    const watt = addLiving(s, 'watt');
    const conf = addLiving(s, 'confucius');
    expect(pickBestWonderSuccessor('davinci_wing', [conf, watt], 2)?.uid).toBe(watt.uid);

    const up2 = upgradeWonderInPlace(s, 'b_wing', watt.name);
    expect(up2?.nextStage).toBe(2);
    expect(up2?.upgraded.name).toBe('蒸汽飛艇機庫');
    expect(s.techProgress.electricity_semiconductors).toBe(20);

    s.era = 5;
    const up3 = upgradeWonderInPlace(s, 'b_wing', '伊隆・馬斯克');
    expect(up3?.nextStage).toBe(3);
    expect(up3?.upgraded.name).toBe('軌道滑翔實驗港');
    expect(s.techProgress.liquid_rocketry).toBe(25);
  });

  it('computes Top-3 disaster risk profile excluding pre-minYear and giving 0% to cooled-down disasters', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.era = 1;
    s.year = 5;
    // Before minYear (16), no dynamic disasters are eligible yet
    expect(getCityDisasterRiskProfile(s, 3)).toHaveLength(0);

    s.era = 2;
    s.year = 30;
    s.buildings.push(
      { id: 'ws1', kind: 'workshop', name: '青銅鑄坊', eraBuilt: 2, gridX: 2, gridY: 2, builtYear: 10, popAnim: 1 },
      { id: 'ws2', kind: 'workshop', name: '青銅鑄坊2', eraBuilt: 2, gridX: 2, gridY: 3, builtYear: 12, popAnim: 1 },
    );
    addLiving(s, 'mozi');
    s.activePolicies.push({
      id: 'public_granary_ration',
      enactedYear: 10,
      enactedEra: 1,
      sourceTitle: 'test',
    });

    const top3 = getCityDisasterRiskProfile(s, 3);
    expect(top3).toHaveLength(3);
    expect(top3[0].probabilityPct).toBeGreaterThanOrEqual(top3[1].probabilityPct);
    const fire = top3.find((r) => r.def.id === 'wildfire_conflagration');
    expect(fire).toBeDefined();
    expect(fire?.livingHeroes).toContain('墨子');
    expect(fire?.activePolicies.length).toBeGreaterThanOrEqual(1);
    expect(fire?.reasons.some((r) => r.includes('工坊'))).toBe(true);

    // Cooled-down disaster gets 0% probability and sorts after off-cooldown disasters
    s.disasterCooldowns = { wildfire_conflagration: 15 };
    const afterCooldown = getCityDisasterRiskProfile(s, 10);
    const cooledFire = afterCooldown.find((r) => r.def.id === 'wildfire_conflagration');
    expect(cooledFire?.probabilityPct).toBe(0);
    expect(afterCooldown[0].cooldownYears).toBe(0);
  });

  it('requires Era 3+, high prosperity/stability, AND both living poet + poetic ethos/wonder for poetic_utopia', () => {
    // Era 2 must NOT accumulate poetryStreakYears even with Li Bai + high prosperity
    let s = createInitialState({ rng: () => 0.5 });
    s.era = 2;
    s.stats = { tech: 80, prosperity: 260, military: 40, stability: 80 };
    s.civTags = ['poetic'];
    addLiving(s, 'li_bai');
    s = tickYear(s, () => 0.99, { allowRegularEvents: false });
    expect(s.poetryStreakYears).toBe(0);

    // Era 3 without poetic ethos/wonder must NOT accumulate either
    s.era = 3;
    s.civTags = [];
    s = tickYear(s, () => 0.99, { allowRegularEvents: false });
    expect(s.poetryStreakYears).toBe(0);

    // Era 3 with BOTH living poet AND poetic ethos + prosperity >= 220 & stability >= 65 accumulates & offers ending at 25
    s.civTags = ['poetic'];
    s.stats.prosperity = 240;
    s.stats.stability = 75;
    s.poetryStreakYears = 24;
    s = tickYear(s, () => 0.99, { allowRegularEvents: false });
    expect(s.poetryStreakYears).toBe(25);
    expect(s.pendingEndingOffer?.endingId).toBe('poetic_utopia');
  });

  it('extracts dynamic disaster counts, hero rescues, and dual-scene quotes into EndingReviewReport', () => {
    const s = createInitialState({ rng: () => 0.5 });
    s.year = 88;
    s.logs.push(
      {
        id: 'l_d1',
        year: 40,
        era: 2,
        kind: 'chronicle',
        highlight: true,
        text: '🌩️ 祝融走水・城坊祝融災（已應變）：繁榮 -6、安定 -3',
      },
      {
        id: 'l_s1',
        year: 45,
        era: 2,
        kind: 'relation',
        text: '✨ 詩酒論帝：秦始皇「這仙酒喝了能長生不老嗎？」↔ 李白「不能，但能讓你感覺自己統治銀河！」',
      },
    );
    const ending = ENDINGS.find((e) => e.id === 'starship_ascension')!;
    const review = buildEndingReview(s, ending);
    expect(review.disasterCount).toBe(1);
    expect(review.heroRescueCount).toBe(1);
    expect(review.disasterHighlights).toHaveLength(1);
    expect(review.sceneHighlights).toHaveLength(1);
  });
});
