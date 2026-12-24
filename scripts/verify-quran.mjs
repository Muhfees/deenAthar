/**
 * Verifies the imported Quran dataset against the verbatim Tanzil raw XML files.
 * Checks SHA-256 hashes, 114 surahs, 6,236 ayahs, byte-for-byte Arabic equality,
 * and complete translation coverage.
 *
 * Usage: node scripts/verify-quran.mjs
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data', 'quran');
const RAW_DIR = path.join(DATA_DIR, 'raw');
const SURAHS_DIR = path.join(DATA_DIR, 'surahs');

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

function parseRawUthmani(xml) {
  const map = new Map();
  const suraRegex = /<sura\s+([^>]+?)>([\s\S]*?)<\/sura>/g;
  let suraMatch;
  while ((suraMatch = suraRegex.exec(xml)) !== null) {
    const suraAttrs = parseAttributes(suraMatch[1]);
    const surahNumber = Number(suraAttrs.index);
    const ayahs = new Map();
    const ayaRegex = /<aya\s+([^>]+?)\s*\/>/g;
    let ayaMatch;
    while ((ayaMatch = ayaRegex.exec(suraMatch[2])) !== null) {
      const ayaAttrs = parseAttributes(ayaMatch[1]);
      ayahs.set(Number(ayaAttrs.index), {
        text: ayaAttrs.text,
        bismillah: ayaAttrs.bismillah ?? null,
      });
    }
    map.set(surahNumber, ayahs);
  }
  return map;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Verification failed: ${message}`);
  }
}

function main() {
  const indexRaw = fs.readFileSync(path.join(DATA_DIR, 'index.json'), 'utf8');
  const index = JSON.parse(indexRaw);
  const uthmaniXml = fs.readFileSync(
    path.join(RAW_DIR, 'tanzil-uthmani.xml'),
    'utf8'
  );
  const metaXml = fs.readFileSync(path.join(RAW_DIR, 'quran-data.xml'), 'utf8');

  // 1. Verify raw file checksums and official Tanzil copyright block.
  assert(
    sha256(uthmaniXml) === index.sources.arabic.rawFileSha256,
    'tanzil-uthmani.xml SHA-256 does not match manifest'
  );
  assert(
    sha256(metaXml) === index.sources.arabic.metadataFileSha256,
    'quran-data.xml SHA-256 does not match manifest'
  );
  assert(
    uthmaniXml.includes('Tanzil Quran Text') && uthmaniXml.includes('tanzil.net'),
    'Official Tanzil copyright block missing from raw XML'
  );

  // 2. Verify counts.
  assert(index.surahCount === 114, `Expected 114 surahs, got ${index.surahCount}`);
  assert(index.totalAyahs === 6236, `Expected 6236 ayahs, got ${index.totalAyahs}`);
  assert(index.surahs.length === 114, 'Index surahs array length is not 114');

  const rawSurahs = parseRawUthmani(uthmaniXml);
  assert(rawSurahs.size === 114, 'Raw XML does not contain 114 surahs');

  const translationKeys = index.sources.translations.map((t) => t.key);
  assert(translationKeys.length >= 2, 'Expected at least 2 English translations');

  // 3. Verify every single ayah matches raw Tanzil XML byte-for-byte.
  let verifiedAyahCount = 0;

  for (let surahNumber = 1; surahNumber <= 114; surahNumber += 1) {
    const padded = String(surahNumber).padStart(3, '0');
    const surahFile = path.join(SURAHS_DIR, `${padded}.json`);
    const surah = JSON.parse(fs.readFileSync(surahFile, 'utf8'));
    const rawAyahs = rawSurahs.get(surahNumber);
    const meta = index.surahs[surahNumber - 1];

    assert(surah.number === surahNumber, `Surah file ${padded} has wrong number`);
    assert(
      surah.ayahs.length === meta.ayahCount,
      `Surah ${surahNumber} ayah count mismatch vs metadata`
    );
    assert(
      surah.ayahs.length === rawAyahs.size,
      `Surah ${surahNumber} ayah count mismatch vs raw XML`
    );

    const expectedBismillah = rawAyahs.get(1)?.bismillah ?? null;
    assert(
      surah.bismillah === expectedBismillah,
      `Surah ${surahNumber} bismillah mismatch vs raw XML`
    );

    for (const ayah of surah.ayahs) {
      const rawAyah = rawAyahs.get(ayah.number);
      assert(Boolean(rawAyah), `Missing raw ayah ${surahNumber}:${ayah.number}`);
      assert(
        ayah.arabicText === rawAyah.text,
        `Arabic text mismatch at ${surahNumber}:${ayah.number}`
      );

      for (const key of translationKeys) {
        const trans = ayah.translations?.[key];
        assert(
          trans && typeof trans.text === 'string' && trans.text.trim().length > 0,
          `Missing or empty translation (${key}) at ${surahNumber}:${ayah.number}`
        );
      }

      verifiedAyahCount += 1;
    }
  }

  assert(
    verifiedAyahCount === 6236,
    `Expected 6236 verified ayahs, verified ${verifiedAyahCount}`
  );

  console.log(
    `OK: Verified 114 surahs, ${verifiedAyahCount} Arabic ayahs (exact byte-for-byte match with Tanzil XML), and ${translationKeys.length} QuranEnc translations (${translationKeys.join(', ')}).`
  );
}

main();
