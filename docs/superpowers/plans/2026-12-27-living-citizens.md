# Living Citizens, 9×9 Island, Civic Elections & Calm Pace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the floating paper island to `9×9`, add evolving offscreen-cached ordinary pixel citizens with lightweight population vitality feedback, implement civic elections with an elected-leader aura, add grassroots citizen sparks and bottom-up petition/strike events, and slow game pace to `1.8s/year` with a simplified `⏸ / 1x / 2x` speed bar.

**Architecture:** Engine-level civic state (`citizenPop`, `electedLeaderUid`, `lastElectionYear`, `lastCitizenSparkYear`) lives in `src/engine/citizens.ts` and integrates cleanly into `simulation.ts`, `governance.ts`, `events.ts`, and `techTree.ts`. Visual ordinary citizens (`20×28`, 5 eras × 4 roles × contextual overlays) are rasterized once via `getCachedPixelSprite` in `src/renderer/pixelCitizens.ts` and simulated purely inside `TownCanvasController` at 60fps with zero per-frame React re-renders.

**Tech Stack:** TypeScript, React 19, Vite 6, HTML5 Canvas 2D (`PixelCanvas`), Vitest, `vite-plugin-singlefile`.

**Spec:** `/home/antigravity/chronicle-town/docs/superpowers/specs/2026-12-27-living-citizens-design.md`

## Global Constraints
- Traditional Chinese (`zh-Hant`) copy throughout UI, events, street bubbles, and chronicle logs.
- Mobile-first vertical viewport (`390×844`): entire `9×9` island fits cleanly in one screen with zero mandatory scrolling and no extra HUD row bloat.
- Strictly reuse existing `CivScarId` (`war_ravaged`, `plague_shadow`, `volcanic_winter`, `quake_ruins`, `factional_paranoia`), `CivTag` (`martial`, `enlightened`, `decadent`, `superstitious`, `visionary`, `poetic`), and `PolicyId` values—do NOT invent new catalog IDs.
- All pixel sprites use `getCachedPixelSprite` with `ctx.imageSmoothingEnabled = false`.
- Ordinary citizens are NOT clickable inspect targets (priority stays: historical figures → buildings/wonders → legacy tablets).
- Backwards-compatible defaults on `CityState` fields (`citizenPop ?? 120`, `electedLeaderUid ?? null`, `lastElectionYear ?? 0`, `lastCitizenSparkYear ?? 0`).

## Review Focus
- **Legacy/partial `CityState` objects** (e.g., tests or old saves missing `citizenPop` / `electedLeaderUid`): helpers must safely default without `NaN` propagation.
- **Election during `divided` or right after another event**: must NEVER fire while `regime === 'divided'` or when `allowRegularEvents === false` or `eventCooldowns['__global'] > 4`.
- **Coup / revolution / civil war invalidating an elected leader**: `electedLeaderUid` must clear when `regime` flips via `forced_imperial_coup`, `strongman_restoration_crisis` (crown), `french_revolution`, `an_lushan_rebellion`, or any `setRegime: 'divided'`.
- **0-ruler `anarchy_commune` election**: must allow 2 non-ruler civic candidates (e.g., `confucius` vs `marx`) without breaking `leaderlessYears` tracking.
- **`9×9` hit-testing & boundary safety**: figures, buildings, and monuments at coordinates `0..8` and `(0.35 + i * 1.15, 8.25)` must project inside the viewport and pass hit tests without out-of-bounds clamping errors.

---

### Task 1: Expand Paper Island to `9×9` & Proportional Isometric Scaling

**Files:**
- Modify: `src/engine/types.ts` (export `GRID_SIZE = 9`, `GRID_CENTER = 4`)
- Modify: `src/renderer/isoMath.ts` (default `gridSize = GRID_SIZE`, dynamic monument row `vp.gridSize - 0.75`)
- Modify: `src/renderer/drawIsland.ts` (center crossroad at `Math.floor(n / 2)`, perimeter trees/bushes & monuments anchored to `n - 1` / `n - 0.75`)
- Modify: `src/renderer/drawBuildings.ts` & `src/renderer/drawStandee.ts` (apply `scale = clamp(0.78, 1.0, vp.tileW / 46)` so `9×9` mobile view stays crisp & uncluttered)
- Modify: `src/renderer/townCanvas.ts` (`GRID_SIZE`)
- Modify: `src/engine/simulation.ts` (campfire `(4,4)`, starter house `(3,3)`, movement `0..GRID_SIZE-1`, `maxBuildings = 6 + state.era * 4`)
- Modify: `src/engine/events.ts` (`findFreeBuildTile` loops `0..GRID_SIZE-1`)
- Modify: `src/engine/gacha.ts` (spawn tile loops `0..GRID_SIZE-1`)
- Test: `src/renderer/__tests__/isoMath.test.ts`

