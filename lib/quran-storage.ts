import {
  DEFAULT_QURAN_PREFERENCES,
  isValidFontSize,
  isValidReciterId,
  isValidSurahNumber,
  QuranBookmark,
  QuranLastRead,
  QuranReaderPreferences,
} from './quran';

const PREFS_KEY = 'deenathar_quran_prefs_v1';
const BOOKMARKS_KEY = 'deenathar_quran_bookmarks_v1';
const LAST_READ_KEY = 'deenathar_quran_last_read_v1';

export function loadQuranPreferences(
  allowedTranslationKeys: readonly string[]
): QuranReaderPreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_QURAN_PREFERENCES;
  }

  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) {
      return DEFAULT_QURAN_PREFERENCES;
    }

    const parsed = JSON.parse(raw) as Partial<
      Record<keyof QuranReaderPreferences, unknown>
    >;

    const translationKey =
      typeof parsed.translationKey === 'string' &&
      (parsed.translationKey === 'none' ||
        allowedTranslationKeys.includes(parsed.translationKey))
        ? parsed.translationKey
        : DEFAULT_QURAN_PREFERENCES.translationKey;

    const fontSize =
      typeof parsed.fontSize === 'string' && isValidFontSize(parsed.fontSize)
        ? parsed.fontSize
        : DEFAULT_QURAN_PREFERENCES.fontSize;

    const reciterId =
      typeof parsed.reciterId === 'string' && isValidReciterId(parsed.reciterId)
        ? parsed.reciterId
        : DEFAULT_QURAN_PREFERENCES.reciterId;

    return { translationKey, fontSize, reciterId };
  } catch {
    return DEFAULT_QURAN_PREFERENCES;
  }
}

export function saveQuranPreferences(prefs: QuranReaderPreferences): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export function loadQuranBookmarks(): QuranBookmark[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is QuranBookmark =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.surah === 'number' &&
        isValidSurahNumber(item.surah) &&
        typeof item.ayah === 'number' &&
        Number.isInteger(item.ayah) &&
        item.ayah >= 1 &&
        typeof item.savedAt === 'string'
    );
  } catch {
    return [];
  }
}

export function saveQuranBookmarks(bookmarks: readonly QuranBookmark[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
  } catch {
    // Ignore storage errors.
  }
}

export function loadLastReadPosition(): QuranLastRead | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(LAST_READ_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<QuranLastRead>;
    if (
      typeof parsed.surah === 'number' &&
      isValidSurahNumber(parsed.surah) &&
      typeof parsed.ayah === 'number' &&
      Number.isInteger(parsed.ayah) &&
      parsed.ayah >= 1 &&
      typeof parsed.updatedAt === 'string'
    ) {
      return {
        surah: parsed.surah,
        ayah: parsed.ayah,
        updatedAt: parsed.updatedAt,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLastReadPosition(surah: number, ayah: number): QuranLastRead {
  const next: QuranLastRead = {
    surah,
    ayah,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LAST_READ_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  }

  return next;
}
