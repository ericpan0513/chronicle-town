import { getTargetVisibleCitizens } from '../engine/citizens';
import { GRID_CENTER, GRID_SIZE, type CityState } from '../engine/types';
import { drawBuilding } from './drawBuildings';
import { drawPaperIsland } from './drawIsland';
import { drawCitizenBubble, drawPaperStandee, drawSpeechBubble } from './drawStandee';
import {
  computeIsoViewport,
  gridToScreen,
  hitTestEntity,
  type HitResult,
  type IsoViewport,
} from './isoMath';
import { drawAntiqueMapDesk } from './paperPalette';
import {
  CITIZEN_SPRITE_H,
  CITIZEN_SPRITE_W,
  getCitizenSprite,
  pickCitizenStreetBubble,
  type CitizenRole,
} from './pixelCitizens';

interface CitizenAgent {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  waitSec: number;
  speed: number;
  variant: number;
  role: CitizenRole;
  phase: number;
}

export class TownCanvasController {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private state: CityState | null = null;
  private selectedId: string | null = null;
  private rafId = 0;
  private lastTs = 0;
  private vp: IsoViewport = computeIsoViewport(390, 400, GRID_SIZE);
  private animPos = new Map<string, { x: number; y: number }>();
  private popProgress = new Map<string, number>();
  private buildingEraMap = new Map<string, number>();
  private citizens: CitizenAgent[] = [];
  private nextCitizenId = 1;
  private citizenBubble: { citizenId: number; text: string; ttl: number } | null = null;
  private citizenBubbleCooldown = 3.5;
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
        // Stagger diagonal renovation wave across the 9x9 island!
        this.popProgress.set(b.id, -((b.gridX + b.gridY) * 0.06));
        this.buildingEraMap.set(b.id, b.eraBuilt);
      }
    }

    // Sync lightweight Canvas-only ordinary citizen pool (6..22 sprites)
    this.syncCitizenPool(state);
  }

  private pickCitizenRole(state: CityState, index: number): CitizenRole {
    const hasWorkshop =
      state.buildings.some((b) => b.kind === 'workshop') ||
      state.buildings.filter((b) => b.kind === 'housing').length >= 2;
    const hasScholar =
      state.unlockedTechNodes.includes('writing_chronicles') ||
      state.buildings.some((b) => b.kind === 'academy') ||
      state.civTags.includes('enlightened');
    const hasMilitia =
      state.buildings.some((b) => b.kind === 'barracks') ||
      state.civTags.includes('martial');

    const roles: CitizenRole[] = ['folk', 'folk'];
    if (hasWorkshop) roles.push('worker', 'worker');
    if (hasScholar) roles.push('scholar');
    if (hasMilitia) roles.push('militia');
    return roles[index % roles.length];
  }

  private pickCitizenTarget(state: CityState): { x: number; y: number } {
    const roll = Math.random();
    // 25%: stroll near a living historical legend to "listen in"
    const living = state.figures.filter((f) => f.alive);
    if (roll < 0.25 && living.length > 0) {
      const fig = living[Math.floor(Math.random() * living.length)];
      const pos = this.animPos.get(fig.uid) ?? { x: fig.gridX, y: fig.gridY };
      const ox = (Math.random() - 0.5) * 1.1;
      const oy = (Math.random() - 0.5) * 1.1;
      return {
        x: Math.max(0.3, Math.min(GRID_SIZE - 1.3, pos.x + ox)),
        y: Math.max(0.3, Math.min(GRID_SIZE - 1.3, pos.y + oy)),
      };
    }
    // 45%: stroll along the central cobblestone crossroads (gx === 4 or gy === 4)
    if (roll < 0.7) {
      if (Math.random() < 0.5) {
        return {
          x: GRID_CENTER + (Math.random() - 0.5) * 0.45,
          y: 0.4 + Math.random() * (GRID_SIZE - 1.8),
        };
      }
      return {
        x: 0.4 + Math.random() * (GRID_SIZE - 1.8),
        y: GRID_CENTER + (Math.random() - 0.5) * 0.45,
      };
    }
    // 30%: wander near town neighborhoods
    return {
      x: 0.5 + Math.random() * (GRID_SIZE - 2.0),
      y: 0.5 + Math.random() * (GRID_SIZE - 2.0),
    };
  }

  private syncCitizenPool(state: CityState): void {
    const targetCount = getTargetVisibleCitizens(state);
    while (this.citizens.length < targetCount) {
      const id = this.nextCitizenId++;
      const start = this.pickCitizenTarget(state);
      const dest = this.pickCitizenTarget(state);
      this.citizens.push({
        id,
        x: start.x,
        y: start.y,
        tx: dest.x,
        ty: dest.y,
        waitSec: Math.random() * 1.8,
        speed: 0.55 + (id % 4) * 0.12,
        variant: id % 4,
        role: this.pickCitizenRole(state, id),
        phase: (id * 1.7) % 6.28,
      });
    }
    if (this.citizens.length > targetCount) {
      this.citizens.length = targetCount;
    }
    // Dynamically update roles as buildings/tech/ethos evolve
    for (let i = 0; i < this.citizens.length; i += 1) {
      this.citizens[i].role = this.pickCitizenRole(state, this.citizens[i].id);
    }
  }

  private updateCitizens(state: CityState, dt: number): void {
    for (const c of this.citizens) {
      if (c.waitSec > 0) {
        c.waitSec -= dt;
        continue;
      }
      const dx = c.tx - c.x;
      const dy = c.ty - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.08) {
        const nextPt = this.pickCitizenTarget(state);
        c.tx = nextPt.x;
        c.ty = nextPt.y;
        c.waitSec = 1.2 + Math.random() * 2.4;
      } else {
        const step = Math.min(dist, c.speed * dt);
        c.x += (dx / dist) * step;
        c.y += (dy / dist) * step;
      }
    }

    // Manage ambient street reaction bubble (max 1 at a time, calm cadence)
    if (this.citizenBubble) {
      this.citizenBubble.ttl -= dt;
      if (this.citizenBubble.ttl <= 0) {
        this.citizenBubble = null;
        this.citizenBubbleCooldown = 5.5 + Math.random() * 3.0;
      }
    } else if (this.citizens.length > 0) {
      this.citizenBubbleCooldown -= dt;
      if (this.citizenBubbleCooldown <= 0) {
        const speaker = this.citizens[Math.floor(Math.random() * this.citizens.length)];
        this.citizenBubble = {
          citizenId: speaker.id,
          text: pickCitizenStreetBubble(state),
          ttl: 3.4,
        };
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
    this.vp = computeIsoViewport(cssW, cssH, GRID_SIZE);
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

    // Smooth figure walking interpolation
    for (const f of state.figures) {
      if (!f.alive) continue;
      const cur = this.animPos.get(f.uid) ?? { x: f.gridX, y: f.gridY };
      const lerp = Math.min(1, dt * 2.2);
      cur.x += (f.gridX - cur.x) * lerp;
      cur.y += (f.gridY - cur.y) * lerp;
      this.animPos.set(f.uid, cur);
    }

    // Update Canvas-only ordinary citizen strolling
    this.updateCitizens(state, dt);

    // Smooth building pop-up spring animation
    for (const b of state.buildings) {
      const prev = this.popProgress.get(b.id) ?? 1;
      if (prev < 1) {
        this.popProgress.set(b.id, Math.min(1, prev + dt * 2.1));
      }
    }

    // Painter's algorithm depth sort (buildings + citizens + legends interleaved by gx + gy)
    type DrawItem =
      | { depth: number; kind: 'building'; b: CityState['buildings'][number] }
      | { depth: number; kind: 'citizen'; c: CitizenAgent }
      | { depth: number; kind: 'figure'; f: CityState['figures'][number]; gx: number; gy: number };

    const items: DrawItem[] = [];
    for (const b of state.buildings) {
      items.push({ depth: b.gridX + b.gridY - 0.05, kind: 'building', b });
    }
    for (const c of this.citizens) {
      items.push({ depth: c.x + c.y + 0.02, kind: 'citizen', c });
    }
    for (const f of state.figures) {
      if (!f.alive) continue;
      const pos = this.animPos.get(f.uid) ?? { x: f.gridX, y: f.gridY };
      items.push({ depth: pos.x + pos.y + 0.06, kind: 'figure', f, gx: pos.x, gy: pos.y });
    }
    items.sort((a, b) => a.depth - b.depth);

    const spriteScale = Math.max(0.76, Math.min(1.12, this.vp.tileW / 44));
    const citizenScale = spriteScale * 0.92;
    const masked = (state.activeScars ?? []).some((s) => s.id === 'plague_shadow');
    const poetic = state.civTags.includes('poetic');
    const superstitious = state.civTags.includes('superstitious');

    const activeBubbles: Array<{ x: number; y: number; text: string }> = [];
    let pendingCitizenBubble: { x: number; y: number; text: string } | null = null;

    for (const item of items) {
      if (item.kind === 'building') {
        const pt = gridToScreen(item.b.gridX, item.b.gridY, this.vp);
        const popAnim = Math.max(0, this.popProgress.get(item.b.id) ?? 1);
        drawBuilding(ctx, { ...item.b, popAnim }, pt.x, pt.y, spriteScale, timeSec);
      } else if (item.kind === 'citizen') {
        const pt = gridToScreen(item.c.x, item.c.y, this.vp);
        const isMoving = item.c.waitSec <= 0;
        const frame: 0 | 1 =
          isMoving && Math.floor(timeSec * 5.2 + item.c.phase) % 2 === 1 ? 1 : 0;
        const sprite = getCitizenSprite({
          era: state.era,
          role: item.c.role,
          variant: item.c.variant,
          frame,
          masked,
          poetic,
          superstitious,
        });
        ctx.save();
        ctx.translate(Math.round(pt.x), Math.round(pt.y));
        ctx.scale(citizenScale, citizenScale);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(sprite, -10, -25, CITIZEN_SPRITE_W, CITIZEN_SPRITE_H);
        ctx.restore();

        if (this.citizenBubble && this.citizenBubble.citizenId === item.c.id) {
          pendingCitizenBubble = {
            x: pt.x,
            y: pt.y - 25 * citizenScale,
            text: this.citizenBubble.text,
          };
        }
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
          state.electedLeaderUid === item.f.uid,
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

    // Draw up to 2 non-overlapping historical legend speech bubbles on top
    const drawnBubbles: Array<{ x: number; y: number }> = [];
    for (const b of activeBubbles) {
      if (drawnBubbles.length >= 2) break;
      const overlaps = drawnBubbles.some((d) => Math.hypot(d.x - b.x, d.y - b.y) < 75);
      if (overlaps) continue;
      drawSpeechBubble(ctx, b.text, b.x, b.y, width);
      drawnBubbles.push({ x: b.x, y: b.y });
    }

    // Draw at most 1 subtle citizen street reaction bubble if clear of legend bubbles (>= 72px)
    if (pendingCitizenBubble) {
      const overlapsLegend = drawnBubbles.some(
        (d) =>
          Math.hypot(d.x - pendingCitizenBubble!.x, d.y - pendingCitizenBubble!.y) < 72,
      );
      if (!overlapsLegend) {
        drawCitizenBubble(
          ctx,
          pendingCitizenBubble.text,
          pendingCitizenBubble.x,
          pendingCitizenBubble.y,
          width,
        );
      }
    }
  }
}
