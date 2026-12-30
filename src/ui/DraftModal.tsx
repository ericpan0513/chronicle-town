import { findMatchingDestiniesForFigure } from '../data/destinyEvents';
import { getEraDef } from '../data/eras';
import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { CIV_SCAR_MAP, canFigureCureScar } from '../data/scars';
import { isCrossEraShockProne } from '../engine/mismatch';
import { arePersonalitiesConflicting } from '../engine/relations';
import { getPrimaryNextNode } from '../engine/techTree';
import type { CityState, FigureDef, MetaSave } from '../engine/types';
import { PixelPortrait } from './PixelPortrait';

interface DraftModalProps {
  state: CityState;
  meta?: MetaSave;
  onSelect: (figureId: string) => void;
  onSkip: () => void;
  onReroll: () => void;
  onCancelRefund: () => void;
  onRetireElder: () => void;
}

export interface SmartBadge {
  text: string;
  tone: 'cure' | 'tech' | 'duo' | 'raid' | 'rival';
}

export function computeSmartBadges(
  state: CityState,
  def: FigureDef,
  meta?: MetaSave,
): SmartBadge[] {
  const badges: SmartBadge[] = [];
  const living = state.figures.filter((f) => f.alive);
  const livingIds = new Set(living.map((f) => f.figureId));

  // 1. Scar Cure
  const curableScars = (state.activeScars ?? []).filter((s) =>
    canFigureCureScar(def, CIV_SCAR_MAP[s.id]),
  );
  if (curableScars.length > 0) {
    badges.push({
      text: `💚 對症治癒：${CIV_SCAR_MAP[curableScars[0].id].name}`,
      tone: 'cure',
    });
  }

  // 2. Known Destiny Synergy — ZERO spoilers before discovery!
  // Only shown if the player has ALREADY triggered this iconic 2-figure destiny event in any run.
  const unlockedDestinies = new Set(meta?.unlockedDestinyIds ?? []);
  const matchingDestinies = findMatchingDestiniesForFigure(
    def.id,
    livingIds,
    state.triggeredEvents,
  );
  const knownMatch = matchingDestinies.find((m) => unlockedDestinies.has(m.entry.eventId));
  if (knownMatch) {
    const partnerName = FIGURE_MAP[knownMatch.partnerId]?.name ?? knownMatch.partnerId;
    const shortTitle = knownMatch.entry.title.split('・')[0];
    badges.push({
      text: `✨ 已知宿命：與【${partnerName}】觸發〈${shortTitle}〉`,
      tone: 'duo',
    });
  }

  // 3. Tech Tree Accelerator
  const nextNode = getPrimaryNextNode(state)?.node;
  if (nextNode) {
    const accelerates =
      nextNode.acceleratorPersonalities.some((p) => def.personalityTags.includes(p)) ||
      (nextNode.acceleratorTags?.includes(def.nativeTag) ?? false);
    if (accelerates) {
      badges.push({
        text: `🌳 加速【${nextNode.name}】`,
        tone: 'tech',
      });
    }
  }

  // 4. Raid General
  if (state.raidWarning && def.stats.military >= 7) {
    badges.push({
      text: '🛡️ 烽火名將',
      tone: 'raid',
    });
  }

  // 5. Rival Warning
  const conflictTarget = living.find((f) => arePersonalitiesConflicting(def.id, f.figureId));
  if (conflictTarget) {
    badges.push({
      text: `⚔️ 恐結宿敵【${conflictTarget.name}】`,
      tone: 'rival',
    });
  }

  return badges.slice(0, 2);
}

