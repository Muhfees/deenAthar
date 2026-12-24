import type { MetadataRoute } from 'next';
import { isLocalePublished } from '@/lib/i18n/index';
import { absoluteUrl, getSiteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  const surahRoutes: MetadataRoute.Sitemap = Array.from(
    { length: 114 },
    (_, index) => ({
      url: absoluteUrl(`/quran/${index + 1}`, siteUrl),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  );

  const localeRoots: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl('/en', siteUrl),
      lastModified,
      changeFrequency: 'daily',
      priority: 1,
    },
  ];

  // Only include /ta in sitemap.xml once Tamil translations are fully reviewed.
  if (isLocalePublished('ta')) {
    localeRoots.push({
      url: absoluteUrl('/ta', siteUrl),
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
    });
  }

  return [
    {
      url: absoluteUrl('/', siteUrl),
      lastModified,
      changeFrequency: 'daily',
      priority: 1,
    },
    ...localeRoots,
    {
      url: absoluteUrl('/prayer-times', siteUrl),
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/qibla', siteUrl),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/tasbih', siteUrl),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/duas', siteUrl),
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/quran', siteUrl),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/99-names', siteUrl),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/prophet-stories', siteUrl),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/hadith', siteUrl),
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/new-to-islam', siteUrl),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/share/daily-ayah', siteUrl),
      lastModified,
      changeFrequency: 'daily',
      priority: 0.7,
    },
    {
      url: absoluteUrl('/privacy', siteUrl),
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    ...surahRoutes,
  ];
}
