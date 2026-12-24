import fs from 'node:fs';
import path from 'node:path';
import {
  isValidSurahNumber,
  QuranIndexData,
  QuranSurahDetail,
} from './quran';

const DATA_DIR = path.join(process.cwd(), 'data', 'quran');

let cachedIndex: QuranIndexData | null = null;

/**
 * Loads the verified Quran index (114 surah summaries + official source/licence info).
 */
export function getQuranIndex(): QuranIndexData {
  if (cachedIndex) {
    return cachedIndex;
  }

  const raw = fs.readFileSync(path.join(DATA_DIR, 'index.json'), 'utf8');
  cachedIndex = JSON.parse(raw) as QuranIndexData;
  return cachedIndex;
}

/**
 * Loads a single verified surah (1..114) unchanged from data/quran/surahs/.
 */
export function getQuranSurah(surahNumber: number): QuranSurahDetail | null {
  if (!isValidSurahNumber(surahNumber)) {
    return null;
  }

  const padded = String(surahNumber).padStart(3, '0');
  const filePath = path.join(DATA_DIR, 'surahs', `${padded}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as QuranSurahDetail;
}
