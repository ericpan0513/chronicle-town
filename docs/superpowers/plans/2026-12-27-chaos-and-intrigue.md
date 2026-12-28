# 《紙上歪史》v3.0 Implementation Plan — Chaos, Intrigue, Foreign Raids & Generational Wonder Relay

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task in TDD RED→GREEN order.

**Goal:** Transform 《紙上歪史》 into a high-variance, high-brutality emergent alt-history sandbox with liberated rival/betrayal dynamics, a generic transparent gamble engine, 10 brutal intrigue/corruption events, military-tested foreign raids with a `conquered_fall` ending, and 3-stage evolving legacy wonders with inherited-tag hybrid dialogue.

**Architecture:** Core chaos mechanics split cleanly into focused modules: `src/engine/relations.ts` (widened encounters & auto-heating resentment), `src/data/chaosEvents.ts` (10 intrigue/corruption + 2 generational relay/sabotage events), `src/engine/raids.ts` (era-scaled military raids), and `src/engine/relay.ts` (wonder evolution chains & hybrid apprentice dialogue). All probabilistic choices flow through one unified `gamble` resolver in `src/engine/events.ts`.

**Tech Stack:** TypeScript, React 19, Vite 6, HTML5 Canvas 2D, Vitest, `vite-plugin-singlefile`.

**Spec:** `/home/antigravity/chronicle-town/docs/superpowers/specs/2026-12-27-chaos-and-intrigue-design.md`

## Global Constraints
- Traditional Chinese (`zh-Hant`) copy everywhere.
- Strictly reuse existing 7 `CivScarId` and 6 `CivTag` values.
- Strict character sanity: Gandhi, Confucius, Laozi, Lincoln, Nightingale, Fleming, Shennong, Hua Tuo NEVER cast as poison/guillotine/sabotage instigators.
- Preserve `CURATED_EVENTS` (18) and `V2_EVENTS` (24) catalog lengths.
- Backwards-compatible defaults on new `CityState` (`lastRaidYear ?? 0`, `raidDefeats ?? 0`) and `BuildingInstance` (`relayStage ?? 1`, `relayHistory`).

## Review Focus
- **Gamble toast & death sync**: Deaths occurring inside `gamble` outcomes must trigger `crystallizeOrRelayLegacy`, clear `electedLeaderUid` if victim was elected, and surface a non-blocking `activeToast` summary so players immediately see the dice result.
- **Zero-survivor / 1-actor safety**: `killActorRole: 'random'` or `'both'` must never crash when `living.length === 0` or `actorUids.length < 2`.
- **Wonder sabotage cleanup**: Destroying a wonder via `destroyTargetWonder` must remove it from BOTH `state.buildings` AND `state.wondersBuilt`.
- **Foreign raid defeat & `conquered_fall` ending**: Must only trigger `conquered_fall` on an actual raid defeat (`raidDefeatDelta > 0`), never on a peaceful choice or victory.
- **No circular imports**: `src/engine/relay.ts` and `src/engine/raids.ts` only depend on `../data/*` and `./types`.

---

### Task 1: Liberate Relations Engine (`src/engine/relations.ts`)
- [ ] Write failing tests in `src/engine/__tests__/chaosAndRaids.test.ts` for `dist <= 3` encounter, city-wide conflicting-personality clash (`dist > 3`), auto-heating `rival` strength (`+8` / `+12`), and low-stability ally-to-rival betrayal (`stability < 45`).
- [ ] Run Vitest (RED), implement in `src/engine/relations.ts`, verify GREEN.

### Task 2: Generic Gamble Engine, Extended Event Gates & Brutal Guardrails
- [ ] Add `EventGambleOutcome`, extended `EventChoiceEffect` & `EventDef` fields, `BuildingInstance` relay fields, and `CityState` raid fields to `src/engine/types.ts`.
- [ ] Implement unified `gamble` resolver, `'both' | 'random'` kills, `setRelationType`, `activeTechBoost`, `raidDefeatDelta`, `upgradeWonderRelay`, `destroyTargetWonder`, `requireAnyRival`, `minStability`, `requireAgingRuler`, `requireWonder`, `requireUpgradableWonder`, `requireWorkshop`, scar cap `3`, `GLOBAL_EVENT_COOLDOWN_YEARS = 7` in `src/engine/events.ts`.
- [ ] Update `simulation.ts` (init `lastRaidYear: 0`, `raidDefeats: 0`, scar floor `0.38`, bankruptcy collapse when `stability <= 0 && prosperity < 40 && military < 25`) and `App.tsx` (`MIN_EVENT_REAL_MS = 7000`).
- [ ] Update `v2Expansion.test.ts` scar cap assertion (`2 → 3`) and verify TDD tests in `chaosAndRaids.test.ts`.

### Task 3: 10 High-Brutality Intrigue & Golden-Age Corruption Events + 2 Relay Events (`src/data/chaosEvents.ts`)
- [ ] Create `src/data/chaosEvents.ts` with all 10 brutal intrigue/corruption events + `legacy_wonder_relay` + `hostile_legacy_sabotage`.
- [ ] Register in `src/data/events.ts` (`ALL_TRACKED_EVENTS`) and `src/engine/events.ts` (`checkAndTriggerEvents` with `0.22` negative / `0.32` rival intrigue odds).
- [ ] Add actor-filter & trigger tests in `chaosAndRaids.test.ts` verifying Gandhi/Confucius exclusion and golden-age/tyrant triggers.

### Task 4: Foreign Raids System (`src/engine/raids.ts`) & `conquered_fall` Ending (`src/data/endings.ts`)
- [ ] Add `conquered_fall` ending to `src/data/endings.ts` (update `dataIntegrity.test.ts` count `8 → 9`).
- [ ] Create `src/engine/raids.ts` with 5 era enemies, dynamic military-ratio gamble choices, tribute & general counterattack options, and trigger cadence.
- [ ] Wire raid trigger into `simulation.ts` and `conquered_fall` check into `events.ts` / `simulation.ts`.
- [ ] Verify military ratio odds, random casualty on defeat, and `conquered_fall` trigger via TDD tests.

### Task 5: Generational Wonder Relay (`src/engine/relay.ts`), Hybrid Bubbles & Visual/Inspector Upgrades
- [ ] Create `src/engine/relay.ts` with 5 custom 3-stage evolution chains + universal fallback, `upgradeWonderInPlace`, `getWonderRelayMultiplier`, and `getHybridInheritedBubble`.
- [ ] Wire `getWonderRelayMultiplier` and 40% `getHybridInheritedBubble` into `simulation.ts`.
- [ ] Upgrade `drawBuildings.ts` (Stage 2 silver star + sparks, Stage 3 gold crown + `stone_rocket` → `starship_pad` visual evolution) and `InspectorSheet.tsx` (render Stage badge & `relayHistory` timeline).
- [ ] Verify relay stages, multiplier scaling, hybrid bubbles, and sabotage wonder deletion via TDD tests.

### Task 6: Verification, Whole-Branch Code Review, Artifact Sync & GitHub Pages Deploy
- [ ] Run `npm test && npm run build && npm run build:single`.
- [ ] Dispatch fresh whole-branch reviewer subagent; fix any Critical/Important findings.
- [ ] Sync `dist-single/index.html` → `chronicle_town_v1.html`, commit, push to `origin main`, watch `gh run watch --exit-status`.
