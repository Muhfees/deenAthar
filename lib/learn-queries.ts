import {
  ContentLanguageCode,
  DuaReviewer,
  DuaSource,
  DuaStatus,
} from './duas';
import { Locale } from './i18n/config';
import {
  isValidLearnSection,
  LearnItemRecord,
  LearnItemTranslation,
  LearnSectionSlug,
  PublicLearnSectionResult,
} from './learn';
import { filterLearnItems } from './learn-validation';
import { createSupabaseServerClient } from './supabase/server';

interface RawSourceRow {
  id: string;
  book_name: string;
  author: string | null;
  notes: string | null;
}

interface RawReviewerRow {
  id: string;
  full_name: string;
  credentials: string | null;
  is_active: boolean;
}

interface RawLearnTranslationRow {
  id: string;
  language_code: string;
  title: string;
  summary: string;
  body: string;
  is_reviewed: boolean;
}

interface RawLearnItemRow {
  id: string;
  section: string;
  slug: string;
  sort_order: number;
  arabic_text: string | null;
  transliteration: string;
  reference_number: string;
  grading: string;
  status: string;
  reviewed_at: string | null;
  published_at: string | null;
  sources: RawSourceRow | RawSourceRow[] | null;
  reviewers: RawReviewerRow | RawReviewerRow[] | null;
  learn_item_translations: RawLearnTranslationRow[] | null;
}

function pickSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) {
    return null;
  }
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapSource(row: RawSourceRow): DuaSource {
  return {
    id: row.id,
    bookName: row.book_name,
    author: row.author,
    notes: row.notes,
  };
}

function mapReviewer(row: RawReviewerRow): DuaReviewer {
  return {
    id: row.id,
    fullName: row.full_name,
    credentials: row.credentials,
    isActive: row.is_active,
  };
}

function mapTranslation(row: RawLearnTranslationRow): LearnItemTranslation {
  const lang: ContentLanguageCode =
    row.language_code === 'ta' || row.language_code === 'si'
      ? row.language_code
      : 'en';
  return {
    id: row.id,
    languageCode: lang,
    title: row.title,
    summary: row.summary,
    body: row.body,
    isReviewed: row.is_reviewed,
  };
}

function mapLearnItemRow(
  row: RawLearnItemRow,
  preferredLocale: Locale = 'en'
): LearnItemRecord {
  const rawSource = pickSingle(row.sources);
  const rawReviewer = pickSingle(row.reviewers);
  const translations = (row.learn_item_translations ?? []).map(mapTranslation);
  // Only publish a Tamil translation when it is explicitly marked reviewed.
  const reviewedPreferred =
    preferredLocale === 'ta'
      ? translations.find(
          (item) => item.languageCode === 'ta' && item.isReviewed
        )
      : undefined;
  const english =
    reviewedPreferred ??
    translations.find((item) => item.languageCode === 'en') ??
    translations[0] ??
    null;

  const section: LearnSectionSlug = isValidLearnSection(row.section)
    ? row.section
    : 'hadith';
  const status: DuaStatus =
    row.status === 'published' || row.status === 'reviewed'
      ? row.status
      : 'draft';

  return {
    id: row.id,
    section,
    slug: row.slug,
    sortOrder: row.sort_order,
    arabicText: row.arabic_text,
    transliteration: row.transliteration,
    referenceNumber: row.reference_number,
    grading: row.grading,
    status,
    reviewedAt: row.reviewed_at,
    publishedAt: row.published_at,
    source: rawSource ? mapSource(rawSource) : null,
    reviewer: rawReviewer ? mapReviewer(rawReviewer) : null,
    english,
  };
}

const LEARN_SELECT_FIELDS = `
  id,
  section,
  slug,
  sort_order,
  arabic_text,
  transliteration,
  reference_number,
  grading,
  status,
  reviewed_at,
  published_at,
  sources ( id, book_name, author, notes ),
  reviewers ( id, full_name, credentials, is_active ),
  learn_item_translations ( id, language_code, title, summary, body, is_reviewed )
`;

export async function getPublicLearnSectionData(
  section: LearnSectionSlug,
  query?: string,
  locale: Locale = 'en'
): Promise<PublicLearnSectionResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { configured: false, error: null, items: [] };
  }

  const { data, error } = await supabase
    .from('learn_items')
    .select(LEARN_SELECT_FIELDS)
    .eq('section', section)
    .eq('status', 'published')
    .order('sort_order', { ascending: true })
    .order('published_at', { ascending: false });

  if (error) {
    return {
      configured: true,
      error: 'Could not load this section right now. Please try again shortly.',
      items: [],
    };
  }

  const items = (data ?? []).map((row) =>
    mapLearnItemRow(row as unknown as RawLearnItemRow, locale)
  );

  return {
    configured: true,
    error: null,
    items: filterLearnItems(items, query),
  };
}

export async function getPublicLearnItemBySlug(
  section: LearnSectionSlug,
  slug: string,
  locale: Locale = 'en'
): Promise<{
  configured: boolean;
  error: string | null;
  item: LearnItemRecord | null;
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { configured: false, error: null, item: null };
  }

  const { data, error } = await supabase
    .from('learn_items')
    .select(LEARN_SELECT_FIELDS)
    .eq('section', section)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) {
    return {
      configured: true,
      error: 'Could not load this entry right now. Please try again shortly.',
      item: null,
    };
  }

  return {
    configured: true,
    error: null,
    item: data ? mapLearnItemRow(data as unknown as RawLearnItemRow, locale) : null,
  };
}

export async function getAdminLearnDashboardData(): Promise<{
  configured: boolean;
  error: string | null;
  items: LearnItemRecord[];
  sources: DuaSource[];
  reviewers: DuaReviewer[];
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      configured: false,
      error: null,
      items: [],
      sources: [],
      reviewers: [],
    };
  }

  const [itemsRes, sourcesRes, reviewersRes] = await Promise.all([
    supabase
      .from('learn_items')
      .select(LEARN_SELECT_FIELDS)
      .order('section', { ascending: true })
      .order('sort_order', { ascending: true })
      .order('updated_at', { ascending: false }),
    supabase
      .from('sources')
      .select('id, book_name, author, notes')
      .order('book_name', { ascending: true }),
    supabase
      .from('reviewers')
      .select('id, full_name, credentials, is_active')
      .order('full_name', { ascending: true }),
  ]);

  if (itemsRes.error || sourcesRes.error || reviewersRes.error) {
    return {
      configured: true,
      error:
        'Could not load Learn content. Make sure the Stage 6 SQL migration has been applied in Supabase.',
      items: [],
      sources: [],
      reviewers: [],
    };
  }

  return {
    configured: true,
    error: null,
    items: (itemsRes.data ?? []).map((row) =>
      mapLearnItemRow(row as unknown as RawLearnItemRow)
    ),
    sources: (sourcesRes.data ?? []).map((row) =>
      mapSource(row as RawSourceRow)
    ),
    reviewers: (reviewersRes.data ?? []).map((row) =>
      mapReviewer(row as RawReviewerRow)
    ),
  };
}
