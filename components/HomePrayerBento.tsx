'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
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
import { formatDegrees, getCardinalDirection, getQiblaBearing } from '@/lib/qibla';
import {
  DEFAULT_TASBIH_STATE,
  getEffectiveTarget,
  TasbihState,
} from '@/lib/tasbih';
import { loadTasbihState } from '@/lib/tasbih-storage';

const FIVE_PRAYERS: readonly ObligatoryPrayerKey[] = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

interface HomePrayerBentoProps {
  featuredDuaTitle: string | null;
  featuredDuaArabic: string | null;
  featuredDuaTranslation: string | null;
  featuredDuaSource: string | null;
  featuredDuaSlug: string | null;
  openingArabic: string;
  openingTranslation: string;
}

export function HomePrayerBento({
  featuredDuaTitle,
  featuredDuaArabic,
  featuredDuaTranslation,
  featuredDuaSource,
  featuredDuaSlug,
  openingArabic,
  openingTranslation,
}: HomePrayerBentoProps) {
  const { href } = useLocale();
  const [prefs, setPrefs] = useState<PrayerPreferences>(
    DEFAULT_PRAYER_PREFERENCES
  );
  const [tasbih, setTasbih] = useState<TasbihState>(DEFAULT_TASBIH_STATE);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setPrefs(loadPrayerPreferences());
    setTasbih(loadTasbihState());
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

  const qiblaBearing = getQiblaBearing(city.latitude, city.longitude);
  const qiblaCardinal = getCardinalDirection(qiblaBearing);
  const tasbihTarget = getEffectiveTarget(tasbih);

  return (
    <div className="bento-wrap">
      {/* Top 2-column Bento row: Live Prayer Times Widget + Daily Reading Card */}
      <div className="bento-top-grid">
        <article className="bento-prayer-widget" aria-labelledby="bento-prayer-heading">
          <div className="bento-prayer-head">
            <div>
              <span id="bento-prayer-heading" className="bento-prayer-kicker">
                Prayer times
              </span>
              <p className="bento-prayer-loc">{city.name}, Sri Lanka</p>
            </div>
            <span className="bento-prayer-countdown" aria-live="off">
              {nextPrayer ? `In ${formatCountdown(remainingMs)}` : 'Loading...'}
            </span>
          </div>

          <div className="bento-prayer-highlight">
            <h3 className="bento-prayer-next-name">
              {nextPrayer ? nextPrayer.label : 'Next prayer'}
            </h3>
            <span className="bento-prayer-next-time">
              {nextPrayer
                ? formatPrayerTime(nextPrayer.time, place.timeZone)
                : '--:--'}
            </span>
          </div>

          <div className="bento-five-grid">
            {FIVE_PRAYERS.map((key) => {
              const isNext = nextPrayer?.key === key && !nextPrayer.isTomorrow;
              return (
                <div
                  key={key}
                  className={
                    isNext
                      ? 'bento-five-item bento-five-item-active'
                      : 'bento-five-item'
                  }
                >
                  <span className="bento-five-label">{PRAYER_LABELS[key]}</span>
                  <span className="bento-five-time">
                    {todayTimes
                      ? formatPrayerTime(todayTimes[key], place.timeZone)
                      : '--:--'}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="bento-mosque-note">
            Calculated times. Please confirm with your local mosque.
          </p>

          <div className="bento-prayer-actions">
            <Link href={href('/prayer-times')} className="btn btn-primary">
              Change city or use location
            </Link>
          </div>
        </article>

        <article className="card bento-daily-card">
          {featuredDuaTitle && featuredDuaArabic && featuredDuaSlug ? (
            <>
              <div className="bento-daily-head">
                <span className="badge">Du&apos;a of the day</span>
                <h3 className="bento-daily-title">{featuredDuaTitle}</h3>
              </div>

              <div className="bento-daily-body">
                <p className="bento-daily-arabic" lang="ar" dir="rtl">
                  {featuredDuaArabic}
                </p>
                {featuredDuaTranslation && (
                  <p className="bento-daily-text">{featuredDuaTranslation}</p>
                )}
                {featuredDuaSource && (
                  <p className="bento-daily-source">{featuredDuaSource}</p>
                )}
              </div>

              <div className="bento-daily-footer">
                <Link
                  href={href(`/duas/${featuredDuaSlug}`)}
                  className="btn btn-secondary"
                >
                  View full du&apos;a
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="bento-daily-head">
                <span className="badge">Verified Quran · Surah 1:1</span>
                <h3 className="bento-daily-title">Begin with Al-Faatiha</h3>
              </div>

              <div className="bento-daily-body">
                <p className="bento-daily-arabic" lang="ar" dir="rtl">
                  {openingArabic}
                </p>
                <p className="bento-daily-text">{openingTranslation}</p>
                <p className="bento-daily-source">
                  Tanzil Uthmani (CC BY 3.0) &middot; QuranEnc.com
                </p>
              </div>

              <div className="bento-daily-footer">
                <Link href={href('/quran/1')} className="btn btn-secondary">
                  Read full surah
                </Link>
                <Link href={href('/share/daily-ayah')} className="btn btn-night">
                  1080&times;1350 Share card
                </Link>
              </div>
            </>
          )}
        </article>
      </div>

      {/* Bottom 2-column centered Mini-Cards: Qibla Finder + Tasbih Counter */}
      <div className="bento-bottom-grid">
        <Link href={href('/qibla')} className="card bento-mini-card">
          <div className="bento-mini-visual" aria-hidden="true">
            <svg viewBox="0 0 120 120" width="96" height="96">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="#1B2350"
                stroke="#39458C"
                strokeWidth="6"
              />
              <circle
                cx="60"
                cy="60"
                r="38"
                fill="none"
                stroke="rgba(205,213,240,0.3)"
                strokeWidth="2"
                strokeDasharray="3 4"
              />
              <text x="60" y="24" textAnchor="middle" fill="#F4B740" fontSize="11" fontWeight="700">
                N
              </text>
              <g transform={`rotate(${qiblaBearing} 60 60)`}>
                <polygon points="60,24 67,60 60,53 53,60" fill="#F4B740" />
                <polygon points="60,92 65,60 60,66 55,60" fill="#CDD5F0" />
                <circle cx="60" cy="60" r="5" fill="#FFFFFF" />
              </g>
            </svg>
          </div>
          <h3 className="bento-mini-title">QIBLA FINDER</h3>
          <p className="bento-mini-meta">
            {city.name}: <strong>{formatDegrees(qiblaBearing)}</strong> ({qiblaCardinal.short})
          </p>
        </Link>

        <Link href={href('/tasbih')} className="card bento-mini-card">
          <div className="bento-mini-visual" aria-hidden="true">
            <div className="bento-tasbih-circle">
              <span className="bento-tasbih-num">{now ? tasbih.count : 0}</span>
              <span className="bento-tasbih-sub">/ {tasbihTarget}</span>
            </div>
          </div>
          <h3 className="bento-mini-title">TASBIH COUNTER</h3>
          <p className="bento-mini-meta">
            Tap to count 33, 99, or custom targets saved in your browser.
          </p>
        </Link>
      </div>
    </div>
  );
}
