import {
  ContentLanguageCode,
  DuaReviewer,
  DuaSource,
  DuaStatus,
} from './duas';

export type LearnSectionSlug =
  | '99-names'
  | 'prophet-stories'
  | 'hadith'
  | 'new-to-islam';

export interface LearnSectionMeta {
  slug: LearnSectionSlug;
  title: string;
  shortLabel: string;
  lead: string;
  seoDescription: string;
  requiresArabicToPublish: boolean;
  requiresGradingToPublish: boolean;
  emptyHint: string;
}

export interface LearnItemTranslation {
  id: string;
  languageCode: ContentLanguageCode;
  title: string;
  summary: string;
  body: string;
  isReviewed: boolean;
}

export interface LearnItemRecord {
  id: string;
  section: LearnSectionSlug;
  slug: string;
  sortOrder: number;
  arabicText: string | null;
  transliteration: string;
  referenceNumber: string;
  grading: string;
  status: DuaStatus;
  reviewedAt: string | null;
  publishedAt: string | null;
  source: DuaSource | null;
  reviewer: DuaReviewer | null;
  english: LearnItemTranslation | null;
}

export interface PublicLearnSectionResult {
  configured: boolean;
  error: string | null;
  items: LearnItemRecord[];
}

export const LEARN_SECTIONS: Record<LearnSectionSlug, LearnSectionMeta> = {
  '99-names': {
    slug: '99-names',
    title: '99 Names of Allah',
    shortLabel: '99 Names',
    lead: 'Study the Names of Allah with verified Quran and Hadith sources, meanings, and reviewer approval.',
    seoDescription:
      'Learn the 99 Names of Allah with Arabic calligraphy, transliteration, meanings, verified sources, and scholarly review on DeenAthar.',
    requiresArabicToPublish: true,
    requiresGradingToPublish: false,
    emptyHint:
      'Verified Names of Allah will appear here once added with a source, reference, and reviewer approval in /admin/learn.',
  },
  'prophet-stories': {
    slug: 'prophet-stories',
    title: 'Prophet stories',
    shortLabel: 'Prophet stories',
    lead: 'Read reviewed accounts and lessons from the lives of the Prophets grounded in authentic sources.',
    seoDescription:
      'Read verified Prophet stories grounded in authentic Quran and Hadith sources with reviewer attribution on DeenAthar.',
    requiresArabicToPublish: false,
    requiresGradingToPublish: false,
    emptyHint:
      'Published Prophet stories will appear here once added with verified sources and reviewer approval in /admin/learn.',
  },
  hadith: {
    slug: 'hadith',
    title: 'Hadith',
    shortLabel: 'Hadith',
    lead: 'Browse checked prophetic narrations with Arabic text, English translation, source book, reference number, grading, and reviewer.',
    seoDescription:
      'Read verified Hadith narrations with Arabic text, English translation, source book, reference number, and grading on DeenAthar.',
    requiresArabicToPublish: true,
    requiresGradingToPublish: true,
    emptyHint:
      'Published Hadith narrations will appear here once added with Arabic text, source book, reference number, grading, and reviewer approval in /admin/learn.',
  },
  'new-to-islam': {
    slug: 'new-to-islam',
    title: 'New to Islam',
    shortLabel: 'New to Islam',
    lead: 'Simple, welcoming, source-backed starting guides for anyone learning the foundations of Islam.',
    seoDescription:
      'Clear, welcoming, source-backed guides for people new to Islam, reviewed before publication on DeenAthar.',
    requiresArabicToPublish: false,
    requiresGradingToPublish: false,
    emptyHint:
      'Published beginner guides will appear here once added with verified sources and reviewer approval in /admin/learn.',
  },
};

export const LEARN_SECTION_LIST: readonly LearnSectionMeta[] = [
  LEARN_SECTIONS['99-names'],
  LEARN_SECTIONS['prophet-stories'],
  LEARN_SECTIONS.hadith,
  LEARN_SECTIONS['new-to-islam'],
];

export const SCHOLARLY_DISCLAIMER =
  'This section provides general educational information with cited sources. For personal religious rulings (fatwas), please consult a qualified scholar.';

export function isValidLearnSection(value: string): value is LearnSectionSlug {
  return value in LEARN_SECTIONS;
}
