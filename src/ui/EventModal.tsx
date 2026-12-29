import type { ActiveEventModal, CityState, EndingOffer } from '../engine/types';

interface EventModalProps {
  state: CityState;
  event: ActiveEventModal | null;
  endingOffer: EndingOffer | null;
  onChooseEvent: (choiceId: string) => void;
  onResolveEndingOffer: (accept: boolean) => void;
}

export function EventModal({
  state,
  event,
  endingOffer,
  onChooseEvent,
  onResolveEndingOffer,
}: EventModalProps) {
  if (event) {
    const isDanger = Boolean(event.isNegative || event.isCrisis);
    return (
      <div className="modal-backdrop">
        <div
          className={`parchment-modal ${isDanger ? 'negative' : ''}`}
          role="dialog"
          aria-label={event.title}
        >
          <h2 className="modal-title">
            <span>
              {event.unavoidable ? '⚡' : isDanger ? '🔥' : '📜'} {event.title}
            </span>
            <span className={`rarity-badge ${isDanger ? 'DANGER' : event.rarity}`}>
              {event.unavoidable ? '無力回天' : isDanger ? '災厄' : event.rarity}
            </span>
          </h2>

          <div className="modal-stats-ribbon" aria-label="當前城市數值">
            <span>⚙️{Math.floor(state.stats.tech)}</span>
            <span>🪙{Math.floor(state.stats.prosperity)}</span>
            <span>⚔️{Math.floor(state.stats.military)}</span>
            <span>⚖️{Math.floor(state.stats.stability)}</span>
          </div>

          {event.actorNames.length > 0 && (
            <p className="modal-subtitle">
              關鍵人物：{event.actorNames.join(' × ')}
              {event.unavoidable ? ' · 歷史不可抗力' : ''}
            </p>
          )}

          <div className="chronicle-box">{event.chronicleText}</div>

          <div>
            {event.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`choice-btn ${event.unavoidable ? 'unavoidable' : ''} ${ch.unlockBadge ? 'secret' : ''} ${ch.badgeTone ? `tone-${ch.badgeTone}` : ''}`}
                onClick={() => onChooseEvent(ch.id)}
              >
                {ch.unlockBadge && (
                  <span className={`secret-unlock-badge ${ch.badgeTone ? `tone-${ch.badgeTone}` : ''}`}>
                    {ch.unlockBadge}
                  </span>
                )}
                <span className="choice-label">{ch.label}</span>
                <span className="choice-hint">{ch.hint}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (endingOffer) {
    return (
      <div className="modal-backdrop">
        <div className="parchment-modal" role="dialog" aria-label={endingOffer.title}>
          <h2 className="modal-title">
            <span>✨ 隱藏歪史結局達成！</span>
            <span className="rarity-badge SSR">隱藏</span>
          </h2>
          <p className="modal-subtitle">
            <strong>{endingOffer.title}</strong> — {endingOffer.subtitle}
          </p>
          <div className="chronicle-box">{endingOffer.chronicleEpilogue}</div>

          <button
            type="button"
            className="choice-btn"
            onClick={() => onResolveEndingOffer(true)}
          >
            <span className="choice-label">🏆 立即載入史冊（結算並領取此隱藏結局）</span>
            <span className="choice-hint">收錄結局圖鑑並生成《城市歪史編年史》戰報長圖</span>
          </button>

          <button
            type="button"
            className="choice-btn"
            onClick={() => onResolveEndingOffer(false)}
          >
            <span className="choice-label">🔥 不滿足，繼續把歷史玩更歪！</span>
            <span className="choice-hint">保留進度繼續推進時代、衝星際結局或追更多奇觀</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
