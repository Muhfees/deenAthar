'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IphoneDuoFrame } from '@/components/IphoneDuoFrame';
import { useLocale } from '@/components/LocaleProvider';

interface FeatureTab {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  leftKicker: string;
  leftTitle: string;
  leftSubtitle: string;
  leftBadge: string;
  widgetA: { kicker: string; value: string; sub: string };
  widgetB: { kicker: string; value: string; sub: string };
  rightItems: Array<{ left: string; right: string; highlight?: boolean }>;
}

const FEATURE_TABS: readonly FeatureTab[] = [
  {
    id: 'quran',
    title: 'AD-FREE VERIFIED QURAN & AUDIO',
    description:
      'Read all 114 surahs with verbatim Tanzil Uthmani text, English translation choices, bookmarks, last-read tracking, and verse-by-verse recitation.',
    ctaLabel: 'Open Quran',
    href: '/quran',
    leftKicker: 'VERIFIED QURAN',
    leftTitle: 'Al-Faatiha',
    leftSubtitle: 'The Opening · 7 Ayahs · Tanzil Uthmani',
    leftBadge: 'Audio Ready',
    widgetA: { kicker: 'Surahs', value: '114', sub: '6,236 Ayahs' },
    widgetB: { kicker: 'Audio', value: 'MP3', sub: 'EveryAyah' },
    rightItems: [
      { left: '1. Al-Faatiha', right: '7 ayahs', highlight: true },
      { left: '2. Al-Baqara', right: '286 ayahs' },
      { left: '3. Aal-i-Imraan', right: '200 ayahs' },
    ],
  },
  {
    id: 'prayer',
    title: 'SRI LANKAN PRAYER TIMES & QIBLA',
    description:
      'Calculated Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha times for 8 Sri Lankan cities or your current location, plus a Qibla compass in degrees.',
    ctaLabel: 'Open Prayer times',
    href: '/prayer-times',
    leftKicker: 'ASIA/COLOMBO',
    leftTitle: 'Prayer Times',
    leftSubtitle: 'Muslim World League · Shafi & Hanafi',
    leftBadge: '8 Cities + GPS',
    widgetA: { kicker: 'Qibla', value: '295°', sub: 'Colombo WNW' },
    widgetB: { kicker: 'Privacy', value: 'Local', sub: 'No GPS saved' },
    rightItems: [
      { left: 'Fajr & Sunrise', right: 'Dawn', highlight: true },
      { left: 'Dhuhr & Asr', right: 'Shafi / Hanafi' },
      { left: 'Maghrib & Isha', right: 'Evening' },
    ],
  },
  {
    id: 'tasbih',
    title: 'SIMPLE DIGITAL TASBIH COUNTER',
    description:
      'A calm, large tap counter with 33, 99, or custom targets, step-back (-1), and reset with one-tap undo — saved privately in your browser.',
    ctaLabel: 'Open Tasbih',
    href: '/tasbih',
    leftKicker: 'DHIKR COUNTER',
    leftTitle: '33 / 99',
    leftSubtitle: 'Large tap button saved in your browser',
    leftBadge: 'Reset + Undo',
    widgetA: { kicker: 'Targets', value: 'Custom', sub: '33 · 99 · Any' },
    widgetB: { kicker: 'Offline', value: '100%', sub: 'No account' },
    rightItems: [
      { left: 'Tap or Spacebar', right: '44px+ target', highlight: true },
      { left: 'Step back (-1)', right: 'Easy fix' },
      { left: 'Reset with Undo', right: 'Safe recovery' },
    ],
  },
  {
    id: 'learn',
    title: 'SOURCE-REVIEWED DU’AS & LEARN',
    description:
      'Every du’a, Name of Allah, Prophet story, Hadith, and beginner guide requires a verified source, reference, and reviewer before it can be published.',
    ctaLabel: 'Explore Du’as',
    href: '/duas',
    leftKicker: 'EDITORIAL GUARD',
    leftTitle: 'Verified Library',
    leftSubtitle: 'Source book, reference & reviewer required',
    leftBadge: 'RLS Protected',
    widgetA: { kicker: 'Sections', value: '5', sub: 'Du’as + Learn' },
    widgetB: { kicker: 'Policy', value: 'Strict', sub: 'No guessing' },
    rightItems: [
      { left: "Daily Du'as", right: 'With sources', highlight: true },
      { left: '99 Names & Prophets', right: 'Reviewed' },
      { left: 'Hadith & New to Islam', right: 'Graded' },
    ],
  },
];

