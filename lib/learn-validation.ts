import {
  isValidDuaStatus,
  isValidUuid,
  NEEDS_SOURCE_MARKER,
  sanitizeSearchQuery,
  slugify,
  ValidationResult,
} from './dua-validation';
import { DuaStatus } from './duas';
import {
  isValidLearnSection,
  LEARN_SECTIONS,
  LearnItemRecord,
  LearnSectionSlug,
} from './learn';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface ValidatedLearnItemInput {
  id: string | null;
  section: LearnSectionSlug;
  slug: string;
  sortOrder: number;
  title: string;
  summary: string;
  body: string;
  arabicText: string | null;
  transliteration: string;
  sourceId: string | null;
  referenceNumber: string;
  grading: string;
  reviewerId: string | null;
  status: DuaStatus;
}

/**
 * Enforces the same publication rules as Du'as:
 * - Source book, reference number (not [NEEDS SOURCE]), and reviewer are mandatory to publish.
 * - Hadith additionally requires a verified grading and Arabic text.
 * - 99 Names additionally requires Arabic text.
 */
export function checkLearnItemPublishEligibility(input: {
  section: LearnSectionSlug;
  sourceId: string | null;
  reviewerId: string | null;
  referenceNumber: string;
  grading: string;
  arabicText: string | null;
  title: string;
  body: string;
}): string | null {
  const sectionMeta = LEARN_SECTIONS[input.section];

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

  if (sectionMeta.requiresGradingToPublish) {
    const grading = input.grading.trim();
    if (!grading || grading.toUpperCase() === NEEDS_SOURCE_MARKER) {
      return 'Cannot publish a hadith without a verified grading (cannot be [NEEDS SOURCE]).';
    }
  }

  if (sectionMeta.requiresArabicToPublish && !input.arabicText?.trim()) {
    return `Cannot publish in ${sectionMeta.shortLabel} without Arabic text.`;
  }

  if (!input.title.trim() || !input.body.trim()) {
    return 'Cannot publish without an English title and body text.';
  }

  return null;
}

export function validateLearnItemInput(raw: {
  id?: string;
  section: string;
  slug?: string;
  sortOrder?: string | number;
  title: string;
  summary?: string;
  body: string;
  arabicText?: string;
  transliteration?: string;
  sourceId?: string;
  referenceNumber?: string;
  grading?: string;
  reviewerId?: string;
  status: string;
}): ValidationResult<ValidatedLearnItemInput> {
  const id = raw.id?.trim() || null;
  if (id && !isValidUuid(id)) {
    return { ok: false, error: 'Invalid item ID.' };
  }

  if (!isValidLearnSection(raw.section)) {
    return { ok: false, error: 'Please choose a valid Learn section.' };
  }
  const section = raw.section;

  const title = raw.title.trim();
  if (title.length < 2 || title.length > 160) {
    return { ok: false, error: 'Title must be between 2 and 160 characters.' };
  }

  const slug = raw.slug?.trim() ? slugify(raw.slug) : slugify(title);
  if (!SLUG_PATTERN.test(slug)) {
    return {
      ok: false,
      error: 'Slug must use lowercase letters, numbers, and hyphens only.',
    };
  }

  const summary = (raw.summary ?? '').trim();
  if (summary.length > 400) {
    return { ok: false, error: 'Summary must be 400 characters or fewer.' };
  }

  const body = raw.body.trim();
  if (!body || body.length > 20000) {
    return { ok: false, error: 'Body text is required (max 20,000 characters).' };
  }

  const arabicText = raw.arabicText?.trim() || null;
  if (arabicText && arabicText.length > 6000) {
    return { ok: false, error: 'Arabic text must be 6,000 characters or fewer.' };
  }

  const transliteration = (raw.transliteration ?? '').trim();
  if (transliteration.length > 6000) {
    return { ok: false, error: 'Transliteration must be 6,000 characters or fewer.' };
  }

  const sortOrderNum = Number(raw.sortOrder ?? 0);
  const sortOrder =
    Number.isFinite(sortOrderNum) && sortOrderNum >= 0 && sortOrderNum <= 9999
      ? Math.floor(sortOrderNum)
      : 0;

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

  const referenceNumber = raw.referenceNumber?.trim() || NEEDS_SOURCE_MARKER;
  const grading = raw.grading?.trim() || NEEDS_SOURCE_MARKER;

  if (referenceNumber.length > 200) {
    return { ok: false, error: 'Reference number must be 200 characters or fewer.' };
  }
  if (grading.length > 120) {
    return { ok: false, error: 'Grading must be 120 characters or fewer.' };
  }

  if (raw.status === 'published') {
    const publishError = checkLearnItemPublishEligibility({
      section,
      sourceId,
      reviewerId,
      referenceNumber,
      grading,
      arabicText,
      title,
      body,
    });
    if (publishError) {
      return { ok: false, error: publishError };
    }
  }

  return {
    ok: true,
    data: {
      id,
      section,
      slug,
      sortOrder,
      title,
      summary,
      body,
      arabicText,
      transliteration,
      sourceId,
      referenceNumber,
      grading,
      reviewerId,
      status: raw.status,
    },
  };
}

export function filterLearnItems(
  items: readonly LearnItemRecord[],
  rawQuery?: string
): LearnItemRecord[] {
  const query = sanitizeSearchQuery(rawQuery).toLowerCase();
  if (!query) {
    return [...items];
  }

  return items.filter((item) => {
    const haystack = [
      item.english?.title ?? '',
      item.english?.summary ?? '',
      item.english?.body ?? '',
      item.transliteration,
      item.arabicText ?? '',
      item.source?.bookName ?? '',
      item.referenceNumber,
      item.grading,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}
