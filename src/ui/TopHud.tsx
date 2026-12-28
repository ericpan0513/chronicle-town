import { getEraDef, REGIME_LABELS } from '../data/eras';
import { formatCitizenPop } from '../engine/citizens';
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
}

export function TopHud({
  state,
  muted,
  onToggleMute,
  onOpenHelp,
  onOpenTechTree,
  onOpenGovernance,
}: TopHudProps) {
  const eraDef = getEraDef(state.era);
  const progressPct = Math.round(getEraProgressRatio(state) * 100);
  const livingCount = state.figures.filter((f) => f.alive).length;
  const stabilityDanger = state.stats.stability <= 25;
  const primaryNext = getPrimaryNextNode(state);

  return (
    <header className="top-hud">
      <div className="hud-ribbon-row">
        <div className="era-ribbon">
          <span className="era-title">{eraDef.name}</span>
          <span className="era-meta">第{state.year}年</span>
          <span className="era-meta" title="城中一般百姓人口">
            🏘️{formatCitizenPop(state.citizenPop ?? 120)}
          </span>
          <button
            type="button"
            className={`regime-pill ${state.regime === 'divided' ? 'divided' : ''}`}
            onClick={onOpenGovernance}
            aria-label="查看本朝政體、國策、民風與市井民情"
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
          <span style={{ fontWeight: 800 }}>查看 ↗</span>
        </div>
      </button>

      <div className="stats-strip">
        <div className="stat-chip">
          <span className="stat-chip-label">⚙️科技</span>
          <span className="stat-chip-value">{Math.floor(state.stats.tech)}</span>
        </div>
        <div className="stat-chip">
          <span className="stat-chip-label">🪙繁榮</span>
          <span className="stat-chip-value">{Math.floor(state.stats.prosperity)}</span>
        </div>
        <div className="stat-chip">
          <span className="stat-chip-label">⚔️武力</span>
          <span className="stat-chip-value">{Math.floor(state.stats.military)}</span>
        </div>
        <div className={`stat-chip ${stabilityDanger ? 'danger' : ''}`}>
          <span className="stat-chip-label">⚖️安定</span>
          <span className="stat-chip-value">{Math.floor(state.stats.stability)}</span>
        </div>
        <div className="stat-chip">
          <span className="stat-chip-label">👥名人</span>
          <span className="stat-chip-value">
            {livingCount}/{eraDef.popCap}
          </span>
        </div>
      </div>
    </header>
  );
}
