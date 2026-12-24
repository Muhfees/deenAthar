import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebApplicationJsonLd,
  buildWebSiteJsonLd,
  DEFAULT_SITE_URL,
  getSiteUrl,
} from './seo';

describe('SEO helpers', () => {
  it('normalizes NEXT_PUBLIC_SITE_URL and falls back safely', () => {
    expect(getSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(getSiteUrl('https://deenathar.org/')).toBe('https://deenathar.org');
    expect(getSiteUrl('https://preview.deenathar.org/some/path')).toBe(
      'https://preview.deenathar.org'
    );
    expect(getSiteUrl('not-a-valid-url')).toBe(DEFAULT_SITE_URL);
    expect(absoluteUrl('/prayer-times', 'https://deenathar.org')).toBe(
      'https://deenathar.org/prayer-times'
    );
  });

  it('builds complete page metadata with canonical, Open Graph, and Twitter cards', () => {
    const meta = buildPageMetadata({
      title: 'Prayer times',
      description: 'Daily calculated prayer times.',
      path: '/prayer-times',
    });

    expect(meta.title).toBe('Prayer times');
    expect(meta.description).toBe('Daily calculated prayer times.');
    expect(meta.alternates?.canonical).toBe('/prayer-times');
    expect(meta.openGraph?.title).toBe('Prayer times — DeenAthar');
    expect(meta.twitter?.card).toBe('summary_large_image');
  });

  it('builds valid schema.org JSON-LD objects', () => {
    const siteJsonLd = buildWebSiteJsonLd('https://deenathar.org');
    expect(siteJsonLd['@type']).toBe('WebSite');
    expect(siteJsonLd.url).toBe('https://deenathar.org');

    const appJsonLd = buildWebApplicationJsonLd(
      {
        name: 'Qibla direction',
        description: 'Find Qibla bearing.',
        path: '/qibla',
      },
      'https://deenathar.org'
    );
    expect(appJsonLd['@type']).toBe('WebApplication');
    expect(appJsonLd.url).toBe('https://deenathar.org/qibla');
    expect(appJsonLd.isAccessibleForFree).toBe(true);

    const crumbs = buildBreadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Qibla direction', path: '/qibla' },
      ],
      'https://deenathar.org'
    );
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(crumbs.itemListElement).toHaveLength(2);
    expect(crumbs.itemListElement[1].position).toBe(2);
  });
});

describe('sitemap.xml and robots.txt', () => {
  it('lists all live routes in sitemap and excludes unbuilt coming-soon placeholders', () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain('https://deenathar.org');
    expect(urls).toContain('https://deenathar.org/prayer-times');
    expect(urls).toContain('https://deenathar.org/qibla');
    expect(urls).toContain('https://deenathar.org/tasbih');
    expect(urls).toContain('https://deenathar.org/duas');
    expect(urls).toContain('https://deenathar.org/quran');
    expect(urls).toContain('https://deenathar.org/quran/1');
    expect(urls).toContain('https://deenathar.org/quran/114');
    expect(urls).toContain('https://deenathar.org/99-names');
    expect(urls).toContain('https://deenathar.org/prophet-stories');
    expect(urls).toContain('https://deenathar.org/hadith');
    expect(urls).toContain('https://deenathar.org/new-to-islam');
    expect(urls).toContain('https://deenathar.org/share/daily-ayah');
    expect(urls).not.toContain('https://deenathar.org/daily-plan');
  });

  it('exposes sitemap URL and disallows /admin in robots.txt', () => {
    const config = robots();
    expect(config.sitemap).toBe('https://deenathar.org/sitemap.xml');

    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    expect(rules.disallow).toContain('/admin');
  });
});
