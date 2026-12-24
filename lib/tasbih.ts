export type TargetPreset = 33 | 99 | 'custom';

export interface TasbihState {
  count: number;
  targetPreset: TargetPreset;
  customTarget: number;
  completedRounds: number;
}

export const MIN_CUSTOM_TARGET = 1;
export const MAX_CUSTOM_TARGET = 100000;

export const DEFAULT_TASBIH_STATE: TasbihState = {
  count: 0,
  targetPreset: 33,
  customTarget: 33,
  completedRounds: 0,
};

export function clampCustomTarget(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_TASBIH_STATE.customTarget;
  }
  const rounded = Math.floor(value);
  if (rounded < MIN_CUSTOM_TARGET) {
    return MIN_CUSTOM_TARGET;
  }
  if (rounded > MAX_CUSTOM_TARGET) {
    return MAX_CUSTOM_TARGET;
  }
  return rounded;
}

export function parseCustomTarget(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  if (
    !Number.isSafeInteger(parsed) ||
    parsed < MIN_CUSTOM_TARGET ||
    parsed > MAX_CUSTOM_TARGET
  ) {
    return null;
  }
  return parsed;
}

export function getEffectiveTarget(state: TasbihState): number {
  if (state.targetPreset === 33) {
    return 33;
  }
  if (state.targetPreset === 99) {
    return 99;
  }
  return clampCustomTarget(state.customTarget);
}

/**
 * Increments the counter by 1.
 * When the count reaches the exact target, completedRounds increases by 1 and
 * `reachedTarget` is true. Continuing to tap keeps counting without losing progress.
 */
export function incrementTasbih(state: TasbihState): {
  next: TasbihState;
  reachedTarget: boolean;
} {
  const target = getEffectiveTarget(state);
  const nextCount = state.count + 1;
  const reachedTarget = nextCount === target;

  return {
    next: {
      ...state,
      count: nextCount,
      completedRounds: reachedTarget
        ? state.completedRounds + 1
        : state.completedRounds,
    },
    reachedTarget,
  };
}

/**
 * Steps the counter back by 1 (never below 0).
 */
export function decrementTasbih(state: TasbihState): TasbihState {
  if (state.count <= 0) {
    return state;
  }
  return {
    ...state,
    count: state.count - 1,
  };
}

/**
 * Resets the current count to 0 and returns a snapshot so the visitor can undo.
 * If the count is already 0, returns undoSnapshot as null.
 */
export function resetTasbih(state: TasbihState): {
  next: TasbihState;
  undoSnapshot: TasbihState | null;
} {
  if (state.count === 0) {
    return { next: state, undoSnapshot: null };
  }

  return {
    next: {
      ...state,
      count: 0,
    },
    undoSnapshot: { ...state },
  };
}

export function getProgressPercent(state: TasbihState): number {
  const target = getEffectiveTarget(state);
  if (target <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((state.count / target) * 100));
}