export function DraftModal({
  state,
  meta,
  onSelect,
  onSkip,
  onReroll,
  onCancelRefund,
  onRetireElder,
}: DraftModalProps) {
  const offer = state.activeDraft;
  if (!offer) return null;

  const eraDef = getEraDef(state.era);
  const living = state.figures.filter((f) => f.alive);
  const livingCount = living.length;
  const isPopFull = livingCount >= eraDef.popCap && !offer.isEmergency;
  const oldestMortal = living
    .filter((f) => !f.immortal)
    .sort((a, b) => b.age - a.age)[0];
  const canReroll = !isPopFull && (state.freeRerolls > 0 || state.stats.prosperity >= 15);
  const canCancelRefund = offer.rerolledCount === 0;

  return (
    <div className="modal-backdrop">
      <div className="parchment-modal" role="dialog" aria-label="招募歷史人物">
        <h2 className="modal-title">
          <span>🕯️ 紅蠟封徵召・三選一</span>
          <span style={{ fontSize: 12, color: '#6b5239' }}>
            人口 {livingCount}/{eraDef.popCap}
          </span>
        </h2>

        <div className="modal-stats-ribbon" aria-label="當前城市數值">
          <span>⚙️{Math.floor(state.stats.tech)}</span>
          <span>🪙{Math.floor(state.stats.prosperity)}</span>
          <span>⚔️{Math.floor(state.stats.military)}</span>
          <span>⚖️{Math.floor(state.stats.stability)}</span>
        </div>

        <p className="modal-subtitle">
          {isPopFull
            ? '人口已滿！可請最年長者榮休讓位、保留招募令，或換取 +15 繁榮與安定。'
            : offer.isEmergency
              ? '時空裂縫開啟！快選一位名人空降紙島延續香火！'
              : '每位名人附帶傳承思想，加速對應科技並與在世人物產生即時協同。'}
        </p>

        <div className="draft-card-list">
          {offer.options.map((opt) => {
            const def = FIGURE_MAP[opt.figureId];
            if (!def) return null;
            const tagDef = LEGACY_TAG_DEFS[def.nativeTag];
            const eraGap = def.nativeEra - state.era;
            const shockProne = isCrossEraShockProne(def, eraGap);
            const smartBadges = computeSmartBadges(state, def, meta);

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
                        <span style={{ fontSize: 11, color: '#6b5239' }}>
                          {def.title} · {getEraDef(def.nativeEra).shortName}
                        </span>
                      </div>
                      <span className={`rarity-badge ${def.rarity}`}>{def.rarity}</span>
                    </div>

                    <div style={{ fontSize: 11.5, color: '#3f2a1a', lineHeight: 1.3 }}>
                      {def.shortBio}
                    </div>
                  </div>
                </div>

                {def.traitSummary && (
                  <div className="draft-trait-line">{def.traitSummary}</div>
                )}

                {smartBadges.length > 0 && (
                  <div className="draft-smart-badges">
                    {smartBadges.map((b, i) => (
                      <span key={i} className={`smart-badge tone-${b.tone}`}>
                        {b.text}
                      </span>
                    ))}
                  </div>
                )}

                <div className="draft-tag-box">
                  <div className="draft-legacy-line">
                    <strong>
                      {tagDef.icon} 【{tagDef.name}】
                    </strong>
                    <span>{tagDef.shortBuff}</span>
                  </div>
                  {eraGap >= 2 && (
                    <span className={`mismatch-tag ${shockProne ? '' : 'peaceful'}`}>
                      {shockProne
                        ? `⚡ 超前 ${eraGap} 時代：科×1.45｜安 -${eraGap >= 3 ? '0.35' : '0.2'}/年`
                        : `✨ 超前 ${eraGap} 時代：科×1.45（和平融入）`}
                    </span>
                  )}
                  {eraGap <= -2 && (
                    <span className="mismatch-tag peaceful">
                      🌀 老祖宗闖現代（無負面懲罰）
                    </span>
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

        {isPopFull && oldestMortal && (
          <button
            type="button"
            className="primary-btn retire-elder-btn"
            style={{ marginBottom: 8 }}
            onClick={onRetireElder}
          >
            🕊️ 請最年長者榮休讓位（{oldestMortal.name} · {oldestMortal.age}歲）
          </button>
        )}

        <div className="draft-footer-row">
          {!isPopFull && (
            <button
              type="button"
              className="secondary-btn"
              disabled={!canReroll}
              onClick={onReroll}
            >
              🎲 重骰（{state.freeRerolls > 0 ? `免${state.freeRerolls}` : '15繁'}）
            </button>
          )}
          {canCancelRefund && (
            <button type="button" className="secondary-btn" onClick={onCancelRefund}>
              ↩️ 暫緩返回
            </button>
          )}
          <button type="button" className="secondary-btn" onClick={onSkip}>
            換獎勵（+15繁/安）
          </button>
        </div>
      </div>
    </div>
  );
}
