import { DuaRecord, DuaStatus } from './duas';

export const NEEDS_SOURCE_MARKER = '[NEEDS SOURCE]';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface ValidatedCategoryInput {
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
}

export interface ValidatedSourceInput {
  bookName: string;
  author: string | null;
  notes: string | null;
}

export interface ValidatedReviewerInput {
  fullName: string;
  credentials: string | null;
}

export interface ValidatedDuaInput {
  id: string | null;
  slug: string;
  categoryId: string | null;
  title: string;
  arabicText: string;
  transliteration: string;
  translation: string;
  virtueOrContext: string | null;
  sourceId: string | null;
  referenceNumber: string;
  grading: string;
  reviewerId: string | null;
  status: DuaStatus;
}

export interface ValidatedDailyDuaInput {
  contentDate: string;
  duaId: string;
  status: 'draft' | 'published';
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function isValidUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function isValidDuaStatus(value: string): value is DuaStatus {
  return value === 'draft' || value === 'reviewed' || value === 'published';
}

/**
 * Checks whether a du'a satisfies the mandatory publication rules:
 * must have a verified source, reference number, grading, reviewer, Arabic text,
 * and English title + translation.
 */
export function checkDuaPublishEligibility(input: {
  sourceId: string | null;
  reviewerId: string | null;
  referenceNumber: string;
  grading: string;
  arabicText: string;
  title: string;
  translation: string;
}): string | null {
  if (!input.sourceId) {
    return 'Cannot publish without a source book. Keep as draft until a source is selected.';
  }
  if (!input.reviewerId) {
    return 'Cannot publish without a reviewer. Assign a reviewer first.';
  }
  const ref = input.referenceNumber.trim();
  if (!ref || ref.toUpperCase() === NEEDS_SOURCE_MARKER) {
    return 'Cannot publish without a real reference number (cannot be [NEEDS SOURCE]).';
  }
  const grading = input.grading.trim();
  if (!grading || grading.toUpperCase() === NEEDS_SOURCE_MARKER) {
    return 'Cannot publish without a grading (cannot be [NEEDS SOURCE]).';
  }
  if (!input.arabicText.trim()) {
    return 'Cannot publish without Arabic text.';
  }
  if (!input.title.trim() || !input.translation.trim()) {
    return 'Cannot publish without an English title and translation.';
  }
  return null;
}

export function validateCategoryInput(raw: {
  name: string;
  slug?: string;
  description?: string;
  sortOrder?: string | number;
}): ValidationResult<ValidatedCategoryInput> {
  const name = raw.name.trim();
  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: 'Category name must be between 2 and 80 characters.' };
  }

  const slug = raw.slug?.trim() ? slugify(raw.slug) : slugify(name);
  if (!SLUG_PATTERN.test(slug)) {
    return {
      ok: false,
      error: 'Category slug must use lowercase letters, numbers, and hyphens only.',
    };
  }

  const description = raw.description?.trim() || null;
  if (description && description.length > 300) {
    return { ok: false, error: 'Category description must be 300 characters or fewer.' };
  }

  const sortOrderNum = Number(raw.sortOrder ?? 0);
  const sortOrder =
    Number.isFinite(sortOrderNum) && sortOrderNum >= 0 && sortOrderNum <= 9999
      ? Math.floor(sortOrderNum)
      : 0;

  return { ok: true, data: { name, slug, description, sortOrder } };
}

export function validateSourceInput(raw: {
  bookName: string;
  author?: string;
  notes?: string;
}): ValidationResult<ValidatedSourceInput> {
  const bookName = raw.bookName.trim();
  if (bookName.length < 2 || bookName.length > 140) {
    return { ok: false, error: 'Source book name must be between 2 and 140 characters.' };
  }

  const author = raw.author?.trim() || null;
  if (author && author.length > 140) {
    return { ok: false, error: 'Author name must be 140 characters or fewer.' };
  }

  const notes = raw.notes?.trim() || null;
  if (notes && notes.length > 400) {
    return { ok: false, error: 'Source notes must be 400 characters or fewer.' };
  }

  return { ok: true, data: { bookName, author, notes } };
}

export function validateReviewerInput(raw: {
  fullName: string;
  credentials?: string;
}): ValidationResult<ValidatedReviewerInput> {
  const fullName = raw.fullName.trim();
  if (fullName.length < 2 || fullName.length > 120) {
    return { ok: false, error: 'Reviewer name must be between 2 and 120 characters.' };
  }

  const credentials = raw.credentials?.trim() || null;
  if (credentials && credentials.length > 240) {
    return { ok: false, error: 'Reviewer credentials must be 240 characters or fewer.' };
  }

  return { ok: true, data: { fullName, credentials } };
}

