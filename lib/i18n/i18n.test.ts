import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import {
  isSupportedLocale,
  parseLocale,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
  withLocalePrefix,
} from './config';
import {
  getPublishedMessages,
  isLocalePublished,
  resolveMessagesForMap,
} from './index';
import { EN_MESSAGES } from './messages/en';
import { TA_TRANSLATIONS } from './messages/ta';

describe('Locale configuration (English and Tamil only — no Sinhala)', () => {
  it('supports only en and ta and explicitly excludes Sinhala (si)', () => {
    expect(SUPPORTED_LOCALES).toEqual(['en', 'ta']);
    expect(isSupportedLocale('en')).toBe(true);
    expect(isSupportedLocale('ta')).toBe(true);
    expect(isSupportedLocale('si')).toBe(false);
    expect(parseLocale('si')).toBe('en');
  });

  it('parses /en and /ta URL prefixes and leaves /si untouched', () => {
    expect(stripLocalePrefix('/en')).toEqual({ locale: 'en', pathname: '/' });
    expect(stripLocalePrefix('/en/prayer-times')).toEqual({
      locale: 'en',
      pathname: '/prayer-times',
    });
    expect(stripLocalePrefix('/ta')).toEqual({ locale: 'ta', pathname: '/' });
    expect(stripLocalePrefix('/ta/quran/1')).toEqual({
      locale: 'ta',
      pathname: '/quran/1',
    });
    expect(stripLocalePrefix('/si')).toEqual({ locale: null, pathname: '/si' });
    expect(stripLocalePrefix('/si/prayer-times')).toEqual({
      locale: null,
      pathname: '/si/prayer-times',
    });
  });

  it('builds localized paths cleanly without prefixing /admin', () => {
    expect(withLocalePrefix('/', 'en')).toBe('/en');
    expect(withLocalePrefix('/', 'ta')).toBe('/ta');
    expect(withLocalePrefix('/en/qibla', 'ta')).toBe('/ta/qibla');
    expect(withLocalePrefix('/admin', 'ta')).toBe('/admin');
    expect(withLocalePrefix('/admin/learn', 'en')).toBe('/admin/learn');
  });
});

describe('Unreviewed translation publish guard', () => {
  it('marks all initial Tamil UI translations as unreviewed and refuses to publish them', () => {
    const resolved = getPublishedMessages('ta');

    expect(resolved.reviewedKeys).toBe(0);
    expect(resolved.unreviewedKeys).toBe(resolved.totalKeys);
    expect(resolved.isFullyReviewed).toBe(false);
    expect(isLocalePublished('en')).toBe(true);
    expect(isLocalePublished('ta')).toBe(false);

    // Every key must fall back to verified English while unreviewed.
    expect(resolved.messages).toEqual(EN_MESSAGES);
  });

  it('publishes only entries explicitly marked reviewed: true', () => {
    const partialMap = {
      ...TA_TRANSLATIONS,
      navQuran: { value: 'குர்ஆன்', reviewed: true, reviewer: 'Test Reviewer' },
    };

    const resolved = resolveMessagesForMap('ta', partialMap);
    expect(resolved.reviewedKeys).toBe(1);
    expect(resolved.isFullyReviewed).toBe(false);
    expect(resolved.messages.navQuran).toBe('குர்ஆன்');
    // Unreviewed keys still fall back to English.
    expect(resolved.messages.navDuas).toBe(EN_MESSAGES.navDuas);
  });

  it('includes /en in sitemap.xml and holds /ta out until reviewed (and never includes /si)', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain('https://deenathar.org/en');
    expect(urls).not.toContain('https://deenathar.org/ta');
    expect(urls).not.toContain('https://deenathar.org/si');
  });
});
