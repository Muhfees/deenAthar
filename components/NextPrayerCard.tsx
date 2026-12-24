'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { getCityById } from '@/lib/cities';
import {
  formatCountdown,
  formatPrayerTime,
  getNextPrayer,
} from '@/lib/prayer';
import {
  DEFAULT_PRAYER_PREFERENCES,
  loadPrayerPreferences,
  PrayerPreferences,
} from '@/lib/prayer-storage';

export function NextPrayerCard() {
  const { messages, href } = useLocale();
  const [prefs, setPrefs] = useState<PrayerPreferences>(
    DEFAULT_PRAYER_PREFERENCES
  );
  // Kept null until client mount so server HTML and initial hydration always match.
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

  const city = getCityById(prefs.cityId);
  const place = {
    latitude: city.latitude,
    longitude: city.longitude,
    timeZone: city.timeZone,
  };
  const nextPrayer = now
    ? getNextPrayer(now, place, prefs.method, prefs.madhab)
    : null;
  const remainingMs =
    now && nextPrayer ? nextPrayer.time.getTime() - now.getTime() : 0;

  return (
    <Link href={href('/prayer-times')} className="home-prayer-card">
      <div className="home-prayer-top">
        <span className="home-prayer-kicker">
          {nextPrayer?.isTomorrow
            ? messages.nextPrayerTomorrowLabel
            : messages.nextPrayerLabel}
        </span>
        <span className="home-prayer-city">
          {now ? city.name : 'Loading...'}
        </span>
      </div>

      {now && nextPrayer ? (
        <>
          <div className="home-prayer-main">
            <h2 className="home-prayer-name">{nextPrayer.label}</h2>
            <span className="home-prayer-time">
              {formatPrayerTime(nextPrayer.time, place.timeZone)}
            </span>
          </div>
          <p className="home-prayer-countdown" aria-live="off">
            {messages.startsInLabel} {formatCountdown(remainingMs)}
          </p>
        </>
      ) : (
        <>
          <div className="home-prayer-main" aria-label="Loading next prayer">
            <span className="skeleton-block skeleton-title" aria-hidden="true" />
            <span className="skeleton-block skeleton-time" aria-hidden="true" />
          </div>
          <span className="skeleton-block skeleton-line" aria-hidden="true" />
        </>
      )}

      <span className="home-prayer-cta">
        {messages.viewAllPrayerTimes} &rarr;
      </span>
    </Link>
  );
}
