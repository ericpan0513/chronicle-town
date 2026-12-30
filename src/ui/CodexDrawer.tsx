import { useState } from 'react';
import { DESTINY_REGISTRY } from '../data/destinyEvents';
import { ENDINGS } from '../data/endings';
import { getEraDef } from '../data/eras';
import { ALL_TRACKED_EVENTS, WONDERS_CATALOG } from '../data/events';
import {
  FIGURES,
  FIGURE_MAP,
  getFigureHistoricalBio,
  LEGACY_TAG_DEFS,
} from '../data/figures';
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
  const [codexSub, setCodexSub] = useState<
    'figures' | 'destinies' | 'wonders' | 'events' | 'endings'
  >('figures');

  if (!mode || mode === 'town' || mode === 'tech') return null;
  const trackedEventCount = ALL_TRACKED_EVENTS.filter((e) =>
    meta.triggeredEventIds.includes(e.id),
  ).length;
  const unlockedDestinySet = new Set(meta.unlockedDestinyIds ?? []);
  const unlockedDestinyCount = DESTINY_REGISTRY.filter((d) =>
    unlockedDestinySet.has(d.eventId),
  ).length;

  return (
    <div className="modal-backdrop sheet-align" onClick={onClose}>
      <div
        className="parchment-sheet"
        role="dialog"
        aria-label={
          mode === 'figures'
            ? '城內歷史名人'
            : mode === 'codex'
              ? '歪史圖鑑'
              : mode === 'chronicle'
                ? '編年史全紀錄'
                : '快速指南'
        }
        onClick={(e) => e.stopPropagation()}
      >
        {mode === 'figures' && (
          <>
            <h3 className="modal-title">
              <span>👤 城內歷史名人</span>
              <button type="button" className="secondary-btn" onClick={onClose}>
                關閉
              </button>
            </h3>
            <p className="modal-subtitle">點擊任意在世名人查看歷史小檔案、思想傳承與人際關係</p>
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

        {mode === 'codex' && (
          <>
            <h3 className="modal-title">
              <span>📚 局外歪史博物館</span>
              <button type="button" className="secondary-btn" onClick={onClose}>
                關閉
              </button>
            </h3>
            <div className="pill-tabs codex-pill-tabs">
              <button
                type="button"
                className={`pill-tab ${codexSub === 'figures' ? 'active' : ''}`}
                onClick={() => setCodexSub('figures')}
              >
                人物 {meta.seenFigureIds.length}/{FIGURES.length}
              </button>
              <button
                type="button"
                className={`pill-tab ${codexSub === 'destinies' ? 'active' : ''}`}
                onClick={() => setCodexSub('destinies')}
              >
                ✨ 宿命 {unlockedDestinyCount}/{DESTINY_REGISTRY.length}
              </button>
              <button
                type="button"
                className={`pill-tab ${codexSub === 'wonders' ? 'active' : ''}`}
                onClick={() => setCodexSub('wonders')}
              >
                奇觀 {meta.builtWonderIds.length}/{WONDERS_CATALOG.length}
              </button>
              <button
                type="button"
                className={`pill-tab ${codexSub === 'events' ? 'active' : ''}`}
                onClick={() => setCodexSub('events')}
              >
                事件 {trackedEventCount}/{ALL_TRACKED_EVENTS.length}
              </button>
              <button
                type="button"
                className={`pill-tab ${codexSub === 'endings' ? 'active' : ''}`}
                onClick={() => setCodexSub('endings')}
              >
                結局 {meta.unlockedEndingIds.length}/{ENDINGS.length}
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
                    {seen && (
                      <div style={{ fontSize: 11, color: '#4d3722', marginTop: 4, lineHeight: 1.4 }}>
                        📖 {getFigureHistoricalBio(f)}
                      </div>
                    )}
                  </div>
                );
              })}

            {codexSub === 'destinies' && (
              <>
                <div className="item-card" style={{ fontSize: 11.5, background: '#fdf7eb' }}>
                  ✨ <strong>宿命羈絆圖鑑：</strong>
                  尚未發現的宿命組合會在徵召中暗中提高出現機率，但不會提前劇透；一旦觸發收錄後，未來徵召將為你亮起「已知宿命」標記！
                </div>
                {DESTINY_REGISTRY.map((d) => {
                  const unlocked = unlockedDestinySet.has(d.eventId);
                  const figA = FIGURE_MAP[d.figureIds[0]];
                  const figB = FIGURE_MAP[d.figureIds[1]];
                  return (
                    <div key={d.eventId} className={`item-card ${unlocked ? '' : 'locked'}`}>
                      <strong>
                        {unlocked
                          ? `✨ ${d.title}`
                          : `✨ ？？？ 神秘雙雄宿命`}
                      </strong>
                      <div style={{ fontSize: 11.5, color: '#6b5239', marginTop: 2 }}>
                        {unlocked
                          ? `宿命組合：【${figA?.name ?? d.figureIds[0]}】×【${figB?.name ?? d.figureIds[1]}】 · ${d.flavorHint}`
                          : `線索：約於 Era ${d.eraHint} 前後，讓特定兩位歷史名人同場在世即可點燃宿命！`}
                      </div>
                    </div>
                  );
                })}
              </>
            )}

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
              ALL_TRACKED_EVENTS.map((ev) => {
                const seen = meta.triggeredEventIds.includes(ev.id);
                const icon = ev.unavoidable ? '⚡' : ev.isNegative ? '🔥' : '📜';
                return (
                  <div key={ev.id} className={`item-card ${seen ? '' : 'locked'}`}>
                    <strong>{seen ? `${icon} ${ev.title}` : `${icon} ？？？ 隱藏歪史配方`}</strong>
                    <div style={{ fontSize: 11.5, color: '#6b5239', marginTop: 2 }}>
                      {seen
                        ? '已收錄入史冊！'
                        : `提示：嘗試推進發展樹、湊齊特定名人或於特定政體下探索`}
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
              <button type="button" className="secondary-btn" onClick={onClose}>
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
              <button type="button" className="secondary-btn" onClick={onClose}>
                開始吃瓜
              </button>
            </h3>
            <div className="item-card">
              <strong>1. 紅蠟封招募：</strong>點擊右下角紅蠟封把歷史人物放上 9×9 紙藝小島，他們會自己蓋房子、主動靠近有緣人交友或結怨！
            </div>
            <div className="item-card">
              <strong>2. 雙人對戲與點擊聚焦：</strong>島上名人會觸發即時雙人對戲與政局辯論，並提供封頂的「盟友／師徒／宿敵」協同加成；直接點擊人物即可高亮關係弧線，點擊關係標籤還能一鍵跳轉！
            </div>
            <div className="item-card">
              <strong>3. 動態天災與搶救：</strong>依時代與建築結構觸發 9 種動態天災（走水、洪患、乾旱、蝗災、強震、黑斑疫、火山冬、煙霾、卡靈頓磁暴），對應名將／專家或國策可減損 60% 並保住建築；每時代最多 1 次大災變抉擇！
            </div>
            <div className="item-card">
              <strong>4. 壽命傳承與歪史大事件：</strong>有收徒會把「思想標籤」跨代接力，沒徒弟則化為遺碑；湊齊名臣宿敵更會點燃經典大事件與隱藏結局。
            </div>
          </>
        )}
      </div>
    </div>
  );
}
