import type { Metadata } from 'next';
import { SITE } from './site';

export const DEFAULT_SITE_URL = 'https://deenathar.org';

/**
 * Returns the configured public site URL without a trailing slash.
 */
export function getSiteUrl(envValue = process.env.NEXT_PUBLIC_SITE_URL): string {
  const raw = envValue?.trim();
  if (!raw) {
    return DEFAULT_SITE_URL;
  }
  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function absoluteUrl(path: string, siteUrl = getSiteUrl()): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${siteUrl}${normalizedPath === '/' ? '' : normalizedPath}`;
}

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const fullTitle = title === SITE.name ? `${SITE.name} — ${SITE.tagline}` : `${title} — ${SITE.name}`;
  const url = absoluteUrl(path);

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    robots: noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE.name,
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
    },
  };
}

export function buildWebSiteJsonLd(siteUrl = getSiteUrl()) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: siteUrl,
    description: SITE.description,
    inLanguage: 'en',
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      url: siteUrl,
    },
  };
}

export function buildWebApplicationJsonLd(
  options: {
    name: string;
    description: string;
    path: string;
  },
  siteUrl = getSiteUrl()
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `${options.name} — ${SITE.name}`,
    description: options.description,
    url: absoluteUrl(options.path, siteUrl),
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    inLanguage: 'en',
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
  siteUrl = getSiteUrl()
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, siteUrl),
    })),
  };
}
