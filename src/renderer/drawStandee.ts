import { FIGURE_MAP } from '../data/figures';
import type { FigureInstance } from '../engine/types';
import {
  CHAR_SPRITE_H,
  CHAR_SPRITE_W,
  getCharacterPixelSprite,
} from './pixelCharacters';

const INK = '#2e1f14';

/**
 * Draws a crisp 32x44 HD-2D pixel-art historical figure on a wooden standee base
 * with 2-frame walk/idle animation, handheld props, aging silver hair, and immortal halo!
 */
export function drawPaperStandee(
  ctx: CanvasRenderingContext2D,
  fig: FigureInstance,
  x: number,
  y: number,
  scale: number,
  timeSec: number,
  isSelected: boolean,
  isElectedLeader = false,
  alpha = 1,
  labelOffsetY = 0,
): void {
  const def = FIGURE_MAP[fig.figureId];
  if (!def) return;

  const isElder = !fig.immortal && fig.maxLifespan - fig.age <= 12;
  const isNearEnd = !fig.immortal && fig.maxLifespan - fig.age <= 10;
  const frame: 0 | 1 = Math.floor(timeSec * 3.2 + fig.spawnYear * 1.3) % 2 === 0 ? 0 : 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);

  // Elected leader golden aura ring around base
  if (isElectedLeader) {
    ctx.strokeStyle = 'rgba(229, 178, 56, 0.9)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 1, 15.5, 7.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Selected crimson ring highlight around wooden standee base
  if (isSelected) {
    ctx.strokeStyle = '#c83e32';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 1, 15, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Blit cached crisp 32x44 HD-2D pixel character sprite (anchor wooden base center ~(15, 39) at (0, 1))
  const sprite = getCharacterPixelSprite(fig.figureId, {
    isElder,
    isImmortal: fig.immortal,
    frame,
    showBase: true,
  });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, -15, -38, CHAR_SPRITE_W, CHAR_SPRITE_H);

  // Tiny floating pixel golden star above head for elected leader
  if (isElectedLeader) {
    const bob = Math.round(Math.sin(timeSec * 3.5) * 1.2);
    ctx.fillStyle = '#2e1f14';
    ctx.fillRect(-3, -43 + bob, 6, 6);
    ctx.fillStyle = '#ffd859';
    ctx.fillRect(-2, -42 + bob, 4, 4);
    ctx.fillStyle = '#fff6c2';
    ctx.fillRect(-1, -41 + bob, 2, 2);
  } else if (isNearEnd) {
    // Amber hourglass badge warning player that elder is nearing end of lifespan
    const pulse = 0.72 + 0.28 * Math.sin(timeSec * 4.2);
    ctx.save();
    ctx.globalAlpha = alpha * pulse;
    ctx.font = 'bold 9.5px "PingFang TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏳', 11, -35);
    ctx.restore();
  }

  // Crisp tiny name tag under wooden base (shifted cleanly by labelOffsetY when nearby legends overlap)
  const tagY = 6 + labelOffsetY;
  ctx.font = 'bold 9.5px "Noto Serif TC", "PingFang TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const label = isElectedLeader ? `★${fig.name}` : fig.name;
  const tw = ctx.measureText(label).width + 8;
  ctx.fillStyle = isSelected
    ? 'rgba(255, 240, 224, 0.96)'
    : isElectedLeader
      ? 'rgba(255, 247, 214, 0.96)'
      : 'rgba(251, 245, 230, 0.92)';
  ctx.strokeStyle = isSelected
    ? '#b53229'
    : isElectedLeader
      ? '#c78c20'
      : 'rgba(63, 46, 31, 0.58)';
  ctx.lineWidth = isSelected || isElectedLeader ? 1.2 : 0.9;
  ctx.beginPath();
  ctx.roundRect(-tw / 2, tagY, tw, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillText(label, 0, tagY + 1.5);

  ctx.restore();
}

function wrapBubbleLines(text: string, maxPerLine = 12, maxChars = 22): string[] {
  const clipped = text.length > maxChars ? `${text.slice(0, maxChars - 1)}…` : text;
  if (clipped.length <= maxPerLine) return [clipped];
  return [clipped.slice(0, maxPerLine), clipped.slice(maxPerLine)];
}

export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  canvasWidth: number,
  safeTop = 10,
): void {
  ctx.save();
  ctx.font = 'bold 10.5px "PingFang TC", "Noto Sans TC", sans-serif';
  const lines = wrapBubbleLines(text, 12, 22);
  const padX = 8;
  const lineH = 13.5;
  const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const w = Math.min(canvasWidth - 16, maxLineW + padX * 2);
  const h = lines.length * lineH + 9;

  // Clamp inside mobile viewport & respect toast safe top zone
  const bx = Math.max(8, Math.min(canvasWidth - w - 8, x - w / 2));
  const by = Math.max(safeTop, y - h - 6);

  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#5a4028';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Pointer triangle
  const tipX = Math.max(bx + 10, Math.min(bx + w - 10, x));
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.moveTo(tipX - 4, by + h - 1);
  ctx.lineTo(tipX, by + h + 5);
  ctx.lineTo(tipX + 4, by + h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#332215';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + w / 2, by + 5 + lineH * (idx + 0.5));
  });
  ctx.restore();
}

export interface BubbleRect {
  bx: number;
  by: number;
  w: number;
  h: number;
  tipX: number;
  tailUp: boolean;
  lines: string[];
}

