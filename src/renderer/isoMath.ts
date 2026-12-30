import { GRID_SIZE, type CityState } from '../engine/types';

export interface IsoViewport {
  width: number;
  height: number;
  gridSize: number;
  tileW: number;
  tileH: number;
  originX: number;
  originY: number;
  slabThickness: number;
}

export function computeIsoViewport(
  width: number,
  height: number,
  gridSize = GRID_SIZE,
): IsoViewport {
  const safeW = Math.max(200, width);
  const safeH = Math.max(200, height);

  // Leave generous margin for standee heads at top and layered cardstock thickness at bottom
  const availW = safeW - 36;
  const availH = safeH - 78;

  // Full grid diamond spans gridSize * tileW horizontally and gridSize * tileH vertically
  const tileWFromW = availW / gridSize;
  const tileWFromH = (availH / gridSize) * 2;
  const tileW = Math.max(24, Math.min(tileWFromW, tileWFromH));
  const tileH = tileW * 0.5;
  const slabThickness = Math.max(16, Math.round(tileH * 0.92));

  const diamondH = gridSize * tileH;
  const originX = safeW * 0.5;
  // Center diamond slightly below top to give headroom for tall wonders & speech bubbles
  const originY = (safeH - diamondH - slabThickness) * 0.5 + tileH * 0.5 + 16;

  return {
    width: safeW,
    height: safeH,
    gridSize,
    tileW,
    tileH,
    originX,
    originY,
    slabThickness,
  };
}

export function gridToScreen(
  gx: number,
  gy: number,
  vp: IsoViewport,
): { x: number; y: number } {
  return {
    x: vp.originX + (gx - gy) * (vp.tileW * 0.5),
    y: vp.originY + (gx + gy) * (vp.tileH * 0.5),
  };
}

export function screenToGrid(
  sx: number,
  sy: number,
  vp: IsoViewport,
): { gx: number; gy: number } | null {
  const dx = (sx - vp.originX) / (vp.tileW * 0.5);
  const dy = (sy - vp.originY) / (vp.tileH * 0.5);
  const gx = Math.round((dx + dy) * 0.5) || 0;
  const gy = Math.round((dy - dx) * 0.5) || 0;
  if (gx < 0 || gy < 0 || gx >= vp.gridSize || gy >= vp.gridSize) {
    return null;
  }
  return { gx, gy };
}

export interface HitResult {
  type: 'figure' | 'building' | 'monument' | 'citizen';
  id: string;
  citizenMeta?: {
    role: 'folk' | 'worker' | 'scholar' | 'militia';
    variant: number;
    bubbleText?: string;
  };
}

export function hitTestEntity(
  sx: number,
  sy: number,
  state: CityState,
  vp: IsoViewport,
  animPos: Map<string, { x: number; y: number }>,
): HitResult | null {
  // 1. Check living figures from foreground (highest gx+gy) to background with generous mobile touch radius
  const living = state.figures
    .filter((f) => f.alive)
    .map((f) => {
      const p = animPos.get(f.uid) ?? { x: f.gridX, y: f.gridY };
      const screen = gridToScreen(p.x, p.y, vp);
      return { fig: f, sx: screen.x, sy: screen.y, depth: p.x + p.y };
    })
    .sort((a, b) => b.depth - a.depth);

  const standeeTouchRadius = Math.max(26, vp.tileW * 0.52);
  for (const item of living) {
    // Standee visual center sits slightly above its wooden base
    const cx = item.sx;
    const cy = item.sy - vp.tileH * 0.65;
    const dist = Math.hypot(sx - cx, sy - cy);
    if (dist <= standeeTouchRadius) {
      return { type: 'figure', id: item.fig.uid };
    }
  }

  // 2. Check buildings / wonders from foreground to background
  const sortedBuildings = [...state.buildings].sort(
    (a, b) => b.gridX + b.gridY - (a.gridX + a.gridY),
  );
  const bldRadius = Math.max(24, vp.tileW * 0.48);
  for (const b of sortedBuildings) {
    const pt = gridToScreen(b.gridX, b.gridY, vp);
    const dist = Math.hypot(sx - pt.x, sy - (pt.y - vp.tileH * 0.4));
    if (dist <= bldRadius) {
      return { type: 'building', id: b.id };
    }
  }

  // 3. Check edge legacy monuments (anchored along lower-left rim)
  for (let i = 0; i < state.legacyMonuments.length; i += 1) {
    const mon = state.legacyMonuments[i];
    const pt = gridToScreen(0.35 + i * 1.15, vp.gridSize - 0.75, vp);
    const dist = Math.hypot(sx - pt.x, sy - (pt.y - 10));
    if (dist <= 24) {
      return { type: 'monument', id: mon.id };
    }
  }

  return null;
}
