import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from './audio/sfx';
import { CIV_TAG_MAP } from './data/civTags';
import { DESTINY_EVENT_ID_SET } from './data/destinyEvents';
import { CIV_TAG_LABELS } from './data/eras';
import { POLICY_MAP } from './data/policies';
import { CIV_SCAR_MAP, getScarHealersInCity } from './data/scars';
import { applyEventChoice } from './engine/events';
import { cancelDraftWithRefund, rerollDraft, retireElderForDraft, selectDraftFigure, skipDraft } from './engine/gacha';
import {
  createInitialState,
  openNextDraft,
  resolveEndingOffer,
  tickYear,
} from './engine/simulation';
import {
  clearActiveRun,
  isPersistableEventId,
  loadActiveRun,
  loadMetaSave,
  recordRunToMeta,
  saveActiveRun,
  saveMetaSave,
  type SavedRunEnvelope,
} from './engine/storage';
import type {
  ActiveToastBanner,
  CityState,
  CivScarId,
  LegacyTagId,
  MetaSave,
  RunSeedId,
} from './engine/types';
import type { HitResult } from './renderer/isoMath';
import { TownCanvasController } from './renderer/townCanvas';
import { BottomBook, type BottomTab, type SpeedSetting } from './ui/BottomBook';
import { CodexDrawer } from './ui/CodexDrawer';
import { DraftModal } from './ui/DraftModal';
import { EndingModal } from './ui/EndingModal';
import { EventModal } from './ui/EventModal';
import { GovernanceModal, type GovernanceModalTab } from './ui/GovernanceModal';
import { InspectorSheet } from './ui/InspectorSheet';
import { ModalErrorBoundary } from './ui/ModalErrorBoundary';
import { StartOverlay } from './ui/StartOverlay';
import { TechTreeDrawer } from './ui/TechTreeDrawer';
import { TopHud } from './ui/TopHud';

const MIN_EVENT_REAL_MS = 9000;
const TOAST_DURATION_MS = 7000;
const SLOW_MO_DURATION_MS = 3500;

function getToastIcon(toast: ActiveToastBanner): string {
  if (toast.tone === 'era') return '';
  if (toast.tone === 'death') return '';
  if (toast.tone === 'citizen' || toast.tone === 'diplomacy') return '';
  if (toast.tone === 'gamble' || toast.title.startsWith('🎲')) return '';
  switch (toast.effect) {
    case 'quake':
      return '🌋 ';
    case 'wildfire':
      return '🔥 ';
    case 'monsoon':
      return '🌧️ ';
    case 'locust':
      return '🦗 ';
    case 'smog':
      return '🏭 ';
    case 'snow':
      return '❄️ ';
    case 'solar_storm':
      return '🧲 ';
    case 'drought':
      return '☀️ ';
    case 'plague':
      return '☠️ ';
    default:
      return '✨ ';
  }
}

