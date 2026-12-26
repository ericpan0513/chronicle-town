# 《紙上歪史》Chronicle Town v1 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first vertical web game (*《紙上歪史》*) featuring a retro pop-up storybook 7×7 isometric paper-craft island, 28 East/West historical figures with cross-era mismatch mechanics, dynamic lifespans with multi-generation Legacy Tag inheritance, a hybrid curated+emergent historical event engine, dual-slot Starting Legacies, and a shareable 900×1400 vertical chronicle war-report PNG generator.

**Architecture:** Clean separation into four layers inside `/home/antigravity/chronicle-town`: (1) `src/data/` static catalog of 5 eras, 28 figures, 18 curated events/wonders, 6 dynasty perks, and 6+ endings; (2) `src/engine/` pure TypeScript deterministic simulation engine with zero DOM/React dependencies and full Vitest coverage; (3) `src/renderer/` procedural Canvas 2D pop-up paper-craft isometric renderer and offscreen PNG chronicle poster generator + `src/audio/sfx.ts` Web Audio synthesizer; (4) `src/ui/` mobile-first portrait React UI with thumb-zone wax-seal drafting, parchment HUD, open chronicle log, inspector/codex drawers, and modals.

**Tech Stack:** Vite 6, React 19, TypeScript 5, HTML5 Canvas 2D, Web Audio API, Vitest, `vite-plugin-singlefile`.

**Spec:** `/home/antigravity/chronicle-town/docs/superpowers/specs/2026-12-25-chronicle-town-design.md`

## Global Constraints

- **Mobile-first portrait layout:** Designed for `375×667` to `430×932` vertical phones using `100dvh` + `env(safe-area-inset-top/bottom)`, `touch-action: manipulation`, `overscroll-behavior: none`, minimum `44×44px` touch targets in the bottom 35% thumb zone, and a centered `max-width: 440px` phone frame on desktop.
- **Zero-drag single-screen 7×7 island:** Entire 7×7 isometric paper-craft island must fit comfortably in the center ~52% viewport without panning or pinch-zooming; Canvas DPR capped at `Math.min(window.devicePixelRatio, 2)`.
- **Pure frontend offline-capable:** No backend, no auth, no external LLM calls, no heavy external image assets; all persistence via `LocalStorage` with resilient fallback.
- **Dual-layer Traditional Chinese tone:** All player-facing UI and copy in Traditional Chinese; casual speech bubbles use witty colloquial Taiwanese Mandarin, while major events, chronicle logs (`史載：...`), and ending cards use deadpan mock-chronicle prose.
- **Exact MVP content floors:** 28 East/West figures (all available from Run 1), 5 eras (`0/60/160/300/480` tech, `5/7/8/10/12` pop caps, `48/58/68/78/90` base lifespans), 18 curated events & bespoke on-map paper wonders, 6 dynasty perks + 1 thought-tablet starting slot, 6 multiple endings + Year 350 fallback.
- **Audio compliance:** Web Audio API synthesized paper/wax-seal/chime SFX unlocked on first user gesture with a persistent mute toggle.

## Review Focus

1. **Empty living population stall:** If all living figures die before the next recruit finishes charging, `tickYear` must immediately grant an emergency free draft (`時空裂縫空降奇人`) so the city never deadlocks at 0 population. (Pinned in Task 3)
2. **Draft pool exhaustion past 28 figures:** Once all 28 figures have appeared in a single run, `createDraftOffer` must cleanly recycle deceased figures as `二世` reincarnations and always return 3 valid choices without duplicates or crashing. (Pinned in Task 3)
3. **Corrupted or blocked `LocalStorage`:** Malformed JSON or throwing `window.localStorage` (private browsing) must cleanly fall back to default `MetaSave` without throwing during boot or save. (Pinned in Task 3)
4. **Opt-in hidden ending replay guard:** Declining a mid-run hidden ending offer (`革命永動機` / `詩酒烏托邦` / `永生帝國`) must resume play and mark that ending ID as dismissed for the rest of the run so it does not nag on every subsequent tick. (Pinned in Task 3)
5. **Modal & draft concurrency guard:** Triggering an era upgrade, major event, and wax-seal draft click in the same tick/frame must queue pending modals cleanly without overwriting `activeEvent` or consuming two draft charges from rapid double-taps. (Pinned in Task 3 & Task 5)

