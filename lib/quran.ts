export type QuranFontSizeId = 'sm' | 'md' | 'lg' | 'xl';

export type QuranReciterId = 'Alafasy_128kbps' | 'Husary_128kbps';

export interface QuranReciter {
  id: QuranReciterId;
  name: string;
  style: string;
  bitrate: string;
}

export interface QuranTranslationSourceInfo {
  key: string;
  title: string;
  description: string;
  language: string;
  version: string;
  lastUpdate: number;
  sourceName: string;
  sourceUrl: string;
}

export interface QuranSurahSummary {
  number: number;
  ayahCount: number;
  arabicName: string;
  transliterationName: string;
  englishName: string;
  revelationType: string;
  revelationOrder: number;
}

export interface QuranAyahTranslation {
  text: string;
  footnotes: string;
}

export interface QuranAyah {
  number: number;
  arabicText: string;
  translations: Record<string, QuranAyahTranslation>;
}

export interface QuranSurahDetail extends QuranSurahSummary {
  bismillah: string | null;
  ayahs: QuranAyah[];
}

export interface QuranIndexData {
  importedAt: string;
  surahCount: number;
  totalAyahs: number;
  sources: {
    arabic: {
      name: string;
      license: string;
      licenseUrl: string;
      sourceUrl: string;
      copyrightNotice: string;
      rawFileSha256: string;
      metadataFileSha256: string;
    };
    translations: QuranTranslationSourceInfo[];
    audio: {
      name: string;
      sourceUrl: string;
      note: string;
    };
  };
  surahs: QuranSurahSummary[];
}

export interface QuranBookmark {
  surah: number;
  ayah: number;
  savedAt: string;
}

export interface QuranLastRead {
  surah: number;
  ayah: number;
  updatedAt: string;
}

export interface QuranReaderPreferences {
  translationKey: string; // e.g. 'english_saheeh', 'english_rwwad', or 'none'
  fontSize: QuranFontSizeId;
  reciterId: QuranReciterId;
}

export const QURAN_RECITERS: readonly QuranReciter[] = [
  {
    id: 'Alafasy_128kbps',
    name: 'Mishary Rashid Alafasy',
    style: 'Murattal',
    bitrate: '128 kbps',
  },
  {
    id: 'Husary_128kbps',
    name: 'Mahmoud Khalil Al-Husary',
    style: 'Murattal',
    bitrate: '128 kbps',
  },
] as const;

export const QURAN_FONT_SIZES: readonly { id: QuranFontSizeId; label: string }[] =
  [
    { id: 'sm', label: 'Small' },
    { id: 'md', label: 'Medium' },
    { id: 'lg', label: 'Large' },
    { id: 'xl', label: 'Extra large' },
  ] as const;

export const DEFAULT_QURAN_PREFERENCES: QuranReaderPreferences = {
  translationKey: 'english_saheeh',
  fontSize: 'md',
  reciterId: 'Alafasy_128kbps',
};

export function isValidSurahNumber(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 114;
}

export function isValidFontSize(value: string): value is QuranFontSizeId {
  return value === 'sm' || value === 'md' || value === 'lg' || value === 'xl';
}

export function isValidReciterId(value: string): value is QuranReciterId {
  return QURAN_RECITERS.some((reciter) => reciter.id === value);
}

/**
 * Builds the official EveryAyah.com verse-by-verse MP3 URL (SSSAAA.mp3).
 */
export function buildEveryAyahAudioUrl(
  reciterId: QuranReciterId,
  surahNumber: number,
  ayahNumber: number
): string {
  const sss = String(surahNumber).padStart(3, '0');
  const aaa = String(ayahNumber).padStart(3, '0');
  return `https://everyayah.com/data/${reciterId}/${sss}${aaa}.mp3`;
}

export function formatAyahKey(surahNumber: number, ayahNumber: number): string {
  return `${surahNumber}:${ayahNumber}`;
}

export function filterSurahs(
  surahs: readonly QuranSurahSummary[],
  query: string
): QuranSurahSummary[] {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) {
    return [...surahs];
  }

  return surahs.filter((surah) => {
    const numberStr = String(surah.number);
    return (
      numberStr === cleaned ||
      surah.transliterationName.toLowerCase().includes(cleaned) ||
      surah.englishName.toLowerCase().includes(cleaned) ||
      surah.arabicName.includes(query.trim()) ||
      surah.revelationType.toLowerCase().includes(cleaned)
    );
  });
}

export function toggleBookmarkList(
  bookmarks: readonly QuranBookmark[],
  surah: number,
  ayah: number,
  nowIso: string = new Date().toISOString()
): QuranBookmark[] {
  const exists = bookmarks.some(
    (item) => item.surah === surah && item.ayah === ayah
  );
  if (exists) {
    return bookmarks.filter(
      (item) => !(item.surah === surah && item.ayah === ayah)
    );
  }
  return [{ surah, ayah, savedAt: nowIso }, ...bookmarks];
}
