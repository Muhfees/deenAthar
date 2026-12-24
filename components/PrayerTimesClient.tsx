'use client';

import { useEffect, useState } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { CITIES, getCityById, SRI_LANKA_TIME_ZONE } from '@/lib/cities';
import {
  ASR_MADHAB_OPTIONS,
  AsrMadhabId,
  CALCULATION_METHOD_OPTIONS,
  CalculationMethodId,
  formatCountdown,
  formatPlaceDate,
  formatPrayerTime,
  getNextPrayer,
  getPrayerTimesForInstant,
  PRAYER_LABELS,
  PrayerPlace,
  PrayerSlotKey,
} from '@/lib/prayer';
import {
  DEFAULT_PRAYER_PREFERENCES,
  loadPrayerPreferences,
  PrayerPreferences,
  savePrayerPreferences,
} from '@/lib/prayer-storage';

const SCHEDULE_SLOTS: readonly PrayerSlotKey[] = [
  'fajr',
  'sunrise',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

interface LocationFeedback {
  tone: 'info' | 'error';
  message: string;
}

export function PrayerTimesClient() {
  const { messages } = useLocale();
  const [prefs, setPrefs] = useState<PrayerPreferences>(
    DEFAULT_PRAYER_PREFERENCES
  );
  // Kept in memory for this visit only — never written to localStorage or sent to a server.
  const [devicePlace, setDevicePlace] = useState<PrayerPlace | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationFeedback, setLocationFeedback] =
    useState<LocationFeedback | null>(null);
  // Stays null during server rendering and initial hydration to avoid hydration mismatches.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setPrefs(loadPrayerPreferences());
    setNow(new Date());

    const timerId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, []);

  const selectedCity = getCityById(prefs.cityId);
  const activePlace: PrayerPlace = devicePlace ?? {
    latitude: selectedCity.latitude,
    longitude: selectedCity.longitude,
    timeZone: selectedCity.timeZone,
  };
  const activePlaceLabel = devicePlace ? 'Your location' : selectedCity.name;

  function updatePreferences(next: PrayerPreferences) {
    setPrefs(next);
    savePrayerPreferences(next);
  }

  function handleCityChange(cityId: string) {
    setDevicePlace(null);
    setLocationFeedback(null);
    updatePreferences({ ...prefs, cityId });
  }

  function handleMethodChange(method: CalculationMethodId) {
    updatePreferences({ ...prefs, method });
  }

  function handleMadhabChange(madhab: AsrMadhabId) {
    updatePreferences({ ...prefs, madhab });
  }

  function handleUseMyLocation() {
    if (
      typeof navigator === 'undefined' ||
      !('geolocation' in navigator) ||
      !navigator.geolocation
    ) {
      setLocationFeedback({
        tone: 'error',
        message: `Location is not available in this browser. Keeping times for ${selectedCity.name}.`,
      });
      return;
    }

    setLocating(true);
    setLocationFeedback({
      tone: 'info',
      message: 'Checking your location...',
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const browserTimeZone =
          Intl.DateTimeFormat().resolvedOptions().timeZone ||
          SRI_LANKA_TIME_ZONE;

        setDevicePlace({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timeZone: browserTimeZone,
        });
        setLocating(false);
        setLocationFeedback({
          tone: 'info',
          message:
            'Showing times for your current location in this browser only. Coordinates are not saved.',
        });
      },
      (error) => {
        setLocating(false);
        let message = `Could not get your location. Keeping times for ${selectedCity.name}.`;

        if (error.code === error.PERMISSION_DENIED) {
          message = `Location permission was denied. Keeping times for ${selectedCity.name}.`;
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = `Your location is currently unavailable. Keeping times for ${selectedCity.name}.`;
        } else if (error.code === error.TIMEOUT) {
          message = `Location request took too long. Keeping times for ${selectedCity.name}.`;
        }

        setLocationFeedback({
          tone: 'error',
          message,
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }

  function handleReturnToCity() {
    setDevicePlace(null);
    setLocationFeedback(null);
  }

  const todayTimes = now
    ? getPrayerTimesForInstant(now, activePlace, prefs.method, prefs.madhab)
    : null;
  const nextPrayer = now
    ? getNextPrayer(now, activePlace, prefs.method, prefs.madhab)
    : null;
  const remainingMs =
    now && nextPrayer ? nextPrayer.time.getTime() - now.getTime() : 0;

  return (
    <div className="prayer-layout">
      <div className="prayer-primary-col">
        <section
          className="next-prayer-hero"
          aria-labelledby="next-prayer-heading"
        >
          {now && nextPrayer ? (
            <>
              <div className="next-prayer-meta">
                <span id="next-prayer-heading" className="next-prayer-kicker">
                  {nextPrayer.isTomorrow
                    ? messages.nextPrayerTomorrowLabel
                    : messages.nextPrayerLabel}
                </span>
                <span className="next-prayer-location">{activePlaceLabel}</span>
              </div>

              <div className="next-prayer-row">
                <h2 className="next-prayer-name">{nextPrayer.label}</h2>
                <span className="next-prayer-time">
                  {formatPrayerTime(nextPrayer.time, activePlace.timeZone)}
                </span>
              </div>

              <div className="next-prayer-footer">
                {/* Keep countdown out of live regions so screen readers are not interrupted every second */}
                <div className="next-prayer-countdown-wrap" aria-live="off">
                  <span className="next-prayer-countdown-label">
                    {messages.startsInLabel}
                  </span>
                  <span className="next-prayer-countdown">
                    {formatCountdown(remainingMs)}
                  </span>
                </div>
                <span className="next-prayer-date">
                  {formatPlaceDate(now, activePlace.timeZone)}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="next-prayer-meta">
                <span id="next-prayer-heading" className="next-prayer-kicker">
                  Next prayer
                </span>
                <span className="skeleton-block skeleton-kicker" aria-hidden="true" />
              </div>
              <div className="next-prayer-row" aria-label="Loading prayer times">
                <span className="skeleton-block skeleton-title" aria-hidden="true" />
                <span className="skeleton-block skeleton-time" aria-hidden="true" />
              </div>
              <div className="next-prayer-footer">
                <span className="skeleton-block skeleton-line" aria-hidden="true" />
              </div>
            </>
          )}
        </section>

        <section
          className="card schedule-card"
          aria-labelledby="today-schedule-heading"
        >
          <div className="schedule-header">
            <h2 id="today-schedule-heading" className="schedule-title">
              {messages.todayTimesHeading}
            </h2>
            <span className="schedule-tz">
              {messages.timeZoneLabel}: {activePlace.timeZone}
            </span>
          </div>

          <ul className="prayer-list">
            {SCHEDULE_SLOTS.map((slot) => {
              const isSunrise = slot === 'sunrise';
              const isNextSlot =
                !isSunrise && nextPrayer !== null && nextPrayer.key === slot;
              const rowClassName = [
                'prayer-row',
                isSunrise ? 'prayer-row-sunrise' : '',
                isNextSlot ? 'prayer-row-next' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <li key={slot} className={rowClassName}>
                  <div className="prayer-row-left">
                    <span className="prayer-row-name">
                      {PRAYER_LABELS[slot]}
                    </span>
                    {isNextSlot && (
                      <span className="prayer-row-tag prayer-row-tag-next">
                        {nextPrayer.isTomorrow ? 'Next (tomorrow)' : 'Next'}
                      </span>
                    )}
                    {isSunrise && (
                      <span className="prayer-row-tag prayer-row-tag-info">
                        Sunrise
                      </span>
                    )}
                  </div>

                  {todayTimes ? (
                    <span className="prayer-row-time">
                      {formatPrayerTime(todayTimes[slot], activePlace.timeZone)}
                    </span>
                  ) : (
                    <span
                      className="skeleton-block skeleton-row-time"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ul>

          <p className="mosque-note">{messages.mosqueNote}</p>
        </section>
      </div>

      <aside className="prayer-controls-col" aria-label="Location and settings">
        <section className="card controls-card">
          <h2 className="controls-title">{messages.locationAndSettings}</h2>

          <div className="field-group">
            <label htmlFor="city-select" className="field-label">
              {messages.cityLabel}
            </label>
            <select
              id="city-select"
              className="select-control"
              value={prefs.cityId}
              onChange={(event) => handleCityChange(event.target.value)}
            >
              {CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>

          <div className="location-actions">
            <button
              type="button"
              className="btn btn-secondary location-btn"
              onClick={handleUseMyLocation}
              disabled={locating}
            >
              {locating ? messages.gettingLocation : messages.useMyLocation}
            </button>

            {devicePlace && (
              <button
                type="button"
                className="btn btn-night location-btn"
                onClick={handleReturnToCity}
              >
                Use {selectedCity.name} instead
              </button>
            )}

            {locationFeedback && (
              <p
                role={locationFeedback.tone === 'error' ? 'alert' : 'status'}
                className={
                  locationFeedback.tone === 'error'
                    ? 'location-status location-status-error'
                    : 'location-status location-status-info'
                }
              >
                {locationFeedback.message}
              </p>
            )}

            <p className="privacy-hint">
              Your city, method, and madhab are saved only in this browser.
              Exact location coordinates are never saved or sent to a server.
            </p>
          </div>

          <hr className="settings-divider" />

          <div className="field-group">
            <label htmlFor="method-select" className="field-label">
              {messages.calculationMethodLabel}
            </label>
            <select
              id="method-select"
              className="select-control"
              value={prefs.method}
              onChange={(event) =>
                handleMethodChange(event.target.value as CalculationMethodId)
              }
            >
              {CALCULATION_METHOD_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="madhab-group">
            <legend className="madhab-legend">{messages.asrMadhabLabel}</legend>
            <div className="madhab-options">
              {ASR_MADHAB_OPTIONS.map((option) => {
                const isSelected = prefs.madhab === option.id;
                return (
                  <label
                    key={option.id}
                    className={
                      isSelected
                        ? 'madhab-option madhab-option-selected'
                        : 'madhab-option'
                    }
                  >
                    <input
                      type="radio"
                      name="asr-madhab"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => handleMadhabChange(option.id)}
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>
      </aside>
    </div>
  );
}
