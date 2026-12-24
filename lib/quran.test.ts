import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildEveryAyahAudioUrl,
  filterSurahs,
  formatAyahKey,
  isValidSurahNumber,
  toggleBookmarkList,
} from './quran';
import { getQuranIndex, getQuranSurah } from './quran-data';
import { PLACEHOLDER_SLUGS } from './site';

describe('Imported Quran data integrity', () => {
  it('contains all 114 surahs and 6,236 ayahs with verified Tanzil raw checksum', () => {
    const index = getQuranIndex();
    expect(index.surahCount).toBe(114);
    expect(index.totalAyahs).toBe(6236);
    expect(index.surahs).toHaveLength(114);

    const rawXml = fs.readFileSync(
      path.join(process.cwd(), 'data', 'quran', 'raw', 'tanzil-uthmani.xml'),
      'utf8'
    );
    const hash = crypto.createHash('sha256').update(rawXml, 'utf8').digest('hex');
    expect(hash).toBe(index.sources.arabic.rawFileSha256);
    expect(rawXml).toContain('Tanzil Quran Text');
    expect(rawXml).toContain('tanzil.net');
  });

  it('preserves exact surah counts, bismillah rules, and both QuranEnc English translations', () => {
    const surah1 = getQuranSurah(1);
    const surah2 = getQuranSurah(2);
    const surah9 = getQuranSurah(9);
    const surah114 = getQuranSurah(114);

    expect(surah1?.ayahs).toHaveLength(7);
    expect(surah1?.bismillah).toBeNull();

    expect(surah2?.ayahs).toHaveLength(286);
    expect(surah2?.bismillah).toBeTruthy();

    // Surah At-Tawbah (9) does not begin with Bismillah.
    expect(surah9?.ayahs).toHaveLength(129);
    expect(surah9?.bismillah).toBeNull();

    expect(surah114?.ayahs).toHaveLength(6);
    expect(surah114?.bismillah).toBeTruthy();

    // Verify both approved English translations are present and non-empty.
    expect(surah1?.ayahs[0].translations.english_saheeh?.text.length).toBeGreaterThan(5);
    expect(surah1?.ayahs[0].translations.english_rwwad?.text.length).toBeGreaterThan(5);
  });

  it('returns null for out-of-range surah numbers', () => {
    expect(isValidSurahNumber(0)).toBe(false);
    expect(isValidSurahNumber(115)).toBe(false);
    expect(getQuranSurah(0)).toBeNull();
    expect(getQuranSurah(115)).toBeNull();
  });
});

describe('Quran reader helpers', () => {
  it('formats EveryAyah verse audio URLs cleanly', () => {
    expect(buildEveryAyahAudioUrl('Alafasy_128kbps', 1, 1)).toBe(
      'https://everyayah.com/data/Alafasy_128kbps/001001.mp3'
    );
    expect(buildEveryAyahAudioUrl('Husary_128kbps', 2, 255)).toBe(
      'https://everyayah.com/data/Husary_128kbps/002255.mp3'
    );
    expect(formatAyahKey(2, 255)).toBe('2:255');
  });

  it('filters surahs by number, name, meaning, and revelation type', () => {
    const { surahs } = getQuranIndex();
    expect(filterSurahs(surahs, '114')[0].number).toBe(114);
    expect(filterSurahs(surahs, 'Opening').some((s) => s.number === 1)).toBe(true);
    expect(filterSurahs(surahs, 'Medinan').length).toBeGreaterThan(20);
  });

  it('toggles bookmarks cleanly without duplicates', () => {
    const added = toggleBookmarkList([], 2, 255, '2026-12-24T00:00:00Z');
    expect(added).toHaveLength(1);
    expect(added[0]).toEqual({
      surah: 2,
      ayah: 255,
      savedAt: '2026-12-24T00:00:00Z',
    });

    const removed = toggleBookmarkList(added, 2, 255);
    expect(removed).toHaveLength(0);
  });

  it('removes quran from dynamic placeholder slugs', () => {
    expect(PLACEHOLDER_SLUGS).not.toContain('quran');
  });
});
