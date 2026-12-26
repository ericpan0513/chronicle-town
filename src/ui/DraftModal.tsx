import { getEraDef } from '../data/eras';
import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import type { CityState } from '../engine/types';

interface DraftModalProps {
  state: CityState;
  onSelect: (figureId: string) => void;
  onSkip: () => void;
  onReroll: () => void;
  onCancelRefund: () => void;
}

export function DraftModal({
  state,
  onSelect,
  onSkip,
  onReroll,
  onCancelRefund,
}: DraftModalProps) {
  const offer = state.activeDraft;
  if (!offer) return null;

  const eraDef = getEraDef(state.era);
  const livingCount = state.figures.filter((f) => f.alive).length;
  const isPopFull = livingCount >= eraDef.popCap && !offer.isEmergency;
  const canReroll = !isPopFull && (state.freeRerolls > 0 || state.stats.prosperity >= 15);

  return (
    <div className="modal-backdrop">
      <div className="parchment-modal" role="dialog" aria-label="招募歷史人物">
        <h2 className="modal-title">
          <span>🕯️ 紅蠟封徵召・三選一</span>
          <span style={{ fontSize: 12, color: '#6b5239' }}>
            人口 {livingCount}/{eraDef.popCap}
          </span>
        </h2>
        <p className="modal-subtitle">
          {isPopFull
            ? '小島人口已達本時代上限！可保留招募令先返回，或換取 +15 繁榮與安定。'
            : offer.isEmergency
              ? '時空裂縫開啟！快選一位名人空降紙島延續香火！'
              : '請挑選一位歷史人物放上紙藝小島，看他們如何改寫歷史：'}
        </p>

        <div className="draft-card-list">
          {offer.options.map((opt) => {
            const def = FIGURE_MAP[opt.figureId];
            if (!def) return null;
            const tagDef = LEGACY_TAG_DEFS[def.nativeTag];
            const eraGap = def.nativeEra - state.era;

            return (
              <button
                key={opt.figureId}
                type="button"
                className={`draft-card ${def.rarity === 'SSR' ? 'ssr' : ''}`}
                disabled={isPopFull}
                onClick={() => onSelect(opt.figureId)}
              >
                <div className="draft-card-top">
                  <div>
                    <span className="draft-name">{opt.displayName}</span>{' '}
                    <span style={{ fontSize: 11.5, color: '#6b5239' }}>
                      {def.title} · 原生{getEraDef(def.nativeEra).shortName}
                    </span>
                  </div>
                  <span className={`rarity-badge ${def.rarity}`}>{def.rarity}</span>
                </div>

                <div style={{ fontSize: 12, color: '#3f2a1a', lineHeight: 1.35 }}>
                  {def.shortBio}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: '#4d3722' }}>
                    {tagDef.icon} 思想：{tagDef.name}
                  </span>
                  {eraGap >= 2 && (
                    <span className="mismatch-tag">
                      {eraGap >= 3 ||
                      def.personalityTags.some(
                        (t) => t === 'scientist' || t === 'visionary' || t === 'revolutionary',
                      )
                        ? `⚡ 超前 ${eraGap} 時代！降維加速＋偶發摩擦`
                        : `✨ 超前 ${eraGap} 時代！降維加速（無摩擦）`}
                    </span>
                  )}
                  {eraGap <= -2 && (
                    <span className="mismatch-tag">🌀 老祖宗闖現代！文化衝擊</span>
                  )}
                </div>

                <div className="mini-stats-row">
                  <span>⚙️{def.stats.tech}</span>
                  <span>🪙{def.stats.prosperity}</span>
                  <span>⚔️{def.stats.military}</span>
                  <span>⚖️{def.stats.stability}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="draft-footer-row">
          {isPopFull ? (
            <button type="button" className="secondary-btn" onClick={onCancelRefund}>
              ↩️ 保留招募令返回
            </button>
          ) : (
            <button
              type="button"
              className="secondary-btn"
              disabled={!canReroll}
              onClick={onReroll}
            >
              🎲 重骰（{state.freeRerolls > 0 ? `免費剩 ${state.freeRerolls}` : '15 繁榮'}）
            </button>
          )}
          <button type="button" className="secondary-btn" onClick={onSkip}>
            換獎勵（+15 繁榮/安定）
          </button>
        </div>
      </div>
    </div>
  );
}
