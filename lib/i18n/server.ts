import { headers } from 'next/headers';
import {
  Locale,
  LOCALE_HEADER,
  LOCALE_PREFIXED_HEADER,
  parseLocale,
  withLocalePrefix,
} from './config';

export interface RequestLocaleInfo {
  locale: Locale;
  isPrefixed: boolean;
  href: (path: string) => string;
}

/**
 * Reads the resolved locale set by middleware for the current request.
 */
export async function getRequestLocale(): Promise<RequestLocaleInfo> {
  const headerStore = await headers();
  const locale = parseLocale(headerStore.get(LOCALE_HEADER));
  const isPrefixed = headerStore.get(LOCALE_PREFIXED_HEADER) === '1';

  return {
    locale,
    isPrefixed,
    href: (path: string) =>
      isPrefixed ? withLocalePrefix(path, locale) : path,
  };
}
