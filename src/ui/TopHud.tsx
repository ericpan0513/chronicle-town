import { getEraDef, REGIME_LABELS } from '../data/eras';
import { getEraProgressRatio } from '../engine/simulation';
import type { CityState } from '../engine/types';

interface TopHudProps {
  state: CityState;
  muted: boolean;
  onToggleMute: () => void;
  onOpenHelp: () => void;
}

export function TopHud({ state, muted, onToggleMute, onOpenHelp }: TopHudProps) {
  const eraDef = getEraDef(state.era);
  const progressPct = Math.round(getEraProgressRatio(state) * 100);
  const livingCount = state.figures.filter((f) => f.alive).length;
  const stabilityDanger = state.stats.stability <= 25;

  return (
    <header className="top-hud">
      <div className="hud-ribbon-row">
        <div className="era-ribbon">
          <span className="era-title">{eraDef.name}</span>
          <span className="era-meta">第 {state.year} 年</span>
          <span className="regime-pill">{REGIME_LABELS[state.regime]}</span>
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

      <div className="era-progress-track" title={`時代進度 ${progressPct}%`}>
        <div className="era-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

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
