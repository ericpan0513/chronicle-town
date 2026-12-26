import { useState } from 'react';
import { ENDINGS } from '../data/endings';
import { getEraDef } from '../data/eras';
import { CURATED_EVENTS, WONDERS_CATALOG } from '../data/events';
import { FIGURES, FIGURE_MAP, LEGACY_TAG_DEFS } from '../data/figures';
import { DYNASTY_PERKS } from '../data/legacies';
import type { CityState, MetaSave } from '../engine/types';
import type { BottomTab } from './BottomBook';

interface CodexDrawerProps {
  mode: BottomTab | 'chronicle' | 'help' | null;
  state: CityState;
  meta: MetaSave;
  onInspectFigure: (uid: string) => void;
  onClose: () => void;
}

export function CodexDrawer({
  mode,
  state,
  meta,
  onInspectFigure,
  onClose,
}: CodexDrawerProps) {
  const [codexSub, setCodexSub] = useState<'figures' | 'wonders' | 'events' | 'endings'>('figures');

  if (!mode || mode === 'town') return null;

  return (
    <div className="modal-backdrop sheet-align" onClick={onClose}>
      <div className="parchment-sheet" onClick={(e) => e.stopPropagation()}>
        {mode === 'figures' && (
          <>
            <h3 className="modal-title">
              <span>👤 城內歷史名人</span>
              <button type="button" className="secondary-btn" style={{ minHeight: 34, padding: '4px 10px' }} onClick={onClose}>
                關閉
              </button>
            </h3>
            <p className="modal-subtitle">點擊任意在世名人查看思想傳承與人際關係</p>
            {state.figures.filter((f) => f.alive).length === 0 && (
              <div className="item-card">島上暫無在世名人，快點擊右下角紅蠟封招募！</div>
            )}
            {state.figures
              .filter((f) => f.alive)
              .map((fig) => {
                const def = FIGURE_MAP[fig.figureId];
                const tag = LEGACY_TAG_DEFS[fig.nativeTag];
                return (
                  <button
                    key={fig.uid}
                    type="button"
                    className="choice-btn"
                    onClick={() => {
                      onClose();
                      onInspectFigure(fig.uid);
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <span className="choice-label">
                        {fig.name}（{def?.title}）
                      </span>
                      <span style={{ fontSize: 11.5, color: '#6b5239' }}>
                        {fig.immortal ? '✨永生' : `${fig.age}/${fig.maxLifespan}歲`}
                      </span>
                    </div>
                    <span className="choice-hint">
                      {tag.icon} {tag.name}
                      {fig.inheritedTag
                        ? ` ＋ 繼承：${LEGACY_TAG_DEFS[fig.inheritedTag].name}`
                        : ''}
                    </span>
                  </button>
                );
              })}

            {state.figures.some((f) => !f.alive) && (
              <>
                <h4 style={{ margin: '12px 0 6px', fontSize: 13, color: '#6b5239' }}>
                  🪦 歷史名人堂（已故先賢）
                </h4>
                {state.figures
                  .filter((f) => !f.alive)
                  .map((fig) => (
                    <div key={fig.uid} className="item-card">
                      <strong>{fig.name}</strong> · 享年 {fig.age} 歲（第 {fig.deathYear} 年，{fig.deathCause}）
                    </div>
                  ))}
              </>
            )}
          </>
        )}

        {mode === 'legacies' && (
          <>
            <h3 className="modal-title">
              <span>🪨 城市思想遺碑（{state.legacyMonuments.length}/5）</span>
              <button type="button" className="secondary-btn" style={{ minHeight: 34, padding: '4px 10px' }} onClick={onClose}>
                關閉
              </button>
            </h3>
            <p className="modal-subtitle">
              名人老死時若有徒弟會直接傳承衣缽；無徒弟則凝結為岸畔永久石碑（最多 5 座）。
            </p>
            {state.legacyMonuments.length === 0 ? (
              <div className="item-card">島畔尚未立碑。隨著先賢老去或開局帶入石碑，遺產將永留小島！</div>
            ) : (
              state.legacyMonuments.map((m) => {
                const t = LEGACY_TAG_DEFS[m.tagId];
                return (
                  <div key={m.id} className="item-card">
                    <strong>
                      {t.icon} {t.name}
                    </strong>{' '}
                    — {m.inscription}
                    <div style={{ fontSize: 11.5, color: '#6b5239', marginTop: 2 }}>
                      永久效果：{t.shortBuff}
                    </div>
                  </div>
                );
              })
            )}

            <h4 style={{ margin: '12px 0 6px', fontSize: 13, color: '#6b5239' }}>
              🏛️ 本局已建奇觀（{state.wondersBuilt.length} 座）
            </h4>
            {state.wondersBuilt.length === 0 ? (
              <div className="item-card">尚未建成奇觀，快招募名人觸發大事件吧！</div>
            ) : (
              state.wondersBuilt.map((wid) => {
                const w = WONDERS_CATALOG.find((x) => x.id === wid);
                return (
                  <div key={wid} className="item-card">
                    <strong>{w?.name}</strong> — {w?.description}
                  </div>
                );
              })
            )}
          </>
        )}

        {mode === 'codex' && (
          <>
            <h3 className="modal-title">
              <span>📚 局外歪史博物館</span>
              <button type="button" className="secondary-btn" style={{ minHeight: 34, padding: '4px 10px' }} onClick={onClose}>
                關閉
              </button>
            </h3>
            <div className="pill-tabs">
              <button
                type="button"
                className={`pill-tab ${codexSub === 'figures' ? 'active' : ''}`}
                onClick={() => setCodexSub('figures')}
              >
                人物 {meta.seenFigureIds.length}/28
              </button>
              <button
                type="button"
                className={`pill-tab ${codexSub === 'wonders' ? 'active' : ''}`}
                onClick={() => setCodexSub('wonders')}
              >
                奇觀 {meta.builtWonderIds.length}/18
              </button>
              <button
                type="button"
                className={`pill-tab ${codexSub === 'events' ? 'active' : ''}`}
                onClick={() => setCodexSub('events')}
              >
                事件 {meta.triggeredEventIds.length}/18
              </button>
              <button
                type="button"
                className={`pill-tab ${codexSub === 'endings' ? 'active' : ''}`}
                onClick={() => setCodexSub('endings')}
              >
                結局 {meta.unlockedEndingIds.length}/7
              </button>
            </div>

            {codexSub === 'figures' &&
              FIGURES.map((f) => {
                const seen = meta.seenFigureIds.includes(f.id);
                return (
                  <div key={f.id} className={`item-card ${seen ? '' : 'locked'}`}>
                    <strong>
                      {seen ? `${f.name}（${f.title}）` : '？？？ 未遇見的歷史名人'}
                    </strong>{' '}
                    <span className={`rarity-badge ${f.rarity}`}>{f.rarity}</span>
                    <div style={{ fontSize: 11.5, color: '#6b5239', marginTop: 2 }}>
                      {seen
                        ? `原生${getEraDef(f.nativeEra).name} · ${f.shortBio}`
                        : `原生${getEraDef(f.nativeEra).name} · 招募後解鎖思想「${LEGACY_TAG_DEFS[f.nativeTag].name}」供下局帶入`}
                    </div>
                  </div>
                );
              })}

            {codexSub === 'wonders' &&
              WONDERS_CATALOG.map((w) => {
                const built = meta.builtWonderIds.includes(w.id);
                return (
                  <div key={w.id} className={`item-card ${built ? '' : 'locked'}`}>
                    <strong>{built ? `🏛️ ${w.name}` : '🏛️ ？？？ 神秘歷史奇觀'}</strong>
                    <div style={{ fontSize: 11.5, color: '#6b5239', marginTop: 2 }}>
                      {built ? w.description : `提示：對應時代 Era ${w.eraHint} 左右觸發相關名人事件`}
                    </div>
                  </div>
                );
              })}

            {codexSub === 'events' &&
              CURATED_EVENTS.map((ev) => {
                const seen = meta.triggeredEventIds.includes(ev.id);
                return (
                  <div key={ev.id} className={`item-card ${seen ? '' : 'locked'}`}>
                    <strong>{seen ? `📜 ${ev.title}` : '📜 ？？？ 隱藏歪史配方'}</strong>
                    <div style={{ fontSize: 11.5, color: '#6b5239', marginTop: 2 }}>
                      {seen
                        ? '已收錄入史冊！'
                        : `提示：嘗試湊齊特定名人或於特定政體／安定下探索`}
                    </div>
                  </div>
                );
              })}

            {codexSub === 'endings' && (
              <>
                {ENDINGS.map((end) => {
                  const seen = meta.unlockedEndingIds.includes(end.id);
                  return (
                    <div key={end.id} className={`item-card ${seen ? '' : 'locked'}`}>
                      <strong>
                        {seen ? `🏆 ${end.title}【${end.stampText}】` : '🏆 ？？？ 未知結局'}
                      </strong>
                      <div style={{ fontSize: 11.5, color: '#6b5239', marginTop: 2 }}>
                        {seen ? end.subtitle : '多嘗試革命、詩酒、煉丹或光速科技衝刺！'}
                      </div>
                    </div>
                  );
                })}
                <h4 style={{ margin: '10px 0 6px', fontSize: 13, color: '#6b5239' }}>
                  ✨ 王朝開局天賦解鎖進度
                </h4>
                {DYNASTY_PERKS.map((p) => {
                  const unlocked = p.isUnlocked(meta);
                  return (
                    <div key={p.id} className={`item-card ${unlocked ? '' : 'locked'}`}>
                      <strong>
                        {p.icon} {p.name} {unlocked ? '（已解鎖）' : '（未解鎖）'}
                      </strong>
                      <div style={{ fontSize: 11.5, color: '#6b5239' }}>
                        {unlocked ? p.description : p.unlockHint}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </>
        )}

        {mode === 'chronicle' && (
          <>
            <h3 className="modal-title">
              <span>📖 {state.cityName}・完整歪史編年史</span>
              <button type="button" className="secondary-btn" style={{ minHeight: 34, padding: '4px 10px' }} onClick={onClose}>
                關閉
              </button>
            </h3>
            {[...state.logs].reverse().map((log) => (
              <div
                key={log.id}
                className="item-card"
                style={{
                  borderLeft: log.highlight ? '3.5px solid #9e2a2b' : undefined,
                  color: log.highlight ? '#741b1c' : undefined,
                  fontWeight: log.highlight ? 700 : 400,
                }}
              >
                <strong>[第 {log.year} 年]</strong> {log.text}
              </div>
            ))}
          </>
        )}

        {mode === 'help' && (
          <>
            <h3 className="modal-title">
              <span>📜 《紙上歪史》快速指南</span>
              <button type="button" className="secondary-btn" style={{ minHeight: 34, padding: '4px 10px' }} onClick={onClose}>
                開始吃瓜
              </button>
            </h3>
            <div className="item-card">
              <strong>1. 紅蠟封招募：</strong>點擊右下角紅蠟封把歷史人物放上 7×7 紙藝小島，他們會自己蓋房子、交朋友或當宿敵！
            </div>
            <div className="item-card">
              <strong>2. 跨時代錯置：</strong>石器時代抽到馬斯克或愛因斯坦？他們會土法煉鋼造超前奇物狂飆科技，但也可能被當巫師！
            </div>
            <div className="item-card">
              <strong>3. 壽命與思想傳承：</strong>每個人都會老死！有收徒會把「思想標籤」傳給徒弟跨代接力；沒徒弟則化為島邊永久遺碑。
            </div>
            <div className="item-card">
              <strong>4. 歪史大事件：</strong>湊齊唐玄宗＋安祿山、路易十六＋羅伯斯比爾，或在低安定下觸發歪史變體——危機也是翻轉政體與衝圖鑑的跳板！
            </div>
          </>
        )}
      </div>
    </div>
  );
}
