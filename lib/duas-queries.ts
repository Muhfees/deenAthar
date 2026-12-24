import { SRI_LANKA_TIME_ZONE } from './cities';
import { filterDuas, pickDuaOfTheDay } from './dua-validation';
import { Locale } from './i18n/config';
import {
  AdminDashboardData,
  ContentLanguageCode,
  DailyDuaSchedule,
  DuaCategory,
  DuaRecord,
  DuaReviewer,
  DuaSource,
  DuaStatus,
  DuaTranslation,
  PublicDuasResult,
} from './duas';
import { getCalendarDateInTimeZone } from './prayer';
import { createSupabaseServerClient } from './supabase/server';

interface RawCategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_published: boolean;
}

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

interface RawTranslationRow {
  id: string;
  language_code: string;
  title: string;
  translation: string;
  virtue_or_context: string | null;
  is_reviewed: boolean;
}

interface RawDuaRow {
  id: string;
  slug: string;
  arabic_text: string;
  transliteration: string;
  reference_number: string;
  grading: string;
  status: string;
  reviewed_at: string | null;
  published_at: string | null;
  categories: RawCategoryRow | RawCategoryRow[] | null;
  sources: RawSourceRow | RawSourceRow[] | null;
  reviewers: RawReviewerRow | RawReviewerRow[] | null;
  dua_translations: RawTranslationRow[] | null;
}

function pickSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) {
    return null;
  }
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapCategory(row: RawCategoryRow): DuaCategory {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
  };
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

function mapTranslation(row: RawTranslationRow): DuaTranslation {
  const lang: ContentLanguageCode =
    row.language_code === 'ta' || row.language_code === 'si'
      ? row.language_code
      : 'en';
  return {
    id: row.id,
    languageCode: lang,
    title: row.title,
    translation: row.translation,
    virtueOrContext: row.virtue_or_context,
    isReviewed: row.is_reviewed,
  };
}

function mapDuaRow(row: RawDuaRow, preferredLocale: Locale = 'en'): DuaRecord {
  const rawCategory = pickSingle(row.categories);
  const rawSource = pickSingle(row.sources);
  const rawReviewer = pickSingle(row.reviewers);
  const translations = (row.dua_translations ?? []).map(mapTranslation);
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

  const status: DuaStatus =
    row.status === 'published' || row.status === 'reviewed'
      ? row.status
      : 'draft';

  return {
    id: row.id,
    slug: row.slug,
    arabicText: row.arabic_text,
    transliteration: row.transliteration,
    referenceNumber: row.reference_number,
    grading: row.grading,
    status,
    reviewedAt: row.reviewed_at,
    publishedAt: row.published_at,
    category: rawCategory ? mapCategory(rawCategory) : null,
    source: rawSource ? mapSource(rawSource) : null,
    reviewer: rawReviewer ? mapReviewer(rawReviewer) : null,
    english,
  };
}

const DUA_SELECT_FIELDS = `
  id,
  slug,
  arabic_text,
  transliteration,
  reference_number,
  grading,
  status,
  reviewed_at,
  published_at,
  categories ( id, slug, name, description, sort_order, is_published ),
  sources ( id, book_name, author, notes ),
  reviewers ( id, full_name, credentials, is_active ),
  dua_translations ( id, language_code, title, translation, virtue_or_context, is_reviewed )
`;

export function getTodayDateIsoInSriLanka(now: Date = new Date()): string {
  const { year, month, day } = getCalendarDateInTimeZone(
    now,
    SRI_LANKA_TIME_ZONE
  );
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Fetches published categories, published du'as, and today's Du'a of the day.
 * Public visitors only ever receive published records (enforced by both RLS and query filters).
 */
export async function getPublicDuasPageData(options: {
  categorySlug?: string;
  query?: string;
  locale?: Locale;
}): Promise<PublicDuasResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      configured: false,
      error: null,
      categories: [],
      duas: [],
      duaOfTheDay: null,
      duaOfTheDayIsScheduled: false,
    };
  }

  const todayIso = getTodayDateIsoInSriLanka();

  const [categoriesRes, duasRes, dailyRes] = await Promise.all([
    supabase
      .from('categories')
      .select('id, slug, name, description, sort_order, is_published')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase
      .from('duas')
      .select(DUA_SELECT_FIELDS)
      .eq('status', 'published')
      .order('published_at', { ascending: false }),
    supabase
      .from('daily_content')
      .select('dua_id')
      .eq('content_type', 'dua')
      .eq('content_date', todayIso)
      .eq('status', 'published')
      .maybeSingle(),
  ]);

  if (categoriesRes.error || duasRes.error) {
    return {
      configured: true,
      error: 'Could not load du\'as right now. Please try again shortly.',
      categories: [],
      duas: [],
      duaOfTheDay: null,
      duaOfTheDayIsScheduled: false,
    };
  }

  const categories = (categoriesRes.data ?? []).map((row) =>
    mapCategory(row as RawCategoryRow)
  );
  const allPublishedDuas = (duasRes.data ?? []).map((row) =>
    mapDuaRow(row as unknown as RawDuaRow, options.locale ?? 'en')
  );

  const scheduledDuaId = dailyRes.data?.dua_id ?? null;
  const scheduledDua = scheduledDuaId
    ? (allPublishedDuas.find((item) => item.id === scheduledDuaId) ?? null)
    : null;

  const { dua: duaOfTheDay, isScheduled: duaOfTheDayIsScheduled } =
    pickDuaOfTheDay(scheduledDua, allPublishedDuas, todayIso);

  const filteredDuas = filterDuas(allPublishedDuas, options);

  return {
    configured: true,
    error: null,
    categories,
    duas: filteredDuas,
    duaOfTheDay,
    duaOfTheDayIsScheduled,
  };
}

