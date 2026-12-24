import { describe, expect, it } from 'vitest';
import { getCityById, SRI_LANKA_TIME_ZONE } from './cities';
import {
  formatCountdown,
  formatPrayerTime,
  getCalendarDateInTimeZone,
  getNextPrayer,
  getPrayerTimesForDate,
  getPrayerTimesForInstant,
} from './prayer';
import { PLACEHOLDER_SLUGS, TOOLS_NAV_ITEMS } from './site';

const TEST_DATE = { year: 2026, month: 12, day: 24 };

describe('Sri Lankan city prayer times', () => {
  const testedCityIds = ['colombo', 'kandy', 'jaffna', 'trincomalee'] as const;

  for (const cityId of testedCityIds) {
    it(`returns times in chronological order for ${cityId}`, () => {
      const city = getCityById(cityId);
      const times = getPrayerTimesForDate(
        TEST_DATE,
        city,
        'MuslimWorldLeague',
        'shafi'
      );

      expect(times.fajr.getTime()).toBeLessThan(times.sunrise.getTime());
      expect(times.sunrise.getTime()).toBeLessThan(times.dhuhr.getTime());
      expect(times.dhuhr.getTime()).toBeLessThan(times.asr.getTime());
      expect(times.asr.getTime()).toBeLessThan(times.maghrib.getTime());
      expect(times.maghrib.getTime()).toBeLessThan(times.isha.getTime());
    });
  }
});

describe('getNextPrayer', () => {
  const colombo = getCityById('colombo');

  it('returns today Fajr before Fajr', () => {
    // 03:30 AM Asia/Colombo on 2026-12-24
    const beforeFajr = new Date('2026-12-24T03:30:00+05:30');
    const todayTimes = getPrayerTimesForDate(
      TEST_DATE,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );
    const next = getNextPrayer(beforeFajr, colombo, 'MuslimWorldLeague', 'shafi');

    expect(next.key).toBe('fajr');
    expect(next.isTomorrow).toBe(false);
    expect(next.time.getTime()).toBe(todayTimes.fajr.getTime());
  });

  it('skips Sunrise and returns Dhuhr between Fajr and Sunrise', () => {
    const todayTimes = getPrayerTimesForDate(
      TEST_DATE,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );
    const betweenFajrAndSunrise = new Date(
      Math.floor((todayTimes.fajr.getTime() + todayTimes.sunrise.getTime()) / 2)
    );
    const next = getNextPrayer(
      betweenFajrAndSunrise,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );

    expect(next.key).toBe('dhuhr');
    expect(next.isTomorrow).toBe(false);
    expect(next.time.getTime()).toBe(todayTimes.dhuhr.getTime());
  });

  it('returns Asr between Dhuhr and Asr', () => {
    const todayTimes = getPrayerTimesForDate(
      TEST_DATE,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );
    const betweenDhuhrAndAsr = new Date(
      Math.floor((todayTimes.dhuhr.getTime() + todayTimes.asr.getTime()) / 2)
    );
    const next = getNextPrayer(
      betweenDhuhrAndAsr,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );

    expect(next.key).toBe('asr');
    expect(next.isTomorrow).toBe(false);
    expect(next.time.getTime()).toBe(todayTimes.asr.getTime());
  });

  it('returns tomorrow Fajr after Isha', () => {
    const todayTimes = getPrayerTimesForDate(
      TEST_DATE,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );
    const tomorrowTimes = getPrayerTimesForDate(
      { year: 2026, month: 12, day: 25 },
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );
    const afterIsha = new Date(todayTimes.isha.getTime() + 15 * 60 * 1000);
    const next = getNextPrayer(afterIsha, colombo, 'MuslimWorldLeague', 'shafi');

    expect(next.key).toBe('fajr');
    expect(next.isTomorrow).toBe(true);
    expect(next.time.getTime()).toBe(tomorrowTimes.fajr.getTime());
    expect(next.time.getTime()).toBeGreaterThan(todayTimes.isha.getTime());
  });
});

describe('Asr madhab calculation', () => {
  it('calculates Hanafi Asr later than Shafi Asr', () => {
    const colombo = getCityById('colombo');
    const shafiTimes = getPrayerTimesForDate(
      TEST_DATE,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );
    const hanafiTimes = getPrayerTimesForDate(
      TEST_DATE,
      colombo,
      'MuslimWorldLeague',
      'hanafi'
    );

    expect(hanafiTimes.asr.getTime()).toBeGreaterThan(shafiTimes.asr.getTime());
  });
});

describe('Time zone date handling (Asia/Colombo vs UTC)', () => {
  it('resolves "today" in Asia/Colombo even when UTC is still the previous day', () => {
    const colombo = getCityById('colombo');
    // 2026-12-24 20:00 UTC is 2026-12-25 01:30 in Asia/Colombo (+05:30).
    const utcLateEvening = new Date('2026-12-24T20:00:00Z');

    expect(getCalendarDateInTimeZone(utcLateEvening, SRI_LANKA_TIME_ZONE)).toEqual({
      year: 2026,
      month: 12,
      day: 25,
    });

    const times = getPrayerTimesForInstant(
      utcLateEvening,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );
    expect(times.date).toEqual({ year: 2026, month: 12, day: 25 });

    // At 01:30 AM on Dec 25 in Colombo, the next prayer is Dec 25's Fajr (today in Colombo).
    const next = getNextPrayer(
      utcLateEvening,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );
    expect(next.key).toBe('fajr');
    expect(next.isTomorrow).toBe(false);
    expect(next.time.getTime()).toBe(times.fajr.getTime());
  });

  it('formats prayer times and countdown strings cleanly', () => {
    const colombo = getCityById('colombo');
    const times = getPrayerTimesForDate(
      TEST_DATE,
      colombo,
      'MuslimWorldLeague',
      'shafi'
    );

    expect(formatPrayerTime(times.fajr, colombo.timeZone)).toMatch(/^\d{1,2}:\d{2}\s[AP]M$/);
    expect(formatCountdown(3661000)).toBe('1h 01m 01s');
    expect(formatCountdown(59000)).toBe('0m 59s');
  });
});

describe('Route configuration', () => {
  it('excludes prayer-times from dynamic placeholder slugs while keeping it in navbar tools', () => {
    expect(PLACEHOLDER_SLUGS).not.toContain('prayer-times');
    expect(TOOLS_NAV_ITEMS.some((item) => item.href === '/prayer-times')).toBe(true);
  });
});
