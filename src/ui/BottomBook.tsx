import { getEraDef } from '../data/eras';
import type { CityState } from '../engine/types';

export type BottomTab = 'town' | 'tech' | 'figures' | 'codex';
export type SpeedSetting = 0 | 1 | 2;

interface BottomBookProps {
  state: CityState;
  speed: SpeedSetting;
  activeTab: BottomTab;
  onSelectSpeed: (s: SpeedSetting) => void;
  onPressDraft: () => void;
  onSelectTab: (tab: BottomTab) => void;
  onOpenChronicle: () => void;
}

export function BottomBook({
  state,
  speed,
  activeTab,
  onSelectSpeed,
  onPressDraft,
  onSelectTab,
  onOpenChronicle,
}: BottomBookProps) {
  // Dual-track chronicle: pin latest highlight within 5 years on Line 1, latest other log on Line 2
  const pinnedHighlight = [...state.logs]
    .reverse()
    .find((l) => l.highlight && state.year - l.year <= 5);
  const recentLogs = pinnedHighlight
    ? [
        pinnedHighlight,
        ...[...state.logs].reverse().filter((l) => l.id !== pinnedHighlight.id).slice(0, 1),
      ]
    : state.logs.slice(-2).reverse();

  const livingCount = state.figures.filter((f) => f.alive).length;
  const eraDef = getEraDef(state.era);
  const isPopFull = livingCount >= eraDef.popCap;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const pct = state.draftCharges > 0 ? 1 : Math.min(1, state.draftProgress / 100);
  const dashOffset = circumference * (1 - pct);
  const canDraft =
    state.draftCharges > 0 &&
    !state.completedEndingId &&
    !state.activeEvent &&
    !state.pendingEndingOffer;

  return (
    <section className="bottom-book-wrap">
      <div className="book-main-row">
        <div
          className="chronicle-pages"
          role="button"
          tabIndex={0}
          onClick={onOpenChronicle}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onOpenChronicle();
          }}
        >
          <div className="chronicle-header">
            <span>📖 {state.cityName}編年史</span>
            <span>全部 ↗</span>
          </div>
          {recentLogs.map((log) => (
            <div
              key={log.id}
              className={`chronicle-line ${log.highlight ? 'highlight' : ''}`}
            >
              <strong>[{log.year}年]</strong> {log.text}
            </div>
          ))}
        </div>

        <div className="thumb-action-col">
          <button
            type="button"
            className={`wax-seal-btn ${canDraft ? (isPopFull ? 'ready pop-full' : 'ready') : ''}`}
            disabled={!canDraft}
            onClick={onPressDraft}
            aria-label="招募歷史人物"
          >
            <svg className="wax-seal-ring" viewBox="0 0 78 78">
              <circle
                cx="39"
                cy="39"
                r={radius}
                fill="none"
                stroke="rgba(89, 57, 30, 0.25)"
                strokeWidth="4.5"
              />
              <circle
                cx="39"
                cy="39"
                r={radius}
                fill="none"
                stroke={canDraft ? (isPopFull ? '#c8914b' : '#e5b84b') : '#b86232'}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="wax-seal-core">
              <span style={{ fontSize: 15 }}>招募</span>
              <span style={{ fontSize: 9.5, opacity: 0.92 }}>
                {canDraft ? (isPopFull ? '滿員・換賞' : '點擊抽人') : `${Math.floor(state.draftProgress)}%`}
              </span>
            </div>
            {state.draftCharges > 0 && (
              <span className="wax-charge-badge">{state.draftCharges}</span>
            )}
          </button>
        </div>
      </div>

      <div className="speed-bar" role="group" aria-label="時間倍速">
        {([0, 1, 2] as SpeedSetting[]).map((s) => (
          <button
            key={s}
            type="button"
            className={`speed-btn ${speed === s ? 'active' : ''}`}
            onClick={() => onSelectSpeed(s)}
          >
            {s === 0 ? '⏸ 暫停' : s === 1 ? '▶ 1x 悠閒' : '⏩ 2x 加速'}
          </button>
        ))}
      </div>

      <nav className="bookmark-nav" aria-label="底部功能書籤">
        <button
          type="button"
          className={`bookmark-btn ${activeTab === 'town' ? 'active' : ''}`}
          onClick={() => onSelectTab('town')}
        >
          🏝️小鎮
        </button>
        <button
          type="button"
          className={`bookmark-btn ${activeTab === 'tech' ? 'active' : ''}`}
          onClick={() => onSelectTab('tech')}
        >
          🌳發展({state.unlockedTechNodes.length}/15)
        </button>
        <button
          type="button"
          className={`bookmark-btn ${activeTab === 'figures' ? 'active' : ''}`}
          onClick={() => onSelectTab('figures')}
        >
          👤人物({livingCount})
        </button>
        <button
          type="button"
          className={`bookmark-btn ${activeTab === 'codex' ? 'active' : ''}`}
          onClick={() => onSelectTab('codex')}
        >
          📚圖鑑
        </button>
      </nav>
    </section>
  );
}