/**
 * Fetches a single published du'a by slug. Returns null for drafts or missing rows.
 */
export async function getPublicDuaBySlug(
  slug: string,
  locale: Locale = 'en'
): Promise<{
  configured: boolean;
  error: string | null;
  dua: DuaRecord | null;
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { configured: false, error: null, dua: null };
  }

  const { data, error } = await supabase
    .from('duas')
    .select(DUA_SELECT_FIELDS)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) {
    return {
      configured: true,
      error: 'Could not load this du\'a right now. Please try again shortly.',
      dua: null,
    };
  }

  return {
    configured: true,
    error: null,
    dua: data ? mapDuaRow(data as unknown as RawDuaRow, locale) : null,
  };
}

/**
 * Fetches all editorial records for the protected /admin workspace.
 * Caller must already verify admin status via getAdminAuth().
 */
export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      configured: false,
      error: null,
      categories: [],
      sources: [],
      reviewers: [],
      duas: [],
      dailySchedule: [],
    };
  }

  const [categoriesRes, sourcesRes, reviewersRes, duasRes, dailyRes] =
    await Promise.all([
      supabase
        .from('categories')
        .select('id, slug, name, description, sort_order, is_published')
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
      supabase
        .from('sources')
        .select('id, book_name, author, notes')
        .order('book_name', { ascending: true }),
      supabase
        .from('reviewers')
        .select('id, full_name, credentials, is_active')
        .order('full_name', { ascending: true }),
      supabase
        .from('duas')
        .select(DUA_SELECT_FIELDS)
        .order('updated_at', { ascending: false }),
      supabase
        .from('daily_content')
        .select('id, content_date, dua_id, status')
        .eq('content_type', 'dua')
        .order('content_date', { ascending: false })
        .limit(14),
    ]);

  if (
    categoriesRes.error ||
    sourcesRes.error ||
    reviewersRes.error ||
    duasRes.error ||
    dailyRes.error
  ) {
    return {
      configured: true,
      error:
        'Could not load admin data. Make sure the Stage 4 SQL migrations have been applied in Supabase.',
      categories: [],
      sources: [],
      reviewers: [],
      duas: [],
      dailySchedule: [],
    };
  }

  const categories = (categoriesRes.data ?? []).map((row) =>
    mapCategory(row as RawCategoryRow)
  );
  const sources = (sourcesRes.data ?? []).map((row) =>
    mapSource(row as RawSourceRow)
  );
  const reviewers = (reviewersRes.data ?? []).map((row) =>
    mapReviewer(row as RawReviewerRow)
  );
  const duas = (duasRes.data ?? []).map((row) =>
    mapDuaRow(row as unknown as RawDuaRow)
  );

  const duaById = new Map(duas.map((item) => [item.id, item]));
  const dailySchedule: DailyDuaSchedule[] = (dailyRes.data ?? [])
    .filter((row): row is { id: string; content_date: string; dua_id: string; status: string } =>
      Boolean(row.dua_id)
    )
    .map((row) => {
      const linked = duaById.get(row.dua_id);
      return {
        id: row.id,
        contentDate: row.content_date,
        duaId: row.dua_id,
        status: row.status === 'published' ? 'published' : 'draft',
        duaTitle: linked?.english?.title ?? linked?.slug ?? 'Unknown du\'a',
        duaSlug: linked?.slug ?? '',
      };
    });

  return {
    configured: true,
    error: null,
    categories,
    sources,
    reviewers,
    duas,
    dailySchedule,
  };
}
