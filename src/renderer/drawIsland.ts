import { LEGACY_TAG_DEFS } from '../data/figures';
import type { CityState } from '../engine/types';
import { gridToScreen, type IsoViewport } from './isoMath';
import { ERA_PALETTES } from './paperPalette';
import { getCachedPixelSprite, PIXEL_INK } from './pixelEngine';

function tileCorner(gx: number, gy: number, vp: IsoViewport) {
  return {
    x: vp.originX + (gx - gy) * (vp.tileW * 0.5),
    y: vp.originY + (gx + gy) * (vp.tileH * 0.5) - vp.tileH * 0.5,
  };
}

function getPixelTreeSprite(era: number): HTMLCanvasElement {
  return getCachedPixelSprite(`px_tree_e${era}`, 22, 28, (pc) => {
    const cx = 11;
    // Soft ground shadow
    pc.ellipse(cx, 25, 6, 3, 'rgba(38, 25, 14, 0.24)');
    // Sturdy pixel trunk
    pc.outlineRect(cx - 2, 16, 4, 9, '#7a5230');
    pc.vline(cx - 1, 17, 23, '#9c6e44');
    // Lush layered pixel canopy
    const leafDark = era >= 4 ? '#3f6e4a' : era === 3 ? '#4c7a3f' : '#4a7a38';
    const leafMid = era >= 4 ? '#5a9464' : era === 3 ? '#6ca352' : '#6da649';
    const leafLight = era >= 4 ? '#84bd88' : era === 3 ? '#9cd177' : '#9ed46e';
    pc.ellipse(cx, 12, 8, 6, leafDark, PIXEL_INK);
    pc.ellipse(cx - 1, 10, 7, 5, leafMid);
    pc.ellipse(cx - 2, 8, 4, 3, leafLight);
    // Tiny pink blossoms in Era 3 Golden Age!
    if (era === 3) {
      pc.px(cx - 4, 9, '#f7b2c0');
      pc.px(cx + 3, 11, '#f7b2c0');
      pc.px(cx, 6, '#ffd9e1');
    }
  });
}

function getPixelBushSprite(): HTMLCanvasElement {
  return getCachedPixelSprite('px_bush', 14, 12, (pc) => {
    pc.ellipse(7, 8, 5, 3, '#4c7d3b', PIXEL_INK);
    pc.ellipse(6, 7, 4, 2, '#73ad54');
    pc.px(5, 6, '#f28c9c');
    pc.px(9, 7, '#ffe078');
  });
}

