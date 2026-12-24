import { describe, expect, it } from 'vitest';
import { PLACEHOLDER_SLUGS, TOOLS_NAV_ITEMS } from './site';
import {
  decrementTasbih,
  DEFAULT_TASBIH_STATE,
  getEffectiveTarget,
  getProgressPercent,
  incrementTasbih,
  parseCustomTarget,
  resetTasbih,
  TasbihState,
} from './tasbih';

describe('Tasbih counter logic', () => {
  it('increments and detects target completion at 33 without losing counts past target', () => {
    let state: TasbihState = { ...DEFAULT_TASBIH_STATE };
    let reachedOn33 = false;

    for (let i = 1; i <= 33; i += 1) {
      const result = incrementTasbih(state);
      state = result.next;
      if (i < 33) {
        expect(result.reachedTarget).toBe(false);
      } else {
        reachedOn33 = result.reachedTarget;
      }
    }

    expect(reachedOn33).toBe(true);
    expect(state.count).toBe(33);
    expect(state.completedRounds).toBe(1);
    expect(getProgressPercent(state)).toBe(100);

    // Continuing past 33 keeps counting and does not double-count the round.
    const over = incrementTasbih(state);
    expect(over.next.count).toBe(34);
    expect(over.next.completedRounds).toBe(1);
    expect(over.reachedTarget).toBe(false);
  });

  it('supports 33, 99, and custom targets with validation', () => {
    expect(
      getEffectiveTarget({ ...DEFAULT_TASBIH_STATE, targetPreset: 33 })
    ).toBe(33);
    expect(
      getEffectiveTarget({ ...DEFAULT_TASBIH_STATE, targetPreset: 99 })
    ).toBe(99);
    expect(
      getEffectiveTarget({
        ...DEFAULT_TASBIH_STATE,
        targetPreset: 'custom',
        customTarget: 100,
      })
    ).toBe(100);

    expect(parseCustomTarget('100')).toBe(100);
    expect(parseCustomTarget('0')).toBeNull();
    expect(parseCustomTarget('-5')).toBeNull();
    expect(parseCustomTarget('12.5')).toBeNull();
    expect(parseCustomTarget('abc')).toBeNull();
  });

  it('steps back cleanly and never drops below 0', () => {
    expect(decrementTasbih(DEFAULT_TASBIH_STATE).count).toBe(0);
    expect(decrementTasbih({ ...DEFAULT_TASBIH_STATE, count: 5 }).count).toBe(4);
  });

  it('resets count to 0 and returns an undo snapshot that restores previous state', () => {
    const active: TasbihState = {
      count: 27,
      targetPreset: 33,
      customTarget: 33,
      completedRounds: 2,
    };

    const { next, undoSnapshot } = resetTasbih(active);
    expect(next.count).toBe(0);
    expect(next.completedRounds).toBe(2);
    expect(undoSnapshot).toEqual(active);

    // Resetting when already 0 does not create a pointless undo snapshot.
    const alreadyZero = resetTasbih(next);
    expect(alreadyZero.undoSnapshot).toBeNull();
  });
});

describe('Stage 2 route configuration', () => {
  it('excludes qibla and tasbih from placeholder slugs while keeping them in navbar tools', () => {
    expect(PLACEHOLDER_SLUGS).not.toContain('qibla');
    expect(PLACEHOLDER_SLUGS).not.toContain('tasbih');
    expect(TOOLS_NAV_ITEMS.some((item) => item.href === '/qibla')).toBe(true);
    expect(TOOLS_NAV_ITEMS.some((item) => item.href === '/tasbih')).toBe(true);
  });
});
