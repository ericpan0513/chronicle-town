import { getEraDef } from '../data/eras';
import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { CIV_SCAR_MAP, canFigureCureScar } from '../data/scars';
import { isCrossEraShockProne } from '../engine/mismatch';
import type { CityState } from '../engine/types';
import { PixelPortrait } from './PixelPortrait';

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
              : '每位名人都附帶「傳承思想」，可加速對應科技，身故後會傳給徒弟或立碑永久生效。'}
        </p>

        <div className="draft-card-list">
          {offer.options.map((opt) => {
            const def = FIGURE_MAP[opt.figureId];
            if (!def) return null;
            const tagDef = LEGACY_TAG_DEFS[def.nativeTag];
            const eraGap = def.nativeEra - state.era;
            const shockProne = isCrossEraShockProne(def, eraGap);
            const curableScars = (state.activeScars ?? []).filter((s) =>
              canFigureCureScar(def, CIV_SCAR_MAP[s.id]),
            );

            return (
              <button
                key={opt.figureId}
                type="button"
                className={`draft-card ${def.rarity === 'SSR' ? 'ssr' : ''}`}
                disabled={isPopFull}
                onClick={() => onSelect(opt.figureId)}
              >
                <div className="draft-card-hero">
                  <PixelPortrait figureId={opt.figureId} size="sm" rarity={def.rarity} />
                  <div className="draft-card-hero-info">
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
                  </div>
                </div>

                <div className="draft-tag-box">
                  <div className="draft-legacy-line">
                    <strong>
                      {tagDef.icon} 傳承思想【{tagDef.name}】
                    </strong>
                    <span>{tagDef.shortBuff}</span>
                  </div>
                  {curableScars.length > 0 && (
                    <span className="draft-cure-badge">
                      💚 對症良藥：可 2 倍速治癒【
                      {curableScars
                        .map((s) => `${CIV_SCAR_MAP[s.id].icon}${CIV_SCAR_MAP[s.id].name}`)
                        .join('、')}
                      】
                    </span>
                  )}
                  {eraGap >= 2 && (
                    <span className={`mismatch-tag ${shockProne ? '' : 'peaceful'}`}>
                      {shockProne
                        ? `⚡ 跨時代天才（超前 ${eraGap} 時代）：科技 ×1.45｜安定 -${eraGap >= 3 ? '0.35' : '0.2'}/年（追上時代或啟蒙解除）`
                        : `✨ 跨時代奇才（超前 ${eraGap} 時代）：科技 ×1.45（和平融入、不扣安定）`}
                    </span>
                  )}
                  {eraGap <= -2 && (
                    <span className="mismatch-tag peaceful">
                      🌀 老祖宗闖現代：偶發趣味文化吐槽（無負面懲罰）
                    </span>
                  )}
                </div>

                <div className="mini-stats-row">
                  <span>⚙️科技 {def.stats.tech}</span>
                  <span>🪙繁榮 {def.stats.prosperity}</span>
                  <span>⚔️武力 {def.stats.military}</span>
                  <span>⚖️安定 {def.stats.stability}</span>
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
