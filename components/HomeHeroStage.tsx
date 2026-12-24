'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IphoneProMaxFrame } from '@/components/IphoneProMaxFrame';
import { useLocale } from '@/components/LocaleProvider';
import { getCityById } from '@/lib/cities';
import {
  formatCountdown,
  formatPrayerTime,
  getNextPrayer,
  getPrayerTimesForInstant,
  ObligatoryPrayerKey,
  PRAYER_LABELS,
} from '@/lib/prayer';
import {
  DEFAULT_PRAYER_PREFERENCES,
  loadPrayerPreferences,
  PrayerPreferences,
} from '@/lib/prayer-storage';

interface HomeHeroStageProps {
  openingArabic: string;
  openingTranslation: string;
  surahOneName: string;
  surahOneEnglish: string;
}

const FIVE_PRAYERS: readonly ObligatoryPrayerKey[] = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

function formatCompactClock(time: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(time)
    .replace(/\s?[AP]M$/i, '');
}

function formatShortDate(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(instant);
}

export function HomeHeroStage({
  openingArabic,
  openingTranslation,
  surahOneName,
  surahOneEnglish,
}: HomeHeroStageProps) {
  const { href } = useLocale();
  const [prefs, setPrefs] = useState<PrayerPreferences>(
    DEFAULT_PRAYER_PREFERENCES
  );
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setPrefs(loadPrayerPreferences());
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const city = getCityById(prefs.cityId);
  const place = {
    latitude: city.latitude,
    longitude: city.longitude,
    timeZone: city.timeZone,
  };
  const todayTimes = now
    ? getPrayerTimesForInstant(now, place, prefs.method, prefs.madhab)
    : null;
  const nextPrayer = now
    ? getNextPrayer(now, place, prefs.method, prefs.madhab)
    : null;
  const remainingMs =
    now && nextPrayer ? nextPrayer.time.getTime() - now.getTime() : 0;

  const lockClockDigits = nextPrayer
    ? formatCompactClock(nextPrayer.time, place.timeZone)
    : '9:41';
  const lockDateText = now
    ? formatShortDate(now, place.timeZone)
    : 'DeenAthar';

  return (
    <div className="hero-stage">
      {/* Concentric decorative orbit rings */}
      <div className="hero-orbit hero-orbit-outer" aria-hidden="true" />
      <div className="hero-orbit hero-orbit-inner" aria-hidden="true" />

      {/* 3-iPhone 18 Pro Max 3D Cluster */}
      <div className="ipm-trio-stage">
        {/* LEFT PHONE: Silver/Ice Titanium tilted inward — Frosted Dark Schedule */}
        <div className="ipm-trio-side ipm-trio-left">
          <IphoneProMaxFrame
            finish="silver-titanium"
            tilt="left"
            statusTheme="light"
            statusTime="9:41"
          >
            <div className="ipm-left-screen">
              <div className="ipm-left-head">
                <span className="ipm-left-sub">{city.name}</span>
                <strong className="ipm-left-title">Today&apos;s Prayers</strong>
              </div>

              <ul className="ipm-left-list">
                {FIVE_PRAYERS.map((key) => {
                  const isNext =
                    nextPrayer?.key === key && !nextPrayer.isTomorrow;
                  return (
                    <li
                      key={key}
                      className={
                        isNext
                          ? 'ipm-left-bubble ipm-left-bubble-active'
                          : 'ipm-left-bubble'
                      }
                    >
                      <span>{PRAYER_LABELS[key]}</span>
                      <strong>
                        {todayTimes
                          ? formatPrayerTime(todayTimes[key], place.timeZone)
                          : '--:--'}
                      </strong>
                    </li>
                  );
                })}
              </ul>

              <div className="ipm-left-circles">
                <Link href={href('/prayer-times')} className="ipm-glass-btn">
                  <span className="ipm-glass-circle" aria-hidden="true">&#9788;</span>
                  <span>Times</span>
                </Link>
                <Link href={href('/qibla')} className="ipm-glass-btn">
                  <span className="ipm-glass-circle" aria-hidden="true">&#10148;</span>
                  <span>Qibla</span>
                </Link>
                <Link href={href('/tasbih')} className="ipm-glass-btn">
                  <span className="ipm-glass-circle ipm-glass-circle-lamp" aria-hidden="true">33</span>
                  <span>Tasbih</span>
                </Link>
              </div>
            </div>
          </IphoneProMaxFrame>
        </div>

        {/* CENTER HERO PHONE: Night Titanium iPhone 18 Pro Max — Tall Liquid-Glass Lock Clock */}
        <div className="ipm-trio-center">
          <IphoneProMaxFrame
            finish="night-titanium"
            tilt="none"
            statusTheme="light"
            statusTime={now ? formatCompactClock(now, place.timeZone) : '9:41'}
            showGlassOrb
          >
            <div className="ipm-lock-screen">
              {/* Sculptural layered silk-ribbon background echoing the reference */}
              <div className="ipm-silk-ribbon ipm-silk-ribbon-1" aria-hidden="true" />
              <div className="ipm-silk-ribbon ipm-silk-ribbon-2" aria-hidden="true" />
              <div className="ipm-silk-ribbon ipm-silk-ribbon-3" aria-hidden="true" />

              <div className="ipm-lock-top">
                <p className="ipm-lock-date">
                  {lockDateText} &middot; {city.name}
                </p>

                {/* Iconic tall stretched Liquid Glass lock-screen numeral typography */}
                <Link
                  href={href('/prayer-times')}
                  className="ipm-lock-clock-link"
                  aria-label={
                    nextPrayer
                      ? `Next prayer ${nextPrayer.label} at ${formatPrayerTime(nextPrayer.time, place.timeZone)}`
                      : 'Open prayer times'
                  }
                >
                  <span className="ipm-lock-clock" aria-live="off">
                    {lockClockDigits}
                  </span>
                </Link>

                <div className="ipm-lock-next-pill" aria-live="off">
                  <span className="ipm-lock-next-dot" aria-hidden="true" />
                  <span>
                    {nextPrayer
                      ? `${nextPrayer.label} in ${formatCountdown(remainingMs)}`
                      : 'Next prayer loading...'}
                  </span>
                </div>
              </div>

              <div className="ipm-lock-bottom">
                <div className="ipm-lock-quick-row">
                  <Link href={href('/quran')} className="ipm-lock-chip">
                    Quran
                  </Link>
                  <Link href={href('/duas')} className="ipm-lock-chip">
                    Du&apos;as
                  </Link>
                  <Link href={href('/99-names')} className="ipm-lock-chip">
                    99 Names
                  </Link>
                </div>

                {/* Iconic iOS bottom corner glass circles */}
                <div className="ipm-lock-corners">
                  <Link
                    href={href('/qibla')}
                    className="ipm-lock-corner-btn"
                    aria-label="Open Qibla compass"
                    title="Qibla compass"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                      <polygon points="12,6 14.5,12 12,11 9.5,12" fill="#F4B740" />
                      <polygon points="12,18 14,12 12,13 10,12" fill="currentColor" opacity="0.6" />
                    </svg>
                  </Link>

                  <Link
                    href={href('/tasbih')}
                    className="ipm-lock-corner-btn"
                    aria-label="Open Tasbih counter"
                    title="Tasbih counter"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 3" />
                      <circle cx="12" cy="12" r="2.5" fill="#F4B740" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </IphoneProMaxFrame>
        </div>

        {/* RIGHT PHONE: Graphite Titanium tilted inward — Crisp Light Mode Surah 1 Reader */}
        <div className="ipm-trio-side ipm-trio-right">
          <IphoneProMaxFrame
            finish="graphite-titanium"
            tilt="right"
            statusTheme="dark"
            statusTime="9:41"
          >
            <div className="ipm-right-screen">
              <div className="ipm-right-toolbar">
                <span className="ipm-right-badge-lamp">SURAH 1</span>
                <span className="ipm-right-check" aria-hidden="true">&#10003;</span>
              </div>

              <div className="ipm-right-pill-row">
                <span className="ipm-right-meta-pill">
                  {surahOneName} &middot; {surahOneEnglish}
                </span>
              </div>

              <div className="ipm-right-card">
                <p className="ipm-right-arabic" lang="ar" dir="rtl">
                  {openingArabic}
                </p>
                <p className="ipm-right-trans">{openingTranslation}</p>
                <span className="ipm-right-source">
                  Tanzil Uthmani &middot; QuranEnc
                </span>
              </div>

              <Link href={href('/quran/1')} className="ipm-right-cta">
                Read Quran
              </Link>
            </div>
          </IphoneProMaxFrame>
        </div>
      </div>
    </div>
  );
}
