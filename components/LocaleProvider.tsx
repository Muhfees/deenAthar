'use client';

import { createContext, useContext } from 'react';
import { DEFAULT_LOCALE, Locale, withLocalePrefix } from '@/lib/i18n/config';
import { getPublishedMessages } from '@/lib/i18n/index';
import { UiMessages } from '@/lib/i18n/messages/en';

export interface LocaleContextValue {
  locale: Locale;
  isPrefixed: boolean;
  messages: UiMessages;
  isFullyReviewed: boolean;
  reviewedKeys: number;
  totalKeys: number;
  href: (path: string) => string;
}

const defaultResolved = getPublishedMessages(DEFAULT_LOCALE);

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  isPrefixed: false,
  messages: defaultResolved.messages,
  isFullyReviewed: defaultResolved.isFullyReviewed,
  reviewedKeys: defaultResolved.reviewedKeys,
  totalKeys: defaultResolved.totalKeys,
  href: (path: string) => path,
});

interface LocaleProviderProps {
  locale: Locale;
  isPrefixed: boolean;
  children: React.ReactNode;
}

export function LocaleProvider({
  locale,
  isPrefixed,
  children,
}: LocaleProviderProps) {
  const resolved = getPublishedMessages(locale);

  const value: LocaleContextValue = {
    locale,
    isPrefixed,
    messages: resolved.messages,
    isFullyReviewed: resolved.isFullyReviewed,
    reviewedKeys: resolved.reviewedKeys,
    totalKeys: resolved.totalKeys,
    href: (path: string) =>
      isPrefixed ? withLocalePrefix(path, locale) : path,
  };

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
