import type { EraId } from '../engine/types';

export interface EraPalette {
  deskBg: string;
  deskTint: string;
  grassLight: string;
  grassDark: string;
  pathColor: string;
  pathStroke: string;
  edgeTop: string;
  edgeSideLeft: string;
  edgeSideRight: string;
  ink: string;
}

export const ERA_PALETTES: Record<EraId, EraPalette> = {
  1: {
    deskBg: '#dfd0b4',
    deskTint: 'rgba(182, 146, 94, 0.14)',
    grassLight: '#b9c682',
    grassDark: '#a5b56f',
    pathColor: '#dcc79d',
    pathStroke: '#9c835d',
    edgeTop: '#c2ad83',
    edgeSideLeft: '#b99b6b',
    edgeSideRight: '#92754c',
    ink: '#3f2e1f',
  },
  2: {
    deskBg: '#e2d2b0',
    deskTint: 'rgba(196, 152, 74, 0.14)',
    grassLight: '#b8c37c',
    grassDark: '#a3b069',
    pathColor: '#e2cca0',
    pathStroke: '#967c52',
    edgeTop: '#c9b182',
    edgeSideLeft: '#b8955d',
    edgeSideRight: '#8c6c41',
    ink: '#3c2a1b',
  },
  3: {
    deskBg: '#dcc9a9',
    deskTint: 'rgba(165, 108, 72, 0.13)',
    grassLight: '#a9bc7b',
    grassDark: '#95aa67',
    pathColor: '#d4c3a3',
    pathStroke: '#827158',
    edgeTop: '#bfa984',
    edgeSideLeft: '#a68761',
    edgeSideRight: '#7d6245',
    ink: '#38271c',
  },
  4: {
    deskBg: '#d5c7b2',
    deskTint: 'rgba(122, 104, 88, 0.14)',
    grassLight: '#9eb282',
    grassDark: '#8ba170',
    pathColor: '#c9c1b2',
    pathStroke: '#736c61',
    edgeTop: '#b8ab98',
    edgeSideLeft: '#968572',
    edgeSideRight: '#6f6052',
    ink: '#302721',
  },
  5: {
    deskBg: '#cad0d4',
    deskTint: 'rgba(66, 98, 132, 0.14)',
    grassLight: '#97bb92',
    grassDark: '#82a97e',
    pathColor: '#d9dde0',
    pathStroke: '#6d7b87',
    edgeTop: '#b4bcc2',
    edgeSideLeft: '#8996a1',
    edgeSideRight: '#5e6b78',
    ink: '#242c36',
  },
};

let cachedGrainPattern: CanvasPattern | null = null;

export function getPaperGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (cachedGrainPattern) return cachedGrainPattern;
  if (typeof document === 'undefined') return null;

  const off = document.createElement('canvas');
  off.width = 128;
  off.height = 128;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.clearRect(0, 0, 128, 128);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i += 1) {
    const x = rand() * 128;
    const y = rand() * 128;
    const alpha = 0.02 + rand() * 0.035;
    octx.fillStyle = rand() > 0.5 ? `rgba(74, 51, 28, ${alpha})` : `rgba(255, 248, 232, ${alpha})`;
    octx.fillRect(x, y, 1.5, 1.5);
  }

  cachedGrainPattern = ctx.createPattern(off, 'repeat');
  return cachedGrainPattern;
}

export function drawAntiqueMapDesk(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  era: EraId,
): void {
  const pal = ERA_PALETTES[era];

  // Warm parchment base
  ctx.fillStyle = pal.deskBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle radial era glow
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    20,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72,
  );
  grad.addColorStop(0, 'rgba(255, 249, 234, 0.42)');
  grad.addColorStop(0.7, pal.deskTint);
  grad.addColorStop(1, 'rgba(72, 48, 27, 0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Antique world-map latitude/longitude rhumb lines
  ctx.save();
  ctx.strokeStyle = 'rgba(110, 82, 52, 0.13)';
  ctx.lineWidth = 1;
  const step = 46;
  for (let x = -height; x < width + height; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + height * 0.45, height);
    ctx.stroke();
  }
  for (let y = 24; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y - 28);
    ctx.stroke();
  }

  // Stylized vintage map landmasses in corners
  ctx.fillStyle = 'rgba(155, 126, 86, 0.16)';
  ctx.strokeStyle = 'rgba(105, 78, 48, 0.22)';
  ctx.lineWidth = 1.2;

  // Top-left continent silhouette
  ctx.beginPath();
  ctx.moveTo(-10, 12);
  ctx.quadraticCurveTo(58, 8, 92, 38);
  ctx.quadraticCurveTo(118, 66, 62, 86);
  ctx.quadraticCurveTo(22, 92, -10, 74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top-right archipelago silhouette
  ctx.beginPath();
  ctx.moveTo(width + 10, 26);
  ctx.quadraticCurveTo(width - 68, 20, width - 98, 56);
  ctx.quadraticCurveTo(width - 70, 96, width + 10, 108);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bottom-left coastline
  ctx.beginPath();
  ctx.moveTo(-10, height - 92);
  ctx.quadraticCurveTo(64, height - 76, 86, height - 22);
  ctx.lineTo(-10, height + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle antique compass rose in top-right corner
  const cx = width - 40;
  const cy = 44;
  ctx.strokeStyle = 'rgba(105, 78, 48, 0.25)';
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 23);
  ctx.lineTo(cx + 4, cy);
  ctx.lineTo(cx, cy + 23);
  ctx.lineTo(cx - 4, cy);
  ctx.closePath();
  ctx.fillStyle = 'rgba(130, 82, 46, 0.22)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 21, cy);
  ctx.lineTo(cx, cy - 3);
  ctx.lineTo(cx + 21, cy);
  ctx.lineTo(cx, cy + 3);
  ctx.closePath();
  ctx.fill();

  const grain = getPaperGrainPattern(ctx);
  if (grain) {
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}
