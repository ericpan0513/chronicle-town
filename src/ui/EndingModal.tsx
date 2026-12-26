import { useEffect, useState } from 'react';
import { ENDING_MAP } from '../data/endings';
import { computeRunScore } from '../engine/storage';
import type { CityState } from '../engine/types';
import { exportPosterBlob, renderChroniclePoster } from '../renderer/chronicleCard';

interface EndingModalProps {
  state: CityState;
  onRestart: () => void;
}

export function EndingModal({ state, onRestart }: EndingModalProps) {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterCanvas, setPosterCanvas] = useState<HTMLCanvasElement | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  const ending = state.completedEndingId ? ENDING_MAP[state.completedEndingId] : null;

  useEffect(() => {
    if (!ending) return;
    const canvas = renderChroniclePoster(state, ending);
    setPosterCanvas(canvas);
    setPosterUrl(canvas.toDataURL('image/png'));
  }, [ending, state]);

  if (!ending) return null;

  const score = computeRunScore(state);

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
      <div className="parchment-modal" role="dialog" aria-label={`結局：${ending.title}`}>
        <h2 className="modal-title">
          <span>{ending.isVictory ? '🏆' : '🔥'} 結局：{ending.title}</span>
          <span className="rarity-badge SSR">{ending.stampText}</span>
        </h2>
        <p className="modal-subtitle">
          {ending.subtitle} · 文明總分 <strong>{score}</strong>
        </p>

        {posterUrl && (
          <img
            src={posterUrl}
            alt="城市歪史編年史戰報長圖"
            className="poster-preview-img"
          />
        )}

        {shareMsg && (
          <div style={{ fontSize: 12, color: '#3f7350', fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>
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

        <button type="button" className="primary-btn" onClick={onRestart}>
          📖 再寫一局歪史（帶著新解鎖遺產！）
        </button>
      </div>
    </div>
  );
}