**Interfaces:**
- Produces: `export const GRID_SIZE = 9; export const GRID_CENTER = 4;` in `src/engine/types.ts`.

- [ ] **Step 1: Add `9×9` viewport, monument hit-test, and boundary tests in `src/renderer/__tests__/isoMath.test.ts`**
  - Verify `computeIsoViewport(390, 420)` defaults to `gridSize === 9`, projects all corners `(0,0)`, `(8,0)`, `(0,8)`, `(8,8)` inside `[0, width] × [0, height]`, and `hitTestEntity` hits a legacy monument at `(0.35, 8.25)` on `9×9`.
- [ ] **Step 2: Run test to verify failure**
  - Run: `npx vitest run src/renderer/__tests__/isoMath.test.ts`
- [ ] **Step 3: Implement `GRID_SIZE = 9` / `GRID_CENTER = 4` across engine & renderer files plus proportional sprite scale**
- [ ] **Step 4: Run full test suite to ensure no regressions**
  - Run: `npm test` (Expected: all existing tests pass + new `9×9` tests pass)

---

### Task 2: Citizen Population, Vitality Multiplier & Elected Leader Aura

**Files:**
- Create: `src/engine/citizens.ts`
- Modify: `src/engine/types.ts` (add `citizenPop`, `electedLeaderUid`, `lastElectionYear`, `lastCitizenSparkYear` to `CityState`; add `citizenPopDelta`, `setElectedLeaderRole`, `clearElectedLeader` to `EventChoiceEffect`; add `citizenVitalityMult` & `hasElectedLeader` to `GovernanceSummary`)
- Modify: `src/engine/governance.ts` (include living `electedLeaderUid` aura: `+0.25` stability/yr, `+0.08` techTreeSpeedDelta, `+0.06` prosperityDelta; compute `citizenVitalityMult` via `getCitizenVitalityMultiplier(state)`)
- Modify: `src/engine/techTree.ts` (apply `citizenVitalityMult` gently to `speedMultiplier`, clamped `[0.35, 3.0]`)
- Modify: `src/engine/simulation.ts` (initialize new fields in `createInitialState`, advance `citizenPop` yearly via `advanceCitizenPopulation`, clear `electedLeaderUid` when leader dies, apply `citizenVitalityMult` to prosperity gain)
- Test: `src/engine/__tests__/citizens.test.ts`

**Interfaces:**
- Produces in `src/engine/citizens.ts`:
  - `export function formatCitizenPop(pop: number): string`
  - `export function getCitizenVitalityMultiplier(state: CityState): number` (clamped `[0.85, 1.15]`, safe when `citizenPop` is undefined)
  - `export function getCitizenMoraleStatus(state: CityState): { label: string; tone: 'good' | 'neutral' | 'warn' }`
  - `export function getTargetVisibleCitizens(state: CityState): number` (clamped `[6, 22]`)
  - `export function advanceCitizenPopulation(state: CityState): number` (returns next `citizenPop`, floor `40`, drains under `stability < 35` or `war_ravaged`/`plague_shadow`/`volcanic_winter`/`quake_ruins`)

- [ ] **Step 1: Write unit tests in `src/engine/__tests__/citizens.test.ts`**
  - Test growth under healthy stability & housing, drain under `plague_shadow` / `war_ravaged` with floor `40`, vitality multiplier bounds `[0.85, 1.15]`, default handling when `citizenPop` is undefined, and elected-leader aura boosting governance modifiers & clearing on death.
- [ ] **Step 2: Run test to verify failure**
  - Run: `npx vitest run src/engine/__tests__/citizens.test.ts`
- [ ] **Step 3: Implement `src/engine/citizens.ts` and integrate into `types.ts`, `governance.ts`, `techTree.ts`, `simulation.ts`**
- [ ] **Step 4: Run tests to verify pass**
  - Run: `npm test`

---

### Task 3: Civic Election System (`CITY_ELECTION_EVENT`, Vote Tally & Coup Invalidation)

