import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  filterDuas,
  NEEDS_SOURCE_MARKER,
  pickDuaOfTheDay,
  sanitizeSearchQuery,
  slugify,
  validateCategoryInput,
  validateDailyDuaInput,
  validateDuaInput,
  validateReviewerInput,
  validateSourceInput,
} from './dua-validation';
import { DuaRecord } from './duas';
import { PLACEHOLDER_SLUGS } from './site';

const VALID_UUID_1 = '11111111-1111-4111-8111-111111111111';
const VALID_UUID_2 = '22222222-2222-4222-8222-222222222222';
const VALID_UUID_3 = '33333333-3333-4333-8333-333333333333';

function makeSampleRecord(overrides: Partial<DuaRecord> = {}): DuaRecord {
  return {
    id: VALID_UUID_1,
    slug: 'sample-entry',
    arabicText: 'SAMPLE_ARABIC_PLACEHOLDER',
    transliteration: 'sample transliteration',
    referenceNumber: 'Ref 101',
    grading: 'Verified',
    status: 'published',
    reviewedAt: '2026-12-24T00:00:00Z',
    publishedAt: '2026-12-24T00:00:00Z',
    category: {
      id: VALID_UUID_1,
      slug: 'morning',
      name: 'Morning',
      description: null,
      sortOrder: 1,
      isPublished: true,
    },
    source: {
      id: VALID_UUID_2,
      bookName: 'Sample Source Book',
      author: null,
      notes: null,
    },
    reviewer: {
      id: VALID_UUID_3,
      fullName: 'Reviewer Name',
      credentials: 'Reviewer',
      isActive: true,
    },
    english: {
      id: VALID_UUID_1,
      languageCode: 'en',
      title: 'Sample Test Record',
      translation: 'Sample English text for unit testing.',
      virtueOrContext: null,
      isReviewed: true,
    },
    ...overrides,
  };
}

describe('Du\'a server-side validation and publish guard', () => {
  it('refuses publishing without a source book', () => {
    const result = validateDuaInput({
      title: 'Test entry',
      arabicText: 'SAMPLE',
      translation: 'Sample translation',
      sourceId: '',
      reviewerId: VALID_UUID_3,
      referenceNumber: '123',
      grading: 'Sahih',
      status: 'published',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.toLowerCase()).toContain('source');
    }
  });

  it('refuses publishing without a reviewer', () => {
    const result = validateDuaInput({
      title: 'Test entry',
      arabicText: 'SAMPLE',
      translation: 'Sample translation',
      sourceId: VALID_UUID_2,
      reviewerId: '',
      referenceNumber: '123',
      grading: 'Sahih',
      status: 'published',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.toLowerCase()).toContain('reviewer');
    }
  });

  it('refuses publishing when reference or grading is [NEEDS SOURCE]', () => {
    const noRef = validateDuaInput({
      title: 'Test entry',
      arabicText: 'SAMPLE',
      translation: 'Sample translation',
      sourceId: VALID_UUID_2,
      reviewerId: VALID_UUID_3,
      referenceNumber: NEEDS_SOURCE_MARKER,
      grading: 'Sahih',
      status: 'published',
    });
    expect(noRef.ok).toBe(false);

    const noGrading = validateDuaInput({
      title: 'Test entry',
      arabicText: 'SAMPLE',
      translation: 'Sample translation',
      sourceId: VALID_UUID_2,
      reviewerId: VALID_UUID_3,
      referenceNumber: '123',
      grading: NEEDS_SOURCE_MARKER,
      status: 'published',
    });
    expect(noGrading.ok).toBe(false);
  });

  it('saves missing source fields as [NEEDS SOURCE] when status is draft', () => {
    const result = validateDuaInput({
      title: 'Draft item',
      arabicText: 'SAMPLE',
      translation: 'Draft translation',
      status: 'draft',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.slug).toBe('draft-item');
      expect(result.data.referenceNumber).toBe(NEEDS_SOURCE_MARKER);
      expect(result.data.grading).toBe(NEEDS_SOURCE_MARKER);
      expect(result.data.status).toBe('draft');
    }
  });

  it('allows publishing only when source, reviewer, reference, and grading are present', () => {
    const result = validateDuaInput({
      title: 'Verified item',
      arabicText: 'SAMPLE',
      translation: 'Verified translation',
      sourceId: VALID_UUID_2,
      reviewerId: VALID_UUID_3,
      referenceNumber: 'Book 1, #42',
      grading: 'Sahih',
      status: 'published',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.status).toBe('published');
    }
  });

  it('validates category, source, reviewer, and daily schedule inputs', () => {
    expect(slugify("Morning & Evening Du'as")).toBe('morning-evening-duas');
    expect(validateCategoryInput({ name: 'Travel' }).ok).toBe(true);
    expect(validateCategoryInput({ name: 'A' }).ok).toBe(false);
    expect(validateSourceInput({ bookName: 'Sample Book' }).ok).toBe(true);
    expect(validateReviewerInput({ fullName: 'Sample Reviewer' }).ok).toBe(true);
    expect(
      validateDailyDuaInput({
        contentDate: '2026-12-24',
        duaId: VALID_UUID_1,
        status: 'published',
      }).ok
    ).toBe(true);
    expect(
      validateDailyDuaInput({
        contentDate: '24/12/2026',
        duaId: VALID_UUID_1,
        status: 'published',
      }).ok
    ).toBe(false);
  });
});

