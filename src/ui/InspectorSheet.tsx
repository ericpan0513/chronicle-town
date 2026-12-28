import { getEraDef } from '../data/eras';
import { WONDER_MAP } from '../data/events';
import { FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { getWonderRelayMultiplier } from '../engine/relay';
import type { CityState } from '../engine/types';
import type { HitResult } from '../renderer/isoMath';
import { PixelPortrait } from './PixelPortrait';

interface InspectorSheetProps {
  state: CityState;
  target: HitResult | null;
  onClose: () => void;
}

export function InspectorSheet({ state, target, onClose }: InspectorSheetProps) {
  if (!target) return null;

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

    const figRels = state.relations
      .filter((r) => r.aUid === fig.uid || r.bUid === fig.uid)
      .map((r) => {
        const otherUid = r.aUid === fig.uid ? r.bUid : r.aUid;
        const other = state.figures.find((x) => x.uid === otherUid);
        let label = '盟友';
        if (r.type === 'rival') label = '宿敵';
        else if (r.type === 'mentor') label = r.mentorUid === fig.uid ? '門徒' : '師父';
        return { id: r.id, label, otherName: other?.name ?? '故人', alive: other?.alive ?? false };
      });

    return (
      <div className="modal-backdrop sheet-align" onClick={onClose}>
        <div
          className="parchment-sheet"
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
              <div style={{ fontSize: 12, color: '#6b5239', fontWeight: 700 }}>
                {def?.title} · 原生{def ? getEraDef(def.nativeEra).shortName : ''}
              </div>
              {def && (
                <div style={{ fontSize: 11.5, color: '#4d3722', marginTop: 3, lineHeight: 1.35 }}>
                  {def.shortBio}
                </div>
              )}
              {state.electedLeaderUid === fig.uid && (
                <div
                  style={{
                    marginTop: 4,
                    display: 'inline-block',
                    fontSize: 11,
                    fontWeight: 800,
                    color: '#7a4d08',
                    background: '#fff3c4',
                    border: '1px solid #d49d2a',
                    borderRadius: 6,
                    padding: '2px 7px',
                  }}
                >
                  🏅 現任民選領袖（安定 +0.25/年 · 研發 +8% · 繁榮 +6%）
                </div>
              )}
            </div>
          </div>

          {fig.activeBubble && (
            <div className="chronicle-box" style={{ marginBottom: 8 }}>
              💬 「{fig.activeBubble}」
            </div>
          )}

          <div style={{ fontSize: 12.5, marginBottom: 6 }}>
            <strong>壽命狀態：</strong>
            {fig.immortal
              ? `✨ 長生不老（已高齡 ${fig.age} 歲）`
              : `${fig.age} / ${fig.maxLifespan} 歲${isElder ? '（晚年將至，快收徒接棒！）' : ''}`}
          </div>
          <div className="lifespan-bar">
            <div
              className={`lifespan-fill ${isElder ? 'elder' : ''}`}
              style={{ width: `${lifePct}%` }}
            />
          </div>

          {eraGap >= 2 && def && (
            <div className="item-card" style={{ borderColor: '#c96a2b', background: '#fef0e1' }}>
              ⚡ <strong>跨時代降維中（超前 {eraGap} 時代）</strong>：正在折騰「{def.downgradedInvention}」，科技產出 ×1.45！
            </div>
          )}
          {eraGap <= -2 && (
            <div className="item-card" style={{ borderColor: '#5c6e8c', background: '#eef3f8' }}>
              🌀 <strong>老祖宗文化衝擊</strong>：對現代紙島感到目瞪口呆。
            </div>
          )}

          <div className="item-card">
            <div>
              <strong>核心思想標籤：</strong>
              {nativeTag.icon} {nativeTag.name}（{nativeTag.shortBuff}）
            </div>
            {inheritedTag && (
              <div style={{ marginTop: 4, color: '#8b2424', fontWeight: 700 }}>
                🔥 <strong>跨代繼承衣缽：</strong>
                {inheritedTag.icon} {inheritedTag.name}（承襲自 {fig.inheritedFromName}）
              </div>
            )}
          </div>

          <div className="item-card">
            <strong>人際關係網：</strong>
            {figRels.length === 0 ? (
              <span style={{ color: '#6b5239' }}> 尚在四處串門子，等待遇見有緣人…</span>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {figRels.map((r) => (
                  <span key={r.id} className="civ-tag-badge">
                    {r.label}：{r.otherName}
                    {!r.alive ? '（故）' : ''}
                  </span>
                ))}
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
    return (
      <div className="modal-backdrop sheet-align" onClick={onClose}>
        <div className="parchment-sheet" onClick={(e) => e.stopPropagation()}>
          <h3 className="modal-title">
            <span>{wDef ? '🏛️ 歷史奇觀' : '🏠 紙藝建築'}：{b.name}</span>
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
              : '由城中歷史人物自動修建的時代紙藝建築，隨時代演進自動翻頁升級！'}
          </div>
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
