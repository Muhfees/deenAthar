import { CITIES, DEFAULT_CITY_ID } from './cities';
import {
  AsrMadhabId,
  CalculationMethodId,
  DEFAULT_ASR_MADHAB,
  DEFAULT_CALCULATION_METHOD,
  isValidAsrMadhab,
  isValidCalculationMethod,
} from './prayer';

export interface PrayerPreferences {
  cityId: string;
  method: CalculationMethodId;
  madhab: AsrMadhabId;
}

const STORAGE_KEY = 'deenathar_prayer_preferences_v1';

export const DEFAULT_PRAYER_PREFERENCES: PrayerPreferences = {
  cityId: DEFAULT_CITY_ID,
  method: DEFAULT_CALCULATION_METHOD,
  madhab: DEFAULT_ASR_MADHAB,
};

function isKnownCityId(value: string): boolean {
  return CITIES.some((city) => city.id === value);
}

/**
 * Reads saved city, calculation method, and Asr madhab from localStorage.
 * Exact GPS coordinates are never stored.
 */
export function loadPrayerPreferences(): PrayerPreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_PRAYER_PREFERENCES;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PRAYER_PREFERENCES;
    }

    const parsed = JSON.parse(raw) as Partial<Record<keyof PrayerPreferences, unknown>>;
    const cityId =
      typeof parsed.cityId === 'string' && isKnownCityId(parsed.cityId)
        ? parsed.cityId
        : DEFAULT_CITY_ID;
    const method =
      typeof parsed.method === 'string' && isValidCalculationMethod(parsed.method)
        ? parsed.method
        : DEFAULT_CALCULATION_METHOD;
    const madhab =
      typeof parsed.madhab === 'string' && isValidAsrMadhab(parsed.madhab)
        ? parsed.madhab
        : DEFAULT_ASR_MADHAB;

    return { cityId, method, madhab };
  } catch {
    return DEFAULT_PRAYER_PREFERENCES;
  }
}

/**
 * Saves city, calculation method, and Asr madhab to localStorage only.
 * Wrapped in try/catch so private browsing or disabled storage never crashes the page.
 */
export function savePrayerPreferences(prefs: PrayerPreferences): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const payload: PrayerPreferences = {
      cityId: isKnownCityId(prefs.cityId) ? prefs.cityId : DEFAULT_CITY_ID,
      method: isValidCalculationMethod(prefs.method)
        ? prefs.method
        : DEFAULT_CALCULATION_METHOD,
      madhab: isValidAsrMadhab(prefs.madhab)
        ? prefs.madhab
        : DEFAULT_ASR_MADHAB,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors (e.g., private browsing or quota restrictions).
  }
}
