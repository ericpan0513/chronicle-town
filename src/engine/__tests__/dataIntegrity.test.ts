import { describe, it, expect } from 'vitest';
import { ERAS } from '../../data/eras';
import { FIGURES, FIGURE_MAP, LEGACY_TAG_DEFS } from '../../data/figures';
import { CURATED_EVENTS, EMERGENT_EVENTS, WONDERS_CATALOG } from '../../data/events';
import { DYNASTY_PERKS } from '../../data/legacies';
import { ENDINGS } from '../../data/endings';

describe('MVP Data Catalog Integrity', () => {
  it('defines exact 5 eras with spec thresholds, pop caps, and lifespans', () => {
    expect(ERAS.map((e) => [e.id, e.techThreshold, e.popCap, e.baseLifespan])).toEqual([
      [1, 0, 5, 48],
      [2, 60, 7, 58],
      [3, 160, 8, 68],
      [4, 300, 10, 78],
      [5, 480, 12, 90],
    ]);
  });

  it('defines 28 unique figures with valid eras, legacy tags, and bubbles', () => {
    expect(FIGURES).toHaveLength(28);
    expect(new Set(FIGURES.map((f) => f.id)).size).toBe(28);
    for (const f of FIGURES) {
      expect(f.nativeEra).toBeGreaterThanOrEqual(1);
      expect(f.nativeEra).toBeLessThanOrEqual(5);
      expect(LEGACY_TAG_DEFS[f.nativeTag]).toBeDefined();
      expect(f.casualBubbles.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('defines 18 curated events/wonders with valid actor/wonder refs and >=2 choices each', () => {
    expect(CURATED_EVENTS).toHaveLength(18);
    expect(WONDERS_CATALOG.length).toBeGreaterThanOrEqual(18);
    expect(EMERGENT_EVENTS.length).toBeGreaterThanOrEqual(4);
    for (const ev of [...CURATED_EVENTS, ...EMERGENT_EVENTS]) {
      expect(ev.choices.length).toBeGreaterThanOrEqual(2);
      for (const reqId of ev.requiredFigureIds ?? []) {
        expect(FIGURE_MAP[reqId]).toBeDefined();
      }
    }
  });

  it('defines 6 dynasty perks and 8 endings (7 core/hidden + year 420 fallback)', () => {
    expect(DYNASTY_PERKS).toHaveLength(6);
    expect(ENDINGS).toHaveLength(8);
    expect(ENDINGS.some((e) => e.id === 'anarchy_utopia')).toBe(true);
    expect(ENDINGS.some((e) => e.id === 'chronicle_epilogue')).toBe(true);
  });
});