describe('Search, filtering, and Du\'a of the day', () => {
  it('sanitizes search input and filters by category and search text', () => {
    expect(sanitizeSearchQuery('   hello\u0000   world   ')).toBe('hello world');

    const a = makeSampleRecord({ id: VALID_UUID_1, slug: 'alpha' });
    const b = makeSampleRecord({
      id: VALID_UUID_2,
      slug: 'beta',
      category: {
        id: VALID_UUID_2,
        slug: 'travel',
        name: 'Travel',
        description: null,
        sortOrder: 2,
        isPublished: true,
      },
      english: {
        id: VALID_UUID_2,
        languageCode: 'en',
        title: 'Journey entry',
        translation: 'Testing travel keyword.',
        virtueOrContext: null,
        isReviewed: true,
      },
    });

    expect(filterDuas([a, b], { categorySlug: 'travel' })).toHaveLength(1);
    expect(filterDuas([a, b], { query: 'journey' })[0].slug).toBe('beta');
    expect(filterDuas([a, b], { query: 'nonexistent' })).toHaveLength(0);
  });

  it('prefers scheduled Du\'a of the day and falls back deterministically among published items', () => {
    const first = makeSampleRecord({ id: VALID_UUID_1, slug: 'first' });
    const second = makeSampleRecord({ id: VALID_UUID_2, slug: 'second' });

    const scheduled = pickDuaOfTheDay(second, [first, second], '2026-12-24');
    expect(scheduled.dua?.slug).toBe('second');
    expect(scheduled.isScheduled).toBe(true);

    const fallback1 = pickDuaOfTheDay(null, [first, second], '2026-12-24');
    const fallback2 = pickDuaOfTheDay(null, [first, second], '2026-12-24');
    expect(fallback1.dua?.slug).toBe(fallback2.dua?.slug);
    expect(fallback1.isScheduled).toBe(false);

    expect(pickDuaOfTheDay(null, [], '2026-12-24').dua).toBeNull();
  });
});

describe('SQL migrations and route hygiene', () => {
  it('defines all 7 required tables, enables RLS on all 7, and enforces publish rules in SQL', () => {
    const schemaSql = fs.readFileSync(
      path.join(
        process.cwd(),
        'supabase',
        'migrations',
        '202612240001_stage4_duas_schema.sql'
      ),
      'utf8'
    );
    const rlsSql = fs.readFileSync(
      path.join(
        process.cwd(),
        'supabase',
        'migrations',
        '202612240002_stage4_rls_policies.sql'
      ),
      'utf8'
    );

    const requiredTables = [
      'profiles',
      'categories',
      'sources',
      'reviewers',
      'duas',
      'dua_translations',
      'daily_content',
    ];

    for (const table of requiredTables) {
      expect(schemaSql).toContain(`create table if not exists public.${table}`);
      expect(rlsSql).toContain(
        `alter table public.${table} enable row level security;`
      );
    }

    expect(schemaSql).toContain('duas_publish_requires_source_and_reviewer');
    expect(schemaSql).toContain('enforce_dua_publish_rules');
    expect(rlsSql).toContain("status = 'published'");
    expect(rlsSql).toContain('public.is_admin()');
  });

  it('removes duas from dynamic placeholder slugs', () => {
    expect(PLACEHOLDER_SLUGS).not.toContain('duas');
  });
});
