import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from './audio/sfx';
import { CIV_TAG_LABELS } from './data/eras';
import { applyEventChoice } from './engine/events';
import { cancelDraftWithRefund, rerollDraft, selectDraftFigure, skipDraft } from './engine/gacha';
import {
  createInitialState,
  openNextDraft,
  resolveEndingOffer,
  tickYear,
} from './engine/simulation';
import {
  isPersistableEventId,
  loadMetaSave,
  recordRunToMeta,
  saveMetaSave,
} from './engine/storage';
import type { ActiveToastBanner, CityState, LegacyTagId, MetaSave } from './engine/types';
import type { HitResult } from './renderer/isoMath';
import { TownCanvasController } from './renderer/townCanvas';
import { BottomBook, type BottomTab, type SpeedSetting } from './ui/BottomBook';
import { CodexDrawer } from './ui/CodexDrawer';
import { DraftModal } from './ui/DraftModal';
import { EndingModal } from './ui/EndingModal';
import { EventModal } from './ui/EventModal';
import { InspectorSheet } from './ui/InspectorSheet';
import { StartOverlay } from './ui/StartOverlay';
import { TechTreeDrawer } from './ui/TechTreeDrawer';
import { TopHud } from './ui/TopHud';

const MIN_EVENT_REAL_MS = 10000;

