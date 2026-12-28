import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from './audio/sfx';
import { CIV_TAG_MAP } from './data/civTags';
import { CIV_TAG_LABELS } from './data/eras';
import { POLICY_MAP } from './data/policies';
import { CIV_SCAR_MAP, getScarHealersInCity } from './data/scars';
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
import type { ActiveToastBanner, CityState, CivScarId, LegacyTagId, MetaSave } from './engine/types';
import type { HitResult } from './renderer/isoMath';
import { TownCanvasController } from './renderer/townCanvas';
import { BottomBook, type BottomTab, type SpeedSetting } from './ui/BottomBook';
import { CodexDrawer } from './ui/CodexDrawer';
import { DraftModal } from './ui/DraftModal';
import { EndingModal } from './ui/EndingModal';
import { EventModal } from './ui/EventModal';
import { GovernanceModal } from './ui/GovernanceModal';
import { InspectorSheet } from './ui/InspectorSheet';
import { StartOverlay } from './ui/StartOverlay';
import { TechTreeDrawer } from './ui/TechTreeDrawer';
import { TopHud } from './ui/TopHud';

const MIN_EVENT_REAL_MS = 7000;

export function App() {
  const [meta, setMeta] = useState<MetaSave>(() => loadMetaSave());
  const [started, setStarted] = useState(false);
  const [state, setState] = useState<CityState>(() => createInitialState());
  const [speed, setSpeed] = useState<SpeedSetting>(1);
  const [muted, setMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<BottomTab>('town');
  const [drawerMode, setDrawerMode] = useState<BottomTab | 'chronicle' | 'help' | null>(null);
  const [inspectTarget, setInspectTarget] = useState<HitResult | null>(null);
  const [inspectScarId, setInspectScarId] = useState<CivScarId | null>(null);
  const [governanceOpen, setGovernanceOpen] = useState(false);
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

  // Watch non-blocking disaster / gamble-result toasts -> disaster effects trigger crisis bell + 3s slow-mo
  useEffect(() => {
    const incoming = state.activeToast;
    if (!incoming || incoming.id === prevToastIdRef.current) return;
    prevToastIdRef.current = incoming.id;
    const isDisasterOrBrutal = Boolean(incoming.effect);
    if (isDisasterOrBrutal) {
      sfx.playCrisisBell();
      setSlowMoActive(true);
    } else {
      sfx.playPopUp();
      setSlowMoActive(false);
    }
    setVisibleToast(incoming);
    const slowTimer = window.setTimeout(() => setSlowMoActive(false), 3000);
    const hideTimer = window.setTimeout(() => {
      setVisibleToast((cur) => (cur?.id === incoming.id ? null : cur));
    }, 5200);
    return () => {
      window.clearTimeout(slowTimer);
      window.clearTimeout(hideTimer);
    };
  }, [state.activeToast]);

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

  const effectiveSpeed = slowMoActive && speed > 1 ? 1 : speed;

  useEffect(() => {
    if (isPaused) return;
    const intervalMs = Math.round(1800 / effectiveSpeed);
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
      setInspectScarId(null);
      setGovernanceOpen(false);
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

  const handleOpenGovernance = useCallback(() => {
    sfx.unlock();
    sfx.playPaperFlip();
    setGovernanceOpen(true);
  }, []);

  const stageFxClass =
    visibleToast?.effect === 'quake'
      ? 'toast-fx-quake'
      : visibleToast?.effect === 'snow'
        ? 'toast-fx-snow'
        : '';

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
                {visibleToast.title.startsWith('🎲')
                  ? visibleToast.title
                  : `${visibleToast.effect === 'snow' ? '❄️' : visibleToast.effect === 'quake' ? '🌋' : '✨'} ${visibleToast.title}`}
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

        <div className="stage-hint-pill">
          點擊人物、政體、國策或民風標籤查看詳情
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

      <GovernanceModal
        state={state}
        open={governanceOpen}
        onClose={() => setGovernanceOpen(false)}
      />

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
            setInspectScarId(null);
            setGovernanceOpen(false);
            setState(createInitialState());
          }}
        />
      )}
    </main>
  );
}
