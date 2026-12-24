'use client';

import { useEffect, useState } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import {
  decrementTasbih,
  DEFAULT_TASBIH_STATE,
  getEffectiveTarget,
  getProgressPercent,
  incrementTasbih,
  MAX_CUSTOM_TARGET,
  MIN_CUSTOM_TARGET,
  parseCustomTarget,
  resetTasbih,
  TargetPreset,
  TasbihState,
} from '@/lib/tasbih';
import { loadTasbihState, saveTasbihState } from '@/lib/tasbih-storage';

export function TasbihClient() {
  const { messages } = useLocale();
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<TasbihState>(DEFAULT_TASBIH_STATE);
  const [customInput, setCustomInput] = useState(
    String(DEFAULT_TASBIH_STATE.customTarget)
  );
  const [customError, setCustomError] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<TasbihState | null>(null);
  const [announcement, setAnnouncement] = useState<string>('');

  useEffect(() => {
    const saved = loadTasbihState();
    setState(saved);
    setCustomInput(String(saved.customTarget));
    setHydrated(true);
  }, []);

  function commitState(next: TasbihState) {
    setState(next);
    saveTasbihState(next);
  }

  function handleTap() {
    setUndoSnapshot(null);
    const { next, reachedTarget } = incrementTasbih(state);
    commitState(next);

    if (reachedTarget) {
      const target = getEffectiveTarget(next);
      setAnnouncement(`Target of ${target} reached.`);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(40);
        } catch {
          // Ignore unsupported vibration errors.
        }
      }
    } else if (announcement) {
      setAnnouncement('');
    }
  }

  function handleStepBack() {
    if (state.count <= 0) {
      return;
    }
    setUndoSnapshot(null);
    commitState(decrementTasbih(state));
  }

  function handleReset() {
    const { next, undoSnapshot: snapshot } = resetTasbih(state);
    if (!snapshot) {
      return;
    }
    commitState(next);
    setUndoSnapshot(snapshot);
    setAnnouncement(`Counter reset from ${snapshot.count}. You can undo.`);
  }

  function handleUndoReset() {
    if (!undoSnapshot) {
      return;
    }
    commitState(undoSnapshot);
    setAnnouncement(`Restored count to ${undoSnapshot.count}.`);
    setUndoSnapshot(null);
  }

  function handleSelectPreset(preset: TargetPreset) {
    setCustomError(null);
    const next: TasbihState = {
      ...state,
      targetPreset: preset,
    };
    commitState(next);
  }

  function handleCustomInputChange(rawValue: string) {
    setCustomInput(rawValue);
    const parsed = parseCustomTarget(rawValue);

    if (parsed === null) {
      setCustomError(
        `Enter a whole number between ${MIN_CUSTOM_TARGET} and ${MAX_CUSTOM_TARGET}.`
      );
      return;
    }

    setCustomError(null);
    commitState({
      ...state,
      targetPreset: 'custom',
      customTarget: parsed,
    });
  }

  const target = getEffectiveTarget(state);
  const progressPercent = getProgressPercent(state);
  const isTargetReached = state.count >= target;

  return (
    <div className="tasbih-layout">
      <div className="tasbih-primary-col">
        <section className="card tasbih-card" aria-labelledby="tasbih-heading">
          {hydrated ? (
            <>
              <div className="tasbih-top-row">
                <h2 id="tasbih-heading" className="tasbih-card-title">
                  Count
                </h2>
                <span className="tasbih-rounds">
                  Completed rounds: <strong>{state.completedRounds}</strong>
                </span>
              </div>

              <div className="tasbih-progress-wrap">
                <div className="tasbih-progress-meta">
                  <span className="tasbih-fraction">
                    {state.count} / {target}
                  </span>
                  {isTargetReached && (
                    <span className="tasbih-reached-badge">Target reached</span>
                  )}
                </div>
                <div
                  className="tasbih-progress-track"
                  role="progressbar"
                  aria-label="Dhikr progress toward target"
                  aria-valuemin={0}
                  aria-valuemax={target}
                  aria-valuenow={Math.min(state.count, target)}
                >
                  <div
                    className="tasbih-progress-fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="tasbih-tap-wrap">
                <button
                  type="button"
                  className={
                    isTargetReached
                      ? 'tasbih-tap-button tasbih-tap-button-reached'
                      : 'tasbih-tap-button'
                  }
                  onClick={handleTap}
                  aria-label={`Increment tasbih counter. Current count ${state.count} of ${target}`}
                >
                  <span className="tasbih-tap-count">{state.count}</span>
                  <span className="tasbih-tap-hint">{messages.tapToCount}</span>
                </button>
              </div>

              <div className="tasbih-action-row">
                <button
                  type="button"
                  className="btn btn-secondary tasbih-action-btn"
                  onClick={handleStepBack}
                  disabled={state.count === 0}
                >
                  &minus;1
                </button>
                <button
                  type="button"
                  className="btn btn-secondary tasbih-action-btn"
                  onClick={handleReset}
                  disabled={state.count === 0}
                >
                  {messages.resetLabel}
                </button>
              </div>

              {undoSnapshot && (
                <div className="tasbih-undo-bar" role="status">
                  <span>
                    Counter reset from <strong>{undoSnapshot.count}</strong>.
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary tasbih-undo-btn"
                    onClick={handleUndoReset}
                  >
                    {messages.undoLabel}
                  </button>
                </div>
              )}

              {/* Polite announcement only for target completion, reset, or undo */}
              <p className="sr-only" aria-live="polite">
                {announcement}
              </p>
            </>
          ) : (
            <div className="tasbih-loading" aria-label="Loading tasbih counter">
              <div className="tasbih-top-row">
                <h2 id="tasbih-heading" className="tasbih-card-title">
                  Count
                </h2>
                <span className="skeleton-block skeleton-kicker" aria-hidden="true" />
              </div>
              <span className="skeleton-block tasbih-skeleton-bar" aria-hidden="true" />
              <div className="tasbih-tap-wrap">
                <div className="skeleton-block tasbih-skeleton-circle" aria-hidden="true" />
              </div>
              <div className="tasbih-action-row">
                <span className="skeleton-block tasbih-skeleton-btn" aria-hidden="true" />
                <span className="skeleton-block tasbih-skeleton-btn" aria-hidden="true" />
              </div>
            </div>
          )}
        </section>
      </div>

      <aside className="prayer-controls-col" aria-label="Tasbih target settings">
        <section className="card controls-card">
          <h2 className="controls-title">{messages.targetLabel}</h2>

          <fieldset className="madhab-group">
            <legend className="madhab-legend">Choose a target</legend>
            <div className="tasbih-preset-grid">
              {([33, 99, 'custom'] as const).map((preset) => {
                const isSelected = state.targetPreset === preset;
                const label = preset === 'custom' ? 'Custom' : String(preset);
                return (
                  <button
                    key={String(preset)}
                    type="button"
                    className={
                      isSelected
                        ? 'tasbih-preset-btn tasbih-preset-btn-active'
                        : 'tasbih-preset-btn'
                    }
                    aria-pressed={isSelected}
                    onClick={() => handleSelectPreset(preset)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {state.targetPreset === 'custom' && (
            <div className="field-group">
              <label htmlFor="custom-target-input" className="field-label">
                Custom target
              </label>
              <input
                id="custom-target-input"
                type="number"
                inputMode="numeric"
                min={MIN_CUSTOM_TARGET}
                max={MAX_CUSTOM_TARGET}
                step={1}
                className="input-control"
                value={customInput}
                onChange={(event) => handleCustomInputChange(event.target.value)}
                aria-invalid={customError !== null}
                aria-describedby={customError ? 'custom-target-error' : undefined}
              />
              {customError && (
                <p
                  id="custom-target-error"
                  role="alert"
                  className="field-error"
                >
                  {customError}
                </p>
              )}
            </div>
          )}

          <p className="privacy-hint">
            Your count, target, and completed rounds are saved only in this
            browser.
          </p>
        </section>
      </aside>
    </div>
  );
}