**Files:**
- Modify: `src/engine/citizens.ts` (add candidate selection, vote tallying, and election modal builder)
- Modify: `src/data/events.ts` (define `CITY_ELECTION_EVENT` and include in `ALL_TRACKED_EVENTS`)
- Modify: `src/engine/events.ts` (handle `setElectedLeaderRole`, `clearElectedLeader`, `citizenPopDelta`, `lastElectionYear` + `__global = 6` cooldown on election resolution, autocrat runner-up rival log, and automatic `electedLeaderUid = null` invalidation on coups / revolutions / `divided` splits)
- Modify: `src/engine/simulation.ts` (trigger election check in `tickYear` respecting `allowRegularEvents` & `__global <= 4` & `regime !== 'divided'` & 22y/10y cadence)
- Test: `src/engine/__tests__/citizens.test.ts`

**Interfaces:**
- Produces in `src/engine/citizens.ts`:
  - `export interface ElectionTally { winner: FigureInstance; runnerUp: FigureInstance; winnerPct: number; runnerUpPct: number; reasonText: string }`
  - `export function selectElectionCandidates(state: CityState): [FigureInstance, FigureInstance] | null`
  - `export function computeElectionTally(state: CityState, candA: FigureInstance, candB: FigureInstance): ElectionTally`
  - `export function canTriggerCityElection(state: CityState, allowRegularEvents: boolean): boolean`

- [ ] **Step 1: Add election unit tests to `src/engine/__tests__/citizens.test.ts`**
  - Test candidate eligibility across `monarchy` (requires 2 rulers), `anarchy_commune` (0 rulers + 2 non-rulers like `confucius` & `marx`, preserving `leaderlessYears`), `technocracy` (`einstein` vs `turing`), and `divided` (blocked).
  - Test `martial` ethos leaning toward military candidate vs `enlightened` leaning toward tech/philosopher candidate, vote % clamped `[32, 68]`.
  - Test all 3 choices (accept winner -> sets `electedLeaderUid` + autocrat runner-up rival tension; override to runner-up -> stability -10; autocracy cancel -> clears leader + pop drop).
  - Test global cooldown gate (`__global > 4` or `allowRegularEvents === false` blocks trigger; resolving sets `__global = 6` & `lastElectionYear = state.year`).
  - Test coup / `divided` invalidation clears `electedLeaderUid`.
- [ ] **Step 2: Run test to verify failure**
  - Run: `npx vitest run src/engine/__tests__/citizens.test.ts`
- [ ] **Step 3: Implement election candidate/tally logic, `CITY_ELECTION_EVENT`, `events.ts` resolution/invalidation hooks, and `simulation.ts` trigger**
- [ ] **Step 4: Run tests to verify pass**
  - Run: `npm test`

---

### Task 4: Grassroots Spontaneous Sparks & Bottom-Up Citizen Petition/Strike Events

**Files:**
- Modify: `src/engine/citizens.ts` (add `maybeTriggerCitizenSpark(state, rng)`)
- Modify: `src/data/events.ts` (add `citizen_petition_reform` to `EMERGENT_EVENTS` and `citizen_general_strike` to `NEGATIVE_EVENTS`, adding optional `minCitizenPop?: number` support on `EventDef`)
- Modify: `src/engine/types.ts` (add `minCitizenPop?: number` to `EventDef`)
- Modify: `src/engine/events.ts` (check `ev.minCitizenPop` in `findActorsForEvent`)
- Modify: `src/engine/simulation.ts` (invoke `maybeTriggerCitizenSpark` inside `tickYear`)
- Test: `src/engine/__tests__/citizens.test.ts`

**Interfaces:**
- Produces in `src/engine/citizens.ts`:
  - `export function maybeTriggerCitizenSpark(state: CityState, rng: RngFn): boolean` (6-year cooldown via `lastCitizenSparkYear`; triggers 1 of 3 non-blocking sparks: `+7%` active tech node progress, autonomous `housing` build by `城中百姓` + `citizenPop += 25`, or `draftProgress += 20` / free draft charge).

- [ ] **Step 1: Add unit tests for all 3 grassroots sparks (cooldown + effect) and both `citizen_petition_reform` / `citizen_general_strike` events in `src/engine/__tests__/citizens.test.ts`**
- [ ] **Step 2: Run test to verify failure**
  - Run: `npx vitest run src/engine/__tests__/citizens.test.ts`
