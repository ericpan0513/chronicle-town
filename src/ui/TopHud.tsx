import { getEraDef, REGIME_LABELS } from '../data/eras';
import { computeCitizenMoraleBreakdown, formatCitizenPop } from '../engine/citizens';
import { getNeighborName } from '../engine/crises';
import { computeYearlyEconomyBreakdown } from '../engine/economy';
import { getEraProgressRatio } from '../engine/simulation';
import { getPrimaryNextNode } from '../engine/techTree';
import type { CityState } from '../engine/types';

interface TopHudProps {
  state: CityState;
  muted: boolean;
  onToggleMute: () => void;
  onOpenHelp: () => void;
  onOpenTechTree: () => void;
  onOpenGovernance: () => void;
  onOpenCitizens: () => void;
  onOpenFigures: () => void;
}

function renderDeltaChip(val: number, suffix?: string) {
  if (val >= 0.05) {
    return (
      <span className="stat-chip-delta up">
        ▲+{val.toFixed(1)}
        {suffix ?? ''}
      </span>
    );
  }
  if (val <= -0.05) {
    return (
      <span className="stat-chip-delta down">
        ▼{val.toFixed(1)}
        {suffix ?? ''}
      </span>
    );
  }
  return <span className="stat-chip-delta flat">±0.0{suffix ?? ''}</span>;
}

