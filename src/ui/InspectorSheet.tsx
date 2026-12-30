import { getEraDef } from '../data/eras';
import { WONDER_MAP } from '../data/events';
import { FIGURE_MAP, getFigureHistoricalBio, LEGACY_TAG_DEFS } from '../data/figures';
import { buildCitizenInspectorProfile } from '../engine/citizens';
import { getFigureRelationSummary } from '../engine/relations';
import { getWonderRelayMultiplier } from '../engine/relay';
import type { BuildingKind, CityState } from '../engine/types';
import type { HitResult } from '../renderer/isoMath';
import { PixelPortrait } from './PixelPortrait';

interface InspectorSheetProps {
  state: CityState;
  target: HitResult | null;
  onClose: () => void;
  onSelectFigure?: (uid: string) => void;
  onOpenCitizens?: () => void;
}

const BUILDING_YIELD_HINT: Record<Exclude<BuildingKind, 'campfire' | 'wonder'>, { yield: string; risk: string }> = {
  housing: { yield: '提升人口承載氛圍', risk: '易招走水、洪患、乾旱、蝗災與煙霾' },
  workshop: { yield: '每年科技 +0.34', risk: '易招走水、強震、煙霾與卡靈頓磁暴' },
  market: { yield: '每年繁榮 +0.42', risk: '易招洪患、乾旱、蝗災與黑斑疫潮' },
  barracks: { yield: '每年武力 +0.60', risk: '易受強震波及' },
  academy: { yield: '每年安定 +0.25', risk: '易受強震與卡靈頓磁暴波及' },
};

