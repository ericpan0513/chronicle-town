import { WONDER_MAP } from '../data/events';
import type { BuildingInstance } from '../engine/types';
import {
  getCampfireSprite,
  getGenericBuildingSprite,
  getWonderSprite,
} from './pixelBuildings';

function springScale(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped >= 1) return 1;
  return 1 - Math.pow(2, -8 * clamped) * Math.cos(clamped * Math.PI * 2.5);
}

/**
 * Draws a crisp HD-2D isometric pixel-art building, campfire, or historical wonder
 * with live pixel smoke puffs and golden era-upgrade construction sparkles!
 */
export function drawBuilding(
  ctx: CanvasRenderingContext2D,
  b: BuildingInstance,
  x: number,
  y: number,
  scaleFactor: number,
  timeSec: number,
): void {
  const pop = springScale(b.popAnim);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scaleFactor * pop, scaleFactor * pop);
  ctx.imageSmoothingEnabled = false;

  if (b.kind === 'campfire') {
    const frame = Math.floor(timeSec * 6) % 3;
    const sprite = getCampfireSprite(frame);
    // Warm flickering ground glow under campfire
    const glowR = 14 + Math.sin(timeSec * 8) * 1.6;
    const grad = ctx.createRadialGradient(0, -3, 2, 0, -3, glowR);
    grad.addColorStop(0, 'rgba(255, 192, 72, 0.36)');
    grad.addColorStop(1, 'rgba(255, 120, 32, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, -1, glowR, glowR * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.drawImage(sprite, -16, -25, 32, 32);
  } else if (b.kind === 'wonder') {
    const wDef = b.wonderId ? WONDER_MAP[b.wonderId] : undefined;
    const relayStage = b.relayStage ?? 1;
    const visualType =
      b.wonderId === 'stone_rocket' && relayStage >= 3
        ? 'starship_pad'
        : (wDef?.visualType ?? 'stone_rocket');
    const sprite = getWonderSprite(visualType);

    // Stage 3 golden ground aura pulsing beneath legendary multi-generation wonders
    if (relayStage >= 3) {
      const auraR = 26 + Math.sin(timeSec * 4) * 2.5;
      const grad = ctx.createRadialGradient(0, -4, 4, 0, -4, auraR);
      grad.addColorStop(0, 'rgba(255, 218, 92, 0.34)');
      grad.addColorStop(1, 'rgba(255, 190, 48, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -1, auraR, auraR * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Anchor bottom-center (34, 68) at (0, 2)
    ctx.drawImage(sprite, -34, -66, 68, 78);

    // Live animated pixel smoke / exhaust for steam & rocket landmarks
    if (visualType === 'steam_tower') {
      drawPixelSmokePuffs(ctx, 11, -40, timeSec, '#e8e4dc');
    } else if (visualType === 'starship_pad') {
      drawPixelSmokePuffs(ctx, 6, -12, timeSec * 1.4, '#ffd278');
    } else if (visualType === 'stone_rocket') {
      drawPixelSmokePuffs(ctx, 0, -4, timeSec * 1.2, '#f5c07a');
    }

    // Generational Relay Stage visual badges & stardust
    if (relayStage >= 2) {
      drawWonderRelayEmblem(ctx, relayStage, timeSec);
    }
  } else {
    const sprite = getGenericBuildingSprite(b.eraBuilt, b.kind);
    // Anchor bottom-center (28, 55) at (0, 2)
    ctx.drawImage(sprite, -28, -53, 56, 64);

    // Live animated pixel smoke for industrial workshops & townhouses
    if (b.eraBuilt === 4 && (b.kind === 'workshop' || b.kind === 'housing')) {
      const sx = b.kind === 'workshop' ? 8 : 7;
      const sy = b.kind === 'workshop' ? -38 : -36;
      drawPixelSmokePuffs(ctx, sx, sy, timeSec + b.gridX * 0.7, '#e6e2da');
    } else if (b.eraBuilt === 2 && b.kind === 'workshop') {
      drawPixelSmokePuffs(ctx, 9, -29, timeSec + b.gridY * 0.6, '#d9cfc2');
    }

    // Co-Created Cross-Domain Landmark golden star emblem
    if (b.coCreators) {
      const bob = Math.round(Math.sin(timeSec * 3.4 + b.gridX) * 1.6);
      const sy = -49 + bob;
      ctx.fillStyle = '#5c3408';
      ctx.fillRect(-4, sy, 8, 2);
      ctx.fillRect(-1, sy - 3, 2, 8);
      ctx.fillStyle = '#ffd54a';
      ctx.fillRect(-3, sy, 6, 2);
      ctx.fillRect(-1, sy - 2, 2, 6);
      ctx.fillStyle = '#fff9d6';
      ctx.fillRect(-1, sy, 2, 2);
    }
  }

  // Golden pixel construction sparkle burst during pop-up / era renovation!
  if (b.popAnim < 0.92) {
    const progress = b.popAnim;
    const alpha = Math.max(0, 1 - progress);
    ctx.fillStyle = `rgba(255, 224, 102, ${alpha.toFixed(2)})`;
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2 + progress * 2.4;
      const dist = 6 + progress * 18;
      const px = Math.round(Math.cos(angle) * dist);
      const py = Math.round(-14 + Math.sin(angle) * dist * 0.6 - progress * 10);
      ctx.fillRect(px, py, 2.5, 2.5);
    }
  }

  ctx.restore();
}

function drawPixelSmokePuffs(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  t: number,
  color: string,
): void {
  for (let i = 0; i < 3; i += 1) {
    const phase = (t * 0.65 + i * 0.33) % 1;
    const sx = Math.round(originX + Math.sin(phase * 4 + i) * 3 + phase * 4);
    const sy = Math.round(originY - phase * 14);
    const size = phase < 0.5 ? 3 : 4;
    ctx.globalAlpha = Math.max(0, (1 - phase) * 0.78);
    ctx.fillStyle = color;
    ctx.fillRect(sx, sy, size, size);
    ctx.fillRect(sx + 1, sy - 1, size - 1, size - 1);
  }
  ctx.globalAlpha = 1;
}

function drawWonderRelayEmblem(
  ctx: CanvasRenderingContext2D,
  relayStage: number,
  timeSec: number,
): void {
  const bob = Math.round(Math.sin(timeSec * 3.2) * 1.5);
  const topY = -61 + bob;

  if (relayStage >= 3) {
    // Stage 3: Golden 3-prong pixel crown + twinkling stardust
    ctx.fillStyle = '#5c3408';
    ctx.fillRect(-6, topY - 1, 12, 6);
    ctx.fillStyle = '#ffd54a';
    ctx.fillRect(-5, topY + 2, 10, 2);
    ctx.fillRect(-5, topY, 2, 2);
    ctx.fillRect(-1, topY - 2, 2, 4);
    ctx.fillRect(3, topY, 2, 2);
    ctx.fillStyle = '#fff4b8';
    ctx.fillRect(-1, topY - 1, 2, 1);

    // Rising golden stardust pixels
    for (let i = 0; i < 3; i += 1) {
      const phase = (timeSec * 0.8 + i * 0.33) % 1;
      const px = Math.round(Math.sin(phase * 5 + i * 2.1) * 14);
      const py = Math.round(-20 - phase * 42);
      ctx.globalAlpha = Math.max(0, (1 - phase) * 0.9);
      ctx.fillStyle = i % 2 === 0 ? '#ffe066' : '#fff8d1';
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.globalAlpha = 1;
  } else {
    // Stage 2: Silver-azure star emblem + gentle shimmer
    ctx.fillStyle = '#2d4766';
    ctx.fillRect(-4, topY + 1, 8, 2);
    ctx.fillRect(-1, topY - 2, 2, 8);
    ctx.fillStyle = '#cfe8ff';
    ctx.fillRect(-3, topY + 1, 6, 2);
    ctx.fillRect(-1, topY - 1, 2, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, topY + 1, 2, 2);

    const phase = (timeSec * 0.7) % 1;
    ctx.globalAlpha = Math.max(0, (1 - phase) * 0.8);
    ctx.fillStyle = '#d8eeff';
    ctx.fillRect(Math.round(8 + Math.sin(phase * 4) * 3), Math.round(-36 - phase * 18), 2, 2);
    ctx.globalAlpha = 1;
  }
}
