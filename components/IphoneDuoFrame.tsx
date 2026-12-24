import React from 'react';

interface IphoneDuoFrameProps {
  leftPane: React.ReactNode;
  rightPane: React.ReactNode;
  statusTime?: string;
  activeDotIndex?: number;
  totalDots?: number;
}

export function IphoneDuoFrame({
  leftPane,
  rightPane,
  statusTime = '9:41',
  activeDotIndex = 0,
  totalDots = 4,
}: IphoneDuoFrameProps) {
  return (
    <div className="duo-stage">
      <div className="duo-device">
        {/* Subtle metallic titanium hinge caps at top and bottom center */}
        <span className="duo-hinge duo-hinge-top" aria-hidden="true" />
        <span className="duo-hinge duo-hinge-bottom" aria-hidden="true" />

        {/* Left wing of the foldable iPhone Duo */}
        <div className="duo-wing duo-wing-left">
          <div className="duo-bezel duo-bezel-left">
            <div className="duo-screen duo-screen-left">
              <div className="duo-screen-bg" aria-hidden="true" />
              <div className="duo-pane-content">{leftPane}</div>
              <div className="duo-crease-shadow duo-crease-shadow-left" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Right wing of the foldable iPhone Duo */}
        <div className="duo-wing duo-wing-right">
          <div className="duo-bezel duo-bezel-right">
            <div className="duo-screen duo-screen-right">
              <div className="duo-screen-bg" aria-hidden="true" />

              {/* Top-right iOS status bar matching the foldable iPhone reference */}
              <div className="duo-status-bar" aria-hidden="true">
                <span className="duo-status-time">{statusTime}</span>
                <svg width="14" height="10" viewBox="0 0 14 11" fill="none">
                  <path
                    d="M1 3.6C4.4 0.8 9.6 0.8 13 3.6M3.2 6.2C5.4 4.3 8.6 4.3 10.8 6.2M5.6 8.8C6.4 8.1 7.6 8.1 8.4 8.8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="duo-right-inner">
                <div className="duo-pane-content">{rightPane}</div>

                {/* Right-edge translucent Liquid Glass floating dock */}
                <div className="duo-side-dock" aria-hidden="true">
                  <span className="duo-dock-app duo-dock-app-night">Q</span>
                  <span className="duo-dock-app duo-dock-app-lamp">&#9788;</span>
                  <span className="duo-dock-app duo-dock-app-dusk">&#10148;</span>
                  <span className="duo-dock-app duo-dock-app-white">33</span>
                </div>
              </div>

              {/* Subtle bottom page dots */}
              <div className="duo-bottom-dots" aria-hidden="true">
                {Array.from({ length: totalDots }, (_, idx) => (
                  <span
                    key={idx}
                    className={
                      idx === activeDotIndex
                        ? 'duo-dot duo-dot-active'
                        : 'duo-dot'
                    }
                  />
                ))}
              </div>

              <div className="duo-crease-shadow duo-crease-shadow-right" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