- [ ] **Step 3: Implement `maybeTriggerCitizenSpark`, `minCitizenPop` check, and the 2 bottom-up citizen events**
- [ ] **Step 4: Run full test suite**
  - Run: `npm test`

---

### Task 5: Offscreen-Cached Evolving Pixel Citizens (`20×28`), Street Micro-Sim & Elected Crown Badge

**Files:**
- Create: `src/renderer/pixelCitizens.ts` (offscreen-cached `20×28` sprites for 5 eras × 4 roles `folk | worker | scholar | militia` × 2 walk frames × contextual overlays: `plague_shadow` beak/medical mask, `poetic` fan, `superstitious` incense)
- Modify: `src/renderer/townCanvas.ts` (Canvas-side lightweight `CitizenAgent[]` pool synced to `getTargetVisibleCitizens(state)`, strolling crossroads/buildings, pausing near speaking legends to "listen in", depth-sorted with buildings & legends, max 1 ambient street reaction bubble avoiding legend bubbles by 72px)
- Modify: `src/renderer/drawStandee.ts` (render golden `★` elected-leader badge on the standee name pill & tiny golden pixel star crown above head when `isElectedLeader`)
- Modify: `src/renderer/townCanvas.ts` (pass `isElectedLeader = fig.uid === state.electedLeaderUid` into `drawPaperStandee`)

**Interfaces:**
- Produces in `src/renderer/pixelCitizens.ts`:
  - `export type CitizenRole = 'folk' | 'worker' | 'scholar' | 'militia';`
  - `export function getCitizenSprite(opts: { era: EraId; role: CitizenRole; variant: number; frame: 0 | 1; masked: boolean; poetic: boolean; superstitious: boolean }): HTMLCanvasElement`
  - `export function pickCitizenStreetBubble(state: CityState, rng?: () => number): string`

- [ ] **Step 1: Implement `src/renderer/pixelCitizens.ts` with offscreen-cached `20×28` era/role/overlay sprites and Traditional Chinese contextual street quips**
- [ ] **Step 2: Integrate `CitizenAgent` micro-simulation, depth-interleaved drawing, and non-overlapping ambient bubble into `src/renderer/townCanvas.ts`**
- [ ] **Step 3: Add `★` elected-leader badge to `drawPaperStandee` in `src/renderer/drawStandee.ts`**
- [ ] **Step 4: Run `npx tsc -b` to verify zero TypeScript errors**

---

### Task 6: UI Integration (`TopHud`, `GovernanceModal`, `InspectorSheet`), Calm Pace Rebalance & Full Verification

**Files:**
- Modify: `src/ui/BottomBook.tsx` (`SpeedSetting = 0 | 1 | 2`, buttons `⏸ 暫停` / `▶ 1x 悠閒` / `⏩ 2x 加速`)
- Modify: `src/App.tsx` (base tick `1800 / effectiveSpeed`, `MIN_EVENT_REAL_MS = 10000`)
- Modify: `src/ui/TopHud.tsx` (compact `👥 {formatCitizenPop(state.citizenPop)}` indicator inside existing header ribbon, zero extra row!)
- Modify: `src/ui/GovernanceModal.tsx` (add compact 「🏘️ 市井民情與民選領袖」 card showing `citizenPop`, vitality multiplier, morale status, and current elected leader + mandate aura)
- Modify: `src/ui/InspectorSheet.tsx` (show `🏅 現任民選領袖（安定 +0.25/年 · 研發 +8% · 繁榮 +6%）` badge when inspecting the elected figure)
- Modify: `src/styles/storybook.css` (minimal styling for compact population pill & elected badge)

- [ ] **Step 1: Update `BottomBook.tsx` & `App.tsx` for calm `1800ms/year` pacing and `0 | 1 | 2` speed controls**
- [ ] **Step 2: Add compact citizen/elected-leader UI to `TopHud.tsx`, `GovernanceModal.tsx`, `InspectorSheet.tsx`, and `storybook.css`**
- [ ] **Step 3: Run full test suite + dual production builds**
  - Run: `npm test && npm run build && npm run build:single`
  - Expected: all tests pass (0 failures), zero TypeScript/Vite errors.
- [ ] **Step 4: Sync standalone HTML artifact, commit, push to `origin main`, and watch GitHub Actions Pages deploy**
  - Verify `gh run watch "$RUN_ID" --exit-status` exits with code 0.
