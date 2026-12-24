import {
  clampCustomTarget,
  DEFAULT_TASBIH_STATE,
  TargetPreset,
  TasbihState,
} from './tasbih';

const STORAGE_KEY = 'deenathar_tasbih_state_v1';

function isValidTargetPreset(value: unknown): value is TargetPreset {
  return value === 33 || value === 99 || value === 'custom';
}

function toNonNegativeInt(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return fallback;
  }
  return Math.floor(value);
}

/**
 * Loads saved Tasbih counter state from localStorage.
 * Wrapped in try/catch so private browsing or invalid JSON never crashes the app.
 */
export function loadTasbihState(): TasbihState {
  if (typeof window === 'undefined') {
    return DEFAULT_TASBIH_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_TASBIH_STATE;
    }

    const parsed = JSON.parse(raw) as Partial<Record<keyof TasbihState, unknown>>;

    return {
      count: toNonNegativeInt(parsed.count, DEFAULT_TASBIH_STATE.count),
      targetPreset: isValidTargetPreset(parsed.targetPreset)
        ? parsed.targetPreset
        : DEFAULT_TASBIH_STATE.targetPreset,
      customTarget:
        typeof parsed.customTarget === 'number'
          ? clampCustomTarget(parsed.customTarget)
          : DEFAULT_TASBIH_STATE.customTarget,
      completedRounds: toNonNegativeInt(
        parsed.completedRounds,
        DEFAULT_TASBIH_STATE.completedRounds
      ),
    };
  } catch {
    return DEFAULT_TASBIH_STATE;
  }
}

/**
 * Saves Tasbih counter state in the browser only.
 */
export function saveTasbihState(state: TasbihState): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const payload: TasbihState = {
      count: toNonNegativeInt(state.count, 0),
      targetPreset: isValidTargetPreset(state.targetPreset)
        ? state.targetPreset
        : DEFAULT_TASBIH_STATE.targetPreset,
      customTarget: clampCustomTarget(state.customTarget),
      completedRounds: toNonNegativeInt(state.completedRounds, 0),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors (e.g., private browsing or quota restrictions).
  }
}
