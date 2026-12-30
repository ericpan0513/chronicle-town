import { useEffect, useState } from 'react';
import { ENDING_MAP } from '../data/endings';
import { formatCitizenPop } from '../engine/citizens';
import { buildEndingReview } from '../engine/endingReview';
import { computeRunScore } from '../engine/storage';
import type { CityState } from '../engine/types';
import { exportPosterBlob, renderChroniclePoster } from '../renderer/chronicleCard';

interface EndingModalProps {
  state: CityState;
  onRestart: () => void;
}

function fmtTrend(val: number): string {
  if (Math.abs(val) < 0.05) return '±0.0/年';
  return val > 0 ? `▲+${val.toFixed(1)}/年` : `▼${val.toFixed(1)}/年`;
}

function trendClass(val: number): string {
  if (val <= -0.05) return 'trend-down';
  if (val >= 0.05) return 'trend-up';
  return 'stat-chip-delta flat';
}

export function EndingModal({ state, onRestart }: EndingModalProps) {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterCanvas, setPosterCanvas] = useState<HTMLCanvasElement | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'review' | 'poster'>('review');

  const ending = state.completedEndingId ? ENDING_MAP[state.completedEndingId] : null;
  const endingId = ending?.id ?? null;

  useEffect(() => {
    if (!endingId) return;
    setActiveTab('review');
    setShareMsg(null);
  }, [endingId]);

  useEffect(() => {
    if (!ending) return;
    const canvas = renderChroniclePoster(state, ending);
    setPosterCanvas(canvas);
    setPosterUrl(canvas.toDataURL('image/png'));
  }, [ending, state]);

  if (!ending) return null;

  const score = computeRunScore(state);
  const review = buildEndingReview(state, ending);
  const { cause, economy } = review;

  const handleDownload = () => {
    if (!posterUrl) return;
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = `紙上歪史_${state.cityName}_${ending.title}.png`;
    a.click();
    setShareMsg('已開始下載 900×1400 歪史戰報長圖！');
  };

  const handleShare = async () => {
    if (!posterCanvas) return;
    try {
      const blob = await exportPosterBlob(posterCanvas);
      if (blob && typeof navigator !== 'undefined' && navigator.share) {
        const file = new File([blob], `紙上歪史_${state.cityName}.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `《紙上歪史》${state.cityName} — ${ending.title}`,
            text: `我在《紙上歪史》花了 ${state.year} 年打出「${ending.title}」結局，總分 ${score}！`,
            files: [file],
          });
          setShareMsg('戰報已送出分享！');
          return;
        }
      }
      handleDownload();
    } catch {
      handleDownload();
    }
  };

  return (
    <div className="modal-backdrop">
      <div
        className="parchment-modal ending-modal"
        role="dialog"
        aria-label={`結局：${ending.title}`}
      >
        <h2 className="modal-title">
          <span>
            {ending.isVictory ? '🏆' : '🔥'} 結局：{ending.title}
          </span>
          <span className="rarity-badge SSR">{ending.stampText}</span>
        </h2>
        <p className="modal-subtitle">
          {state.cityName} · 第 {state.year} 年（{review.eraName}・{review.regimeLabel}）· 總分{' '}
          <strong>{score}</strong>
        </p>

        {/* Two-tab switch: Detailed Cause & Timeline Review (default!) vs Shareable Poster */}
        <div className="ending-tabs" role="tablist" aria-label="結局回顧分頁">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'review'}
            className={`ending-tab-btn ${activeTab === 'review' ? 'active' : ''}`}
            onClick={() => setActiveTab('review')}
          >
            🔍 {ending.isVictory ? '結局條件與回顧' : '覆滅原因與回顧'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'poster'}
            className={`ending-tab-btn ${activeTab === 'poster' ? 'active' : ''}`}
            onClick={() => setActiveTab('poster')}
          >
            🖼️ 紀念戰報長圖
          </button>
        </div>

        {activeTab === 'review' ? (
          <div className="ending-review-body">
            {/* 1. Fatal / Decisive Cause Box */}
            <div className={`ending-cause-card ${ending.isVictory ? 'victory' : 'defeat'}`}>
              <div className="ending-cause-head">
                {ending.isVictory ? '✨ 關鍵達成事件' : '🚨 致命觸發原因'}：{cause.headline}
              </div>
              <p className="ending-cause-summary">{cause.summary}</p>
              <div className="ending-condition-pill">{cause.conditionMet}</div>
            </div>

            {/* 2. Final City State Snapshot */}
            <div className="ending-section">
              <div className="ending-section-title">📊 終局國勢快照</div>
              <div className="ending-stats-grid">
                <div className="ending-stat-box">
                  <span className="ending-stat-label">⚙️ 科技</span>
                  <strong>{Math.floor(state.stats.tech)}</strong>
                  <span className={trendClass(economy.netTech)}>{fmtTrend(economy.netTech)}</span>
                </div>
                <div className="ending-stat-box">
                  <span className="ending-stat-label">🪙 繁榮</span>
                  <strong>{Math.floor(state.stats.prosperity)}</strong>
                  <span className={trendClass(economy.netProsperity)}>
                    {fmtTrend(economy.netProsperity)}
                  </span>
                </div>
                <div className="ending-stat-box">
                  <span className="ending-stat-label">⚔️ 武力</span>
                  <strong>{Math.floor(state.stats.military)}</strong>
                  <span className={trendClass(economy.netMilitary)}>
                    {fmtTrend(economy.netMilitary)}
                  </span>
                </div>
                <div
                  className={`ending-stat-box ${state.stats.stability <= 15 ? 'critical' : ''}`}
                >
                  <span className="ending-stat-label">⚖️ 安定</span>
                  <strong>{Math.floor(state.stats.stability)}</strong>
                  <span className={trendClass(economy.netStability)}>
                    {fmtTrend(economy.netStability)}
                  </span>
                </div>
              </div>

              <div className="ending-meta-tags">
                <span>🏘️ 百姓 {formatCitizenPop(state.citizenPop ?? 120)}</span>
                <span>🏠 建築 {review.buildingsCount} 座</span>
                <span>🏛️ 奇觀 {review.wondersCount} 座</span>
                <span>
                  👥 在世 {review.livingCount} / 殞落 {review.deceasedCount}
                </span>
                <span className={review.raidDefeats > 0 ? 'warn' : ''}>
                  🛡️ 外患敗績 {review.raidDefeats}/3
                </span>
                {review.disasterCount > 0 && (
                  <span>
                    🌩️ 天災 {review.disasterCount} 次（搶救 {review.heroRescueCount} 次）
                  </span>
                )}
              </div>

              {review.activeScars.length > 0 && (
                <div className="ending-scars-row">
                  <strong>當時纏身創傷：</strong>
                  {review.activeScars.map((sc) => (
                    <span key={sc.id} className="ending-scar-pill">
                      {sc.icon} {sc.name}（剩 {sc.yearsLeft} 年）
                    </span>
                  ))}
                </div>
              )}

              {review.activePolicyNames.length > 0 && (
                <div className="ending-scars-row">
                  <strong>現行國策：</strong>
                  <span>{review.activePolicyNames.join(' · ')}</span>
                </div>
              )}
            </div>

            {/* 2b. Disaster Rescue & Dual-Scene Highlights */}
            {(review.disasterHighlights.length > 0 || review.sceneHighlights.length > 0) && (
              <div className="ending-section">
                <div className="ending-section-title">🎭 本局天災應變與雙人對戲精選</div>
                <div className="ending-fallen-list">
                  {review.disasterHighlights.map((d) => (
                    <div key={d.id} className="ending-highlight-row">
                      <span className="ending-year-pill">第{d.year}年</span>
                      <span>{d.text}</span>
                    </div>
                  ))}
                  {review.sceneHighlights.map((s) => (
                    <div key={s.id} className="ending-highlight-row scene">
                      <span className="ending-year-pill">第{s.year}年</span>
                      <span>{s.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Final Pre-Ending Timeline (Last 7 Key Logs) */}
            <div className="ending-section">
              <div className="ending-section-title">
                📜 終局前夕大事記（最後 {review.recentTimeline.length} 筆關鍵史實）
              </div>
              <ol className="ending-timeline">
                {review.recentTimeline.map((entry, idx) => {
                  const isFinal = idx === review.recentTimeline.length - 1;
                  return (
                    <li
                      key={entry.id}
                      className={`ending-timeline-item ${isFinal ? 'final' : ''}`}
                    >
                      <span className="ending-year-pill">第{entry.year}年</span>
                      <span className="ending-log-text">{entry.text}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* 4. Notable Fallen Figures (if any) */}
            {review.fallenHighlights.length > 0 && (
              <div className="ending-section">
                <div className="ending-section-title">🪦 近期離世／殉職名人</div>
                <div className="ending-fallen-list">
                  {review.fallenHighlights.map((f, idx) => (
                    <div key={`${f.name}_${idx}`} className="ending-fallen-row">
                      <strong>{f.name}</strong>
                      <span>
                        （{f.deathYear ? `第${f.deathYear}年` : `享年${f.age}歲`} · {f.deathCause}）
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Historian Post-Mortem Advice */}
            <div className="ending-advice-box">
              <strong>💡 史官復盤筆記：</strong>
              <span>{cause.advice}</span>
            </div>
          </div>
        ) : (
          <div className="ending-poster-pane">
            {posterUrl && (
              <img
                src={posterUrl}
                alt="城市歪史編年史戰報長圖"
                className="poster-preview-img"
              />
            )}

            {shareMsg && (
              <div
                style={{
                  fontSize: 12,
                  color: '#3f7350',
                  fontWeight: 700,
                  textAlign: 'center',
                  marginBottom: 8,
                }}
              >
                ✅ {shareMsg}
              </div>
            )}

            <div className="draft-footer-row" style={{ marginBottom: 8 }}>
              <button type="button" className="secondary-btn" onClick={handleShare}>
                📤 分享戰報長圖
              </button>
              <button type="button" className="secondary-btn" onClick={handleDownload}>
                💾 下載 PNG
              </button>
            </div>
          </div>
        )}

        <button type="button" className="primary-btn" onClick={onRestart} style={{ marginTop: 8 }}>
          📖 再寫一局歪史（帶著新解鎖遺產！）
        </button>
      </div>
    </div>
  );
}