export function HomeFeatureShowcase() {
  const { href } = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const active = FEATURE_TABS[activeIndex];

  // Automatically advance to the next feature every 5 seconds unless paused.
  useEffect(() => {
    if (isPaused) {
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % FEATURE_TABS.length);
    }, 5000);

    return () => window.clearTimeout(timerId);
  }, [activeIndex, isPaused]);

  return (
    <section className="showcase-band" aria-labelledby="features-heading">
      <div className="container">
        <div
          className="showcase-surface"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsPaused(false);
            }
          }}
        >
          <div className="section-center-head">
            <h2 id="features-heading" className="home-section-title">
              POWERFUL FEATURES DESIGNED FOR YOUR DAILY FAITH
            </h2>
            <p className="home-section-subtitle">
              Built to stay fast, calm, private, and free — on phone and desktop.
            </p>
          </div>

          <div className="showcase-grid showcase-grid-duo">
            {/* Left realistic unfolded iPhone Duo dual-screen preview */}
            <div className="showcase-phone-col">
              <IphoneDuoFrame
                statusTime="9:41"
                activeDotIndex={activeIndex}
                totalDots={FEATURE_TABS.length}
                leftPane={
                  <div className="duo-left-feature-card">
                    <span className="duo-left-kicker">{active.leftKicker}</span>
                    <div className="duo-left-middle">
                      <h3 className="duo-left-title">{active.leftTitle}</h3>
                      <p className="duo-left-sub">{active.leftSubtitle}</p>
                    </div>
                    <div className="duo-left-footer">
                      <span className="duo-left-pill">{active.leftBadge}</span>
                      <span className="duo-left-play" aria-hidden="true">
                        &#9654;
                      </span>
                    </div>
                  </div>
                }
                rightPane={
                  <div className="duo-right-pane">
                    <div className="duo-widgets-row">
                      <div className="duo-widget duo-widget-blue">
                        <span className="duo-widget-kicker">
                          {active.widgetA.kicker}
                        </span>
                        <strong className="duo-widget-val">
                          {active.widgetA.value}
                        </strong>
                        <span className="duo-widget-sub">
                          {active.widgetA.sub}
                        </span>
                      </div>

                      <div className="duo-widget duo-widget-light">
                        <span className="duo-widget-kicker">
                          {active.widgetB.kicker}
                        </span>
                        <strong className="duo-widget-val">
                          {active.widgetB.value}
                        </strong>
                        <span className="duo-widget-sub">
                          {active.widgetB.sub}
                        </span>
                      </div>
                    </div>

                    <ul className="duo-mini-list">
                      {active.rightItems.map((item) => (
                        <li
                          key={item.left}
                          className={
                            item.highlight
                              ? 'duo-mini-row duo-mini-row-active'
                              : 'duo-mini-row'
                          }
                        >
                          <span>{item.left}</span>
                          <strong>{item.right}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                }
              />
            </div>

            {/* Center clickable vertical dot rail */}
            <div
              className="showcase-dots"
              role="group"
              aria-label="Choose featured screen"
            >
              {FEATURE_TABS.map((tab, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className="showcase-dot-btn"
                    aria-label={`Show ${tab.title}`}
                    aria-pressed={isSelected}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <span
                      className={
                        isSelected
                          ? 'showcase-dot showcase-dot-active'
                          : 'showcase-dot'
                      }
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Right interactive feature accordion tabs */}
            <div className="showcase-tabs-col">
              <div
                className="showcase-tabs-list"
                role="tablist"
                aria-label="DeenAthar features"
              >
                {FEATURE_TABS.map((tab, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={
                        isSelected
                          ? 'showcase-tab showcase-tab-active'
                          : 'showcase-tab'
                      }
                      onClick={() => setActiveIndex(idx)}
                    >
                      <span className="showcase-tab-title">{tab.title}</span>
                      {isSelected && (
                        <span className="showcase-tab-desc">
                          {tab.description}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="showcase-cta-wrap">
                <Link href={href(active.href)} className="btn btn-night">
                  {active.ctaLabel} &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
