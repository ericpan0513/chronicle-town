import type {
  CivScarId,
  DisasterVfxType,
  InteractionMood,
  RelationType,
} from '../engine/types';
import { GRID_SIZE } from '../engine/types';
import { gridToScreen, type IsoViewport } from './isoMath';

/**
 * Clips drawing context to the 9x9 isometric paper island diamond so weather/particles
 * stay tastefully framed on the diorama board (zero shadowBlur for steady 60fps mobile).
 */
export function clipIslandDiamond(ctx: CanvasRenderingContext2D, vp: IsoViewport): void {
  const top = gridToScreen(0, 0, vp);
  const right = gridToScreen(GRID_SIZE, 0, vp);
  const bottom = gridToScreen(GRID_SIZE, GRID_SIZE, vp);
  const left = gridToScreen(0, GRID_SIZE, vp);
  ctx.beginPath();
  ctx.moveTo(top.x, top.y - vp.tileH * 0.55);
  ctx.lineTo(right.x + 8, right.y);
  ctx.lineTo(bottom.x, bottom.y + vp.tileH * 0.65);
  ctx.lineTo(left.x - 8, left.y);
  ctx.closePath();
  ctx.clip();
}

export function drawDisasterVfx(
  ctx: CanvasRenderingContext2D,
  effect: DisasterVfxType,
  progress: number, // 0..1 over ~3.8s
  timeSec: number,
  vp: IsoViewport,
  targetTile?: { gx: number; gy: number },
): void {
  if (progress <= 0 || progress >= 1) return;
  const fade = progress < 0.15 ? progress / 0.15 : progress > 0.72 ? (1 - progress) / 0.28 : 1;

  ctx.save();
  clipIslandDiamond(ctx, vp);

  const cx = targetTile ? gridToScreen(targetTile.gx, targetTile.gy, vp).x : vp.width * 0.5;
  const cy = targetTile ? gridToScreen(targetTile.gx, targetTile.gy, vp).y : vp.height * 0.5;

  if (effect === 'quake') {
    // Crack line + dust squares near epicenter
    ctx.strokeStyle = `rgba(60, 38, 22, ${0.68 * fade})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 44, cy - 8);
    ctx.lineTo(cx - 18, cy + 4);
    ctx.lineTo(cx + 2, cy - 5);
    ctx.lineTo(cx + 24, cy + 7);
    ctx.lineTo(cx + 46, cy + 1);
    ctx.stroke();
    ctx.fillStyle = `rgba(182, 152, 118, ${0.55 * fade})`;
    for (let i = 0; i < 16; i += 1) {
      const ang = (i / 16) * Math.PI * 2 + progress * 0.8;
      const dist = 10 + progress * 54 + (i % 3) * 8;
      const px = Math.round(cx + Math.cos(ang) * dist);
      const py = Math.round(cy + Math.sin(ang) * dist * 0.48 - Math.sin(progress * Math.PI) * 14);
      ctx.fillRect(px, py, 4, 4);
    }
  } else if (effect === 'wildfire') {
    ctx.fillStyle = `rgba(218, 72, 24, ${0.14 * fade})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
    for (let i = 0; i < 20; i += 1) {
      const drift = (timeSec * 36 + i * 19) % 72;
      const sway = Math.sin(timeSec * 4 + i) * 12;
      const px = Math.round(cx - 42 + ((i * 17) % 84) + sway);
      const py = Math.round(cy + 14 - drift);
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 214, 70, ${0.85 * fade})` : i % 3 === 1 ? `rgba(232, 92, 28, ${0.8 * fade})` : `rgba(68, 56, 48, ${0.55 * fade})`;
      ctx.fillRect(px, py, i % 3 === 2 ? 6 : 4, i % 3 === 2 ? 6 : 4);
    }
  } else if (effect === 'monsoon') {
    ctx.fillStyle = `rgba(48, 86, 128, ${0.18 * fade})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
    ctx.strokeStyle = `rgba(176, 214, 248, ${0.72 * fade})`;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 26; i += 1) {
      const rx = ((i * 47 + timeSec * 140) % (vp.width + 60)) - 30;
      const ry = ((i * 61 + timeSec * 280) % (vp.height + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(Math.round(rx), Math.round(ry));
      ctx.lineTo(Math.round(rx - 8), Math.round(ry + 16));
      ctx.stroke();
    }
  } else if (effect === 'locust') {
    ctx.fillStyle = `rgba(168, 138, 42, ${0.12 * fade})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
    ctx.fillStyle = `rgba(88, 66, 20, ${0.82 * fade})`;
    for (let i = 0; i < 24; i += 1) {
      const lx = ((i * 53 + timeSec * 115) % (vp.width + 40)) - 20;
      const ly = 50 + ((i * 37) % Math.max(80, vp.height - 100)) + Math.sin(timeSec * 8 + i) * 10;
      ctx.fillRect(Math.round(lx), Math.round(ly), 5, 3);
    }
  } else if (effect === 'smog') {
    ctx.fillStyle = `rgba(128, 114, 68, ${0.28 * fade})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
    ctx.fillStyle = `rgba(98, 88, 58, ${0.26 * fade})`;
    for (let i = 0; i < 10; i += 1) {
      const sx = ((i * 71 + timeSec * 22) % (vp.width + 90)) - 45;
      const sy = 40 + ((i * 43) % Math.max(90, vp.height - 80));
      ctx.fillRect(Math.round(sx), Math.round(sy), 44, 14);
    }
  } else if (effect === 'snow') {
    ctx.fillStyle = `rgba(196, 212, 226, ${0.22 * fade})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.88 * fade})`;
    for (let i = 0; i < 26; i += 1) {
      const sx = ((i * 59 + Math.sin(timeSec * 1.5 + i) * 20) % vp.width + vp.width) % vp.width;
      const sy = (i * 31 + timeSec * 44) % vp.height;
      ctx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
    }
  } else if (effect === 'solar_storm') {
    // Vivid crimson/cyan aurora ribbons + pixel glitch flickers
    ctx.fillStyle = `rgba(38, 18, 66, ${0.22 * fade})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
    for (let i = 0; i < 3; i += 1) {
      const yy = vp.height * (0.24 + i * 0.14) + Math.sin(timeSec * 3 + i) * 14;
      ctx.fillStyle = i % 2 === 0 ? `rgba(64, 240, 214, ${0.24 * fade})` : `rgba(255, 84, 128, ${0.22 * fade})`;
      ctx.fillRect(0, Math.round(yy), vp.width, 14);
    }
    ctx.fillStyle = `rgba(255, 248, 176, ${0.78 * fade})`;
    for (let i = 0; i < 8; i += 1) {
      const gx = Math.round(((Math.sin(timeSec * 23 + i * 9) + 1) * 0.5) * vp.width);
      const gy = Math.round(((Math.cos(timeSec * 19 + i * 5) + 1) * 0.5) * vp.height);
      ctx.fillRect(gx, gy, 10, 2);
    }
  } else if (effect === 'drought') {
    // Warm parched amber wash + rising heat shimmer bars
    ctx.fillStyle = `rgba(218, 148, 52, ${0.22 * fade})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
    ctx.fillStyle = `rgba(255, 224, 130, ${0.32 * fade})`;
    for (let i = 0; i < 12; i += 1) {
      const hx = 28 + ((i * 39) % Math.max(80, vp.width - 56));
      const hy = vp.height - ((timeSec * 32 + i * 29) % (vp.height * 0.75));
      ctx.fillRect(Math.round(hx), Math.round(hy), 16, 2);
    }
  } else if (effect === 'plague') {
    // Muted olive-violet miasma wisps
    ctx.fillStyle = `rgba(92, 114, 62, ${0.18 * fade})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
    for (let i = 0; i < 14; i += 1) {
      const px = Math.round(cx + Math.sin(timeSec * 1.4 + i * 1.2) * 86);
      const py = Math.round(cy + Math.cos(timeSec * 1.1 + i * 1.5) * 44);
      ctx.fillStyle = i % 2 === 0 ? `rgba(116, 152, 74, ${0.36 * fade})` : `rgba(94, 68, 118, ${0.28 * fade})`;
      ctx.fillRect(px, py, 8, 5);
    }
  }

  ctx.restore();
}

export function drawScarAmbientVfx(
  ctx: CanvasRenderingContext2D,
  scarIds: CivScarId[],
  timeSec: number,
  vp: IsoViewport,
): void {
  if (scarIds.length === 0) return;
  ctx.save();
  clipIslandDiamond(ctx, vp);

  if (scarIds.includes('volcanic_winter')) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (let i = 0; i < 8; i += 1) {
      const sx = (i * 57 + timeSec * 10) % vp.width;
      const sy = (i * 41 + timeSec * 18) % vp.height;
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
    }
  }
  if (scarIds.includes('war_ravaged')) {
    ctx.fillStyle = 'rgba(180, 92, 48, 0.25)';
    for (let i = 0; i < 6; i += 1) {
      const ex = 40 + ((i * 63 + timeSec * 14) % Math.max(80, vp.width - 80));
      const ey = vp.height - ((timeSec * 22 + i * 37) % Math.max(80, vp.height));
      ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
    }
  }
  if (scarIds.includes('plague_shadow')) {
    ctx.fillStyle = 'rgba(104, 138, 68, 0.16)';
    for (let i = 0; i < 5; i += 1) {
      const mx = 50 + ((i * 71 + Math.sin(timeSec + i) * 18) % Math.max(80, vp.width - 100));
      const my = vp.height * 0.55 + Math.cos(timeSec * 0.8 + i) * 28;
      ctx.fillRect(Math.round(mx), Math.round(my), 6, 4);
    }
  }

  ctx.restore();
}

export function drawHeroRescueOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  icon: string,
  badgeText: string,
  progress: number,
  canvasWidth = 390,
  safeTop = 10,
): void {
  if (progress <= 0 || progress >= 1) return;
  const alpha = progress < 0.15 ? progress / 0.15 : progress > 0.78 ? (1 - progress) / 0.22 : 1;
  const floatY = y - 48 - Math.sin(progress * Math.PI) * 10;

  ctx.save();
  ctx.globalAlpha = alpha;
  // Golden pixel shield halo
  ctx.strokeStyle = '#ffd659';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 18 + Math.sin(progress * 10) * 2, 8.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  const label = `${icon} ${badgeText}`;
  ctx.font = 'bold 10px "PingFang TC", "Noto Sans TC", sans-serif';
  const tw = Math.min(canvasWidth - 16, ctx.measureText(label).width + 12);
  const bx = Math.round(Math.max(8, Math.min(canvasWidth - tw - 8, x - tw / 2)));
  const by = Math.round(Math.max(safeTop, floatY - 12));
  ctx.fillStyle = '#2d4e38';
  ctx.strokeStyle = '#f5d477';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, tw, 18, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff9e6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + tw / 2, by + 9.5, tw - 8);
  ctx.restore();
}

export function drawRelationArc(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  type: RelationType | InteractionMood,
  isMentorFromA: boolean,
  timeSec: number,
  highlighted: boolean,
  roleLabel?: string,
): void {
  const color =
    type === 'ally'
      ? '#2f8a58'
      : type === 'mentor'
        ? '#c78a1e'
        : type === 'rival'
          ? '#c43a2e'
          : '#5a62a8';
  const emblem =
    type === 'ally' ? '🤝' : type === 'mentor' ? '📖' : type === 'rival' ? '⚔️' : '💡';

  const midX = (ax + bx) * 0.5;
  const dist = Math.hypot(bx - ax, by - ay);
  const lift = Math.min(48, Math.max(18, dist * 0.28));
  const ctrlY = Math.min(ay, by) - lift;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = highlighted ? 0.94 : 0.72;
  ctx.lineWidth = highlighted ? 2.4 : 1.7;
  ctx.setLineDash([5, 4]);
  ctx.lineDashOffset = -(timeSec * 18);
  ctx.beginPath();
  ctx.moveTo(ax, ay - 14);
  ctx.quadraticCurveTo(midX, ctrlY, bx, by - 14);
  ctx.stroke();
  ctx.setLineDash([]);

  // Mentor directional chevron at t=0.65
  if (type === 'mentor') {
    const t = isMentorFromA ? 0.68 : 0.32;
    const inv = 1 - t;
    const px = inv * inv * ax + 2 * inv * t * midX + t * t * bx;
    const py = inv * inv * (ay - 14) + 2 * inv * t * ctrlY + t * t * (by - 14);
    const dx = (bx - ax) * (isMentorFromA ? 1 : -1);
    const dy = (by - ay) * (isMentorFromA ? 1 : -1);
    const ang = Math.atan2(dy, dx);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(ang) * 5, py + Math.sin(ang) * 5);
    ctx.lineTo(px + Math.cos(ang + 2.4) * 5, py + Math.sin(ang + 2.4) * 5);
    ctx.lineTo(px + Math.cos(ang - 2.4) * 5, py + Math.sin(ang - 2.4) * 5);
    ctx.closePath();
    ctx.fill();
  }

  // Midpoint badge emblem
  const badgeX = midX;
  const badgeY = 0.25 * (ay - 14) + 0.5 * ctrlY + 0.25 * (by - 14);
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  const text = roleLabel ? `${emblem}${roleLabel}` : emblem;
  ctx.font = 'bold 9.5px "PingFang TC", "Noto Sans TC", sans-serif';
  const tw = Math.max(18, ctx.measureText(text).width + 8);
  ctx.beginPath();
  ctx.roundRect(Math.round(badgeX - tw / 2), Math.round(badgeY - 8.5), tw, 17, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2e1f14';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, badgeX, badgeY + 0.5);
  ctx.restore();
}

export function drawFloatingDelta(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  progress: number, // 0..1
  color = '#fff4c8',
  canvasWidth = 390,
  safeTop = 10,
): void {
  if (progress <= 0 || progress >= 1) return;
  const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
  const oy = y - progress * 22;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = 'bold 10.5px "PingFang TC", "Noto Sans TC", sans-serif';
  const tw = Math.min(canvasWidth - 16, ctx.measureText(text).width + 10);
  const rx = Math.round(Math.max(8, Math.min(canvasWidth - tw - 8, x - tw / 2)));
  const ry = Math.round(Math.max(safeTop, oy - 9));
  ctx.fillStyle = 'rgba(46, 31, 20, 0.88)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(rx, ry, tw, 17, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, rx + tw / 2, ry + 8.5, tw - 8);
  ctx.restore();
}

export function drawDeathOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number, // 0..1 over 1.2s
): void {
  if (progress <= 0 || progress >= 1) return;
  const alpha = 1 - progress;
  const oy = y - 16 - progress * 34;
  ctx.save();
  ctx.globalAlpha = alpha;
  // Ascending golden legacy paper orb
  ctx.fillStyle = '#ffe58a';
  ctx.fillRect(Math.round(x - 4), Math.round(oy - 4), 8, 8);
  ctx.fillStyle = '#fffce0';
  ctx.fillRect(Math.round(x - 2), Math.round(oy - 2), 4, 4);
  for (let i = 0; i < 4; i += 1) {
    const sx = x + Math.sin(progress * 6 + i * 1.57) * (8 + progress * 10);
    const sy = oy + Math.cos(progress * 5 + i * 1.57) * 6;
    ctx.fillStyle = '#ffd063';
    ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
  }
  ctx.restore();
}
