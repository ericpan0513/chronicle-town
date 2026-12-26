import { describe, it, expect } from 'vitest';
import { createInitialState } from '../../engine/simulation';
import { FIGURE_MAP } from '../../data/figures';
import {
  computeIsoViewport,
  gridToScreen,
  hitTestEntity,
  screenToGrid,
} from '../isoMath';

describe('Isometric Projection & Mobile Touch Hit-Testing', () => {
  it('fits all 4 corners of the 7x7 island strictly inside mobile portrait viewports with >= 12px padding', () => {
    const viewports = [
      { w: 375, h: 340 }, // iPhone SE center stage
      { w: 390, h: 420 }, // iPhone 14/15 center stage
      { w: 430, h: 480 }, // Pro Max center stage
    ];

    for (const { w, h } of viewports) {
      const vp = computeIsoViewport(w, h, 7);
      const corners = [
        gridToScreen(0, 0, vp),
        gridToScreen(6, 0, vp),
        gridToScreen(0, 6, vp),
        gridToScreen(6, 6, vp),
      ];
      for (const p of corners) {
        expect(p.x).toBeGreaterThanOrEqual(12);
        expect(p.x).toBeLessThanOrEqual(w - 12);
        expect(p.y).toBeGreaterThanOrEqual(12);
        expect(p.y).toBeLessThanOrEqual(h - 12);
      }
    }
  });

  it('round-trips screenToGrid(gridToScreen(gx, gy)) for every tile in 0..6', () => {
    const vp = computeIsoViewport(390, 420, 7);
    for (let gx = 0; gx < 7; gx += 1) {
      for (let gy = 0; gy < 7; gy += 1) {
        const pt = gridToScreen(gx, gy, vp);
        const back = screenToGrid(pt.x, pt.y, vp);
        expect(back).toEqual({ gx, gy });
      }
    }
  });

  it('prioritizes foreground paper standees with generous >= 24px mobile touch radius', () => {
    const state = createInitialState({ rng: () => 0.5 });
    const defA = FIGURE_MAP.musk;
    const defB = FIGURE_MAP.li_bai;
    state.figures.push(
      {
        uid: 'back_fig',
        figureId: 'musk',
        name: defA.name,
        generation: 1,
        age: 30,
        maxLifespan: 60,
        immortal: false,
        alive: true,
        nativeTag: defA.nativeTag,
        gridX: 2,
        gridY: 2,
        targetX: 2,
        targetY: 2,
        bubbleTimer: 0,
        contributionScore: 0,
        spawnYear: 1,
      },
      {
        uid: 'front_fig',
        figureId: 'li_bai',
        name: defB.name,
        generation: 1,
        age: 30,
        maxLifespan: 60,
        immortal: false,
        alive: true,
        nativeTag: defB.nativeTag,
        gridX: 3,
        gridY: 3,
        targetX: 3,
        targetY: 3,
        bubbleTimer: 0,
        contributionScore: 0,
        spawnYear: 1,
      },
    );

    const vp = computeIsoViewport(390, 420, 7);
    const frontCenter = gridToScreen(3, 3, vp);
    const animPos = new Map([
      ['back_fig', { x: 2, y: 2 }],
      ['front_fig', { x: 3, y: 3 }],
    ]);

    // Tap near the standee torso (slightly above base center) within 24px
    const hit = hitTestEntity(frontCenter.x + 12, frontCenter.y - 18, state, vp, animPos);
    expect(hit).toEqual({ type: 'figure', id: 'front_fig' });
  });
});
