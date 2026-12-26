import { getEraDef, REGIME_LABELS } from '../data/eras';
import { WONDER_MAP } from '../data/events';
import { computeRunScore } from '../engine/storage';
import type { CityState, EndingDef } from '../engine/types';

function wrapChineseLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3,
): string[] {
  const lines: string[] = [];
  let current = '';
  for (const ch of text) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function renderChroniclePoster(
  state: CityState,
  ending: EndingDef,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Vintage parchment background
  const grad = ctx.createLinearGradient(0, 0, 0, 1400);
  grad.addColorStop(0, '#f3e5c7');
  grad.addColorStop(0.5, '#ebd8b2');
  grad.addColorStop(1, '#dec597');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1400);

  // Decorative double ink border
  ctx.strokeStyle = '#4a321f';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 836, 1336);
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, 808, 1308);

  // Top header ribbon
  ctx.fillStyle = '#3f2a1a';
  ctx.font = 'bold 30px "Noto Serif TC", "PingFang TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('《紙上歪史》官方編年戰報', 450, 108);

  ctx.fillStyle = '#7c2b22';
  ctx.font = 'bold 64px "Noto Serif TC", "PingFang TC", serif';
  ctx.fillText(state.cityName, 450, 186);

  const eraName = getEraDef(state.era).name;
  ctx.fillStyle = '#5a4029';
  ctx.font = '26px "Noto Serif TC", serif';
  ctx.fillText(
    `終局紀元：${eraName} · 歷時 ${state.year} 年 · ${REGIME_LABELS[state.regime]}`,
    450,
    236,
  );

  // Red wax-seal ending stamp on top right
  ctx.save();
  ctx.translate(742, 178);
  ctx.rotate(0.12);
  ctx.fillStyle = '#9e2a2b';
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6c1818';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#f2d39c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fdf4df';
  ctx.font = 'bold 26px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ending.stampText.slice(0, 2), 0, -16);
  ctx.fillText(ending.stampText.slice(2, 4), 0, 18);
  ctx.restore();

  // Ending banner box
  ctx.fillStyle = 'rgba(255, 250, 238, 0.72)';
  ctx.strokeStyle = '#7c5d3b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(74, 274, 752, 166, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8b2424';
  ctx.font = 'bold 42px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(`結局：${ending.title}`, 450, 330);

  ctx.fillStyle = '#3f2b1b';
  ctx.font = '23px "Noto Serif TC", serif';
  const epLines = wrapChineseLines(ctx, ending.chronicleEpilogue, 690, 3);
  epLines.forEach((line, idx) => {
    ctx.fillText(line, 450, 374 + idx * 32);
  });

  // 4-Stat Score Ribbon
  const score = computeRunScore(state);
  const statsItems = [
    { label: '科技', val: Math.round(state.stats.tech) },
    { label: '繁榮', val: Math.round(state.stats.prosperity) },
    { label: '武力', val: Math.round(state.stats.military) },
    { label: '文明總分', val: score },
  ];
  statsItems.forEach((item, i) => {
    const bx = 74 + i * 192;
    ctx.fillStyle = 'rgba(250, 241, 220, 0.85)';
    ctx.strokeStyle = '#8f724d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, 468, 176, 94, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6c4f33';
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.fillText(item.label, bx + 88, 502);
    ctx.fillStyle = '#2f1e12';
    ctx.font = 'bold 34px "Noto Serif TC", serif';
    ctx.fillText(String(item.val), bx + 88, 544);
  });

  // Selected 5 Historical Chronicle Highlights
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7c2b22';
  ctx.font = 'bold 28px "Noto Serif TC", serif';
  ctx.fillText('📜 本局歪史大事記', 78, 610);

  const chronicleLogs = state.logs
    .filter((l) => l.highlight || l.kind === 'chronicle' || l.kind === 'wonder' || l.kind === 'era')
    .slice(-5);

  let cy = 652;
  for (const log of chronicleLogs) {
    if (cy > 975) break;
    ctx.fillStyle = '#9e2a2b';
    ctx.font = 'bold 21px "Noto Serif TC", serif';
    ctx.fillText(`【第 ${log.year} 年】`, 78, cy);

    ctx.fillStyle = '#332215';
    ctx.font = '21px "Noto Serif TC", serif';
    const lines = wrapChineseLines(ctx, log.text, 620, 2);
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, 206, cy + idx * 26);
    });
    cy += Math.max(50, lines.length * 26 + 14);
  }

  // MVP Figure & Wonders Footer Card
  ctx.fillStyle = 'rgba(255, 250, 238, 0.72)';
  ctx.strokeStyle = '#7c5d3b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(74, 1020, 752, 240, 16);
  ctx.fill();
  ctx.stroke();

  const mvp = [...state.figures].sort((a, b) => b.contributionScore - a.contributionScore)[0];
  ctx.fillStyle = '#7c2b22';
  ctx.font = 'bold 28px "Noto Serif TC", serif';
  ctx.fillText(`🏆 本局功臣 MVP：${mvp ? `${mvp.name}（享年 ${mvp.age} 歲）` : '無名英雄'}`, 104, 1072);

  const wonderNames = state.wondersBuilt
    .map((id) => WONDER_MAP[id]?.name)
    .filter(Boolean)
    .slice(0, 6);
  ctx.fillStyle = '#3f2b1b';
  ctx.font = 'bold 24px "Noto Serif TC", serif';
  ctx.fillText(`🏛️ 紙上奇觀（共 ${state.wondersBuilt.length} 座）：`, 104, 1126);

  ctx.font = '22px "Noto Serif TC", serif';
  const wonderText = wonderNames.length > 0 ? wonderNames.join(' · ') : '尚無奇觀，純靠紙片人肉身硬撐';
  const wLines = wrapChineseLines(ctx, wonderText, 690, 2);
  wLines.forEach((ln, idx) => {
    ctx.fillText(ln, 104, 1168 + idx * 32);
  });

  ctx.fillStyle = '#6c5338';
  ctx.font = '20px "Noto Sans TC", sans-serif';
  ctx.fillText(
    `共迎來 ${state.figures.length} 位跨時代名人 · 觸發 ${state.triggeredEvents.length} 樁大事件`,
    104,
    1236,
  );

  // Bottom watermark
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a6246';
  ctx.font = '20px "Noto Serif TC", serif';
  ctx.fillText('— 《紙上歪史》手機網頁立體書小遊戲 —', 450, 1326);

  return canvas;
}

export function exportPosterBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