export function TopHud({
  state,
  muted,
  onToggleMute,
  onOpenHelp,
  onOpenTechTree,
  onOpenGovernance,
  onOpenCitizens,
  onOpenFigures,
}: TopHudProps) {
  const eraDef = getEraDef(state.era);
  const progressPct = Math.round(getEraProgressRatio(state) * 100);
  const livingCount = state.figures.filter((f) => f.alive).length;
  const stabilityDanger = state.stats.stability <= 25;
  const primaryNext = getPrimaryNextNode(state);
  const economy = computeYearlyEconomyBreakdown(state);
  const moraleInfo = computeCitizenMoraleBreakdown(state);
  const popDelta = state.lastCitizenPopDelta ?? 0;
  const popArrow = popDelta > 0 ? '▲' : popDelta < 0 ? '▼' : '';
  const citizenPulseBadge =
    (state.citizenStrikeYears ?? 0) > 0
      ? '🪧'
      : (state.citizenBoomYears ?? 0) > 0
        ? '🏮'
        : '';
  const blockadeYears = state.completedEndingId ? 0 : (state.diplomacy?.blockadeYearsLeft ?? 0);
  const warning = state.completedEndingId ? null : (state.raidWarning ?? null);
  const warningDueNow = warning ? warning.arrivalYear <= state.year : false;
  const warningYearsLeft = warning ? Math.max(1, warning.arrivalYear - state.year) : 0;
  const warningUnderpowered = warning
    ? state.stats.military < warning.estimatedPower * 0.9
    : false;

  return (
    <header className="top-hud">
      <div className="hud-ribbon-row">
        <div className="era-ribbon">
          <span className="era-title">{eraDef.shortName}</span>
          <span className="era-meta">第{state.year}年</span>
          <button
            type="button"
            className={`citizen-pill tone-${moraleInfo.tone}`}
            onClick={onOpenCitizens}
            aria-label={`查看市井民情：百姓 ${formatCitizenPop(state.citizenPop ?? 120)} 人，民心 ${Math.round(moraleInfo.morale)}（${moraleInfo.tierLabel}）`}
          >
            <span className={`morale-dot tone-${moraleInfo.tone}`} />
            <span>
              {citizenPulseBadge || '🧑‍🤝‍🧑'}
              {formatCitizenPop(state.citizenPop ?? 120)}
            </span>
            {popArrow && (
              <span className={`citizen-pill-arrow ${popDelta > 0 ? 'up' : 'down'}`}>
                {popArrow}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`regime-pill ${state.regime === 'divided' ? 'divided' : ''}`}
            onClick={onOpenGovernance}
            aria-label="查看本朝政體、國策、外交、民風與年度收支明細"
          >
            {state.regime === 'divided' ? '⚡ ' : ''}
            {REGIME_LABELS[state.regime]} ▾
          </button>
        </div>
        <button
          type="button"
          className="hud-icon-btn"
          aria-label={muted ? '開啟音效' : '靜音'}
          onClick={onToggleMute}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button
          type="button"
          className="hud-icon-btn"
          aria-label="玩法說明"
          onClick={onOpenHelp}
        >
          ？
        </button>
      </div>

      <button
        type="button"
        className="hud-tech-strip"
        onClick={onOpenTechTree}
        aria-label="開啟文明發展樹"
      >
        <div className="era-progress-track" style={{ marginBottom: 3 }}>
          <div className="era-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="hud-tech-caption">
          {primaryNext ? (
            primaryNext.evaluation.status === 'researching' ? (
              <span>
                🌳 研發中：{primaryNext.node.icon} {primaryNext.node.name}（
                {primaryNext.evaluation.progress}% · {primaryNext.evaluation.speedMultiplier.toFixed(1)}x）
              </span>
            ) : (
              <span>
                ⏳ 下階段：{primaryNext.node.icon} {primaryNext.node.name}（
                {primaryNext.evaluation.missingReasons[0]}）
              </span>
            )
          ) : (
            <span>🌳 文明發展樹 15/15 全數點亮！</span>
          )}
          <span style={{ fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}>查看 ↗</span>
        </div>
      </button>

      <div className="stats-strip" role="group" aria-label="城市四大數值與年變動">
        <button
          type="button"
          className="stat-chip clickable"
          onClick={onOpenGovernance}
          title="點擊查看年度收支明細"
        >
          <span className="stat-chip-label">⚙️科技</span>
          <span className="stat-chip-value">{Math.floor(state.stats.tech)}</span>
          {renderDeltaChip(economy.netTech, economy.techSoftCapActive ? '⏳' : '')}
        </button>
        <button
          type="button"
          className={`stat-chip clickable ${economy.netProsperity <= -0.5 ? 'danger' : ''}`}
          onClick={onOpenGovernance}
          title="點擊查看年度收支與軍費明細"
        >
          <span className="stat-chip-label">🪙繁榮</span>
          <span className="stat-chip-value">{Math.floor(state.stats.prosperity)}</span>
          {renderDeltaChip(economy.netProsperity)}
        </button>
        <button
          type="button"
          className={`stat-chip clickable ${warningUnderpowered ? 'danger' : ''}`}
          onClick={onOpenGovernance}
          title="點擊查看常備軍備與折舊明細"
        >
          <span className="stat-chip-label">⚔️武力</span>
          <span className="stat-chip-value">{Math.floor(state.stats.military)}</span>
          {renderDeltaChip(economy.netMilitary)}
        </button>
        <button
          type="button"
          className={`stat-chip clickable ${stabilityDanger ? 'danger' : ''}`}
          onClick={onOpenGovernance}
          title="點擊查看安定度與規模熵增明細"
        >
          <span className="stat-chip-label">⚖️安定</span>
          <span className="stat-chip-value">{Math.floor(state.stats.stability)}</span>
          {renderDeltaChip(economy.netStability)}
        </button>
        <button
          type="button"
          className="stat-chip clickable"
          onClick={onOpenFigures}
          title="點擊查看島上名人列表"
        >
          <span className="stat-chip-label">👥名人</span>
          <span className="stat-chip-value">
            {livingCount}/{eraDef.popCap}
          </span>
          <span className="stat-chip-delta flat">敗績{state.raidDefeats ?? 0}/3</span>
        </button>
      </div>

      {warning && (
        <button
          type="button"
          className={`raid-beacon-bar clickable ${warningUnderpowered ? 'urgent' : 'ready'}`}
          onClick={onOpenGovernance}
          aria-live="polite"
        >
          <span>
            🔥 烽火預警：<strong>{warning.enemyName}</strong>（戰力~{warning.estimatedPower} · 我軍
            {Math.floor(state.stats.military)}）
          </span>
          <span className="raid-beacon-eta">
            {warningDueNow ? '兵臨城下！' : `${warningYearsLeft}年後抵達`} ↗
          </span>
        </button>
      )}

      {!warning && blockadeYears > 0 && (
        <button
          type="button"
          className="raid-beacon-bar clickable blockade"
          onClick={onOpenGovernance}
          aria-live="polite"
        >
          <span>
            ⚓ 貿易封鎖：<strong>{getNeighborName(state)}</strong>禁運中（繁榮產出 -22%）
          </span>
          <span className="raid-beacon-eta">剩 {blockadeYears} 年 ↗</span>
        </button>
      )}
    </header>
  );
}