export function validateDuaInput(raw: {
  id?: string;
  slug?: string;
  categoryId?: string;
  title: string;
  arabicText: string;
  transliteration?: string;
  translation: string;
  virtueOrContext?: string;
  sourceId?: string;
  referenceNumber?: string;
  grading?: string;
  reviewerId?: string;
  status: string;
}): ValidationResult<ValidatedDuaInput> {
  const id = raw.id?.trim() || null;
  if (id && !isValidUuid(id)) {
    return { ok: false, error: 'Invalid du\'a ID.' };
  }

  const title = raw.title.trim();
  if (title.length < 2 || title.length > 140) {
    return { ok: false, error: 'English title must be between 2 and 140 characters.' };
  }

  const slug = raw.slug?.trim() ? slugify(raw.slug) : slugify(title);
  if (!SLUG_PATTERN.test(slug)) {
    return {
      ok: false,
      error: 'Slug must contain lowercase letters, numbers, and hyphens only.',
    };
  }

  const arabicText = raw.arabicText.trim();
  if (!arabicText || arabicText.length > 4000) {
    return { ok: false, error: 'Arabic text is required (max 4000 characters).' };
  }

  const transliteration = (raw.transliteration ?? '').trim();
  if (transliteration.length > 4000) {
    return { ok: false, error: 'Transliteration must be 4000 characters or fewer.' };
  }

  const translation = raw.translation.trim();
  if (!translation || translation.length > 4000) {
    return { ok: false, error: 'English translation is required (max 4000 characters).' };
  }

  const virtueOrContext = raw.virtueOrContext?.trim() || null;
  if (virtueOrContext && virtueOrContext.length > 2000) {
    return { ok: false, error: 'Context note must be 2000 characters or fewer.' };
  }

  const categoryId = raw.categoryId?.trim() || null;
  if (categoryId && !isValidUuid(categoryId)) {
    return { ok: false, error: 'Invalid category selection.' };
  }

  const sourceId = raw.sourceId?.trim() || null;
  if (sourceId && !isValidUuid(sourceId)) {
    return { ok: false, error: 'Invalid source selection.' };
  }

  const reviewerId = raw.reviewerId?.trim() || null;
  if (reviewerId && !isValidUuid(reviewerId)) {
    return { ok: false, error: 'Invalid reviewer selection.' };
  }

  if (!isValidDuaStatus(raw.status)) {
    return { ok: false, error: 'Status must be draft, reviewed, or published.' };
  }

  // Per Religious Content Rules: if a source is missing, mark [NEEDS SOURCE] and keep as draft.
  const referenceNumber = raw.referenceNumber?.trim() || NEEDS_SOURCE_MARKER;
  const grading = raw.grading?.trim() || NEEDS_SOURCE_MARKER;

  if (referenceNumber.length > 160) {
    return { ok: false, error: 'Reference number must be 160 characters or fewer.' };
  }
  if (grading.length > 120) {
    return { ok: false, error: 'Grading must be 120 characters or fewer.' };
  }

  if (raw.status === 'published') {
    const publishError = checkDuaPublishEligibility({
      sourceId,
      reviewerId,
      referenceNumber,
      grading,
      arabicText,
      title,
      translation,
    });
    if (publishError) {
      return { ok: false, error: publishError };
    }
  }

  return {
    ok: true,
    data: {
      id,
      slug,
      categoryId,
      title,
      arabicText,
      transliteration,
      translation,
      virtueOrContext,
      sourceId,
      referenceNumber,
      grading,
      reviewerId,
      status: raw.status,
    },
  };
}

export function validateDailyDuaInput(raw: {
  contentDate: string;
  duaId: string;
  status: string;
}): ValidationResult<ValidatedDailyDuaInput> {
  const contentDate = raw.contentDate.trim();
  if (!ISO_DATE_PATTERN.test(contentDate)) {
    return { ok: false, error: 'Date must be in YYYY-MM-DD format.' };
  }

  const duaId = raw.duaId.trim();
  if (!isValidUuid(duaId)) {
    return { ok: false, error: 'Please select a published du\'a.' };
  }

  if (raw.status !== 'draft' && raw.status !== 'published') {
    return { ok: false, error: 'Schedule status must be draft or published.' };
  }

  return { ok: true, data: { contentDate, duaId, status: raw.status } };
}

/**
 * Cleans a public search term before filtering.
 */
export function sanitizeSearchQuery(raw: string | undefined): string {
  if (!raw) {
    return '';
  }
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

/**
 * Pure filter for published du'as by category slug and search term.
 */
export function filterDuas(
  duas: readonly DuaRecord[],
  options: { categorySlug?: string; query?: string }
): DuaRecord[] {
  const categorySlug = options.categorySlug?.trim().toLowerCase() ?? '';
  const query = sanitizeSearchQuery(options.query).toLowerCase();

  return duas.filter((dua) => {
    if (categorySlug && dua.category?.slug !== categorySlug) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      dua.english?.title ?? '',
      dua.english?.translation ?? '',
      dua.english?.virtueOrContext ?? '',
      dua.transliteration,
      dua.arabicText,
      dua.source?.bookName ?? '',
      dua.referenceNumber,
      dua.category?.name ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}

/**
 * Picks today's "Du'a of the day":
 * 1. Uses the published daily_content entry scheduled for today if present.
 * 2. Otherwise deterministically rotates across published du'as using the date string.
 * 3. Returns null if no published du'as exist yet.
 */
export function pickDuaOfTheDay(
  scheduledDua: DuaRecord | null,
  publishedDuas: readonly DuaRecord[],
  dateIso: string
): { dua: DuaRecord | null; isScheduled: boolean } {
  if (scheduledDua && scheduledDua.status === 'published') {
    return { dua: scheduledDua, isScheduled: true };
  }

  const eligible = publishedDuas.filter((dua) => dua.status === 'published');
  if (eligible.length === 0) {
    return { dua: null, isScheduled: false };
  }

  let hash = 0;
  for (let i = 0; i < dateIso.length; i += 1) {
    hash = (hash * 31 + dateIso.charCodeAt(i)) >>> 0;
  }

  return {
    dua: eligible[hash % eligible.length],
    isScheduled: false,
  };
}
