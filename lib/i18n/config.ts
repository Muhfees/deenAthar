export const SUPPORTED_LOCALES = ['en', 'ta'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_HEADER = 'x-deenathar-locale';
export const LOCALE_PREFIXED_HEADER = 'x-deenathar-locale-prefixed';

export interface LocaleInfo {
  code: Locale;
  englishName: string;
  nativeName: string;
  dir: 'ltr';
}

export const LOCALE_META: Record<Locale, LocaleInfo> = {
  en: {
    code: 'en',
    englishName: 'English',
    nativeName: 'English',
    dir: 'ltr',
  },
  ta: {
    code: 'ta',
    englishName: 'Tamil',
    nativeName: 'தமிழ்',
    dir: 'ltr',
  },
};

export function isSupportedLocale(value: string | null | undefined): value is Locale {
  return value === 'en' || value === 'ta';
}

export function parseLocale(value: string | null | undefined): Locale {
  return isSupportedLocale(value) ? value : DEFAULT_LOCALE;
}

/**
 * Extracts a leading /en or /ta locale prefix from a URL pathname.
 * Note: /si is intentionally not supported.
 */
export function stripLocalePrefix(pathname: string): {
  locale: Locale | null;
  pathname: string;
} {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const match = normalized.match(/^\/(en|ta)(?:\/(.*))?$/);
  if (!match) {
    return { locale: null, pathname: normalized };
  }

  const locale = match[1] as Locale;
  const rest = match[2] ? `/${match[2]}` : '/';
  return { locale, pathname: rest };
}

/**
 * Adds a /en or /ta prefix to a path, leaving /admin and raw image endpoints unprefixed.
 */
export function withLocalePrefix(pathname: string, locale: Locale): string {
  const { pathname: stripped } = stripLocalePrefix(pathname);
  if (
    stripped === '/admin' ||
    stripped.startsWith('/admin/') ||
    stripped.startsWith('/api/') ||
    stripped === '/share/daily-ayah/image'
  ) {
    return stripped;
  }

  if (stripped === '/') {
    return `/${locale}`;
  }
  return `/${locale}${stripped}`;
}
