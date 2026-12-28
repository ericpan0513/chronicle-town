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
): void {
  const def = FIGURE_MAP[fig.figureId];
  if (!def) return;

  const isElder = !fig.immortal && fig.maxLifespan - fig.age <= 12;
  const frame: 0 | 1 = Math.floor(timeSec * 3.2 + fig.spawnYear * 1.3) % 2 === 0 ? 0 : 1;

  ctx.save();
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
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 1, 14, 6.5, 0, 0, Math.PI * 2);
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
  }

  // Crisp tiny name tag under wooden base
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
  ctx.roundRect(-tw / 2, 6, tw, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillText(label, 0, 7.5);

  ctx.restore();
}

export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  canvasWidth: number,
): void {
  ctx.save();
  ctx.font = 'bold 11px "PingFang TC", "Noto Sans TC", sans-serif';
  const maxChars = 16;
  const display = text.length > maxChars ? `${text.slice(0, maxChars - 1)}…` : text;
  const padX = 8;
  const w = ctx.measureText(display).width + padX * 2;
  const h = 22;

  // Clamp X inside mobile viewport so bubbles never clip off screen edges
  const bx = Math.max(8, Math.min(canvasWidth - w - 8, x - w / 2));
  const by = Math.max(8, y - h - 6);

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
  ctx.fillText(display, bx + w / 2, by + h / 2 + 0.5);
  ctx.restore();
}

export function drawCitizenBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  canvasWidth: number,
): void {
  ctx.save();
  ctx.font = '600 9.5px "PingFang TC", "Noto Sans TC", sans-serif';
  const maxChars = 12;
  const display = text.length > maxChars ? `${text.slice(0, maxChars - 1)}…` : text;
  const padX = 6;
  const w = ctx.measureText(display).width + padX * 2;
  const h = 18;
  const bx = Math.max(8, Math.min(canvasWidth - w - 8, x - w / 2));
  const by = Math.max(8, y - h - 4);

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
