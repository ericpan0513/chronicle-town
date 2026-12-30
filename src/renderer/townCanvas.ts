import { sfx } from '../audio/sfx';
import { FIGURE_MAP } from '../data/figures';
import { getTargetVisibleCitizens } from '../engine/citizens';
import {
  GRID_CENTER,
  GRID_SIZE,
  type ActiveToastBanner,
  type CityState,
  type FigureInstance,
} from '../engine/types';
import { drawBuilding } from './drawBuildings';
import { drawPaperIsland } from './drawIsland';
import {
  drawCitizenBubble,
  drawPaperStandee,
  drawSpeechBubble,
  drawStaggeredBubble,
  layoutDualBubbles,
} from './drawStandee';
import {
  drawDeathOrb,
  drawDisasterVfx,
  drawFloatingDelta,
  drawHeroRescueOverlay,
  drawRelationArc,
  drawScarAmbientVfx,
} from './drawVfx';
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

interface DyingEntry {
  fig: FigureInstance;
  gx: number;
  gy: number;
  elapsed: number;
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
  private dyingFigures = new Map<string, DyingEntry>();
  private popProgress = new Map<string, number>();
  private buildingEraMap = new Map<string, number>();
  private citizens: CitizenAgent[] = [];
  private nextCitizenId = 1;
  private citizenBubble: { citizenId: number; text: string; ttl: number } | null = null;
  private citizenBubbleCooldown = 3.5;
  private onInspect: ((hit: HitResult | null) => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;

  // Independent 60fps VFX & theatre choreography timers
  private activeToast: ActiveToastBanner | null = null;
  private bannerVisible = false;
  private lastToastId: string | null = null;
  private toastElapsed = 99;
  private lastSceneId: string | null = null;
  private sceneElapsed = 99;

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

  syncState(
    state: CityState,
    selectedId: string | null = null,
    visibleToast: ActiveToastBanner | null = null,
  ): void {
    const prevState = this.state;

    // Cleanly reset visual caches when starting a new run or resuming a saved run
    if (
      prevState &&
      (state.year < prevState.year ||
        Math.abs(state.year - prevState.year) > 1 ||
        state.cityName !== prevState.cityName)
    ) {
      this.animPos.clear();
      this.dyingFigures.clear();
      this.popProgress.clear();
      this.buildingEraMap.clear();
      this.activeToast = null;
      this.bannerVisible = false;
      this.lastToastId = null;
      this.toastElapsed = 99;
      this.lastSceneId = null;
      this.sceneElapsed = 99;
      this.citizenBubble = null;
    }

    this.state = state;
    this.selectedId = selectedId;
    this.bannerVisible = Boolean(visibleToast);

    // Trigger toast VFX timer only when a brand-new toast arrives
    const nextToast = visibleToast ?? state.activeToast ?? null;
    if (nextToast && nextToast.id !== this.lastToastId) {
      this.lastToastId = nextToast.id;
      this.activeToast = nextToast;
      this.toastElapsed = 0;
      if (nextToast.heroRescue) {
        sfx.playHeroRescue();
      } else if (nextToast.effect) {
        sfx.playDisasterSfx(nextToast.effect);
      }
    } else if (!visibleToast && this.toastElapsed >= 4.0) {
      this.activeToast = null;
    }

    // Trigger B2 staggered dual-scene choreography when a new scene starts
    const scene = state.activeInteraction ?? null;
    if (scene && scene.id !== this.lastSceneId) {
      this.lastSceneId = scene.id;
      this.sceneElapsed = 0;
      sfx.playInteractionChime(scene.mood);
    } else if (!scene) {
      this.lastSceneId = null;
    }

    // Initialize anim positions for newly spawned figures & stage 1.2s death fades
    const livingIds = new Set<string>();
    for (const f of state.figures) {
      if (!f.alive) continue;
      livingIds.add(f.uid);
      if (!this.animPos.has(f.uid)) {
        this.animPos.set(f.uid, { x: f.gridX, y: f.gridY });
      }
    }
    for (const key of [...this.animPos.keys()]) {
      if (!livingIds.has(key)) {
        const pos = this.animPos.get(key)!;
        const deadFig =
          state.figures.find((f) => f.uid === key) ??
          prevState?.figures.find((f) => f.uid === key);
        if (deadFig && !this.dyingFigures.has(key)) {
          this.dyingFigures.set(key, { fig: deadFig, gx: pos.x, gy: pos.y, elapsed: 0 });
        }
        this.animPos.delete(key);
      }
    }

    // Track pop-up spring animation & wave-staggered era renovation per building!
    const activeBuildingIds = new Set<string>();
    for (const b of state.buildings) {
      activeBuildingIds.add(b.id);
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
    for (const id of [...this.popProgress.keys()]) {
      if (!activeBuildingIds.has(id)) {
        this.popProgress.delete(id);
        this.buildingEraMap.delete(id);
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
    let hit = hitTestEntity(sx, sy, this.state, this.vp, this.animPos);
    if (!hit && this.citizens.length > 0) {
      // Strictly lower priority than legends, buildings, and monuments to prevent mobile mis-taps
      const sortedCitizens = [...this.citizens].sort((a, b) => b.x + b.y - (a.x + a.y));
      for (const c of sortedCitizens) {
        const pt = gridToScreen(c.x, c.y, this.vp);
        const dist = Math.hypot(sx - pt.x, sy - (pt.y - 10));
        if (dist <= 20) {
          const activeText =
            this.citizenBubble && this.citizenBubble.citizenId === c.id
              ? this.citizenBubble.text
              : undefined;
          hit = {
            type: 'citizen',
            id: `cit_${c.id}`,
            citizenMeta: {
              role: c.role,
              variant: c.variant,
              bubbleText: activeText,
            },
          };
          break;
        }
      }
    }
    if (hit?.type === 'figure') {
      sfx.playFocusPing();
    }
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

    // Advance independent 60fps VFX & theatre timers
    this.toastElapsed += dt;
    this.sceneElapsed += dt;
    for (const [uid, entry] of [...this.dyingFigures.entries()]) {
      entry.elapsed += dt;
      if (entry.elapsed >= 1.2) {
        this.dyingFigures.delete(uid);
      }
    }

    const { width, height } = this.vp;
    drawAntiqueMapDesk(ctx, width, height, state.era);

    // Canvas-only quake micro-shake (never shakes DOM text banners!)
    const shaking = this.activeToast?.effect === 'quake' && this.toastElapsed < 1.0;
    ctx.save();
    if (shaking) {
      const amp = 1 - this.toastElapsed;
      ctx.translate(
        Math.round(Math.sin(timeSec * 52) * 3.2 * amp),
        Math.round(Math.cos(timeSec * 44) * 2.0 * amp),
      );
    }

    drawPaperIsland(ctx, state, this.vp, timeSec);
    drawScarAmbientVfx(
      ctx,
      (state.activeScars ?? []).map((s) => s.id),
      timeSec,
      this.vp,
    );

    // Smooth figure walking interpolation
    const livingByUid = new Map<string, FigureInstance>();
    for (const f of state.figures) {
      if (!f.alive) continue;
      livingByUid.set(f.uid, f);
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

    // Tap-to-Focus relation network set
    let focusUids: Set<string> | null = null;
    if (this.selectedId && livingByUid.has(this.selectedId)) {
      focusUids = new Set([this.selectedId]);
      for (const r of state.relations) {
        if (r.aUid === this.selectedId && livingByUid.has(r.bUid)) focusUids.add(r.bUid);
        if (r.bUid === this.selectedId && livingByUid.has(r.aUid)) focusUids.add(r.aUid);
      }
    }

    // Painter's algorithm depth sort (buildings + citizens + legends interleaved by gx + gy)
    type DrawItem =
      | { depth: number; kind: 'building'; b: CityState['buildings'][number] }
      | { depth: number; kind: 'citizen'; c: CitizenAgent }
      | { depth: number; kind: 'figure'; f: FigureInstance; gx: number; gy: number }
      | { depth: number; kind: 'dying'; entry: DyingEntry };

    const items: DrawItem[] = [];
    for (const b of state.buildings) {
      items.push({ depth: b.gridX + b.gridY - 0.05, kind: 'building', b });
    }
    for (const c of this.citizens) {
      items.push({ depth: c.x + c.y + 0.02, kind: 'citizen', c });
    }
    for (const f of livingByUid.values()) {
      const pos = this.animPos.get(f.uid) ?? { x: f.gridX, y: f.gridY };
      items.push({ depth: pos.x + pos.y + 0.06, kind: 'figure', f, gx: pos.x, gy: pos.y });
    }
    for (const entry of this.dyingFigures.values()) {
      items.push({ depth: entry.gx + entry.gy + 0.05, kind: 'dying', entry });
    }
    items.sort((a, b) => a.depth - b.depth);

    const spriteScale = Math.max(0.76, Math.min(1.12, this.vp.tileW / 44));
    const citizenScale = spriteScale * 0.92;
    const masked = (state.activeScars ?? []).some((s) => s.id === 'plague_shadow');
    const poetic = state.civTags.includes('poetic');
    const superstitious = state.civTags.includes('superstitious');

    const activeBubbles: Array<{ x: number; y: number; text: string }> = [];
    const drawnNameplates: Array<{ x: number; y: number }> = [];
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
        if (focusUids) ctx.globalAlpha = 0.42;
        ctx.translate(Math.round(pt.x), Math.round(pt.y));
        ctx.scale(citizenScale, citizenScale);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(sprite, -10, -25, CITIZEN_SPRITE_W, CITIZEN_SPRITE_H);
        if ((state.citizenBoomYears ?? 0) > 0 && item.c.id % 3 === 0) {
          const bobY = -28 + Math.sin(timeSec * 4 + item.c.phase) * 1.5;
          ctx.fillStyle = '#ffcc4d';
          ctx.fillRect(5, Math.round(bobY), 4, 5);
          ctx.fillStyle = '#ff6b35';
          ctx.fillRect(6, Math.round(bobY) + 1, 2, 3);
        } else if ((state.citizenStrikeYears ?? 0) > 0 && item.c.id % 3 === 0) {
          ctx.fillStyle = '#c43a2e';
          ctx.fillRect(-2, -31, 4, 5);
          ctx.fillStyle = '#fff9ec';
          ctx.fillRect(-1, -30, 2, 2);
          ctx.fillRect(-1, -27, 2, 1);
        }
        ctx.restore();

        if (!focusUids && this.citizenBubble && this.citizenBubble.citizenId === item.c.id) {
          pendingCitizenBubble = {
            x: pt.x,
            y: pt.y - 25 * citizenScale,
            text: this.citizenBubble.text,
          };
        }
      } else if (item.kind === 'dying') {
        const pt = gridToScreen(item.entry.gx, item.entry.gy, this.vp);
        const fadeAlpha = Math.max(0, 1 - item.entry.elapsed / 0.9);
        if (fadeAlpha > 0.02) {
          drawPaperStandee(
            ctx,
            item.entry.fig,
            pt.x,
            pt.y,
            spriteScale,
            timeSec,
            false,
            false,
            fadeAlpha,
          );
        }
        drawDeathOrb(ctx, pt.x, pt.y, item.entry.elapsed / 1.2);
      } else {
        const pt = gridToScreen(item.gx, item.gy, this.vp);
        const alpha = focusUids && !focusUids.has(item.f.uid) ? 0.42 : 1;
        let labelOffsetY = 0;
        for (const prev of drawnNameplates) {
          if (Math.abs(prev.x - pt.x) < 46 && Math.abs(prev.y - (pt.y + labelOffsetY)) < 15) {
            labelOffsetY += 15;
          }
        }
        drawnNameplates.push({ x: pt.x, y: pt.y + labelOffsetY });
        drawPaperStandee(
          ctx,
          item.f,
          pt.x,
          pt.y,
          spriteScale,
          timeSec,
          this.selectedId === item.f.uid,
          state.electedLeaderUid === item.f.uid,
          alpha,
          labelOffsetY,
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

    // Subtle warm spotlight vignette when Tap-to-Focus is active
    if (focusUids) {
      ctx.fillStyle = 'rgba(46, 30, 16, 0.14)';
      ctx.fillRect(0, 0, width, height);
    }

    // Relation arcs (Tap-to-Focus network takes priority over active dual scene arc)
    const scene = state.activeInteraction ?? null;
    if (focusUids && this.selectedId) {
      const selPos = this.animPos.get(this.selectedId);
      if (selPos) {
        const selPt = gridToScreen(selPos.x, selPos.y, this.vp);
        for (const r of state.relations) {
          if (r.aUid !== this.selectedId && r.bUid !== this.selectedId) continue;
          const otherUid = r.aUid === this.selectedId ? r.bUid : r.aUid;
          if (!livingByUid.has(otherUid)) continue;
          const oPos = this.animPos.get(otherUid);
          if (!oPos) continue;
          const oPt = gridToScreen(oPos.x, oPos.y, this.vp);
          const roleLabel =
            r.type === 'ally'
              ? '盟友'
              : r.type === 'rival'
                ? '宿敵'
                : r.mentorUid === this.selectedId
                  ? '門徒'
                  : '師父';
          drawRelationArc(
            ctx,
            selPt.x,
            selPt.y,
            oPt.x,
            oPt.y,
            r.type,
            r.mentorUid === this.selectedId,
            timeSec,
            true,
            roleLabel,
          );
        }
      }
    } else if (
      scene &&
      this.sceneElapsed < 4.8 &&
      livingByUid.has(scene.aUid) &&
      livingByUid.has(scene.bUid)
    ) {
      const posA = this.animPos.get(scene.aUid);
      const posB = this.animPos.get(scene.bUid);
      if (posA && posB) {
        const aPt = gridToScreen(posA.x, posA.y, this.vp);
        const bPt = gridToScreen(posB.x, posB.y, this.vp);
        drawRelationArc(ctx, aPt.x, aPt.y, bPt.x, bPt.y, scene.mood, true, timeSec, true);
      }
    }

    // Active disaster VFX & hero rescue overlay (3.8s / 3.5s)
    if (this.activeToast?.effect && this.toastElapsed < 3.8) {
      drawDisasterVfx(
        ctx,
        this.activeToast.effect,
        this.toastElapsed / 3.8,
        timeSec,
        this.vp,
        this.activeToast.targetTile,
      );
    }
    const hasActiveToast = this.bannerVisible;
    const safeTop = hasActiveToast ? 82 : 10;

    if (this.activeToast?.heroRescue && this.toastElapsed < 3.5) {
      const hr = this.activeToast.heroRescue;
      const heroPos = this.animPos.get(hr.figureUid);
      let hx = width * 0.5;
      let hy = height * 0.5;
      if (heroPos) {
        const pt = gridToScreen(heroPos.x, heroPos.y, this.vp);
        hx = pt.x;
        hy = pt.y;
      } else if (this.activeToast.targetTile) {
        const pt = gridToScreen(
          this.activeToast.targetTile.gx,
          this.activeToast.targetTile.gy,
          this.vp,
        );
        hx = pt.x;
        hy = pt.y;
      }
      drawHeroRescueOverlay(
        ctx,
        hx,
        hy,
        hr.icon,
        hr.badgeText,
        this.toastElapsed / 3.5,
        width,
        safeTop,
      );
    }

    ctx.restore();

    // Bubbles (drawn unshaken for razor readability!)

    const showDualScene =
      !focusUids &&
      scene &&
      this.sceneElapsed < 4.6 &&
      livingByUid.has(scene.aUid) &&
      livingByUid.has(scene.bUid);

    if (showDualScene && scene) {
      const figA = livingByUid.get(scene.aUid)!;
      const figB = livingByUid.get(scene.bUid)!;
      const posA = this.animPos.get(scene.aUid) ?? { x: figA.gridX, y: figA.gridY };
      const posB = this.animPos.get(scene.bUid) ?? { x: figB.gridX, y: figB.gridY };
      const aPt = gridToScreen(posA.x, posA.y, this.vp);
      const bPt = gridToScreen(posB.x, posB.y, this.vp);

      const { a, b } = layoutDualBubbles(
        ctx,
        scene.lineA,
        aPt.x,
        aPt.y,
        scene.lineB,
        bPt.x,
        bPt.y,
        width,
        height,
        hasActiveToast,
      );

      const t = this.sceneElapsed;
      const fadeOut = t > 4.1 ? Math.max(0, (4.6 - t) / 0.5) : 1;
      const alphaA = Math.min(1, t / 0.25) * fadeOut;
      const alphaB = t < 1.1 ? 0 : Math.min(1, (t - 1.1) / 0.25) * fadeOut;

      drawStaggeredBubble(
        ctx,
        a,
        '①',
        FIGURE_MAP[figA.figureId]?.visual.robeColor ?? '#8b5e3c',
        alphaA,
      );
      drawStaggeredBubble(
        ctx,
        b,
        '②',
        FIGURE_MAP[figB.figureId]?.visual.robeColor ?? '#4a6b8a',
        alphaB,
      );

      if (scene.deltaLabel && t >= 2.2 && t <= 4.2) {
        drawFloatingDelta(
          ctx,
          (aPt.x + bPt.x) * 0.5,
          Math.min(aPt.y, bPt.y) - 34,
          scene.deltaLabel,
          (t - 2.2) / 2.0,
          '#fff4c8',
          width,
          safeTop,
        );
      }
      return;
    }

    // Draw up to 2 non-overlapping casual legend speech bubbles on top
    const drawnBubbles: Array<{ x: number; y: number }> = [];
    for (const b of activeBubbles) {
      if (drawnBubbles.length >= 2) break;
      const overlaps = drawnBubbles.some((d) => Math.hypot(d.x - b.x, d.y - b.y) < 75);
      if (overlaps) continue;
      drawSpeechBubble(ctx, b.text, b.x, b.y, width, safeTop);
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
          safeTop,
        );
      }
    }
  }
}
