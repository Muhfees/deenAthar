import React from 'react';

export type IphoneFinish =
  | 'night-titanium'
  | 'silver-titanium'
  | 'graphite-titanium';

interface IphoneProMaxFrameProps {
  finish?: IphoneFinish;
  tilt?: 'none' | 'left' | 'right';
  statusTheme?: 'light' | 'dark';
  statusTime?: string;
  showGlassOrb?: boolean;
  className?: string;
  decorative?: boolean;
  children: React.ReactNode;
}

export function IphoneProMaxFrame({
  finish = 'night-titanium',
  tilt = 'none',
  statusTheme = 'light',
  statusTime = '9:41',
  showGlassOrb = false,
  className = '',
  decorative = false,
  children,
}: IphoneProMaxFrameProps) {
  const frameClasses = [
    'ipm-shell',
    `ipm-finish-${finish}`,
    tilt !== 'none' ? `ipm-tilt-${tilt}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const statusClass =
    statusTheme === 'dark' ? 'ipm-status ipm-status-dark' : 'ipm-status';

  return (
    <div className={frameClasses} aria-hidden={decorative ? 'true' : undefined}>
      {/* Realistic physical side buttons */}
      <span className="ipm-btn-side ipm-btn-action" aria-hidden="true" />
      <span className="ipm-btn-side ipm-btn-vol-up" aria-hidden="true" />
      <span className="ipm-btn-side ipm-btn-vol-down" aria-hidden="true" />
      <span className="ipm-btn-side ipm-btn-power" aria-hidden="true" />
      <span className="ipm-btn-side ipm-btn-camera" aria-hidden="true" />

      {/* Outer metallic titanium rim -> OLED black bezel -> Screen */}
      <div className="ipm-bezel">
        <div className="ipm-screen">
          {/* iOS Status Bar + Dynamic Island */}
          <div className={statusClass} aria-hidden="true">
            <span className="ipm-status-time">{statusTime}</span>

            <div className="ipm-island-wrap">
              <div className="ipm-dynamic-island">
                <span className="ipm-island-lens" />
              </div>
              {showGlassOrb && <span className="ipm-island-orb" />}
            </div>

            <div className="ipm-status-icons">
              {/* Cellular signal */}
              <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor">
                <rect x="0" y="7" width="2.6" height="4" rx="0.8" />
                <rect x="4" y="5" width="2.6" height="6" rx="0.8" />
                <rect x="8" y="2.5" width="2.6" height="8.5" rx="0.8" />
                <rect x="12" y="0" width="2.6" height="11" rx="0.8" />
              </svg>
              {/* Wi-Fi */}
              <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                <path
                  d="M1 3.6C4.4 0.8 9.6 0.8 13 3.6M3.2 6.2C5.4 4.3 8.6 4.3 10.8 6.2M5.6 8.8C6.4 8.1 7.6 8.1 8.4 8.8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              {/* Battery */}
              <svg width="22" height="11" viewBox="0 0 22 11" fill="none">
                <rect
                  x="0.75"
                  y="0.75"
                  width="18"
                  height="9.5"
                  rx="2.4"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                />
                <rect x="2.4" y="2.4" width="14.6" height="6.2" rx="1.2" fill="currentColor" />
                <path
                  d="M20 3.7V7.3"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeOpacity="0.65"
                />
              </svg>
            </div>
          </div>

          <div className="ipm-content">{children}</div>

          {/* Bottom iOS Home Indicator */}
          <div className="ipm-home-indicator-wrap" aria-hidden="true">
            <span
              className={
                statusTheme === 'dark'
                  ? 'ipm-home-indicator ipm-home-indicator-dark'
                  : 'ipm-home-indicator'
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