export function InspectorSheet({
  state,
  target,
  onClose,
  onSelectFigure,
  onOpenCitizens,
}: InspectorSheetProps) {
  if (!target) return null;

  if (target.type === 'citizen') {
    const meta = target.citizenMeta ?? { role: 'folk' as const, variant: 0 };
    const profile = buildCitizenInspectorProfile(
      state,
      meta.role,
      meta.variant,
      meta.bubbleText,
    );
    return (
      <div className="modal-backdrop sheet-align" onClick={onClose}>
        <div
          className="parchment-sheet inspector-sheet-compact"
          role="dialog"
          aria-label={`市井小傳：${profile.displayName}`}
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="modal-title" style={{ marginBottom: 4 }}>
            <span>
              {profile.roleIcon} {profile.displayName}
            </span>
            <button type="button" className="secondary-btn" onClick={onClose}>
              關閉
            </button>
          </h3>
          <p className="modal-subtitle" style={{ marginBottom: 8 }}>
            {getEraDef(state.era).name}一般百姓 · 當前心情：{profile.moodLabel}
          </p>
          <div className="chronicle-box" style={{ marginBottom: 8, padding: '7px 10px', fontSize: 12.5 }}>
            💬 「{profile.quote}」
          </div>
          <div className="item-card" style={{ fontSize: 12 }}>
            <div>
              <strong>街坊見聞：</strong>
              {profile.policyOpinion}
            </div>
            {profile.favoriteLegend && (
              <div style={{ marginTop: 4, color: '#6b4926' }}>
                ⭐ <strong>最常圍觀的名人：</strong>
                {profile.favoriteLegend}
              </div>
            )}
          </div>
          {onOpenCitizens && (
            <button
              type="button"
              className="secondary-btn"
              style={{ width: '100%', marginTop: 4 }}
              onClick={() => {
                onClose();
                onOpenCitizens();
              }}
            >
              🏘️ 查看全城《市井民情》總覽 ↗
            </button>
          )}
        </div>
      </div>
    );
  }

  if (target.type === 'figure') {
    const fig = state.figures.find((f) => f.uid === target.id);
    if (!fig) return null;
    const def = FIGURE_MAP[fig.figureId];
    const nativeTag = LEGACY_TAG_DEFS[fig.nativeTag];
    const inheritedTag = fig.inheritedTag ? LEGACY_TAG_DEFS[fig.inheritedTag] : null;
    const eraGap = def ? def.nativeEra - state.era : 0;

    const lifePct = fig.immortal
      ? 100
      : Math.max(0, Math.min(100, Math.round(((fig.maxLifespan - fig.age) / fig.maxLifespan) * 100)));
    const isElder = !fig.immortal && fig.maxLifespan - fig.age <= 12;
    const relItems = getFigureRelationSummary(state, fig.uid);

    return (
      <div className="modal-backdrop sheet-align inspector-focus" onClick={onClose}>
        <div
          className="parchment-sheet inspector-sheet-compact"
          role="dialog"
          aria-label={fig.name}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="inspector-figure-head">
            <PixelPortrait
              figureId={fig.figureId}
              isElder={isElder}
              isImmortal={fig.immortal}
              size="md"
              rarity={def?.rarity}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 className="modal-title" style={{ marginBottom: 4 }}>
                <span>{fig.name}</span>
                <button type="button" className="secondary-btn" onClick={onClose}>
                  關閉
                </button>
              </h3>
              <div style={{ fontSize: 11.5, color: '#6b5239', fontWeight: 700 }}>
                {def?.title} · 原生{def ? getEraDef(def.nativeEra).shortName : ''}
              </div>
              {def && (
                <div style={{ fontSize: 11.5, color: '#4d3722', marginTop: 2, lineHeight: 1.32 }}>
                  {def.shortBio}
                </div>
              )}
              {state.electedLeaderUid === fig.uid && (
                <div
                  style={{
                    marginTop: 4,
                    display: 'inline-block',
                    fontSize: 10.5,
                    fontWeight: 800,
                    color: '#7a4d08',
                    background: '#fff3c4',
                    border: '1px solid #d49d2a',
                    borderRadius: 6,
                    padding: '2px 6px',
                  }}
                >
                  🏅 民選領袖（安+0.25 · 研+8% · 繁+6%）
                </div>
              )}
            </div>
          </div>

          {fig.activeBubble && (
            <div className="chronicle-box" style={{ marginBottom: 6, padding: '6px 10px', fontSize: 12 }}>
              💬 「{fig.activeBubble}」
            </div>
          )}

          <div style={{ fontSize: 12, marginBottom: 4 }}>
            <strong>壽命：</strong>
            {fig.immortal
              ? `✨ 長生不老（${fig.age} 歲）`
              : `${fig.age} / ${fig.maxLifespan} 歲${isElder ? '（晚年將至）' : ''}`}
          </div>
          <div className="lifespan-bar" style={{ marginBottom: 7 }}>
            <div
              className={`lifespan-fill ${isElder ? 'elder' : ''}`}
              style={{ width: `${lifePct}%` }}
            />
          </div>

          {eraGap >= 2 && def && (
            <div className="item-card" style={{ borderColor: '#c96a2b', background: '#fef0e1', fontSize: 11.5 }}>
              ⚡ <strong>跨時代降維（+{eraGap}）</strong>：正在折騰「{def.downgradedInvention}」，科技 ×1.45！
            </div>
          )}
          {eraGap <= -2 && (
            <div className="item-card" style={{ borderColor: '#5c6e8c', background: '#eef3f8', fontSize: 11.5 }}>
              🌀 <strong>老祖宗文化衝擊</strong>：對現代紙島感到目瞪口呆。
            </div>
          )}

          <div className="item-card" style={{ fontSize: 11.5 }}>
            <div>
              <strong>思想：</strong>
              {nativeTag.icon} {nativeTag.name}（{nativeTag.shortBuff}）
            </div>
            {inheritedTag && (
              <div style={{ marginTop: 3, color: '#8b2424', fontWeight: 700 }}>
                🔥 <strong>繼承：</strong>
                {inheritedTag.icon} {inheritedTag.name}（自 {fig.inheritedFromName}）
              </div>
            )}
            {def?.traitSummary && (
              <div style={{ marginTop: 4, color: '#5c3f21', fontWeight: 700 }}>
                {def.traitSummary}
              </div>
            )}
          </div>

          {def && (
            <div className="item-card" style={{ fontSize: 11.5, background: '#fdf7eb' }}>
              <strong>📖 歷史小檔案：</strong>
              <span style={{ color: '#4c3824', lineHeight: 1.4 }}>
                {getFigureHistoricalBio(def)}
              </span>
            </div>
          )}

          <div className="item-card" style={{ fontSize: 11.5 }}>
            <strong>人際關係與協同（點選跳轉在世人物）：</strong>
            {relItems.length === 0 ? (
              <span style={{ color: '#6b5239' }}> 尚在四處串門子，等待遇見有緣人…</span>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {relItems.map((item) => {
                  const icon =
                    item.rel.type === 'ally'
                      ? '🤝'
                      : item.rel.type === 'rival'
                        ? '⚔️'
                        : '📖';
                  return (
                    <button
                      key={item.rel.id}
                      type="button"
                      className={`relation-jump-btn tone-${item.rel.type}`}
                      disabled={!item.isLiving || !onSelectFigure}
                      onClick={() => onSelectFigure?.(item.partner.uid)}
                    >
                      <span>
                        {icon} {item.roleLabel}：{item.partner.name}
                        {!item.isLiving ? '（故）' : ' ↗'}
                      </span>
                      <span className="rel-effect-sub">{item.effectText}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (target.type === 'building') {
    const b = state.buildings.find((x) => x.id === target.id);
    if (!b) return null;
    const wDef = b.wonderId ? WONDER_MAP[b.wonderId] : null;
    const relayStage = b.relayStage ?? 1;
    const relayMultPct = Math.round(getWonderRelayMultiplier(b) * 100);
    const metaInfo =
      b.kind !== 'campfire' && b.kind !== 'wonder' ? BUILDING_YIELD_HINT[b.kind] : null;
    return (
      <div className="modal-backdrop sheet-align inspector-focus" onClick={onClose}>
        <div className="parchment-sheet inspector-sheet-compact" onClick={(e) => e.stopPropagation()}>
          <h3 className="modal-title">
            <span>
              {wDef ? '🏛️ 歷史奇觀' : b.coCreators ? '🌟 跨界聯名地標' : '🏠 紙藝建築'}：{b.name}
            </span>
            <button type="button" className="secondary-btn" onClick={onClose}>
              關閉
            </button>
          </h3>
          <p className="modal-subtitle">
            建於第 {b.builtYear} 年
            {b.lastRelayYear
              ? ` · 第 ${b.lastRelayYear} 年翻修為${getEraDef(b.eraBuilt).name}規格`
              : `（${getEraDef(b.eraBuilt).name}）`}
            {b.builderName ? ` · 初代由 ${b.builderName} 奠基` : ''}
          </p>
          {b.coCreators && (
            <div
              className="item-card"
              style={{
                borderColor: '#d49d2a',
                background: '#fff7dd',
                fontSize: 11.5,
                color: '#6b4209',
              }}
            >
              ⭐ <strong>聯名共創：</strong>
              由 <strong>{b.coCreators[0]}</strong> × <strong>{b.coCreators[1]}</strong> 跨界攜手改造！
              （{b.coCreatedBonusText ?? '產出 +40%'}）
            </div>
          )}
          {b.savedNote && (
            <div className="building-saved-badge">
              🛡️ {b.savedNote}
            </div>
          )}
          {wDef && relayStage >= 2 && (
            <div
              style={{
                marginBottom: 8,
                display: 'inline-block',
                fontSize: 11.5,
                fontWeight: 800,
                color: relayStage >= 3 ? '#7a4d08' : '#264b73',
                background: relayStage >= 3 ? '#fff3c4' : '#e6f2ff',
                border: `1px solid ${relayStage >= 3 ? '#d49d2a' : '#7baad6'}`,
                borderRadius: 6,
                padding: '3px 8px',
              }}
            >
              {relayStage >= 3 ? '👑' : '🌟'} 百年接力 {relayStage} 階奇觀 · 被動加成 {relayMultPct}%
            </div>
          )}
          <div className="item-card">
            {wDef
              ? wDef.description
              : metaInfo
                ? `產出：${metaInfo.yield}${b.coCreators ? '（跨界聯名 ×1.40！）' : ''}。隨時代自動翻頁升級！`
                : '文明初始營火，象徵永不熄滅的火種。'}
          </div>
          {metaInfo && (
            <div className="item-card" style={{ borderColor: '#b8724a', background: '#fdf2e9', fontSize: 11.5 }}>
              ⚠️ <strong>天災曝險：</strong>{metaInfo.risk}
            </div>
          )}
          {b.relayHistory && b.relayHistory.length > 0 && (
            <div className="item-card" style={{ borderColor: '#c99b3b', background: '#fdf7e3' }}>
              <strong>📜 跨代接力履歷：</strong>
              <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.5, color: '#4d3722' }}>
                {b.relayHistory.join(' → ')}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const mon = state.legacyMonuments.find((m) => m.id === target.id);
  if (!mon) return null;
  const tDef = LEGACY_TAG_DEFS[mon.tagId];

  return (
    <div className="modal-backdrop sheet-align" onClick={onClose}>
      <div className="parchment-sheet" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">
          <span>🪨 思想遺碑：{tDef.icon} {tDef.name}</span>
          <button type="button" className="secondary-btn" onClick={onClose}>
            關閉
          </button>
        </h3>
        <p className="modal-subtitle">
          {mon.inscription}（立於第 {mon.year} 年）
        </p>
        <div className="item-card">
          永久被動加成：{tDef.shortBuff}。並可作為思想底蘊協助觸發跨時代湧現與星際奇點事件！
        </div>
      </div>
    </div>
  );
}