---

### Task 1: Project Scaffolding, Core Domain Types & MVP Data Catalog

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/styles/storybook.css`
- Create: `src/engine/types.ts`
- Create: `src/data/eras.ts`, `src/data/figures.ts`, `src/data/events.ts`, `src/data/legacies.ts`, `src/data/endings.ts`
- Test: `src/engine/__tests__/dataIntegrity.test.ts`

**Interfaces:**
- Consumes: none (root task)
- Produces:
  - `src/engine/types.ts`: `EraId` (`1 | 2 | 3 | 4 | 5`), `RegimeTag`, `CivTag`, `LegacyTagId`, `RelationType` (`'mentor' | 'ally' | 'rival'`), `CityStats` (`{ tech, prosperity, military, stability }`), `FigureDef`, `FigureInstance`, `BuildingInstance`, `Relation`, `CityMonument`, `EventDef`, `EventChoice`, `ActiveEventModal`, `DraftOffer`, `EndingDef`, `EndingOffer`, `LegacyPerkDef`, `LogEntry`, `CityState`, `MetaSave`, `RngFn` (`() => number`).
  - `src/data/eras.ts`: `ERAS: EraDef[]`, `REGIME_LABELS: Record<RegimeTag, string>`, `CIV_TAG_LABELS: Record<CivTag, string>`, `getEraDef(id: EraId): EraDef`.
  - `src/data/figures.ts`: `FIGURES: FigureDef[]` (exact 28 entries matching spec §6.5), `FIGURE_MAP: Record<string, FigureDef>`, `LEGACY_TAG_DEFS: Record<LegacyTagId, LegacyTagDef>`.
  - `src/data/events.ts`: `CURATED_EVENTS: EventDef[]` (exact 18 curated events/wonders), `EMERGENT_EVENTS: EventDef[]` (alt-history stat/tag variants), `STABILITY_CRISIS_EVENT: EventDef`, `WONDERS_CATALOG: WonderDef[]`.
  - `src/data/legacies.ts`: `DYNASTY_PERKS: LegacyPerkDef[]` (exact 6 perks with unlock checks).
  - `src/data/endings.ts`: `ENDINGS: EndingDef[]` (6 endings + Year 350 fallback `'chronicle_epilogue'`).

- [ ] **Step 1: Initialize project workspace and tooling**

Create `/home/antigravity/chronicle-town` with `package.json` (React 19, Vite 6, TypeScript 5, Vitest, `vite-plugin-singlefile`), `tsconfig.json`, `vite.config.ts` (dual build support: normal + `SINGLE_FILE=1` singlefile output), `index.html` (mobile viewport `width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover`, Traditional Chinese title `紙上歪史 — 歷史人物立體書小鎮`), and `git init`. Run `npm install`.

- [ ] **Step 2: Write the failing data integrity test**

Create `src/engine/__tests__/dataIntegrity.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { ERAS } from '../../data/eras';
import { FIGURES, FIGURE_MAP, LEGACY_TAG_DEFS } from '../../data/figures';
import { CURATED_EVENTS, EMERGENT_EVENTS, WONDERS_CATALOG } from '../../data/events';
import { DYNASTY_PERKS } from '../../data/legacies';
import { ENDINGS } from '../../data/endings';

