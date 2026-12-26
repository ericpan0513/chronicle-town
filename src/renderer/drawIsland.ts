import { LEGACY_TAG_DEFS } from '../data/figures';
import type { CityState } from '../engine/types';
import { gridToScreen, type IsoViewport } from './isoMath';
import { ERA_PALETTES } from './paperPalette';

function tileCorner(gx: number, gy: number, vp: IsoViewport) {
  return {
    x: vp.originX + (gx - gy) * (vp.tileW * 0.5),
    y: vp.originY + (gx + gy) * (vp.tileH * 0.5) - vp.tileH * 0.5,
  };
}

export function drawPaperIsland(
  ctx: CanvasRenderingContext2D,
  state: CityState,
  vp: IsoViewport,
  timeSec: number,
): void {
  const pal = ERA_PALETTES[state.era];
  const n = vp.gridSize;

  const topPt = tileCorner(0, 0, vp);
  const rightPt = tileCorner(n, 0, vp);
  const bottomPt = tileCorner(n, n, vp);
  const leftPt = tileCorner(0, n, vp);

  // Soft cast shadow onto antique world map desk
  ctx.save();
  ctx.fillStyle = 'rgba(54, 36, 20, 0.24)';
  ctx.beginPath();
  ctx.moveTo(topPt.x + 6, topPt.y + vp.slabThickness + 10);
  ctx.lineTo(rightPt.x + 12, rightPt.y + vp.slabThickness + 10);
  ctx.lineTo(bottomPt.x + 6, bottomPt.y + vp.slabThickness + 16);
  ctx.lineTo(leftPt.x - 4, leftPt.y + vp.slabThickness + 10);
  ctx.closePath();
  ctx.fill();

  // Layered pop-up book / cardstock side faces (left face)
  ctx.fillStyle = pal.edgeSideLeft;
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftPt.x, leftPt.y);
  ctx.lineTo(bottomPt.x, bottomPt.y);
  ctx.lineTo(bottomPt.x, bottomPt.y + vp.slabThickness);
  ctx.lineTo(leftPt.x, leftPt.y + vp.slabThickness);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right cardstock side face (slightly darker for 3D pop-up lighting)
  ctx.fillStyle = pal.edgeSideRight;
  ctx.beginPath();
  ctx.moveTo(bottomPt.x, bottomPt.y);
  ctx.lineTo(rightPt.x, rightPt.y);
  ctx.lineTo(rightPt.x, rightPt.y + vp.slabThickness);
  ctx.lineTo(bottomPt.x, bottomPt.y + vp.slabThickness);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Book page / layered cardboard horizontal grooves on slab edges
  ctx.strokeStyle = 'rgba(63, 46, 31, 0.34)';
  ctx.lineWidth = 0.9;
  for (let layer = 1; layer <= 3; layer += 1) {
    const dy = (vp.slabThickness / 4) * layer;
    ctx.beginPath();
    ctx.moveTo(leftPt.x + 1, leftPt.y + dy);
    ctx.lineTo(bottomPt.x, bottomPt.y + dy);
    ctx.lineTo(rightPt.x - 1, rightPt.y + dy);
    ctx.stroke();
  }

  // Draw 7x7 isometric grid tiles with crossroad path through center (3, *) and (*, 3)
  for (let gx = 0; gx < n; gx += 1) {
    for (let gy = 0; gy < n; gy += 1) {
      const p0 = tileCorner(gx, gy, vp);
      const p1 = tileCorner(gx + 1, gy, vp);
      const p2 = tileCorner(gx + 1, gy + 1, vp);
      const p3 = tileCorner(gx, gy + 1, vp);

      const isPath = gx === 3 || gy === 3;
      const checker = (gx + gy) % 2 === 0;
      ctx.fillStyle = isPath
        ? pal.pathColor
        : checker
          ? pal.grassLight
          : pal.grassDark;

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = isPath ? pal.pathStroke : 'rgba(63, 46, 31, 0.16)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  // Outer pop-up crease highlight along island top edge
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(topPt.x, topPt.y);
  ctx.lineTo(rightPt.x, rightPt.y);
  ctx.lineTo(bottomPt.x, bottomPt.y);
  ctx.lineTo(leftPt.x, leftPt.y);
  ctx.closePath();
  ctx.stroke();

  // Center fold crease down the pop-up book spine!
  ctx.strokeStyle = 'rgba(63, 46, 31, 0.2)';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(topPt.x, topPt.y);
  ctx.lineTo(bottomPt.x, bottomPt.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cute decorative paper trees on outer empty corners (0,0), (6,0), (0,6) if unoccupied
  const occupied = new Set(state.buildings.map((b) => `${b.gridX},${b.gridY}`));
  const treeCoords = [
    [0, 0],
    [6, 0],
    [0, 5],
    [6, 5],
  ];
  for (const [tx, ty] of treeCoords) {
    if (occupied.has(`${tx},${ty}`)) continue;
    const pt = gridToScreen(tx, ty, vp);
    drawPaperTree(ctx, pt.x, pt.y, state.era, timeSec + tx);
  }

  // Draw up to 5 Legacy Monuments along the front-left paper edge
  for (let i = 0; i < state.legacyMonuments.length; i += 1) {
    const mon = state.legacyMonuments[i];
    const pt = gridToScreen(0.35 + i * 1.15, 6.25, vp);
    const tDef = LEGACY_TAG_DEFS[mon.tagId];
    drawLegacyStoneTablet(ctx, pt.x, pt.y, tDef?.icon ?? '🪨', Boolean(mon.isStartingTablet));
  }

  ctx.restore();
}

function drawPaperTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  era: number,
  phase: number,
): void {
  const sway = Math.sin(phase * 1.8) * 1.1;
  ctx.save();
  // Base shadow
  ctx.fillStyle = 'rgba(46, 33, 20, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 7, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // White paper cutout border
  ctx.fillStyle = '#faf4e6';
  ctx.strokeStyle = '#3f2e1f';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(x + sway, y - 13, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Trunk
  ctx.fillStyle = '#7c5838';
  ctx.fillRect(x - 2, y - 7, 4, 8);

  // Foliage color shifts softly by era
  ctx.fillStyle = era >= 4 ? '#6e946c' : '#7ea259';
  ctx.beginPath();
  ctx.arc(x + sway, y - 13, 7.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3f2e1f';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawLegacyStoneTablet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  icon: string,
  isGold: boolean,
): void {
  ctx.save();
  // Little wooden/stone base
  ctx.fillStyle = 'rgba(40, 28, 16, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 10, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Die-cut paper tablet
  ctx.fillStyle = isGold ? '#f6e2ab' : '#e7dfd0';
  ctx.strokeStyle = '#3f2e1f';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x - 9, y - 19, 18, 20, [6, 6, 2, 2]);
  ctx.fill();
  ctx.stroke();

  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(icon, x, y - 9);
  ctx.restore();
}