export function App() {
  const [meta, setMeta] = useState<MetaSave>(() => loadMetaSave());
  const [started, setStarted] = useState(false);
  const [state, setState] = useState<CityState>(() => createInitialState());
  const [speed, setSpeed] = useState<SpeedSetting>(1);
  const [muted, setMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<BottomTab>('town');
  const [drawerMode, setDrawerMode] = useState<BottomTab | 'chronicle' | 'help' | null>(null);
  const [inspectTarget, setInspectTarget] = useState<HitResult | null>(null);
  const [visibleToast, setVisibleToast] = useState<ActiveToastBanner | null>(null);
  const [slowMoActive, setSlowMoActive] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<TownCanvasController | null>(null);
  const prevEraRef = useRef(state.era);
  const prevEventRef = useRef<string | null>(null);
  const prevToastIdRef = useRef<string | null>(null);
  const lastEventClosedAtRef = useRef<number>(0);
  const recordedEndingRef = useRef<string | null>(null);

  // Mount Canvas 2D Pop-Up Storybook renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = new TownCanvasController();
    controllerRef.current = ctrl;
    ctrl.mount(canvas, (hit) => {
      sfx.unlock();
      if (hit) {
        sfx.playPaperFlip();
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

  // Sync CityState into Canvas renderer
  useEffect(() => {
    controllerRef.current?.syncState(
      state,
      inspectTarget?.type === 'figure' ? inspectTarget.id : null,
    );
  }, [state, inspectTarget]);

  // Audio cues on era upgrade & major events + incremental MetaSave sync
  useEffect(() => {
    if (state.era > prevEraRef.current) {
      sfx.playEraFanfare();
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
      setMeta((prev) => recordRunToMeta(prev, state, state.completedEndingId!));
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
      const seenWonders = new Set([...prev.builtWonderIds, ...state.wondersBuilt]);
      const highestEra = Math.max(prev.highestEra, state.era) as MetaSave['highestEra'];

      if (
        seenFigs.size === prev.seenFigureIds.length &&
        seenTags.size === prev.unlockedLegacyTags.length &&
        seenEvents.size === prev.triggeredEventIds.length &&
        seenWonders.size === prev.builtWonderIds.length &&
        highestEra === prev.highestEra
      ) {
        return prev;
      }

      const nextMeta: MetaSave = {
        ...prev,
        highestEra,
        seenFigureIds: Array.from(seenFigs),
        unlockedLegacyTags: Array.from(seenTags),
        triggeredEventIds: Array.from(seenEvents),
        builtWonderIds: Array.from(seenWonders),
      };
      saveMetaSave(nextMeta);
      return nextMeta;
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

  // Watch non-blocking environmental disaster toasts -> show banner + 3s automatic 1x slow-mo
  useEffect(() => {
    const incoming = state.activeToast;
    if (!incoming || incoming.id === prevToastIdRef.current) return;
    prevToastIdRef.current = incoming.id;
    sfx.playCrisisBell();
    setVisibleToast(incoming);
    setSlowMoActive(true);
    const slowTimer = window.setTimeout(() => setSlowMoActive(false), 3000);
    const hideTimer = window.setTimeout(() => {
      setVisibleToast((cur) => (cur?.id === incoming.id ? null : cur));
    }, 5200);
    return () => {
      window.clearTimeout(slowTimer);
      window.clearTimeout(hideTimer);
    };
  }, [state.activeToast]);

  // Auto-pause simulation whenever a modal/drawer/inspector is active
  const isPaused =
    !started ||
    speed === 0 ||
    Boolean(state.activeDraft) ||
    Boolean(state.activeEvent) ||
    Boolean(state.pendingEndingOffer) ||
    Boolean(state.completedEndingId) ||
    Boolean(inspectTarget) ||
    Boolean(drawerMode);

  const effectiveSpeed = slowMoActive && speed > 1 ? 1 : speed;

  useEffect(() => {
    if (isPaused) return;
    const intervalMs = Math.round(900 / effectiveSpeed);
    const id = window.setInterval(() => {
      const allowRegularEvents = Date.now() - lastEventClosedAtRef.current >= MIN_EVENT_REAL_MS;
      setState((prev) => tickYear(prev, Math.random, { allowRegularEvents }));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPaused, effectiveSpeed]);

  const handleStartNewRun = useCallback(
    (opts: {
      cityName: string;
      startingTabletTag: LegacyTagId | null;
      startingPerkId: string | null;
    }) => {
      sfx.unlock();
      sfx.playWaxSeal();
      recordedEndingRef.current = null;
      const fresh = createInitialState(opts);
      prevEraRef.current = 1;
      prevEventRef.current = null;
      prevToastIdRef.current = null;
      lastEventClosedAtRef.current = 0;
      setVisibleToast(null);
      setSlowMoActive(false);
      setState(fresh);
      setSpeed(1);
      setInspectTarget(null);
      setDrawerMode(null);
      setActiveTab('town');
      setStarted(true);
    },
    [],
  );

  const handlePressDraft = useCallback(() => {
    sfx.unlock();
    sfx.playWaxSeal();
    setState((prev) => openNextDraft(prev));
  }, []);

  const handleSelectFigure = useCallback((figureId: string) => {
    sfx.playPopUp();
    setState((prev) => selectDraftFigure(prev, figureId, Math.random));
  }, []);

  const handleSkipDraft = useCallback(() => {
    sfx.playPaperFlip();
    setState((prev) => skipDraft(prev));
  }, []);

  const handleRerollDraft = useCallback(() => {
    sfx.playPaperFlip();
    setState((prev) => rerollDraft(prev, Math.random));
  }, []);

  const handleCancelDraftRefund = useCallback(() => {
    sfx.playPaperFlip();
    setState((prev) => cancelDraftWithRefund(prev));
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

  const stageFxClass =
    visibleToast?.effect === 'quake'
      ? 'toast-fx-quake'
      : visibleToast?.effect === 'snow'
        ? 'toast-fx-snow'
        : '';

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
      />

      <section className={`stage-wrap ${stageFxClass}`} aria-label="紙藝等角小島舞台">
        <canvas ref={canvasRef} className="stage-canvas" />

        {visibleToast && (
          <button
            type="button"
            className={`disaster-toast-banner ${visibleToast.effect ?? ''}`}
            onClick={() => {
              setVisibleToast(null);
              setSlowMoActive(false);
            }}
            aria-label={`天災快報：${visibleToast.title}`}
          >
            <div className="disaster-toast-head">
              <span>
                {visibleToast.effect === 'snow' ? '❄️' : '🌋'} {visibleToast.title}
              </span>
              <span style={{ fontSize: 10.5, opacity: 0.78 }}>
                {slowMoActive && speed > 1 ? '慢鏡中 · 點擊關閉' : '點擊關閉'}
              </span>
            </div>
            <div className="disaster-toast-text">{visibleToast.text}</div>
            <div className="disaster-toast-meta">
              <span>{visibleToast.summaryHint}</span>
              <span>第 {visibleToast.year} 年</span>
            </div>
          </button>
        )}

        {(state.civTags.length > 0 ||
          state.emptyTownYears > 0 ||
          state.leaderlessYears >= 10 ||
          ((state.regime === 'monarchy' || state.regime === 'feudal' || state.regime === 'divided') &&
            state.figures.some((f) => f.alive) &&
            state.leaderlessYears > 0)) && (
          <div className="stage-tags-overlay">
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
            {state.emptyTownYears === 0 && state.leaderlessYears >= 10 && (
              <span className="civ-tag-badge" style={{ borderColor: '#3f7350', color: '#2b5438' }}>
                🕊️ 無君自治第 {state.leaderlessYears} 年
              </span>
            )}
            {state.civTags.map((tag) => (
              <span key={tag} className="civ-tag-badge">
                ✦ {CIV_TAG_LABELS[tag]}
              </span>
            ))}
          </div>
        )}

        <div className="stage-hint-pill">
          點擊小島紙片人物或奇觀查看關係與遺產
        </div>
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

      {!started && <StartOverlay meta={meta} onStart={handleStartNewRun} />}

      <DraftModal
        state={state}
        onSelect={handleSelectFigure}
        onSkip={handleSkipDraft}
        onReroll={handleRerollDraft}
        onCancelRefund={handleCancelDraftRefund}
      />

      <EventModal
        event={state.activeEvent}
        endingOffer={state.pendingEndingOffer}
        onChooseEvent={handleChooseEvent}
        onResolveEndingOffer={handleResolveEndingOffer}
      />

      <InspectorSheet
        state={state}
        target={inspectTarget}
        onClose={() => setInspectTarget(null)}
      />

      {drawerMode === 'tech' && (
        <TechTreeDrawer state={state} onClose={handleCloseDrawer} />
      )}

      <CodexDrawer
        mode={drawerMode}
        state={state}
        meta={meta}
        onInspectFigure={(uid) => setInspectTarget({ type: 'figure', id: uid })}
        onClose={handleCloseDrawer}
      />

      {started && (
        <EndingModal
          state={state}
          onRestart={() => {
            sfx.playPaperFlip();
            setStarted(false);
            setState(createInitialState());
          }}
        />
      )}
    </main>
  );
}
