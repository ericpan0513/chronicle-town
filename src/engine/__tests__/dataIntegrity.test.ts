import { describe, it, expect } from 'vitest';
import { ERAS } from '../../data/eras';
import { FIGURES, FIGURE_MAP, LEGACY_TAG_DEFS } from '../../data/figures';
import {
  CURATED_EVENTS,
  ECHO_EVENTS,
  EMERGENT_EVENTS,
  V2_EVENTS,
  WONDERS_CATALOG,
} from '../../data/events';
import { DYNASTY_PERKS } from '../../data/legacies';
import { ENDINGS } from '../../data/endings';

describe('MVP & v2.0 Data Catalog Integrity', () => {
  it('defines exact 5 eras with spec thresholds, pop caps, and lifespans', () => {
    expect(ERAS.map((e) => [e.id, e.techThreshold, e.popCap, e.baseLifespan])).toEqual([
      [1, 0, 5, 48],
      [2, 60, 7, 58],
      [3, 160, 8, 68],
      [4, 300, 10, 78],
      [5, 480, 12, 90],
    ]);
  });

  it('defines 44 unique figures with valid eras, legacy tags, and bubbles', () => {
    expect(FIGURES).toHaveLength(44);
    expect(new Set(FIGURES.map((f) => f.id)).size).toBe(44);
    for (const f of FIGURES) {
      expect(f.nativeEra).toBeGreaterThanOrEqual(1);
      expect(f.nativeEra).toBeLessThanOrEqual(5);
      expect(LEGACY_TAG_DEFS[f.nativeTag]).toBeDefined();
      expect(f.casualBubbles.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('defines 18 curated events, 24 v2 events, and 4 echo events with valid refs and choices', () => {
    expect(CURATED_EVENTS).toHaveLength(18);
    expect(V2_EVENTS).toHaveLength(24);
    expect(ECHO_EVENTS.length).toBeGreaterThanOrEqual(4);
    expect(WONDERS_CATALOG.length).toBeGreaterThanOrEqual(18);
    expect(EMERGENT_EVENTS.length).toBeGreaterThanOrEqual(4);
    for (const ev of [...CURATED_EVENTS, ...EMERGENT_EVENTS, ...V2_EVENTS, ...ECHO_EVENTS]) {
      expect(ev.choices.length).toBeGreaterThanOrEqual(ev.unavoidable ? 1 : 2);
      for (const reqId of ev.requiredFigureIds ?? []) {
        expect(FIGURE_MAP[reqId]).toBeDefined();
      }
      for (const ch of ev.choices) {
        for (const fId of ch.unlockCondition?.figureIds ?? []) {
          expect(FIGURE_MAP[fId]).toBeDefined();
        }
        for (const tagId of ch.unlockCondition?.legacyTags ?? []) {
          expect(LEGACY_TAG_DEFS[tagId]).toBeDefined();
        }
      }
    }
  });

  it('defines 6 dynasty perks and 9 endings (core/hidden + conquered_fall + year 420 fallback)', () => {
    expect(DYNASTY_PERKS).toHaveLength(6);
    expect(ENDINGS).toHaveLength(9);
    expect(ENDINGS.some((e) => e.id === 'conquered_fall')).toBe(true);
    expect(ENDINGS.some((e) => e.id === 'anarchy_utopia')).toBe(true);
    expect(ENDINGS.some((e) => e.id === 'chronicle_epilogue')).toBe(true);
  });
});
