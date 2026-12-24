/**
 * Imports verbatim Quran Arabic text from Tanzil.net (CC BY 3.0) and English
 * translations from QuranEnc.com without altering a single character of text.
 *
 * Usage: node scripts/import-quran.mjs
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data', 'quran');
const RAW_DIR = path.join(DATA_DIR, 'raw');
const SURAHS_DIR = path.join(DATA_DIR, 'surahs');

const TANZIL_UTHMANI_URL =
  'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=xml&agree=true';
const TANZIL_META_URL = 'https://tanzil.net/res/text/metadata/quran-data.xml';
const QURANENC_LIST_URL = 'https://quranenc.com/api/v1/translations/list/en';
const TRANSLATION_KEYS = ['english_saheeh', 'english_rwwad'];

function sha256(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

function decodeXmlAttr(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function parseAttributes(tagContent) {
  const attrs = {};
  const attrRegex = /([a-zA-Z0-9_:-]+)="([^"]*)"/g;
  let match;
  while ((match = attrRegex.exec(tagContent)) !== null) {
    attrs[match[1]] = decodeXmlAttr(match[2]);
  }
  return attrs;
}

function parseTanzilMetadata(xml) {
  const surasBlockMatch = xml.match(/<suras\b[^>]*>([\s\S]*?)<\/suras>/);
  if (!surasBlockMatch) {
    throw new Error('Could not find <suras> block in quran-data.xml');
  }

  const surahs = [];
  const suraRegex = /<sura\s+([^>]+?)\s*\/>/g;
  let match;
  while ((match = suraRegex.exec(surasBlockMatch[1])) !== null) {
    const attrs = parseAttributes(match[1]);
    surahs.push({
      number: Number(attrs.index),
      ayahCount: Number(attrs.ayas),
      arabicName: attrs.name,
      transliterationName: attrs.tname,
      englishName: attrs.ename,
      revelationType: attrs.type,
      revelationOrder: Number(attrs.order),
    });
  }

  if (surahs.length !== 114) {
    throw new Error(`Expected 114 surahs in metadata, found ${surahs.length}`);
  }
  return surahs;
}

function parseTanzilUthmaniXml(xml) {
  const surahMap = new Map();
  const suraRegex = /<sura\s+([^>]+?)>([\s\S]*?)<\/sura>/g;
  let suraMatch;

  while ((suraMatch = suraRegex.exec(xml)) !== null) {
    const suraAttrs = parseAttributes(suraMatch[1]);
    const surahNumber = Number(suraAttrs.index);
    const body = suraMatch[2];
    const ayahs = [];
    let bismillah = null;

    const ayaRegex = /<aya\s+([^>]+?)\s*\/>/g;
    let ayaMatch;
    while ((ayaMatch = ayaRegex.exec(body)) !== null) {
      const ayaAttrs = parseAttributes(ayaMatch[1]);
      const ayahNumber = Number(ayaAttrs.index);
      if (ayahNumber === 1 && typeof ayaAttrs.bismillah === 'string') {
        bismillah = ayaAttrs.bismillah;
      }
      ayahs.push({
        number: ayahNumber,
        // Kept 100% verbatim from Tanzil XML without trimming or altering.
        arabicText: ayaAttrs.text,
      });
    }

    surahMap.set(surahNumber, { bismillah, ayahs });
  }

  if (surahMap.size !== 114) {
    throw new Error(`Expected 114 surahs in Tanzil XML, found ${surahMap.size}`);
  }
  return surahMap;
}

async function fetchWithRetry(url, retries = 3) {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return res;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 600));
      }
    }
  }
  throw lastError;
}

async function fetchQuranEncTranslation(key) {
  const surahMap = new Map();
  const batchSize = 6;

  for (let start = 1; start <= 114; start += batchSize) {
    const batchNumbers = [];
    for (let n = start; n < start + batchSize && n <= 114; n += 1) {
      batchNumbers.push(n);
    }

    const batchResults = await Promise.all(
      batchNumbers.map(async (surahNumber) => {
        const url = `https://quranenc.com/api/v1/translation/sura/${key}/${surahNumber}`;
        const res = await fetchWithRetry(url);
        const json = await res.json();
        if (!Array.isArray(json.result)) {
          throw new Error(`Unexpected QuranEnc payload for ${key} surah ${surahNumber}`);
        }
        return { surahNumber, rows: json.result };
      })
    );

    for (const item of batchResults) {
      const byAyah = new Map();
      for (const row of item.rows) {
        byAyah.set(Number(row.aya), {
          // Kept 100% verbatim from QuranEnc API.
          text: row.translation,
          footnotes: row.footnotes ?? '',
        });
      }
      surahMap.set(item.surahNumber, byAyah);
    }

    process.stdout.write(
      `\rFetched ${key}: ${Math.min(start + batchSize - 1, 114)}/114 surahs`
    );
  }
  process.stdout.write('\n');
  return surahMap;
}

async function main() {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  fs.mkdirSync(SURAHS_DIR, { recursive: true });

  console.log('Downloading Tanzil metadata and Uthmani XML...');
  const [metaXml, uthmaniXml, quranEncListJson] = await Promise.all([
    fetchWithRetry(TANZIL_META_URL).then((res) => res.text()),
    fetchWithRetry(TANZIL_UTHMANI_URL).then((res) => res.text()),
    fetchWithRetry(QURANENC_LIST_URL).then((res) => res.json()),
  ]);

  // Save raw Tanzil files untouched so verification can always compare against them.
  fs.writeFileSync(path.join(RAW_DIR, 'quran-data.xml'), metaXml, 'utf8');
  fs.writeFileSync(path.join(RAW_DIR, 'tanzil-uthmani.xml'), uthmaniXml, 'utf8');

  const surahMetadata = parseTanzilMetadata(metaXml);
  const tanzilSurahs = parseTanzilUthmaniXml(uthmaniXml);

  const translationCatalog = [];
  const translationDataByKey = new Map();

  for (const key of TRANSLATION_KEYS) {
    const info = (quranEncListJson.translations ?? []).find(
      (entry) => entry.key === key
    );
    if (!info) {
      throw new Error(`Translation key "${key}" not found on QuranEnc`);
    }

    translationCatalog.push({
      key: info.key,
      title: info.title,
      description: info.description,
      language: info.language_iso_code,
      version: info.version,
      lastUpdate: info.last_update,
      sourceName: 'QuranEnc.com',
      sourceUrl: 'https://quranenc.com/en/home',
    });

    const surahMap = await fetchQuranEncTranslation(key);
    translationDataByKey.set(key, surahMap);
  }

  let totalAyahs = 0;

  for (const meta of surahMetadata) {
    const tanzilSurah = tanzilSurahs.get(meta.number);
    if (!tanzilSurah) {
      throw new Error(`Missing Tanzil surah ${meta.number}`);
    }
    if (tanzilSurah.ayahs.length !== meta.ayahCount) {
      throw new Error(
        `Surah ${meta.number} ayah count mismatch: expected ${meta.ayahCount}, got ${tanzilSurah.ayahs.length}`
      );
    }

    const ayahs = tanzilSurah.ayahs.map((ayah) => {
      const translations = {};
      for (const key of TRANSLATION_KEYS) {
        const surahTrans = translationDataByKey.get(key).get(meta.number);
        const ayahTrans = surahTrans?.get(ayah.number);
        if (!ayahTrans || typeof ayahTrans.text !== 'string') {
          throw new Error(
            `Missing translation ${key} for ${meta.number}:${ayah.number}`
          );
        }
        translations[key] = ayahTrans;
      }

      return {
        number: ayah.number,
        arabicText: ayah.arabicText,
        translations,
      };
    });

    totalAyahs += ayahs.length;

    const padded = String(meta.number).padStart(3, '0');
    const surahPayload = {
      ...meta,
      bismillah: tanzilSurah.bismillah,
      ayahs,
    };

    fs.writeFileSync(
      path.join(SURAHS_DIR, `${padded}.json`),
      JSON.stringify(surahPayload, null, 2),
      'utf8'
    );
  }

  const indexPayload = {
    importedAt: new Date().toISOString(),
    surahCount: surahMetadata.length,
    totalAyahs,
    sources: {
      arabic: {
        name: 'Tanzil Project (Uthmani, Version 1.1)',
        license: 'Creative Commons Attribution 3.0 (CC BY 3.0)',
        licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
        sourceUrl: 'https://tanzil.net/download/',
        copyrightNotice:
          'Tanzil Quran Text (Uthmani, Version 1.1), Copyright (C) 2007-2026 Tanzil Project, CC BY 3.0. Verbatim copy; changing text is not allowed.',
        rawFileSha256: sha256(uthmaniXml),
        metadataFileSha256: sha256(metaXml),
      },
      translations: translationCatalog,
      audio: {
        name: 'EveryAyah.com (Verse By Verse Quran MP3 Project)',
        sourceUrl: 'https://everyayah.com/',
        note: 'Streamed verse-by-verse for free non-commercial use with attribution to EveryAyah.com and the respective reciters.',
      },
    },
    surahs: surahMetadata,
  };

  fs.writeFileSync(
    path.join(DATA_DIR, 'index.json'),
    JSON.stringify(indexPayload, null, 2),
    'utf8'
  );

  console.log(
    `Imported ${surahMetadata.length} surahs and ${totalAyahs} ayahs successfully.`
  );
}

main().catch((error) => {
  console.error('Quran import failed:', error);
  process.exit(1);
});