describe('MVP Data Catalog Integrity', () => {
  it('defines exact 5 eras with spec thresholds, pop caps, and lifespans', () => {
    expect(ERAS.map((e) => [e.id, e.techThreshold, e.popCap, e.baseLifespan])).toEqual([
      [1, 0, 5, 48],
      [2, 60, 7, 58],
      [3, 160, 8, 68],
      [4, 300, 10, 78],
      [5, 480, 12, 90],
    ]);
  });

  it('defines 28 unique figures with valid eras, legacy tags, and bubbles', () => {
    expect(FIGURES).toHaveLength(28);
    expect(new Set(FIGURES.map((f) => f.id)).size).toBe(28);
    for (const f of FIGURES) {
      expect(f.nativeEra).toBeGreaterThanOrEqual(1);
      expect(f.nativeEra).toBeLessThanOrEqual(5);
      expect(LEGACY_TAG_DEFS[f.nativeTag]).toBeDefined();
      expect(f.casualBubbles.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('defines 18 curated events/wonders with valid actor/wonder refs and >=2 choices each', () => {
    expect(CURATED_EVENTS).toHaveLength(18);
    expect(WONDERS_CATALOG.length).toBeGreaterThanOrEqual(18);
    expect(EMERGENT_EVENTS.length).toBeGreaterThanOrEqual(4);
    for (const ev of [...CURATED_EVENTS, ...EMERGENT_EVENTS]) {
      expect(ev.choices.length).toBeGreaterThanOrEqual(2);
      for (const reqId of ev.requiredFigureIds ?? []) {
        expect(FIGURE_MAP[reqId]).toBeDefined();
      }
    }
  });

  it('defines 6 dynasty perks and 7 endings (6 core + year 350 fallback)', () => {
    expect(DYNASTY_PERKS).toHaveLength(6);
    expect(ENDINGS).toHaveLength(7);
    expect(ENDINGS.some((e) => e.id === 'chronicle_epilogue')).toBe(true);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run src/engine/__tests__/dataIntegrity.test.ts`
Expected: FAIL (modules not found).

- [ ] **Step 4: Implement `src/engine/types.ts` and all `src/data/*.ts` catalogs**

Define clean TypeScript types in `src/engine/types.ts` and author the complete Traditional Chinese content catalogs in `eras.ts`, `figures.ts` (all 28 figures with distinct visual archetypes, stats, `nativeTag`, downgraded inventions, and casual/chronicle copy), `events.ts` (18 iconic curated events including 安史之亂, 法國大革命, 赤壁智謀對決, 秦皇求仙煉丹, 史前獵鷹 0.1 號, 科學奇點大辯論, etc. + 4+ emergent templates + `STABILITY_CRISIS_EVENT`), `legacies.ts` (6 perks), and `endings.ts` (6 endings + `chronicle_epilogue`).

- [ ] **Step 5: Run test to verify it passes and commit**

Run: `npx vitest run src/engine/__tests__/dataIntegrity.test.ts`
Expected: PASS (4/4 tests green).

```bash
git add -A
git commit -m "feat: scaffold project, core types, and 28-figure MVP data catalog"
```

---

### Task 2: Character Systems — Cross-Era Mismatch, Lifespan/Legacy Relay & Relationship Graph

**Files:**
- Create: `src/engine/mismatch.ts`
- Create: `src/engine/lifespan.ts`
- Create: `src/engine/relations.ts`
- Test: `src/engine/__tests__/characterSystems.test.ts`

**Interfaces:**
- Consumes: `src/engine/types.ts`, `src/data/eras.ts`, `src/data/figures.ts`
- Produces:
  - `src/engine/mismatch.ts`:
    - `getEraGap(figure: FigureDef, cityEra: EraId): number`
    - `evaluateEraMismatch(inst: FigureInstance, city: CityState, rng: RngFn): { techMultiplier: number; triggerFriction: boolean; reverseShock: boolean; bubble?: string }`
  - `src/engine/lifespan.ts`:
    - `computeInitialLifespan(def: FigureDef, cityEra: EraId, perkLifespanBonus: number): number`
    - `advanceLifespans(state: CityState, rng: RngFn): { died: FigureInstance[]; inheritedLogs: LogEntry[] }`
  - `src/engine/relations.ts`:
    - `getRelation(relations: Relation[], aId: string, bId: string): Relation | undefined`
    - `findBestApprentice(state: CityState, masterId: string): FigureInstance | undefined`
    - `updateRelations(state: CityState, rng: RngFn): { newRelations: Relation[]; logs: LogEntry[] }`

- [ ] **Step 1: Write the failing unit tests for mismatch, lifespan relay, immortality, monuments, and relations**

Create `src/engine/__tests__/characterSystems.test.ts` testing:
1. Stone Age Musk (`nativeEra: 5`, `city.era: 1`) yields `eraGap === 4`, `techMultiplier === 1.45`, and triggers friction under low RNG roll; Qin Shi Huang in Era 5 yields `eraGap <= -2` and `reverseShock === true`.
2. Three-generation Legacy Tag relay: Musk (`nativeTag: 'starship_dream'`) mentors Da Vinci (`nativeTag: 'renaissance_mind'`) and dies → Da Vinci receives `inheritedTag: 'starship_dream'` (no monument created yet); Da Vinci later mentors Newton and dies → Newton inherits `'starship_dream'` (higher-era inherited lineage preserved).
3. Monument crystallization & cap-5 FIFO eviction: When a figure dies with no living apprentice, their tag enters `state.legacyMonuments`; adding a 6th monument evicts the oldest so `legacyMonuments.length === 5`.
4. Immortal figure (`immortal: true`) ages without dying even when `age > maxLifespan`.
5. Adjacent figures (`|x1-x2| + |y1-y2| <= 1`) with age gap ≥ 10 form `'mentor'` relation; conflicting personality tags form `'rival'`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/engine/__tests__/characterSystems.test.ts`
Expected: FAIL (modules not found).

- [ ] **Step 3: Implement `mismatch.ts`, `lifespan.ts`, and `relations.ts`**

- `mismatch.ts`: `eraGap >= 2` returns `techMultiplier: 1.45`, friction probability `Math.min(0.28, eraGap * 0.04 + (hasSuperstition ? 0.05 : 0) + (stability < 45 ? 0.05 : 0))`; `eraGap === 1` returns `1.15`; `eraGap <= -2` sets `reverseShock: true`.
- `lifespan.ts`: Medical figures (`medical` personality tag) add `+1` lifespan buffer per 15 years to living citizens (capped); `immortal: true` skips death; on death, resolve apprentice relay (`inheritedTag ?? nativeTag` → apprentice's `inheritedTag`), else append `CityMonument` and slice to latest 5.
- `relations.ts`: Scan living pairs with Manhattan distance ≤ 1; increment affinity/tension and promote to `'mentor'` (ageDiff ≥ 10), `'ally'`, or `'rival'` with pseudo-chronicle/casual log entries.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `npx vitest run src/engine/__tests__/characterSystems.test.ts`
Expected: PASS (all tests green).

```bash
git add src/engine/mismatch.ts src/engine/lifespan.ts src/engine/relations.ts src/engine/__tests__/characterSystems.test.ts
git commit -m "feat: add era mismatch, lifespan legacy relay, and relation graph engines"
```

---

### Task 3: Hybrid Event Engine, Gacha Draft, Simulation Loop & Resilient Meta Storage

**Files:**
- Create: `src/engine/gacha.ts`
- Create: `src/engine/events.ts`
- Create: `src/engine/simulation.ts`
- Create: `src/engine/storage.ts`
- Test: `src/engine/__tests__/simulation.test.ts`

**Interfaces:**
- Consumes: `src/engine/types.ts`, `src/data/*`, `src/engine/mismatch.ts`, `src/engine/lifespan.ts`, `src/engine/relations.ts`
- Produces:
  - `src/engine/gacha.ts`:
    - `createDraftOffer(state: CityState, rng: RngFn): DraftOffer`
    - `selectDraftFigure(state: CityState, figureId: string, rng: RngFn): CityState`
    - `skipDraft(state: CityState): CityState`
    - `rerollDraft(state: CityState, rng: RngFn): CityState`
  - `src/engine/events.ts`:
    - `checkAndTriggerEvents(state: CityState, rng: RngFn): ActiveEventModal | null`
    - `applyEventChoice(state: CityState, choiceId: string, rng: RngFn): CityState`
  - `src/engine/simulation.ts`:
    - `createInitialState(options?: { cityName?: string; startingTabletTag?: LegacyTagId | null; startingPerkId?: string | null; rng?: RngFn }): CityState`
    - `tickYear(state: CityState, rng?: RngFn): CityState`
    - `resolveEndingOffer(state: CityState, accept: boolean): CityState`
    - `openNextDraft(state: CityState, rng?: RngFn): CityState`
  - `src/engine/storage.ts`:
    - `loadMetaSave(): MetaSave`
    - `saveMetaSave(meta: MetaSave): void`
    - `recordRunToMeta(meta: MetaSave, state: CityState, endingId: string): MetaSave`

- [ ] **Step 1: Write failing tests covering core simulation + all 5 Review Focus edge cases**

Create `src/engine/__tests__/simulation.test.ts` testing:
1. Initial state starts in Era 1 with `draftCharges === 2`, starting campfire + thatched hut, and applies chosen `startingTabletTag` (to `legacyMonuments`) and `startingPerkId` (e.g., extra draft gives `draftCharges === 3`).
2. Curated combo trigger: placing `tang_xuanzong` + `an_lushan` with `stability < 65` triggers `an_lushan_rebellion`; placing `louis_xvi` + `robespierre` under `'monarchy'` + `stability < 50` triggers `french_revolution` and flips `regime` to `'republic'` on choice.
3. Emergent alt-history variant: under `'monarchy'` + `stability < 30` with a figure carrying `'enlightenment_revolution'` tag (even Napoleon/Marx, not Louis XVI), emergent revolution triggers with dynamic actor names; City Monuments contribute half weight to emergent/singularity tag checks.
4. **Review Focus #1 (Empty pop stall):** If all living figures die while `draftCharges === 0`, `tickYear` immediately sets `draftCharges >= 1` and logs emergency rift rescue.
5. **Review Focus #2 (Pool exhaustion past 28):** After all 28 `appearedFigureIds` are used and some have died, `createDraftOffer` returns 3 valid choices marked with `generation: 2` (`二世`).
6. **Review Focus #3 (Corrupted/throwing `LocalStorage`):** Invalid JSON or throwing storage getter returns clean default `MetaSave` without throwing.
7. **Review Focus #4 (Opt-in hidden ending dismiss):** Hitting 3 regime flips surfaces `pendingEndingOffer` (`revolution_perpetual`); calling `resolveEndingOffer(state, false)` clears the offer, records `dismissedEndings`, and subsequent `tickYear` calls do not re-open it.
8. **Review Focus #5 (Stability-0 crisis & modal queue):** First time `stability` reaches `0` opens `STABILITY_CRISIS_EVENT` instead of instant game over; second time ends in `dynasty_collapse`. Rapid double `openNextDraft` while `activeDraft !== null` is a no-op that does not burn a second charge.
9. Headless full-run sanity test: simulating 260 years with automated drafting & choice picking progresses through eras, constructs buildings/wonders, records chronicle logs, and reaches a valid ending without NaN stats or exceptions.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/engine/__tests__/simulation.test.ts`
Expected: FAIL (modules not found).

- [ ] **Step 3: Implement `gacha.ts`, `events.ts`, `simulation.ts`, and `storage.ts`**

- `gacha.ts`: Guard `state.activeDraft` against double open; filter alive figures out; prefer unappeared figures, fall back to deceased figures with incremented generation (`二世`) when < 3 remain; `skipDraft` adds `+15` prosperity/stability; `rerollDraft` costs 15 prosperity (or 0 if free-reroll perk charges remain).
- `events.ts`: Check curated combos first (checking living figures + `inheritedTag`), then emergent templates (living tag = weight 1.0, `legacyMonuments` = weight 0.5), respect per-event cooldown & `triggeredEvents` uniqueness for one-shot events; `applyEventChoice` updates stats, `regime`, `civTags`, `wonders`, `immortal` gamble on alchemy, and appends `史載：` crimson chronicle log.
- `simulation.ts`: `tickYear` advances `year += 1`, updates wander target coordinates on the 7×7 grid, accumulates 4-stat yields (applying `evaluateEraMismatch`, building bonuses, monument passives), advances `draftProgress` (granting a charge every ~16 years accelerated by prosperity), checks Era advancement (upgrading regular buildings & granting +1 free draft), calls `updateRelations`, `advanceLifespans`, empty-pop emergency draft check, Stability-0 crisis vs collapse check, `checkAndTriggerEvents` (queuing if another modal is active), and ending evaluation (opt-in `pendingEndingOffer` for hidden endings, immediate `completedEnding` for Starship Victory / Singularity / Collapse / Year 350).
- `storage.ts`: Wrap `localStorage.getItem/setItem` in `try/catch` with schema validation and version tag `'chronicle_town_meta_v1'`.

- [ ] **Step 4: Run full engine test suite and commit**

Run: `npx vitest run`
Expected: PASS (all engine & data suites green).

```bash
git add src/engine/ src/data/
git commit -m "feat: implement hybrid event engine, gacha draft, simulation loop, and resilient meta storage"
```

---

### Task 4: Retro Pop-Up Storybook Canvas 2D Isometric Renderer & Web Audio SFX

**Files:**
- Create: `src/renderer/isoMath.ts`
- Create: `src/renderer/paperPalette.ts`
- Create: `src/renderer/drawIsland.ts`
- Create: `src/renderer/drawBuildings.ts`
- Create: `src/renderer/drawStandee.ts`
- Create: `src/renderer/townCanvas.ts`
- Create: `src/renderer/chronicleCard.ts`
- Create: `src/audio/sfx.ts`
- Test: `src/renderer/__tests__/isoMath.test.ts`

**Interfaces:**
- Consumes: `src/engine/types.ts`, `src/data/eras.ts`, `src/data/figures.ts`, `src/data/events.ts`, `src/data/endings.ts`
- Produces:
  - `src/renderer/isoMath.ts`: `IsoViewport`, `computeIsoViewport(width: number, height: number, gridSize?: number): IsoViewport`, `gridToScreen(gx: number, gy: number, vp: IsoViewport): { x: number; y: number }`, `screenToGrid(sx: number, sy: number, vp: IsoViewport): { gx: number; gy: number } | null`, `hitTestEntity(sx: number, sy: number, state: CityState, vp: IsoViewport, animPos: Map<string, { x: number; y: number }>): { type: 'figure' | 'building' | 'monument'; id: string } | null`.
  - `src/renderer/townCanvas.ts`: `TownCanvasController` class (`mount(canvas, onInspect)`, `syncState(state)`, `destroy()`).
  - `src/renderer/chronicleCard.ts`: `renderChroniclePoster(state: CityState, ending: EndingDef): HTMLCanvasElement` (exact `900×1400` parchment poster) and `exportPosterBlob(canvas: HTMLCanvasElement): Promise<Blob | null>`.
  - `src/audio/sfx.ts`: `sfx` singleton (`unlock()`, `setMuted(muted: boolean)`, `isMuted(): boolean`, `playWaxSeal()`, `playPaperFlip()`, `playPopUp()`, `playCrisisBell()`, `playEraFanfare()`).

- [ ] **Step 1: Write failing unit tests for isometric projection & mobile touch hit-testing**

Create `src/renderer/__tests__/isoMath.test.ts` testing:
1. For both `375×340` (iPhone SE center stage) and `430×480` (Pro Max center stage), all 4 outer corners of the 7×7 grid (`(0,0)`, `(6,0)`, `(0,6)`, `(6,6)`) project strictly inside the canvas bounds with safe padding (`>= 12px`) so the entire island is visible with zero dragging.
2. `screenToGrid(gridToScreen(gx, gy))` round-trips cleanly for every tile `(gx, gy)` in `0..6`.
3. `hitTestEntity` prioritizes foreground (larger `gx + gy`) paper standees and respects a generous mobile touch radius (`>= 24px`).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/renderer/__tests__/isoMath.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement isometric math, paper-craft renderer modules, poster generator, and Web Audio SFX**

- `isoMath.ts`: Exact 2:1 isometric diamond fitting 7×7 grid inside any portrait canvas with bottom thickness allowance for layered cardstock edge.
- `paperPalette.ts`: Warm antique parchment colors, era ambient tint shifts (Stone Age sunny cream → Bronze golden ochre → Feudal twilight amber → Industrial sepia brass → Space indigo-gold), cached offscreen 256×256 procedural paper-grain canvas pattern and antique world-map compass rose + coastlines background.
- `drawIsland.ts`: Multi-layer cardboard/paper-edge isometric slab with cut creases, warm grass/stone tiles, dirt/cobble/paved paths upgrading by era, folded paper trees, central bonfire/plaza, and up to 5 carved edge legacy monuments.
- `drawBuildings.ts`: 5 era-tiered pop-up folded-paper generic buildings (thatched huts → bronze temples → pagoda/castles → brick steam factories → glass towers) with elastic pop-up scale animation on spawn, PLUS 18 distinct recognizable bespoke procedural paper-cutout Wonder silhouettes (wooden rocket-catapult, terracotta warriors, Colosseum, freedom plaza/guillotine, terracotta/steam engine, observatory, starship launchpad, etc.).
- `drawStandee.ts`: Iconic paper-cutout standee style matching the approved mockup — oval wooden base with drop shadow, crisp white die-cut paper outline, expressive chibi face & outfit tinted by figure `visualProfile`, signature headpieces/props (emperor beaded crown, black jacket + blueprint/tablet, poet wine gourd, Napoleon bicorne, Einstein wild hair, Da Vinci beret, etc.), aging hair whitening & slight tilt in final 15% of lifespan, subtle walking wobble, and non-overlapping rounded speech bubbles for casual Traditional Chinese quips.
- `townCanvas.ts`: `requestAnimationFrame` loop with DPR capped at `2`, smooth interpolation between tile coordinates, floating `+科技/+繁榮` paper confetti popups, and touch/pointer tap inspection.
- `chronicleCard.ts`: Draws `900×1400` antique parchment vertical poster with decorative inked double border, city title banner, red wax-seal ending stamp, key stats ribbon, 5 curated `史載：` milestone highlights, MVP figure & wonders showcase, and footer credit.
- `sfx.ts`: Pure Web Audio API synthesis (filtered noise burst for page flip, low resonant thud for wax seal, woody marimba pop for building pop-up, brass bell chime for era/crisis), zero external audio files.

- [ ] **Step 4: Run tests and verify TypeScript compilation**

Run: `npx vitest run`
Expected: PASS (all engine + renderer tests green).

```bash
git add src/renderer/ src/audio/
git commit -m "feat: add retro pop-up storybook Canvas 2D renderer, poster generator, and Web Audio SFX"
```

---

### Task 5: Mobile-First Storybook React UI, App Integration, Single-File Build & Live Mobile Verification

**Files:**
- Create: `src/styles/storybook.css`
- Create: `src/ui/TopHud.tsx`
- Create: `src/ui/BottomBook.tsx`
- Create: `src/ui/DraftModal.tsx`
- Create: `src/ui/EventModal.tsx`
- Create: `src/ui/InspectorSheet.tsx`
- Create: `src/ui/CodexDrawer.tsx`
- Create: `src/ui/StartOverlay.tsx`
- Create: `src/ui/EndingModal.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`

**Interfaces:**
- Consumes: all `src/engine/*`, `src/data/*`, `src/renderer/townCanvas.ts`, `src/renderer/chronicleCard.ts`, `src/audio/sfx.ts`
- Produces: complete interactive mobile web game mounted in `App.tsx`, built both as standard Vite `dist/` and single-file self-contained preview artifact.

- [ ] **Step 1: Craft mobile-first retro storybook CSS (`src/styles/storybook.css`)**

Define CSS custom properties for antique parchment, sepia ink, crimson wax seal (`#9e2a2b`), antique brass (`#b08948`), warm wood desk; enforce `height: 100dvh`, `padding-top: env(safe-area-inset-top)`, `padding-bottom: env(safe-area-inset-bottom)`, `touch-action: manipulation`, `overscroll-behavior: none`, `min-height: 44px` on all interactive buttons, tactile wax-seal press animation, paper card lift shadows, and desktop centered `440px` phone shell.

- [ ] **Step 2: Build the 8 React UI components and wire `src/App.tsx`**

- `TopHud.tsx` (~14% height): Parchment ribbon banner (`時代 · 第 X 年 · 政體標籤`) with slim era progress bar, 4 compact inked stat pills (`科技/繁榮/武力/安定`), population pill (`在世/上限`), mute toggle & quick rules popover.
- `BottomBook.tsx` (~34% height, thumb zone): Open vintage book chronicle showing latest 3–4 entries (red-ink `史載：` highlights, tap to expand full chronicle), prominent **red wax-seal 「招募」 button** with circular SVG charge ring + badge count + pulse when ready, brass speed toggles (`暫停/1x/2x/4x`), and slim bottom bookmark tabs (`小鎮/人物/遺產/圖鑑`).
- `DraftModal.tsx`: 3 vertical/compact swipe-or-tap paper standee cards showing silhouette badge, native era mismatch warning/hint (e.g. `超前 4 時代！降維加速`), 4 stats, `nativeTag`, casual quote, plus `跳過 (+15 繁榮/安定)` and `重骰` buttons.
- `EventModal.tsx`: Aged-paper edict modal showing `史載：` pseudo-chronicle narrative, involved figure avatars, and clear A/B choice buttons with concise preview hints (also handles opt-in hidden ending offer `"立即載入史冊"` vs `"繼續把歷史玩更歪"`).
- `InspectorSheet.tsx`: Slide-up parchment sheet when tapping any standee/building/monument on the island — shows age/lifespan bar (or `長生不老` badge), `nativeTag` + `inheritedTag`, active relations (`師父/徒弟/盟友/宿敵`), and current era-mismatch state.
- `CodexDrawer.tsx`: Tabbed slide-up drawer for `人物圖鑑 (X/28)`, `歪史與奇觀博物館 (X/18)`, and `開局遺產與天賦` progress.
- `StartOverlay.tsx`: Pop-up book cover title screen (`紙上歪史`) with city name input (with fun randomizer like `長安新鎮`/`新羅馬村`), **2-slot Starting Legacy picker** (1× 思想石碑 + 1× 王朝天賦), and large wax-seal `"翻開史冊（開始）"` button.
- `EndingModal.tsx`: Displays unlocked ending stamp, chronicle summary, live preview of the `900×1400` PNG poster rendered via `renderChroniclePoster`, one-tap `"分享戰報"` (`navigator.share` with fallback) & `"下載長圖"` buttons, and `"再寫一局歪史"` restart button.
- `App.tsx`: Drives timer (`1200ms / speed` per game year), auto-pauses when any modal/drawer is open, guards double-tap draft actions, unlocks Web Audio on first tap, persists `MetaSave` on unlock/ending.

- [ ] **Step 3: Run full Vitest suite and production + single-file builds**

Run:
```bash
npx vitest run
npm run build
SINGLE_FILE=1 npm run build
```
Expected: All tests PASS, zero TypeScript errors, `dist/index.html` cleanly generated.

- [ ] **Step 4: Live mobile portrait verification (390×844) in headless browser / Chrome DevTools**

Verify rendered mobile layout at `390×844`:
- Confirm zero console/runtime errors.
- Confirm StartOverlay → pick starting legacies → Start → Wax-seal 3-pick Draft → standees appear & animate on 7×7 paper island → tap standee opens InspectorSheet → advance speed triggers chronicle logs & major event modal → Ending poster renders cleanly.
- Copy the single-file interactive HTML build to the conversation artifact directory so the user can test-play immediately!

- [ ] **Step 5: Commit final MVP**

```bash
git add -A
git commit -m "feat: complete mobile-first retro pop-up storybook UI and v1 playable build"
```