export function App() {
  const [meta, setMeta] = useState<MetaSave>(() => loadMetaSave());
  const [savedRun, setSavedRun] = useState<SavedRunEnvelope | null>(() => loadActiveRun());
  const [started, setStarted] = useState(false);
  const [state, setState] = useState<CityState>(() => createInitialState());
  const [speed, setSpeed] = useState<SpeedSetting>(1);
  const [muted, setMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<BottomTab>('town');
  const [drawerMode, setDrawerMode] = useState<BottomTab | 'chronicle' | 'help' | null>(null);
  const [inspectTarget, setInspectTarget] = useState<HitResult | null>(null);
  const [inspectScarId, setInspectScarId] = useState<CivScarId | null>(null);
  const [governanceOpen, setGovernanceOpen] = useState(false);
  const [governanceInitialTab, setGovernanceInitialTab] =
    useState<GovernanceModalTab>('governance');
  const [visibleToast, setVisibleToast] = useState<ActiveToastBanner | null>(null);
  const [slowMoActive, setSlowMoActive] = useState(false);
  const [hasInspected, setHasInspected] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<TownCanvasController | null>(null);
  const stateRef = useRef(state);
  const startedRef = useRef(started);
  const metaMountedRef = useRef(false);
  const prevEraRef = useRef(state.era);
  const prevEventRef = useRef<string | null>(null);
  const prevToastIdRef = useRef<string | null>(null);
  const lastEventClosedAtRef = useRef<number>(0);
  const recordedEndingRef = useRef<string | null>(null);
  const toastTimerIdRef = useRef<string | null>(null);
  const toastRemainingMsRef = useRef<number>(TOAST_DURATION_MS);
  const slowMoTimerIdRef = useRef<string | null>(null);
  const slowMoRemainingMsRef = useRef<number>(SLOW_MO_DURATION_MS);

  stateRef.current = state;
  startedRef.current = started;

  // Persist meta updates cleanly in an effect (React StrictMode pure)
  useEffect(() => {
    if (!metaMountedRef.current) {
      metaMountedRef.current = true;
      return;
    }
    saveMetaSave(meta);
  }, [meta]);

  // Mount Canvas 2D Pop-Up Storybook renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = new TownCanvasController();
    controllerRef.current = ctrl;
    ctrl.mount(canvas, (hit) => {
      sfx.unlock();
      if (hit) {
        setHasInspected(true);
        if (hit.type !== 'figure') {
          sfx.playPaperFlip();
        }
        setInspectTarget(hit);
      } else {
        setInspectTarget(null);
      }
    });
    return () => {
      ctrl.destroy();
      controllerRef.current = null;
    };
  }, []);

  // Sync CityState & visibleToast into Canvas renderer
  useEffect(() => {
    controllerRef.current?.syncState(
      state,
      inspectTarget?.type === 'figure' ? inspectTarget.id : null,
      visibleToast,
    );
  }, [state, inspectTarget, visibleToast]);

  // Audio cues on era upgrade & major events + refresh breathing window on era advance
  useEffect(() => {
    if (state.era > prevEraRef.current) {
      sfx.playEraFanfare();
      lastEventClosedAtRef.current = Date.now();
      prevEraRef.current = state.era;
    }
    const currEvId = state.activeEvent?.eventId ?? null;
    if (currEvId && currEvId !== prevEventRef.current) {
      if (state.activeEvent?.isCrisis || state.activeEvent?.isNegative) sfx.playCrisisBell();
      else sfx.playPaperFlip();
    }
    prevEventRef.current = currEvId;
  }, [state.era, state.activeEvent]);

  // Persist meta progression when figures/wonders/events unlock or run finishes
  useEffect(() => {
    if (!started) return;
    if (state.completedEndingId && recordedEndingRef.current !== state.completedEndingId) {
      recordedEndingRef.current = state.completedEndingId;
      sfx.playEraFanfare();
      setMeta((prev) =>
        recordRunToMeta(prev, state, state.completedEndingId!, { persist: false }),
      );
      return;
    }

    // Live-sync codex sightings so players see unlocks immediately in CodexDrawer
    setMeta((prev) => {
      const seenFigs = new Set([...prev.seenFigureIds, ...state.appearedFigureIds]);
      const seenTags = new Set([
        ...prev.unlockedLegacyTags,
        ...state.figures.map((f) => f.nativeTag),
      ]);
      const seenEvents = new Set([
        ...prev.triggeredEventIds,
        ...state.triggeredEvents.filter(isPersistableEventId),
      ]);
      const prevDestinies = prev.unlockedDestinyIds ?? [];
      const seenDestinies = new Set([
        ...prevDestinies,
        ...state.triggeredEvents.filter((id) => DESTINY_EVENT_ID_SET.has(id)),
      ]);
      const seenWonders = new Set([...prev.builtWonderIds, ...state.wondersBuilt]);
      const highestEra = Math.max(prev.highestEra, state.era) as MetaSave['highestEra'];

      if (
        seenFigs.size === prev.seenFigureIds.length &&
        seenTags.size === prev.unlockedLegacyTags.length &&
        seenEvents.size === prev.triggeredEventIds.length &&
        seenDestinies.size === prevDestinies.length &&
        seenWonders.size === prev.builtWonderIds.length &&
        highestEra === prev.highestEra
      ) {
        return prev;
      }

      return {
        ...prev,
        highestEra,
        seenFigureIds: Array.from(seenFigs),
        unlockedLegacyTags: Array.from(seenTags),
        triggeredEventIds: Array.from(seenEvents),
        unlockedDestinyIds: Array.from(seenDestinies),
        builtWonderIds: Array.from(seenWonders),
      };
    });
  }, [
    started,
    state.appearedFigureIds,
    state.triggeredEvents,
    state.wondersBuilt,
    state.era,
    state.completedEndingId,
    state.figures,
    state,
  ]);

  const inspectedScar = inspectScarId
    ? (state.activeScars ?? []).find((s) => s.id === inspectScarId) ?? null
    : null;

  // Auto-pause simulation whenever a modal/drawer/inspector is active
  const isPaused =
    !started ||
    speed === 0 ||
    Boolean(state.activeDraft) ||
    Boolean(state.activeEvent) ||
    Boolean(state.pendingEndingOffer) ||
    Boolean(state.completedEndingId) ||
    Boolean(inspectTarget) ||
    Boolean(inspectedScar) ||
    governanceOpen ||
    Boolean(drawerMode);

  // Decoupled Effect 1: Ingest new toast without tearing down active countdown on subsequent ticks
  useEffect(() => {
    const incoming = state.activeToast;
    if (!incoming || incoming.id === prevToastIdRef.current) return;
    prevToastIdRef.current = incoming.id;
    toastTimerIdRef.current = incoming.id;
    toastRemainingMsRef.current = TOAST_DURATION_MS;
    lastEventClosedAtRef.current = Date.now();
    setVisibleToast(incoming);

    const isDisaster = Boolean(incoming.effect || incoming.tone === 'disaster');
    if (isDisaster) {
      slowMoTimerIdRef.current = incoming.id;
      slowMoRemainingMsRef.current = SLOW_MO_DURATION_MS;
      setSlowMoActive(true);
    }
    // Avoid duplicating SFX already fired by townCanvas (effect/heroRescue) or era fanfare
    if (!incoming.effect && !incoming.heroRescue && incoming.tone !== 'era') {
      sfx.playPopUp();
    }
  }, [state.activeToast]);

  // Decoupled Effect 2: Pause-aware countdown for visibleToast
  useEffect(() => {
    if (!visibleToast || isPaused) return;
    const toastId = visibleToast.id;
    const remaining = Math.max(200, toastRemainingMsRef.current);
    const start = Date.now();
    const timer = window.setTimeout(() => {
      if (toastTimerIdRef.current === toastId) {
        toastRemainingMsRef.current = 0;
      }
      setVisibleToast((cur) => (cur?.id === toastId ? null : cur));
    }, remaining);
    return () => {
      window.clearTimeout(timer);
      if (toastTimerIdRef.current === toastId) {
        toastRemainingMsRef.current = Math.max(
          0,
          toastRemainingMsRef.current - (Date.now() - start),
        );
      }
    };
  }, [visibleToast?.id, isPaused]);

  // Decoupled Effect 3: Pause-aware countdown for slowMoActive
  useEffect(() => {
    if (!slowMoActive || isPaused) return;
    const activeSlowMoId = slowMoTimerIdRef.current;
    const remaining = Math.max(150, slowMoRemainingMsRef.current);
    const start = Date.now();
    const timer = window.setTimeout(() => {
      if (slowMoTimerIdRef.current === activeSlowMoId) {
        slowMoRemainingMsRef.current = 0;
      }
      setSlowMoActive(false);
    }, remaining);
    return () => {
      window.clearTimeout(timer);
      if (slowMoTimerIdRef.current === activeSlowMoId) {
        slowMoRemainingMsRef.current = Math.max(
          0,
          slowMoRemainingMsRef.current - (Date.now() - start),
        );
      }
    };
  }, [slowMoActive, isPaused, visibleToast?.id]);

  // Mobile-friendly pacing (1x = 2000ms, 2x = 1050ms; disaster slow-mo slows BOTH speeds by 1.65x!)
  useEffect(() => {
    if (isPaused) return;
    const baseMs = speed === 1 ? 2000 : 1050;
    const intervalMs = slowMoActive ? Math.round(baseMs * 1.65) : baseMs;
    const id = window.setInterval(() => {
      const allowRegularEvents = Date.now() - lastEventClosedAtRef.current >= MIN_EVENT_REAL_MS;
      setState((prev) => tickYear(prev, Math.random, { allowRegularEvents }));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPaused, speed, slowMoActive]);

  // Auto-save active run on yearly tick, draft/event/ending transitions & mobile tab hide/close
  useEffect(() => {
    if (!started) return;
    if (state.completedEndingId) {
      clearActiveRun();
      setSavedRun(null);
      return;
    }
    saveActiveRun(state);
  }, [started, state]);

  useEffect(() => {
    const flushSave = () => {
      if (startedRef.current && !stateRef.current.completedEndingId) {
        saveActiveRun(stateRef.current);
      }
    };
    const onVisChange = () => {
      if (document.hidden) flushSave();
    };
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('pagehide', flushSave);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('pagehide', flushSave);
    };
  }, []);

  const handleResumeRun = useCallback(() => {
    if (!savedRun) return;
    sfx.unlock();
    sfx.playWaxSeal();
    recordedEndingRef.current = null;
    const restored: CityState = {
      ...savedRun.state,
      activeToast: null,
      activeInteraction: null,
    };
    prevEraRef.current = restored.era;
    prevEventRef.current = restored.activeEvent?.eventId ?? null;
    prevToastIdRef.current = null;
    lastEventClosedAtRef.current = Date.now();
    toastTimerIdRef.current = null;
    toastRemainingMsRef.current = TOAST_DURATION_MS;
    slowMoTimerIdRef.current = null;
    slowMoRemainingMsRef.current = SLOW_MO_DURATION_MS;
    setVisibleToast(null);
    setSlowMoActive(false);
    setHasInspected(false);
    setState(restored);
    setSpeed(1);
    setInspectTarget(null);
    setInspectScarId(null);
    setGovernanceOpen(false);
    setDrawerMode(null);
    setActiveTab('town');
    setStarted(true);
  }, [savedRun]);

  const handleStartNewRun = useCallback(
    (opts: {
      cityName: string;
      startingTabletTag: LegacyTagId | null;
      startingPerkId: string | null;
      runSeedId: RunSeedId;
    }) => {
      sfx.unlock();
      sfx.playWaxSeal();
      clearActiveRun();
      setSavedRun(null);
      recordedEndingRef.current = null;
      const fresh = createInitialState({
        ...opts,
        recentGenericEventIds: meta.recentEventIds ?? [],
      });
      prevEraRef.current = 1;
      prevEventRef.current = null;
      prevToastIdRef.current = null;
      lastEventClosedAtRef.current = 0;
      toastTimerIdRef.current = null;
      toastRemainingMsRef.current = TOAST_DURATION_MS;
      slowMoTimerIdRef.current = null;
      slowMoRemainingMsRef.current = SLOW_MO_DURATION_MS;
      setVisibleToast(null);
      setSlowMoActive(false);
      setHasInspected(false);
      setState(fresh);
      setSpeed(1);
      setInspectTarget(null);
      setInspectScarId(null);
      setGovernanceOpen(false);
      setDrawerMode(null);
      setActiveTab('town');
      setStarted(true);
    },
    [meta.recentEventIds],
  );

  const handlePressDraft = useCallback(() => {
    sfx.unlock();
    sfx.playWaxSeal();
    setState((prev) => openNextDraft(prev));
  }, []);

  const handleSelectFigure = useCallback((figureId: string) => {
    sfx.playPopUp();
    lastEventClosedAtRef.current = Date.now();
    setState((prev) => selectDraftFigure(prev, figureId, Math.random));
  }, []);

  const handleSkipDraft = useCallback(() => {
    sfx.playPaperFlip();
    lastEventClosedAtRef.current = Date.now();
    setState((prev) => skipDraft(prev));
  }, []);

  const handleRerollDraft = useCallback(() => {
    sfx.playPaperFlip();
    setState((prev) => rerollDraft(prev, Math.random));
  }, []);

  const handleCancelDraftRefund = useCallback(() => {
    sfx.playPaperFlip();
    lastEventClosedAtRef.current = Date.now();
    setState((prev) => cancelDraftWithRefund(prev));
  }, []);

  const handleRetireElder = useCallback(() => {
    sfx.playPaperFlip();
    setState((prev) => retireElderForDraft(prev));
  }, []);

  const handleChooseEvent = useCallback((choiceId: string) => {
    sfx.playWaxSeal();
    lastEventClosedAtRef.current = Date.now();
    setState((prev) => applyEventChoice(prev, choiceId, Math.random));
  }, []);

  const handleResolveEndingOffer = useCallback((accept: boolean) => {
    sfx.playPaperFlip();
    setState((prev) => resolveEndingOffer(prev, accept));
  }, []);

  const handleToggleMute = useCallback(() => {
    sfx.unlock();
    setMuted((prev) => {
      const next = !prev;
      sfx.setMuted(next);
      return next;
    });
  }, []);

  const handleSelectTab = useCallback((tab: BottomTab) => {
    sfx.unlock();
    sfx.playPaperFlip();
    setActiveTab(tab);
    if (tab === 'town') {
      setDrawerMode(null);
    } else {
      setDrawerMode(tab);
    }
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerMode(null);
    setActiveTab('town');
  }, []);

  const handleOpenGovernance = useCallback(() => {
    sfx.unlock();
    sfx.playPaperFlip();
    setGovernanceInitialTab('governance');
    setGovernanceOpen(true);
  }, []);

  const handleOpenCitizens = useCallback(() => {
    sfx.unlock();
    sfx.playPaperFlip();
    setGovernanceInitialTab('citizens');
    setGovernanceOpen(true);
  }, []);

  const activeScars = state.activeScars ?? [];
  const activePolicies = state.activePolicies ?? [];
  const hasOverlayBadges =
    activeScars.length > 0 ||
    state.civTags.length > 0 ||
    state.emptyTownYears > 0 ||
    state.leaderlessYears >= 15 ||
    ((state.regime === 'monarchy' || state.regime === 'feudal' || state.regime === 'divided') &&
      state.figures.some((f) => f.alive) &&
      state.leaderlessYears > 0);

  return (
    <main className="phone-shell">
      <TopHud
        state={state}
        muted={muted}
        onToggleMute={handleToggleMute}
        onOpenHelp={() => {
          sfx.unlock();
          sfx.playPaperFlip();
          setDrawerMode('help');
        }}
        onOpenTechTree={() => {
          sfx.unlock();
          sfx.playPaperFlip();
          setActiveTab('tech');
          setDrawerMode('tech');
        }}
        onOpenGovernance={handleOpenGovernance}
        onOpenCitizens={handleOpenCitizens}
        onOpenFigures={() => handleSelectTab('figures')}
      />

      <section className="stage-wrap" aria-label="紙藝等角小島舞台">
        <canvas ref={canvasRef} className="stage-canvas" />

        {visibleToast && (
          <button
            type="button"
            key={visibleToast.id}
            className={`disaster-toast-banner ${visibleToast.effect ?? ''} tone-${visibleToast.tone ?? 'disaster'}`}
            onClick={() => {
              toastRemainingMsRef.current = 0;
              slowMoRemainingMsRef.current = 0;
              setVisibleToast(null);
              setSlowMoActive(false);
            }}
            aria-label={`快報：${visibleToast.title}`}
          >
            <div className="disaster-toast-head">
              <span>
                {getToastIcon(visibleToast)}
                {visibleToast.title}
              </span>
              <span style={{ fontSize: 10.5, opacity: 0.78 }}>
                {slowMoActive ? '慢鏡中 · 點擊關閉' : '點擊關閉'}
              </span>
            </div>
            <div className="disaster-toast-text">{visibleToast.text}</div>
            <div className="disaster-toast-meta">
              <span>{visibleToast.summaryHint}</span>
              <span>第 {visibleToast.year} 年</span>
            </div>
            <div className="disaster-toast-progress">
              <div
                className="disaster-toast-progress-fill"
                style={{
                  animationDuration: `${TOAST_DURATION_MS}ms`,
                  animationPlayState: isPaused ? 'paused' : 'running',
                }}
              />
            </div>
          </button>
        )}

        {activePolicies.length > 0 && (
          <button
            type="button"
            className="policy-seal-pill"
            onClick={handleOpenGovernance}
            aria-label={`查看現行 ${activePolicies.length} 條本朝國策`}
          >
            <span>📜</span>
            <span>{activePolicies.map((p) => POLICY_MAP[p.id]?.icon ?? '⚖️').join('')}</span>
          </button>
        )}

        {hasOverlayBadges && (
          <div className="stage-tags-overlay">
            {activeScars.map((scar) => {
              const def = CIV_SCAR_MAP[scar.id];
              const healers = getScarHealersInCity(state, scar.id);
              return (
                <button
                  key={scar.id}
                  type="button"
                  className={`scar-pill ${healers.length > 0 ? 'healing' : ''}`}
                  onClick={() => {
                    sfx.unlock();
                    sfx.playPaperFlip();
                    setInspectScarId(scar.id);
                  }}
                >
                  {def.icon} {def.name} {scar.yearsLeft}年
                  {healers.length > 0 ? ' ⚡2×治癒' : ''}
                </button>
              );
            })}
            {state.emptyTownYears > 0 && (
              <span className="civ-tag-badge" style={{ borderColor: '#9e2a2b', color: '#741b1c' }}>
                {state.regime === 'anarchy_commune'
                  ? `🕊️ 公社自治苦撐第 ${state.emptyTownYears} 年（研發減緩）`
                  : state.legacyMonuments.length > 0
                    ? `🕯️ 空城停滯第 ${state.emptyTownYears} 年（靠遺碑微弱延續・安定流失）`
                    : `⚠️ 空城停擺第 ${state.emptyTownYears} 年（無人研發・安定流失，請招募！）`}
              </span>
            )}
            {state.emptyTownYears === 0 &&
              state.leaderlessYears > 0 &&
              (state.regime === 'monarchy' || state.regime === 'feudal' || state.regime === 'divided') && (
                <span className="civ-tag-badge" style={{ borderColor: '#b85c1b', color: '#7a380c' }}>
                  👑 王朝無主（缺君主，安定緩降・武力受限）
                </span>
              )}
            {state.emptyTownYears === 0 && state.leaderlessYears >= 15 && (
              <span className="civ-tag-badge" style={{ borderColor: '#3f7350', color: '#2b5438' }}>
                🕊️ 無君自治第 {state.leaderlessYears} 年
              </span>
            )}
            {state.civTags.map((tag) => {
              const tDef = CIV_TAG_MAP[tag];
              return (
                <button
                  key={tag}
                  type="button"
                  className="civ-tag-badge clickable"
                  onClick={handleOpenGovernance}
                >
                  {tDef?.icon ?? '✦'} {CIV_TAG_LABELS[tag]}
                </button>
              );
            })}
          </div>
        )}

        {state.activeInteraction?.isSparkClickable &&
          !state.activeInteraction.sparkClaimed &&
          !inspectTarget && (
            <button
              type="button"
              className="interaction-spark-pill"
              onClick={() => {
                sfx.unlock();
                sfx.playPopUp();
                setState((prev) => {
                  const sc = prev.activeInteraction;
                  if (!sc || sc.sparkClaimed) return prev;
                  return {
                    ...prev,
                    stats: {
                      ...prev.stats,
                      tech: Number((prev.stats.tech + 4).toFixed(1)),
                      prosperity: Number((prev.stats.prosperity + 4).toFixed(1)),
                    },
                    citizenMorale: Math.min(100, (prev.citizenMorale ?? 64) + 3),
                    activeInteraction: { ...sc, sparkClaimed: true },
                    nextUid: prev.nextUid + 1,
                    logs: [
                      ...prev.logs,
                      {
                        id: `log_${prev.nextUid}`,
                        year: prev.year,
                        era: prev.era,
                        kind: 'relation',
                        text: `✨ 靈感加碼！你順勢促成${sc.aName}×${sc.bName}的火花（科技 +4、繁榮 +4、民心 +3）！`,
                      },
                    ],
                  };
                });
              }}
            >
              ✨ {state.activeInteraction.aName}×{state.activeInteraction.bName} 靈感火花！點此加碼 +4科/繁
            </button>
          )}

        {!hasInspected && !inspectTarget && !state.activeInteraction?.isSparkClickable && (
          <div className="stage-hint-pill">
            點擊人物、市民、政體或百姓人數查看詳情
          </div>
        )}
      </section>

      <BottomBook
        state={state}
        speed={speed}
        activeTab={activeTab}
        onSelectSpeed={(s) => {
          sfx.unlock();
          sfx.playPaperFlip();
          setSpeed(s);
        }}
        onPressDraft={handlePressDraft}
        onSelectTab={handleSelectTab}
        onOpenChronicle={() => {
          sfx.unlock();
          sfx.playPaperFlip();
          setDrawerMode('chronicle');
        }}
      />

      {!started && (
        <StartOverlay
          meta={meta}
          savedRun={savedRun}
          onResume={handleResumeRun}
          onStart={handleStartNewRun}
        />
      )}

      <DraftModal
        state={state}
        meta={meta}
        onSelect={handleSelectFigure}
        onSkip={handleSkipDraft}
        onReroll={handleRerollDraft}
        onCancelRefund={handleCancelDraftRefund}
        onRetireElder={handleRetireElder}
      />

      <EventModal
        state={state}
        event={state.activeEvent}
        endingOffer={state.pendingEndingOffer}
        onChooseEvent={handleChooseEvent}
        onResolveEndingOffer={handleResolveEndingOffer}
      />

      {governanceOpen && (
        <ModalErrorBoundary onDismiss={() => setGovernanceOpen(false)}>
          <GovernanceModal
            state={state}
            open={governanceOpen}
            initialTab={governanceInitialTab}
            onClose={() => setGovernanceOpen(false)}
          />
        </ModalErrorBoundary>
      )}

      {inspectedScar && (() => {
        const scarDef = CIV_SCAR_MAP[inspectedScar.id];
        const healers = getScarHealersInCity(state, inspectedScar.id);
        return (
          <div className="modal-backdrop" onClick={() => setInspectScarId(null)}>
            <div
              className="parchment-modal scar-detail-modal"
              role="dialog"
              aria-label={`文明創傷：${scarDef.name}`}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="modal-title">
                <span>
                  {scarDef.icon} 文明創傷：{scarDef.name}
                </span>
                <span style={{ fontSize: 12, color: '#8f2222' }}>
                  剩餘 {inspectedScar.yearsLeft} 年
                </span>
              </h2>
              <p className="modal-subtitle">
                起因：{inspectedScar.sourceTitle}（第 {inspectedScar.startedYear} 年）
              </p>

              <div className="scar-detail-list">
                <div className="scar-detail-row penalty">
                  <strong>⚠️ 創傷減益</strong>
                  <span>{scarDef.penaltySummary}</span>
                </div>
                <div className="scar-detail-row upside">
                  <strong>✨ 逆境副產物</strong>
                  <span>{scarDef.upsideSummary}</span>
                </div>
                <div className={`scar-detail-row ${healers.length > 0 ? 'healing' : 'cure'}`}>
                  <strong>{healers.length > 0 ? '💚 加速治癒中（×2）' : '🩺 對症治癒方式'}</strong>
                  <span>
                    {healers.length > 0
                      ? `${healers.join('、')}正在對症調治，每年可多消退 1 年創傷！`
                      : scarDef.cureHint}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="primary-btn"
                onClick={() => setInspectScarId(null)}
              >
                明白了，繼續推演
              </button>
            </div>
          </div>
        );
      })()}

      <InspectorSheet
        state={state}
        target={inspectTarget}
        onClose={() => setInspectTarget(null)}
        onSelectFigure={(uid) => {
          sfx.playFocusPing();
          setInspectTarget({ type: 'figure', id: uid });
        }}
        onOpenCitizens={handleOpenCitizens}
      />

      {drawerMode === 'tech' && (
        <ModalErrorBoundary onDismiss={handleCloseDrawer}>
          <TechTreeDrawer state={state} onClose={handleCloseDrawer} />
        </ModalErrorBoundary>
      )}

      {drawerMode && drawerMode !== 'town' && drawerMode !== 'tech' && (
        <ModalErrorBoundary onDismiss={handleCloseDrawer}>
          <CodexDrawer
            mode={drawerMode}
            state={state}
            meta={meta}
            onInspectFigure={(uid) => setInspectTarget({ type: 'figure', id: uid })}
            onClose={handleCloseDrawer}
          />
        </ModalErrorBoundary>
      )}

      {started && state.completedEndingId && (
        <ModalErrorBoundary
          onDismiss={() => {
            clearActiveRun();
            setSavedRun(null);
            setStarted(false);
            setState(createInitialState());
          }}
        >
          <EndingModal
            state={state}
            onRestart={() => {
              sfx.playPaperFlip();
              clearActiveRun();
              setSavedRun(null);
              recordedEndingRef.current = null;
              prevEraRef.current = 1;
              prevEventRef.current = null;
              prevToastIdRef.current = null;
              toastTimerIdRef.current = null;
              toastRemainingMsRef.current = TOAST_DURATION_MS;
              slowMoTimerIdRef.current = null;
              slowMoRemainingMsRef.current = SLOW_MO_DURATION_MS;
              setVisibleToast(null);
              setSlowMoActive(false);
              setInspectTarget(null);
              setInspectScarId(null);
              setGovernanceOpen(false);
              setDrawerMode(null);
              setActiveTab('town');
              setStarted(false);
              setState(createInitialState());
            }}
          />
        </ModalErrorBoundary>
      )}
    </main>
  );
}
