import { Locale } from './config';
import { EN_MESSAGES, UiMessages } from './messages/en';
import {
  ReviewableTranslationMap,
  TA_TRANSLATIONS,
} from './messages/ta';

export interface ResolvedLocaleMessages {
  locale: Locale;
  messages: UiMessages;
  totalKeys: number;
  reviewedKeys: number;
  unreviewedKeys: number;
  /** True only when every UI key for this locale has been reviewed and approved. */
  isFullyReviewed: boolean;
}

/**
 * Resolves UI messages for a locale while strictly refusing to publish any
 * translation entry marked `reviewed: false`.
 */
export function resolveMessagesForMap(
  locale: Locale,
  translationMap?: ReviewableTranslationMap
): ResolvedLocaleMessages {
  const keys = Object.keys(EN_MESSAGES) as Array<keyof UiMessages>;

  if (locale === 'en' || !translationMap) {
    return {
      locale: 'en',
      messages: { ...EN_MESSAGES },
      totalKeys: keys.length,
      reviewedKeys: keys.length,
      unreviewedKeys: 0,
      isFullyReviewed: true,
    };
  }

  const resolved: Partial<UiMessages> = {};
  let reviewedKeys = 0;

  for (const key of keys) {
    const entry = translationMap[key];
    if (entry && entry.reviewed === true && entry.value.trim().length > 0) {
      resolved[key] = entry.value;
      reviewedKeys += 1;
    } else {
      // Unreviewed translations are never published; fall back to reviewed English.
      resolved[key] = EN_MESSAGES[key];
    }
  }

  const totalKeys = keys.length;
  const unreviewedKeys = totalKeys - reviewedKeys;

  return {
    locale,
    messages: resolved as UiMessages,
    totalKeys,
    reviewedKeys,
    unreviewedKeys,
    isFullyReviewed: unreviewedKeys === 0,
  };
}

export function getPublishedMessages(locale: Locale): ResolvedLocaleMessages {
  if (locale === 'ta') {
    return resolveMessagesForMap('ta', TA_TRANSLATIONS);
  }
  return resolveMessagesForMap('en');
}

export function isLocalePublished(locale: Locale): boolean {
  return getPublishedMessages(locale).isFullyReviewed;
}