function getPixelTabletSprite(isGold: boolean): HTMLCanvasElement {
  return getCachedPixelSprite(`px_tablet_${isGold ? 'g' : 's'}`, 22, 26, (pc) => {
    const cx = 11;
    pc.ellipse(cx, 23, 8, 3, 'rgba(38, 25, 14, 0.25)');
    // Carved plinth
    pc.outlineRect(cx - 7, 19, 14, 4, isGold ? '#c99b3b' : '#968f84');
    // Upright engraved stone stele
    pc.outlineRect(cx - 6, 4, 12, 16, isGold ? '#f5dca0' : '#dfd8ca');
    pc.rect(cx - 5, 5, 3, 14, isGold ? '#fff2c9' : '#f2ede2');
    pc.hline(cx - 5, cx + 4, 4, PIXEL_INK);
  });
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

  ctx.save();

  // 1. Soft floating shadow onto antique world map desk
  ctx.fillStyle = 'rgba(46, 30, 16, 0.28)';
  ctx.beginPath();
  ctx.moveTo(topPt.x + 6, topPt.y + vp.slabThickness + 12);
  ctx.lineTo(rightPt.x + 12, rightPt.y + vp.slabThickness + 12);
  ctx.lineTo(bottomPt.x + 6, bottomPt.y + vp.slabThickness + 18);
  ctx.lineTo(leftPt.x - 4, leftPt.y + vp.slabThickness + 12);
  ctx.closePath();
  ctx.fill();

  // 2. Chunky HD-2D Floating Earth & Stone Cliff Faces (Left & Right)
  ctx.fillStyle = '#8c623d';
  ctx.strokeStyle = PIXEL_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftPt.x, leftPt.y);
  ctx.lineTo(bottomPt.x, bottomPt.y);
  ctx.lineTo(bottomPt.x, bottomPt.y + vp.slabThickness);
  ctx.lineTo(leftPt.x, leftPt.y + vp.slabThickness);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6b492c';
  ctx.beginPath();
  ctx.moveTo(bottomPt.x, bottomPt.y);
  ctx.lineTo(rightPt.x, rightPt.y);
  ctx.lineTo(rightPt.x, rightPt.y + vp.slabThickness);
  ctx.lineTo(bottomPt.x, bottomPt.y + vp.slabThickness);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pixelated earth strata, rock blocks & hanging roots along cliff edges (like Reference Image 1!)
  for (let i = 0; i < n; i += 1) {
    const t = (i + 0.5) / n;
    // Left cliff strata blocks
    const lx = leftPt.x + (bottomPt.x - leftPt.x) * t;
    const ly = leftPt.y + (bottomPt.y - leftPt.y) * t;
    // Grass lip overhanging cliff
    ctx.fillStyle = pal.grassDark;
    ctx.fillRect(Math.round(lx - 5), Math.round(ly), 10, 4);
    // Embedded stone block
    ctx.fillStyle = i % 2 === 0 ? '#7d7870' : '#6e4c2e';
    ctx.fillRect(Math.round(lx - 4), Math.round(ly + vp.slabThickness * 0.52), 8, 5);
    // Tiny hanging pixel root
    if (i % 2 === 1) {
      ctx.fillStyle = '#4a311b';
      ctx.fillRect(Math.round(lx), Math.round(ly + 5), 2, 7);
    }

    // Right cliff strata blocks
    const rx = bottomPt.x + (rightPt.x - bottomPt.x) * t;
    const ry = bottomPt.y + (rightPt.y - bottomPt.y) * t;
    ctx.fillStyle = '#4c6e38';
    ctx.fillRect(Math.round(rx - 5), Math.round(ry), 10, 4);
    ctx.fillStyle = i % 2 === 0 ? '#5c5852' : '#543820';
    ctx.fillRect(Math.round(rx - 4), Math.round(ry + vp.slabThickness * 0.55), 8, 5);
  }

  // 3. Draw 7x7 Pixelated Isometric Grass Tiles + Cobblestone Crossroad Paths
  for (let gx = 0; gx < n; gx += 1) {
    for (let gy = 0; gy < n; gy += 1) {
      const p0 = tileCorner(gx, gy, vp);
      const p1 = tileCorner(gx + 1, gy, vp);
      const p2 = tileCorner(gx + 1, gy + 1, vp);
      const p3 = tileCorner(gx, gy + 1, vp);

      const mid = Math.floor(n / 2);
      const isPath = gx === mid || gy === mid;
      const checker = (gx + gy) % 2 === 0;
      ctx.fillStyle = isPath
        ? checker
          ? pal.pathColor
          : '#d6c39c'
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

      ctx.strokeStyle = isPath ? 'rgba(92, 70, 44, 0.25)' : 'rgba(54, 74, 34, 0.16)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // Tiny pixel grass blades / cobblestone pavers inside each tile
      const center = gridToScreen(gx, gy, vp);
      if (isPath) {
        ctx.fillStyle = state.era >= 4 ? '#9e9b93' : '#b8a480';
        ctx.fillRect(Math.round(center.x - 5), Math.round(center.y - 2), 4, 2);
        ctx.fillRect(Math.round(center.x + 2), Math.round(center.y + 1), 4, 2);
      } else if ((gx * 7 + gy * 13) % 3 === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.fillRect(Math.round(center.x - 3), Math.round(center.y - 1), 2, 2);
        ctx.fillStyle = (gx + gy) % 2 === 0 ? '#f7b2c0' : '#ffe278';
        ctx.fillRect(Math.round(center.x + 3), Math.round(center.y), 2, 2);
      }
    }
  }

  // Crisp outer island rim
  ctx.strokeStyle = PIXEL_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(topPt.x, topPt.y);
  ctx.lineTo(rightPt.x, rightPt.y);
  ctx.lineTo(bottomPt.x, bottomPt.y);
  ctx.lineTo(leftPt.x, leftPt.y);
  ctx.closePath();
  ctx.stroke();

  // 4. Pixel Trees & Flower Bushes on unoccupied outer corners
  ctx.imageSmoothingEnabled = false;
  const occupied = new Set(state.buildings.map((b) => `${b.gridX},${b.gridY}`));
  const edge = n - 1;
  const treeCoords = [
    [0, 0],
    [edge, 0],
    [0, Math.max(1, edge - 1)],
    [edge, Math.max(1, edge - 1)],
  ];
  const treeSprite = getPixelTreeSprite(state.era);
  for (const [tx, ty] of treeCoords) {
    if (occupied.has(`${tx},${ty}`)) continue;
    const pt = gridToScreen(tx, ty, vp);
    const sway = Math.round(Math.sin(timeSec * 1.6 + tx) * 0.7);
    ctx.drawImage(treeSprite, Math.round(pt.x - 11 + sway), Math.round(pt.y - 24), 22, 28);
  }

  const bushSprite = getPixelBushSprite();
  for (const [bx, by] of [
    [1, 0],
    [Math.max(1, edge - 1), edge],
    [edge, 1],
  ]) {
    if (occupied.has(`${bx},${by}`)) continue;
    const pt = gridToScreen(bx, by, vp);
    ctx.drawImage(bushSprite, Math.round(pt.x - 7), Math.round(pt.y - 8), 14, 12);
  }

  // 5. Carved Pixel Legacy Stone Tablets along front-left rim
  for (let i = 0; i < state.legacyMonuments.length; i += 1) {
    const mon = state.legacyMonuments[i];
    const pt = gridToScreen(0.35 + i * 1.15, n - 0.75, vp);
    const tDef = LEGACY_TAG_DEFS[mon.tagId];
    const tablet = getPixelTabletSprite(Boolean(mon.isStartingTablet));
    ctx.drawImage(tablet, Math.round(pt.x - 11), Math.round(pt.y - 22), 22, 26);

    ctx.font = '10.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tDef?.icon ?? '🪨', Math.round(pt.x), Math.round(pt.y - 10));
  }

  ctx.restore();
}
