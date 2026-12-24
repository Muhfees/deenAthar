export type DuaStatus = 'draft' | 'reviewed' | 'published';
export type ContentLanguageCode = 'en' | 'ta' | 'si';

export interface DuaCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export interface DuaSource {
  id: string;
  bookName: string;
  author: string | null;
  notes: string | null;
}

export interface DuaReviewer {
  id: string;
  fullName: string;
  credentials: string | null;
  isActive: boolean;
}

export interface DuaTranslation {
  id: string;
  languageCode: ContentLanguageCode;
  title: string;
  translation: string;
  virtueOrContext: string | null;
  isReviewed: boolean;
}

export interface DuaRecord {
  id: string;
  slug: string;
  arabicText: string;
  transliteration: string;
  referenceNumber: string;
  grading: string;
  status: DuaStatus;
  reviewedAt: string | null;
  publishedAt: string | null;
  category: DuaCategory | null;
  source: DuaSource | null;
  reviewer: DuaReviewer | null;
  english: DuaTranslation | null;
}

export interface DailyDuaSchedule {
  id: string;
  contentDate: string;
  duaId: string;
  status: 'draft' | 'published';
  duaTitle: string;
  duaSlug: string;
}

export interface PublicDuasResult {
  configured: boolean;
  error: string | null;
  categories: DuaCategory[];
  duas: DuaRecord[];
  duaOfTheDay: DuaRecord | null;
  duaOfTheDayIsScheduled: boolean;
}

export interface AdminDashboardData {
  configured: boolean;
  error: string | null;
  categories: DuaCategory[];
  sources: DuaSource[];
  reviewers: DuaReviewer[];
  duas: DuaRecord[];
  dailySchedule: DailyDuaSchedule[];
}