export function layoutDualBubbles(
  ctx: CanvasRenderingContext2D,
  textA: string,
  ax: number,
  ay: number,
  textB: string,
  bxPt: number,
  byPt: number,
  canvasWidth: number,
  canvasHeight: number,
  hasActiveToast: boolean,
): { a: BubbleRect; b: BubbleRect } {
  const safeTop = hasActiveToast ? 82 : 10;
  const maxW = Math.max(120, Math.min(182, canvasWidth * 0.48));
  ctx.font = 'bold 10.5px "PingFang TC", "Noto Sans TC", sans-serif';
  const measureBox = (raw: string) => {
    const lines = wrapBubbleLines(raw, 11, 22);
    const mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const w = Math.min(maxW, mw + 26);
    const h = lines.length * 13.5 + 10;
    return { lines, w, h };
  };

  const mA = measureBox(textA);
  const mB = measureBox(textB);
  const aLeft = ax <= bxPt;

  const boxA: BubbleRect = {
    bx: aLeft
      ? Math.max(8, Math.min(canvasWidth - mA.w - 8, ax - mA.w * 0.65))
      : Math.max(8, Math.min(canvasWidth - mA.w - 8, ax - mA.w * 0.35)),
    by: Math.max(safeTop, ay - mA.h - 42),
    w: mA.w,
    h: mA.h,
    tipX: ax,
    tailUp: false,
    lines: mA.lines,
  };

  const boxB: BubbleRect = {
    bx: !aLeft
      ? Math.max(8, Math.min(canvasWidth - mB.w - 8, bxPt - mB.w * 0.65))
      : Math.max(8, Math.min(canvasWidth - mB.w - 8, bxPt - mB.w * 0.35)),
    by: Math.max(safeTop, byPt - mB.h - 42),
    w: mB.w,
    h: mB.h,
    tipX: bxPt,
    tailUp: false,
    lines: mB.lines,
  };

  // Resolve AABB overlap cleanly on narrow 390px screens (even when toast pins A to safeTop)
  const overlapX = boxA.bx < boxB.bx + boxB.w + 4 && boxA.bx + boxA.w + 4 > boxB.bx;
  const overlapY = boxA.by < boxB.by + boxB.h + 4 && boxA.by + boxA.h + 4 > boxB.by;
  if (overlapX && overlapY) {
    const belowB = Math.max(byPt + 24, boxA.by + boxA.h + 6);
    if (belowB + boxB.h < canvasHeight - 10) {
      boxB.by = belowB;
      boxB.tailUp = true;
    } else if (boxB.by - boxA.h - 8 >= safeTop) {
      boxA.by = boxB.by - boxA.h - 8;
    } else {
      boxB.by = Math.min(canvasHeight - boxB.h - 8, boxA.by + boxA.h + 6);
      boxB.tailUp = true;
    }
  }

  return { a: boxA, b: boxB };
}

export function drawStaggeredBubble(
  ctx: CanvasRenderingContext2D,
  rect: BubbleRect,
  stepBadge: '①' | '②',
  robeColor: string,
  alpha: number,
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const { bx, by, w, h, tipX, tailUp, lines } = rect;
  const clampedTipX = Math.max(bx + 12, Math.min(bx + w - 12, tipX));

  ctx.fillStyle = '#fffcf4';
  ctx.strokeStyle = '#5a4028';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // 3px robe color left accent bar
  ctx.fillStyle = robeColor;
  ctx.fillRect(bx + 2, by + 4, 3, h - 8);

  // Pointer triangle (flipped up when stacked below actor)
  ctx.fillStyle = '#fffcf4';
  ctx.beginPath();
  if (tailUp) {
    ctx.moveTo(clampedTipX - 4, by + 1);
    ctx.lineTo(clampedTipX, by - 5);
    ctx.lineTo(clampedTipX + 4, by + 1);
  } else {
    ctx.moveTo(clampedTipX - 4, by + h - 1);
    ctx.lineTo(clampedTipX, by + h + 5);
    ctx.lineTo(clampedTipX + 4, by + h - 1);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 9.5px "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#8b6232';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(stepBadge, bx + 7, by + 4);

  ctx.font = 'bold 10.5px "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#2e1f14';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  lines.forEach((line, idx) => {
    const startX = idx === 0 ? bx + 19 : bx + 9;
    const textMaxW = idx === 0 ? Math.max(20, w - 24) : Math.max(20, w - 14);
    ctx.fillText(line, startX, by + 5 + 13.5 * (idx + 0.5), textMaxW);
  });
  ctx.restore();
}

export function drawCitizenBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  canvasWidth: number,
  safeTop = 8,
): void {
  ctx.save();
  ctx.font = '600 9.5px "PingFang TC", "Noto Sans TC", sans-serif';
  const maxChars = 12;
  const display = text.length > maxChars ? `${text.slice(0, maxChars - 1)}…` : text;
  const padX = 6;
  const w = ctx.measureText(display).width + padX * 2;
  const h = 18;
  const bx = Math.max(8, Math.min(canvasWidth - w - 8, x - w / 2));
  const by = Math.max(safeTop, y - h - 4);

  ctx.fillStyle = 'rgba(255, 250, 238, 0.86)';
  ctx.strokeStyle = 'rgba(107, 82, 57, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4a3522';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(display, bx + w / 2, by + h / 2 + 0.5);
  ctx.restore();
}
