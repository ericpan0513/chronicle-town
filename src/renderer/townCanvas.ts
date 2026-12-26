import type { CityState } from '../engine/types';
import { drawBuilding } from './drawBuildings';
import { drawPaperIsland } from './drawIsland';
import { drawPaperStandee, drawSpeechBubble } from './drawStandee';
import {
  computeIsoViewport,
  gridToScreen,
  hitTestEntity,
  type HitResult,
  type IsoViewport,
} from './isoMath';
import { drawAntiqueMapDesk } from './paperPalette';

export class TownCanvasController {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private state: CityState | null = null;
  private selectedId: string | null = null;
  private rafId = 0;
  private lastTs = 0;
  private vp: IsoViewport = computeIsoViewport(390, 400, 7);
  private animPos = new Map<string, { x: number; y: number }>();
  private popProgress = new Map<string, number>();
  private buildingEraMap = new Map<string, number>();
  private onInspect: ((hit: HitResult | null) => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;

  mount(canvas: HTMLCanvasElement, onInspect: (hit: HitResult | null) => void): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onInspect = onInspect;

    this.handleResize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(canvas);
    }

    canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  destroy(): void {
    cancelAnimationFrame(this.rafId);
    if (this.canvas) {
      this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    }
    this.resizeObserver?.disconnect();
    this.canvas = null;
    this.ctx = null;
  }

  syncState(state: CityState, selectedId: string | null = null): void {
    this.state = state;
    this.selectedId = selectedId;

    // Initialize anim positions for newly spawned figures
    const livingIds = new Set<string>();
    for (const f of state.figures) {
      if (!f.alive) continue;
      livingIds.add(f.uid);
      if (!this.animPos.has(f.uid)) {
        this.animPos.set(f.uid, { x: f.gridX, y: f.gridY });
      }
    }
    for (const key of this.animPos.keys()) {
      if (!livingIds.has(key)) this.animPos.delete(key);
    }

    // Track pop-up spring animation & wave-staggered era renovation per building!
    for (const b of state.buildings) {
      const prevEra = this.buildingEraMap.get(b.id);
      if (!this.popProgress.has(b.id)) {
        this.popProgress.set(b.id, b.popAnim);
        this.buildingEraMap.set(b.id, b.eraBuilt);
      } else if (prevEra !== undefined && b.eraBuilt > prevEra) {
        // Stagger diagonal renovation wave across the 7x7 island!
        this.popProgress.set(b.id, -((b.gridX + b.gridY) * 0.08));
        this.buildingEraMap.set(b.id, b.eraBuilt);
      }
    }
  }

  private handleResize(): void {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width));
    const cssH = Math.max(220, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
    }
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    this.vp = computeIsoViewport(cssW, cssH, 7);
  }

  private handlePointerDown = (ev: PointerEvent): void => {
    if (!this.canvas || !this.state || !this.onInspect) return;
    const rect = this.canvas.getBoundingClientRect();
    const sx = ev.clientX - rect.left;
    const sy = ev.clientY - rect.top;
    const hit = hitTestEntity(sx, sy, this.state, this.vp, this.animPos);
    this.onInspect(hit);
  };

  private loop = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.render(ts / 1000, dt);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private render(timeSec: number, dt: number): void {
    const ctx = this.ctx;
    const state = this.state;
    if (!ctx || !state) return;

    const { width, height } = this.vp;
    drawAntiqueMapDesk(ctx, width, height, state.era);
    drawPaperIsland(ctx, state, this.vp, timeSec);

    // Smoothly interpolate figure positions & building pop-up springs
    for (const f of state.figures) {
      if (!f.alive) continue;
      const cur = this.animPos.get(f.uid) ?? { x: f.gridX, y: f.gridY };
      const lerp = 1 - Math.exp(-dt * 4.5);
      cur.x += (f.targetX - cur.x) * lerp;
      cur.y += (f.targetY - cur.y) * lerp;
      this.animPos.set(f.uid, cur);
    }

    for (const b of state.buildings) {
      const prev = this.popProgress.get(b.id) ?? 1;
      if (prev < 1) {
        this.popProgress.set(b.id, Math.min(1, prev + dt * 2.1));
      }
    }

    // Painter's algorithm depth sort (buildings + standees interleaved by gx + gy)
    type DrawItem =
      | { depth: number; kind: 'building'; b: CityState['buildings'][number] }
      | { depth: number; kind: 'figure'; f: CityState['figures'][number]; gx: number; gy: number };

    const items: DrawItem[] = [];
    for (const b of state.buildings) {
      items.push({ depth: b.gridX + b.gridY - 0.05, kind: 'building', b });
    }
    for (const f of state.figures) {
      if (!f.alive) continue;
      const pos = this.animPos.get(f.uid) ?? { x: f.gridX, y: f.gridY };
      items.push({ depth: pos.x + pos.y + 0.05, kind: 'figure', f, gx: pos.x, gy: pos.y });
    }
    items.sort((a, b) => a.depth - b.depth);

    const spriteScale = Math.max(0.78, Math.min(1.18, this.vp.tileW / 44));
    const activeBubbles: Array<{ x: number; y: number; text: string }> = [];

    for (const item of items) {
      if (item.kind === 'building') {
        const pt = gridToScreen(item.b.gridX, item.b.gridY, this.vp);
        const popAnim = Math.max(0, this.popProgress.get(item.b.id) ?? 1);
        drawBuilding(ctx, { ...item.b, popAnim }, pt.x, pt.y, spriteScale, timeSec);
      } else {
        const pt = gridToScreen(item.gx, item.gy, this.vp);
        drawPaperStandee(
          ctx,
          item.f,
          pt.x,
          pt.y,
          spriteScale,
          timeSec,
          this.selectedId === item.f.uid,
        );
        if (item.f.activeBubble && item.f.bubbleTimer > 0) {
          activeBubbles.push({
            x: pt.x,
            y: pt.y - 38 * spriteScale,
            text: item.f.activeBubble,
          });
        }
      }
    }

    // Draw up to 2 non-overlapping casual speech bubbles on top
    const drawnBubbles: Array<{ x: number; y: number }> = [];
    for (const b of activeBubbles) {
      if (drawnBubbles.length >= 2) break;
      const overlaps = drawnBubbles.some((d) => Math.hypot(d.x - b.x, d.y - b.y) < 75);
      if (overlaps) continue;
      drawSpeechBubble(ctx, b.text, b.x, b.y, width);
      drawnBubbles.push({ x: b.x, y: b.y });
    }
  }
}
