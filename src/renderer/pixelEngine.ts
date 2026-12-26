// Crisp HD-2D Offscreen Pixel Art Engine (zero external image assets, 60fps cached blitting)

export const PIXEL_INK = '#2c1e14';
export const PIXEL_OUTLINE_SOFT = '#3d2a1c';

export class PixelCanvas {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly w: number;
  readonly h: number;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D context unavailable');
    }
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
  }

  px(x: number, y: number, color: string): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(ix, iy, 1, 1);
  }

  rect(x: number, y: number, w: number, h: number, color: string): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iw = Math.round(w);
    const ih = Math.round(h);
    if (iw <= 0 || ih <= 0) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(ix, iy, iw, ih);
  }

  outlineRect(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    border = PIXEL_INK,
  ): void {
    this.rect(x, y, w, h, border);
    if (w > 2 && h > 2) {
      this.rect(x + 1, y + 1, w - 2, h - 2, fill);
    }
  }

  hline(x0: number, x1: number, y: number, color: string): void {
    const start = Math.min(Math.round(x0), Math.round(x1));
    const end = Math.max(Math.round(x0), Math.round(x1));
    this.rect(start, y, end - start + 1, 1, color);
  }

  vline(x: number, y0: number, y1: number, color: string): void {
    const start = Math.min(Math.round(y0), Math.round(y1));
    const end = Math.max(Math.round(y0), Math.round(y1));
    this.rect(x, start, 1, end - start + 1, color);
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    this.ctx.fillStyle = color;
    for (;;) {
      this.ctx.fillRect(ix0, iy0, 1, 1);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    fill: string,
    stroke?: string,
  ): void {
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const irx = Math.max(1, Math.round(rx));
    const iry = Math.max(1, Math.round(ry));
    for (let dy = -iry; dy <= iry; dy += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const d = (dx * dx) / (irx * irx) + (dy * dy) / (iry * iry);
        if (d <= 1.0) {
          const isEdge =
            stroke &&
            ((Math.abs(dx) + 1) ** 2 / (irx * irx) + (dy * dy) / (iry * iry) > 1.0 ||
              (dx * dx) / (irx * irx) + (Math.abs(dy) + 1) ** 2 / (iry * iry) > 1.0);
          this.px(icx + dx, icy + dy, isEdge ? stroke : fill);
        }
      }
    }
  }

  /**
   * Draws a 2:1 isometric diamond centered at (cx, cy) with half-width rx and half-height ry.
   */
  isoDiamond(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    fill: string,
    ditherColor?: string,
    outlineColor?: string,
  ): void {
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const irx = Math.round(rx);
    const iry = Math.round(ry);
    for (let dy = -iry; dy <= iry; dy += 1) {
      const span = Math.round(irx * (1 - Math.abs(dy) / Math.max(1, iry)));
      for (let dx = -span; dx <= span; dx += 1) {
        const isBorder = outlineColor && (Math.abs(dx) === span || Math.abs(dy) === iry);
        if (isBorder) {
          this.px(icx + dx, icy + dy, outlineColor);
        } else if (ditherColor && (icx + dx + icy + dy) % 2 === 0) {
          this.px(icx + dx, icy + dy, ditherColor);
        } else {
          this.px(icx + dx, icy + dy, fill);
        }
      }
    }
  }

  /**
   * True 2.5D Isometric Pixel Prism anchored at bottom-center (cx, baseY).
   * Top face is an isometric diamond of half-size (rx, ry), walls drop down by height `h`.
   */
  isoBox(opts: {
    cx: number;
    baseY: number;
    rx: number;
    ry: number;
    h: number;
    top: string;
    left: string;
    right: string;
    leftAccent?: string;
    rightAccent?: string;
    topAccent?: string;
    outline?: string;
  }): void {
    const {
      cx,
      baseY,
      rx,
      ry,
      h,
      top,
      left,
      right,
      leftAccent,
      rightAccent,
      topAccent,
      outline = PIXEL_INK,
    } = opts;
    const topCenterY = baseY - h - ry;

    // Left sunlit-mid wall (from x = cx - rx to cx)
    for (let dx = -rx; dx <= 0; dx += 1) {
      const t = (dx + rx) / Math.max(1, rx); // 0 at far left, 1 at front corner
      const yTop = Math.round(topCenterY + t * ry);
      const yBot = yTop + h;
      for (let y = yTop; y <= yBot; y += 1) {
        const isEdge = dx === -rx || dx === 0 || y === yBot;
        if (isEdge) {
          this.px(cx + dx, y, outline);
        } else if (leftAccent && (y - yTop) % 3 === 0 && (dx + y) % 2 === 0) {
          this.px(cx + dx, y, leftAccent);
        } else {
          this.px(cx + dx, y, left);
        }
      }
    }

    // Right shadowed wall (from x = cx to cx + rx)
    for (let dx = 0; dx <= rx; dx += 1) {
      const t = 1 - dx / Math.max(1, rx); // 1 at front corner, 0 at far right
      const yTop = Math.round(topCenterY + t * ry);
      const yBot = yTop + h;
      for (let y = yTop; y <= yBot; y += 1) {
        const isEdge = dx === 0 || dx === rx || y === yBot;
        if (isEdge) {
          this.px(cx + dx, y, outline);
        } else if (rightAccent && (y - yTop) % 3 === 0 && (dx + y) % 2 === 0) {
          this.px(cx + dx, y, rightAccent);
        } else {
          this.px(cx + dx, y, right);
        }
      }
    }

    // Top diamond roof
    this.isoDiamond(cx, topCenterY, rx, ry, top, topAccent, outline);
  }

  /**
   * True 2.5D Isometric Pitched/Gable Roof (eaves at y = eaveY, ridge rising by peakH).
   */
  isoPitchedRoof(opts: {
    cx: number;
    eaveY: number;
    rx: number;
    ry: number;
    peakH: number;
    leftCol: string;
    rightCol: string;
    tileAccent?: string;
    ridgeCol?: string;
    upturned?: boolean;
    outline?: string;
  }): void {
    const {
      cx,
      eaveY,
      rx,
      ry,
      peakH,
      leftCol,
      rightCol,
      tileAccent,
      ridgeCol = '#f2d07a',
      upturned = false,
      outline = PIXEL_INK,
    } = opts;

    // Pyramid / hip roof sloping smoothly toward center peak (cx, eaveY - peakH)
    for (let layer = 0; layer <= peakH; layer += 1) {
      const frac = 1 - layer / Math.max(1, peakH);
      const curRx = Math.max(1, Math.round(rx * frac) + (upturned && layer <= 2 ? 2 - layer : 0));
      const curRy = Math.max(1, Math.round(ry * frac));
      const cy = eaveY - layer;

      for (let dy = -curRy; dy <= curRy; dy += 1) {
        const span = Math.round(curRx * (1 - Math.abs(dy) / Math.max(1, curRy)));
        for (let dx = -span; dx <= span; dx += 1) {
          const isOuter = Math.abs(dx) === span || (layer === 0 && dy >= 0 && Math.abs(dx) >= span - 1);
          const isLeftFace = dx < 0;
          const isTileBand = tileAccent && layer % 2 === 0 && (dx + dy) % 2 === 0;
          if (isOuter) {
            this.px(cx + dx, cy + dy, outline);
          } else if (layer >= peakH - 1) {
            this.px(cx + dx, cy + dy, ridgeCol);
          } else if (isTileBand) {
            this.px(cx + dx, cy + dy, tileAccent);
          } else {
            this.px(cx + dx, cy + dy, isLeftFace ? leftCol : rightCol);
          }
        }
      }
    }
    // Crisp front ridge accent
    this.line(cx, eaveY - peakH, cx, eaveY + ry - 1, outline);
  }

  /**
   * Conical Thatched Roof with organic straw pixel texture (for Stone Age huts!)
   */
  isoConeRoof(opts: {
    cx: number;
    eaveY: number;
    rx: number;
    ry: number;
    peakH: number;
    light: string;
    mid: string;
    dark: string;
    outline?: string;
  }): void {
    const { cx, eaveY, rx, ry, peakH, light, mid, dark, outline = PIXEL_INK } = opts;
    for (let layer = 0; layer <= peakH; layer += 1) {
      const frac = 1 - layer / Math.max(1, peakH);
      const curRx = Math.max(1, Math.round(rx * frac));
      const curRy = Math.max(1, Math.round(ry * frac));
      const cy = eaveY - layer;
      for (let dx = -curRx; dx <= curRx; dx += 1) {
        const maxDy = Math.round(curRy * Math.sqrt(Math.max(0, 1 - (dx * dx) / Math.max(1, curRx * curRx))));
        const yBot = cy + maxDy;
        if (Math.abs(dx) === curRx || layer === 0) {
          this.px(cx + dx, yBot, outline);
        }
        // Fill vertical straw band
        const col = dx < -curRx * 0.2 ? light : dx > curRx * 0.25 ? dark : mid;
        const stripeCol = (dx + layer) % 3 === 0 ? dark : col;
        for (let y = cy - Math.floor(maxDy * 0.45); y < yBot; y += 1) {
          this.px(cx + dx, y, stripeCol);
        }
      }
    }
    // Top knot of straw
    this.rect(cx - 1, eaveY - peakH - 2, 3, 2, light);
    this.px(cx, eaveY - peakH - 3, outline);
  }

  /**
   * Draws an isometric window grid on the left or right wall of an isoBox.
   */
  isoWindow(
    cx: number,
    baseY: number,
    rx: number,
    ry: number,
    h: number,
    side: 'left' | 'right',
    uFrac: number, // 0..1 along wall from outer edge toward front corner
    vOffsetFromTop: number,
    winW: number,
    winH: number,
    glassCol: string,
    frameCol = PIXEL_INK,
  ): void {
    const topCenterY = baseY - h - ry;
    const dx = side === 'left' ? Math.round(-rx + uFrac * rx) : Math.round(rx - uFrac * rx);
    const wallTopY = Math.round(topCenterY + uFrac * ry);
    const wy = wallTopY + vOffsetFromTop;
    for (let x = 0; x < winW; x += 1) {
      const slopeShift = side === 'left' ? Math.floor(x * 0.5) : -Math.floor(x * 0.5);
      for (let y = 0; y < winH; y += 1) {
        const pxX = cx + dx + (side === 'left' ? x : -x);
        const pxY = wy + y + slopeShift;
        const isFrame = x === 0 || y === 0;
        this.px(pxX, pxY, isFrame ? frameCol : glassCol);
      }
    }
  }

  /**
   * Adds a clean 1px outer silhouette border around non-transparent pixels.
   */
  applyOuterHalo(color: string): void {
    const img = this.ctx.getImageData(0, 0, this.w, this.h);
    const data = img.data;
    const toMark: Array<[number, number]> = [];
    const isOpaque = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
      return data[(y * this.w + x) * 4 + 3] > 20;
    };
    for (let y = 0; y < this.h; y += 1) {
      for (let x = 0; x < this.w; x += 1) {
        if (isOpaque(x, y)) continue;
        if (
          isOpaque(x - 1, y) ||
          isOpaque(x + 1, y) ||
          isOpaque(x, y - 1) ||
          isOpaque(x, y + 1)
        ) {
          toMark.push([x, y]);
        }
      }
    }
    this.ctx.fillStyle = color;
    for (const [x, y] of toMark) {
      this.ctx.fillRect(x, y, 1, 1);
    }
  }
}

const spriteCache = new Map<string, HTMLCanvasElement>();

export function getCachedPixelSprite(
  key: string,
  w: number,
  h: number,
  drawFn: (pc: PixelCanvas) => void,
): HTMLCanvasElement {
  const existing = spriteCache.get(key);
  if (existing) return existing;
  const pc = new PixelCanvas(w, h);
  drawFn(pc);
  spriteCache.set(key, pc.canvas);
  return pc.canvas;
}
