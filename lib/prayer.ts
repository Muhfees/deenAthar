import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';

export interface PrayerPlace {
  latitude: number;
  longitude: number;
  timeZone: string;
}

export interface CalendarDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export type CalculationMethodId =
  | 'MuslimWorldLeague'
  | 'Karachi'
  | 'UmmAlQura'
  | 'Egyptian'
  | 'Singapore'
  | 'NorthAmerica'
  | 'Dubai'
  | 'MoonsightingCommittee'
  | 'Kuwait'
  | 'Qatar'
  | 'Turkey';

export type AsrMadhabId = 'shafi' | 'hanafi';

export type PrayerSlotKey =
  | 'fajr'
  | 'sunrise'
  | 'dhuhr'
  | 'asr'
  | 'maghrib'
  | 'isha';

export type ObligatoryPrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface DailyPrayerTimes {
  date: CalendarDate;
  timeZone: string;
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export interface NextPrayerInfo {
  key: ObligatoryPrayerKey;
  label: string;
  time: Date;
  isTomorrow: boolean;
}

export interface CalculationMethodOption {
  id: CalculationMethodId;
  label: string;
}

export interface MadhabOption {
  id: AsrMadhabId;
  label: string;
}

export const DEFAULT_CALCULATION_METHOD: CalculationMethodId =
  'MuslimWorldLeague';
export const DEFAULT_ASR_MADHAB: AsrMadhabId = 'shafi';

export const CALCULATION_METHOD_OPTIONS: readonly CalculationMethodOption[] = [
  { id: 'MuslimWorldLeague', label: 'Muslim World League' },
  { id: 'Karachi', label: 'University of Islamic Sciences, Karachi' },
  { id: 'UmmAlQura', label: 'Umm al-Qura University, Makkah' },
  { id: 'Egyptian', label: 'Egyptian General Authority of Survey' },
  { id: 'Singapore', label: 'Singapore (MUIS)' },
  { id: 'MoonsightingCommittee', label: 'Moonsighting Committee' },
  { id: 'Dubai', label: 'Dubai' },
  { id: 'Kuwait', label: 'Kuwait' },
  { id: 'Qatar', label: 'Qatar' },
  { id: 'Turkey', label: 'Diyanet (Turkey)' },
  { id: 'NorthAmerica', label: 'ISNA (North America)' },
] as const;

export const ASR_MADHAB_OPTIONS: readonly MadhabOption[] = [
  { id: 'shafi', label: 'Shafi (standard)' },
  { id: 'hanafi', label: 'Hanafi' },
] as const;

export const PRAYER_LABELS: Record<PrayerSlotKey, string> = {
  fajr: 'Fajr',
  sunrise: 'Sunrise',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

const OBLIGATORY_PRAYER_ORDER: readonly ObligatoryPrayerKey[] = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

export function isValidCalculationMethod(
  value: string
): value is CalculationMethodId {
  return CALCULATION_METHOD_OPTIONS.some((option) => option.id === value);
}

export function isValidAsrMadhab(value: string): value is AsrMadhabId {
  return ASR_MADHAB_OPTIONS.some((option) => option.id === value);
}

/**
 * Returns the calendar date (year, month, day) for an instant in a specific IANA time zone.
 * This ensures "today" follows the chosen city's time zone rather than the server or device clock.
 */
export function getCalendarDateInTimeZone(
  instant: Date,
  timeZone: string
): CalendarDate {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.formatToParts(instant);
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const day = Number(parts.find((part) => part.type === 'day')?.value);

  return { year, month, day };
}

/**
 * Adds whole days to a calendar date safely across month and year boundaries.
 */
export function addDaysToCalendarDate(
  date: CalendarDate,
  days: number
): CalendarDate {
  const utcDate = new Date(
    Date.UTC(date.year, date.month - 1, date.day + days)
  );
  return {
    year: utcDate.getUTCFullYear(),
    month: utcDate.getUTCMonth() + 1,
    day: utcDate.getUTCDate(),
  };
}

function buildCalculationParameters(
  method: CalculationMethodId,
  madhab: AsrMadhabId
) {
  const params = CalculationMethod[method]();
  params.madhab = madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

/**
 * Calculates Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha for a given calendar date and place.
 *
 * Note: adhan reads getFullYear(), getMonth(), and getDate() from the Date object passed in.
 * Building a local midday Date from the target timezone's year/month/day ensures adhan computes
 * for that exact calendar day even when the machine running the code is set to UTC or another zone.
 */
export function getPrayerTimesForDate(
  date: CalendarDate,
  place: PrayerPlace,
  method: CalculationMethodId = DEFAULT_CALCULATION_METHOD,
  madhab: AsrMadhabId = DEFAULT_ASR_MADHAB
): DailyPrayerTimes {
  const coordinates = new Coordinates(place.latitude, place.longitude);
  const adhanDate = new Date(date.year, date.month - 1, date.day, 12, 0, 0);
  const params = buildCalculationParameters(method, madhab);
  const times = new PrayerTimes(coordinates, adhanDate, params);

  return {
    date,
    timeZone: place.timeZone,
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
  };
}

/**
 * Calculates today's prayer times for an instant, using "today" in the place's time zone.
 */
export function getPrayerTimesForInstant(
  now: Date,
  place: PrayerPlace,
  method: CalculationMethodId = DEFAULT_CALCULATION_METHOD,
  madhab: AsrMadhabId = DEFAULT_ASR_MADHAB
): DailyPrayerTimes {
  const todayInPlace = getCalendarDateInTimeZone(now, place.timeZone);
  return getPrayerTimesForDate(todayInPlace, place, method, madhab);
}

/**
 * Finds the next obligatory prayer after `now`.
 * Sunrise is skipped because it is not a prayer.
 * After Isha, the next prayer is tomorrow's Fajr in the place's time zone.
 */
export function getNextPrayer(
  now: Date,
  place: PrayerPlace,
  method: CalculationMethodId = DEFAULT_CALCULATION_METHOD,
  madhab: AsrMadhabId = DEFAULT_ASR_MADHAB
): NextPrayerInfo {
  const todayTimes = getPrayerTimesForInstant(now, place, method, madhab);
  const nowMs = now.getTime();

  for (const key of OBLIGATORY_PRAYER_ORDER) {
    const prayerTime = todayTimes[key];
    if (prayerTime.getTime() > nowMs) {
      return {
        key,
        label: PRAYER_LABELS[key],
        time: prayerTime,
        isTomorrow: false,
      };
    }
  }

  const tomorrowDate = addDaysToCalendarDate(todayTimes.date, 1);
  const tomorrowTimes = getPrayerTimesForDate(
    tomorrowDate,
    place,
    method,
    madhab
  );

  return {
    key: 'fajr',
    label: PRAYER_LABELS.fajr,
    time: tomorrowTimes.fajr,
    isTomorrow: true,
  };
}

/**
 * Formats a Date instant into a readable clock time in the place's time zone (e.g., "5:01 AM").
 */
export function formatPrayerTime(time: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(time);
}

/**
 * Formats a calendar date for display in the place's time zone (e.g., "Thursday, 24 December 2026").
 */
export function formatPlaceDate(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(instant);
}

/**
 * Formats the remaining duration until the next prayer as "Xh Ym Zs" or "Ym Zs".
 */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (value: number) => String(value).padStart(2, '0');

  if (hours > 0) {
    return `${hours}h ${pad(minutes)}m ${pad(seconds)}s`;
  }
  return `${minutes}m ${pad(seconds)}s`;
}
