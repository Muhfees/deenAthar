'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { CITIES, getCityById } from '@/lib/cities';
import {
  DEFAULT_PRAYER_PREFERENCES,
  loadPrayerPreferences,
  PrayerPreferences,
  savePrayerPreferences,
} from '@/lib/prayer-storage';
import {
  extractDeviceHeading,
  formatDegrees,
  getCardinalDirection,
  getQiblaBearing,
  getRelativeQiblaAngle,
  getShortestTurnDegrees,
} from '@/lib/qibla';

interface CoordinatesOnly {
  latitude: number;
  longitude: number;
}

interface FeedbackMessage {
  tone: 'info' | 'error';
  message: string;
}

type CompassState = 'idle' | 'starting' | 'active' | 'denied' | 'unavailable';

interface DeviceOrientationEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

interface WebkitDeviceOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export function QiblaClient() {
  const { messages } = useLocale();
  const [prefs, setPrefs] = useState<PrayerPreferences>(
    DEFAULT_PRAYER_PREFERENCES
  );
  // Held in memory for this visit only — never saved to localStorage or sent to a server.
  const [deviceCoords, setDeviceCoords] = useState<CoordinatesOnly | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationFeedback, setLocationFeedback] =
    useState<FeedbackMessage | null>(null);

  const [compassState, setCompassState] = useState<CompassState>('idle');
  const [compassFeedback, setCompassFeedback] =
    useState<FeedbackMessage | null>(null);
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);

  const sensorTimeoutRef = useRef<number | null>(null);
  const cleanupListenersRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setPrefs(loadPrayerPreferences());
  }, []);

  const stopLiveCompass = useCallback((nextState: CompassState = 'idle') => {
    if (sensorTimeoutRef.current !== null) {
      window.clearTimeout(sensorTimeoutRef.current);
      sensorTimeoutRef.current = null;
    }
    if (cleanupListenersRef.current) {
      cleanupListenersRef.current();
      cleanupListenersRef.current = null;
    }
    setDeviceHeading(null);
    setCompassState(nextState);
  }, []);

  useEffect(() => {
    return () => {
      if (sensorTimeoutRef.current !== null) {
        window.clearTimeout(sensorTimeoutRef.current);
      }
      if (cleanupListenersRef.current) {
        cleanupListenersRef.current();
      }
    };
  }, []);

  const selectedCity = getCityById(prefs.cityId);
  const activeCoords: CoordinatesOnly = deviceCoords ?? {
    latitude: selectedCity.latitude,
    longitude: selectedCity.longitude,
  };
  const activeLocationLabel = deviceCoords ? 'Your location' : selectedCity.name;

  const qiblaBearing = getQiblaBearing(
    activeCoords.latitude,
    activeCoords.longitude
  );
  const cardinal = getCardinalDirection(qiblaBearing);

  const isLiveActive = compassState === 'active' && deviceHeading !== null;
  const dialRotation = isLiveActive ? -deviceHeading : 0;
  const arrowRotation = isLiveActive
    ? getRelativeQiblaAngle(qiblaBearing, deviceHeading)
    : qiblaBearing;
  const shortestTurn = isLiveActive
    ? getShortestTurnDegrees(qiblaBearing, deviceHeading)
    : null;
  const isAligned = shortestTurn !== null && Math.abs(shortestTurn) <= 5;

  function handleCityChange(cityId: string) {
    setDeviceCoords(null);
    setLocationFeedback(null);
    const nextPrefs = { ...prefs, cityId };
    setPrefs(nextPrefs);
    savePrayerPreferences(nextPrefs);
  }

  function handleUseMyLocation() {
    if (
      typeof navigator === 'undefined' ||
      !('geolocation' in navigator) ||
      !navigator.geolocation
    ) {
      setLocationFeedback({
        tone: 'error',
        message: `Location is not available in this browser. Keeping Qibla direction for ${selectedCity.name}.`,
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
        setDeviceCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocating(false);
        setLocationFeedback({
          tone: 'info',
          message:
            'Showing Qibla direction for your current location in this browser only. Coordinates are not saved.',
        });
      },
      (error) => {
        setLocating(false);
        let message = `Could not get your location. Keeping Qibla direction for ${selectedCity.name}.`;

        if (error.code === error.PERMISSION_DENIED) {
          message = `Location permission was denied. Keeping Qibla direction for ${selectedCity.name}.`;
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = `Your location is currently unavailable. Keeping Qibla direction for ${selectedCity.name}.`;
        } else if (error.code === error.TIMEOUT) {
          message = `Location request took too long. Keeping Qibla direction for ${selectedCity.name}.`;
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
    setDeviceCoords(null);
    setLocationFeedback(null);
  }

  async function handleEnableCompass() {
    if (
      typeof window === 'undefined' ||
      typeof window.DeviceOrientationEvent === 'undefined'
    ) {
      setCompassState('unavailable');
      setCompassFeedback({
        tone: 'error',
        message:
          'Live compass is not supported in this browser. Use the bearing in degrees above with a physical compass.',
      });
      return;
    }

    stopLiveCompass('starting');
    setCompassFeedback({
      tone: 'info',
      message: 'Starting compass sensor...',
    });

    const OrientationCtor =
      window.DeviceOrientationEvent as unknown as DeviceOrientationEventWithPermission;

    // iOS 13+ requires an explicit permission request triggered by a button press.
    if (typeof OrientationCtor.requestPermission === 'function') {
      try {
        const result = await OrientationCtor.requestPermission();
        if (result !== 'granted') {
          setCompassState('denied');
          setCompassFeedback({
            tone: 'error',
            message:
              'Compass permission was denied. You can still use the Qibla bearing in degrees above with a physical compass.',
          });
          return;
        }
      } catch {
        setCompassState('denied');
        setCompassFeedback({
          tone: 'error',
          message:
            'Compass permission could not be granted. Use the Qibla bearing in degrees above with a physical compass.',
        });
        return;
      }
    }

    let receivedReading = false;

    const handleOrientation = (rawEvent: Event) => {
      const event = rawEvent as WebkitDeviceOrientationEvent;
      const heading = extractDeviceHeading({
        alpha: event.alpha,
        absolute: event.absolute,
        webkitCompassHeading: event.webkitCompassHeading,
      });

      if (heading === null) {
        return;
      }

      if (!receivedReading) {
        receivedReading = true;
        if (sensorTimeoutRef.current !== null) {
          window.clearTimeout(sensorTimeoutRef.current);
          sensorTimeoutRef.current = null;
        }
        setCompassState('active');
        setCompassFeedback({
          tone: 'info',
          message:
            'Live compass active. Hold your phone flat and rotate until the gold pointer aligns with the top mark.',
        });
      }

      setDeviceHeading(heading);
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    cleanupListenersRef.current = () => {
      window.removeEventListener(
        'deviceorientationabsolute',
        handleOrientation,
        true
      );
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };

    // If no absolute compass event arrives within 2.5s (e.g., desktop PC or no magnetometer), stop cleanly.
    sensorTimeoutRef.current = window.setTimeout(() => {
      if (!receivedReading) {
        stopLiveCompass('unavailable');
        setCompassFeedback({
          tone: 'error',
          message:
            'No compass sensor reading was detected on this device. Use the bearing in degrees above with a physical compass.',
        });
      }
    }, 2500);
  }

  function handleStopCompass() {
    stopLiveCompass('idle');
    setCompassFeedback(null);
  }

  function renderTurnGuidance() {
    if (!isLiveActive || shortestTurn === null) {
      return `Face ${formatDegrees(qiblaBearing)} (${cardinal.full}) from North.`;
    }
    if (isAligned) {
      return 'You are facing the Qibla.';
    }
    const turnAmount = Math.round(Math.abs(shortestTurn));
    if (shortestTurn > 0) {
      return `Turn right ${turnAmount}° to face Qibla.`;
    }
    return `Turn left ${turnAmount}° to face Qibla.`;
  }

  return (
    <div className="qibla-layout">
      <div className="qibla-primary-col">
        <section
          className={
            isAligned
              ? 'qibla-compass-card qibla-compass-card-aligned'
              : 'qibla-compass-card'
          }
          aria-labelledby="qibla-bearing-heading"
        >
          <div className="qibla-meta-row">
            <span id="qibla-bearing-heading" className="next-prayer-kicker">
              {isLiveActive ? 'Live Qibla compass' : 'Qibla bearing from North'}
            </span>
            <span className="next-prayer-location">{activeLocationLabel}</span>
          </div>

          <div className="qibla-reading-row">
            <p className="qibla-degrees" aria-live="off">
              {formatDegrees(qiblaBearing)}
            </p>
            <div className="qibla-direction-meta">
              <span className="qibla-cardinal">{cardinal.short}</span>
              <span className="qibla-cardinal-full">{cardinal.full}</span>
            </div>
          </div>

          <div className="qibla-dial-wrap" aria-hidden="true">
            <svg
              viewBox="0 0 260 260"
              className="qibla-dial-svg"
              focusable="false"
            >
              {/* Top alignment notch (device front when live compass is on) */}
              <polygon points="130,6 123,19 137,19" fill="#F4B740" />

              {/* Outer ring */}
              <circle
                cx="130"
                cy="130"
                r="104"
                fill="#13193B"
                stroke={isAligned ? '#F4B740' : '#5767B8'}
                strokeWidth={isAligned ? '5' : '3'}
              />
              <circle
                cx="130"
                cy="130"
                r="82"
                fill="none"
                stroke="rgba(205, 213, 240, 0.2)"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />

              {/* Rotating compass rose (N / E / S / W) */}
              <g transform={`rotate(${dialRotation} 130 130)`}>
                <line
                  x1="130"
                  y1="30"
                  x2="130"
                  y2="42"
                  stroke="#F4B740"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="230"
                  y1="130"
                  x2="218"
                  y2="130"
                  stroke="#CDD5F0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="130"
                  y1="230"
                  x2="130"
                  y2="218"
                  stroke="#CDD5F0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="30"
                  y1="130"
                  x2="42"
                  y2="130"
                  stroke="#CDD5F0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                <text
                  x="130"
                  y="60"
                  textAnchor="middle"
                  fill="#F4B740"
                  fontSize="16"
                  fontWeight="700"
                >
                  N
                </text>
                <text
                  x="203"
                  y="136"
                  textAnchor="middle"
                  fill="#CDD5F0"
                  fontSize="14"
                  fontWeight="700"
                >
                  E
                </text>
                <text
                  x="130"
                  y="210"
                  textAnchor="middle"
                  fill="#CDD5F0"
                  fontSize="14"
                  fontWeight="700"
                >
                  S
                </text>
                <text
                  x="57"
                  y="136"
                  textAnchor="middle"
                  fill="#CDD5F0"
                  fontSize="14"
                  fontWeight="700"
                >
                  W
                </text>
              </g>

              {/* Qibla pointer needle */}
              <g transform={`rotate(${arrowRotation} 130 130)`}>
                <polygon
                  points="130,44 142,130 130,118 118,130"
                  fill="#F4B740"
                />
                <polygon
                  points="130,186 138,130 130,140 122,130"
                  fill="rgba(205, 213, 240, 0.45)"
                />
                <circle
                  cx="130"
                  cy="130"
                  r="9"
                  fill="#FFFFFF"
                  stroke="#1B2350"
                  strokeWidth="3"
                />
              </g>
            </svg>
          </div>

          <p className="qibla-guidance" aria-live="off">
            {renderTurnGuidance()}
          </p>

          <div className="qibla-compass-actions">
            {compassState === 'active' || compassState === 'starting' ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleStopCompass}
              >
                {messages.stopLiveCompass}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleEnableCompass}
              >
                {messages.enableLiveCompass}
              </button>
            )}
          </div>
        </section>

        {compassFeedback && (
          <p
            role={compassFeedback.tone === 'error' ? 'alert' : 'status'}
            className={
              compassFeedback.tone === 'error'
                ? 'location-status location-status-error'
                : 'location-status location-status-info'
            }
          >
            {compassFeedback.message}
          </p>
        )}
      </div>

      <aside className="prayer-controls-col" aria-label="Qibla location settings">
        <section className="card controls-card">
          <h2 className="controls-title">Location</h2>

          <div className="field-group">
            <label htmlFor="qibla-city-select" className="field-label">
              Sri Lankan city
            </label>
            <select
              id="qibla-city-select"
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
              {locating ? 'Getting location...' : 'Use my location'}
            </button>

            {deviceCoords && (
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
              Your city preference is saved only in this browser. Exact GPS
              coordinates are never saved or sent to a server.
            </p>
          </div>

          <hr className="settings-divider" />

          <div className="qibla-tips">
            <h3 className="qibla-tips-title">Compass tips</h3>
            <ul className="qibla-tips-list">
              <li>
                Live compass works on phones and tablets with a built-in
                magnetic sensor.
              </li>
              <li>
                Hold your device flat and away from magnets, speakers, or metal
                cases.
              </li>
              <li>
                On desktop computers, use the bearing in degrees (measured
                clockwise from True North).
              </li>
            </ul>
          </div>
        </section>
      </aside>
    </div>
  );
}
