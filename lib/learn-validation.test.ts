import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { NEEDS_SOURCE_MARKER } from './dua-validation';
import { LEARN_SECTION_LIST, LearnItemRecord } from './learn';
import { filterLearnItems, validateLearnItemInput } from './learn-validation';
import { LEARN_NAV_ITEMS, PLACEHOLDER_SLUGS } from './site';

const UUID_SOURCE = '22222222-2222-4222-8222-222222222222';
const UUID_REVIEWER = '33333333-3333-4333-8333-333333333333';

describe('Learn content validation and publish guard', () => {
  it('refuses publishing without a source or reviewer in every section', () => {
    for (const sec of LEARN_SECTION_LIST) {
      const noSource = validateLearnItemInput({
        section: sec.slug,
        title: 'Test entry',
        body: 'Test body content.',
        arabicText: 'SAMPLE_ARABIC',
        sourceId: '',
        reviewerId: UUID_REVIEWER,
        referenceNumber: 'Ref 1',
        grading: 'Sahih',
        status: 'published',
      });
      expect(noSource.ok).toBe(false);

      const noReviewer = validateLearnItemInput({
        section: sec.slug,
        title: 'Test entry',
        body: 'Test body content.',
        arabicText: 'SAMPLE_ARABIC',
        sourceId: UUID_SOURCE,
        reviewerId: '',
        referenceNumber: 'Ref 1',
        grading: 'Sahih',
        status: 'published',
      });
      expect(noReviewer.ok).toBe(false);
    }
  });

  it('requires grading and Arabic text to publish a hadith', () => {
    const noGrading = validateLearnItemInput({
      section: 'hadith',
      title: 'Sample Hadith Entry',
      body: 'Sample translation text.',
      arabicText: 'SAMPLE_ARABIC',
      sourceId: UUID_SOURCE,
      reviewerId: UUID_REVIEWER,
      referenceNumber: 'Book 1, #1',
      grading: NEEDS_SOURCE_MARKER,
      status: 'published',
    });
    expect(noGrading.ok).toBe(false);

    const noArabic = validateLearnItemInput({
      section: 'hadith',
      title: 'Sample Hadith Entry',
      body: 'Sample translation text.',
      arabicText: '',
      sourceId: UUID_SOURCE,
      reviewerId: UUID_REVIEWER,
      referenceNumber: 'Book 1, #1',
      grading: 'Sahih',
      status: 'published',
    });
    expect(noArabic.ok).toBe(false);

    const validHadith = validateLearnItemInput({
      section: 'hadith',
      title: 'Sample Hadith Entry',
      body: 'Sample translation text.',
      arabicText: 'SAMPLE_ARABIC',
      sourceId: UUID_SOURCE,
      reviewerId: UUID_REVIEWER,
      referenceNumber: 'Book 1, #1',
      grading: 'Sahih',
      status: 'published',
    });
    expect(validHadith.ok).toBe(true);
  });

  it('requires Arabic text to publish in 99-names but allows prose-only guides in new-to-islam', () => {
    const nameWithoutArabic = validateLearnItemInput({
      section: '99-names',
      title: 'Sample Name',
      body: 'Sample meaning.',
      arabicText: '',
      sourceId: UUID_SOURCE,
      reviewerId: UUID_REVIEWER,
      referenceNumber: 'Ref 1',
      status: 'published',
    });
    expect(nameWithoutArabic.ok).toBe(false);

    const guideWithoutArabic = validateLearnItemInput({
      section: 'new-to-islam',
      title: 'Getting Started Guide',
      body: 'Sample reviewed beginner guide text.',
      arabicText: '',
      sourceId: UUID_SOURCE,
      reviewerId: UUID_REVIEWER,
      referenceNumber: 'Verified Reference',
      status: 'published',
    });
    expect(guideWithoutArabic.ok).toBe(true);
  });

  it('marks missing source fields as [NEEDS SOURCE] when saved as draft', () => {
    const draft = validateLearnItemInput({
      section: 'prophet-stories',
      title: 'Draft Story',
      body: 'Draft text awaiting verification.',
      status: 'draft',
    });

    expect(draft.ok).toBe(true);
    if (draft.ok) {
      expect(draft.data.referenceNumber).toBe(NEEDS_SOURCE_MARKER);
      expect(draft.data.grading).toBe(NEEDS_SOURCE_MARKER);
      expect(draft.data.status).toBe('draft');
    }
  });

  it('filters Learn entries by search query cleanly', () => {
    const sample: LearnItemRecord = {
      id: UUID_SOURCE,
      section: 'new-to-islam',
      slug: 'first-steps',
      sortOrder: 1,
      arabicText: null,
      transliteration: '',
      referenceNumber: 'Ref 1',
      grading: NEEDS_SOURCE_MARKER,
      status: 'published',
      reviewedAt: null,
      publishedAt: null,
      source: { id: UUID_SOURCE, bookName: 'Primer', author: null, notes: null },
      reviewer: {
        id: UUID_REVIEWER,
        fullName: 'Reviewer',
        credentials: null,
        isActive: true,
      },
      english: {
        id: UUID_SOURCE,
        languageCode: 'en',
        title: 'First Steps Guide',
        summary: 'Overview for beginners',
        body: 'Detailed introduction.',
        isReviewed: true,
      },
    };

    expect(filterLearnItems([sample], 'beginners')).toHaveLength(1);
    expect(filterLearnItems([sample], 'unrelated')).toHaveLength(0);
  });
});

describe('Stage 6 SQL migration and routes', () => {
  it('enables RLS and enforces source/reviewer publish rules in SQL', () => {
    const sql = fs.readFileSync(
      path.join(
        process.cwd(),
        'supabase',
        'migrations',
        '202612240003_stage6_learn_schema.sql'
      ),
      'utf8'
    );

    expect(sql).toContain('create table if not exists public.learn_items');
    expect(sql).toContain(
      'create table if not exists public.learn_item_translations'
    );
    expect(sql).toContain('alter table public.learn_items enable row level security;');
    expect(sql).toContain(
      'alter table public.learn_item_translations enable row level security;'
    );
    expect(sql).toContain('learn_items_publish_requires_source_and_reviewer');
    expect(sql).toContain('enforce_learn_item_publish_rules');
  });

  it('removes all 4 Learn sections from dynamic placeholder slugs while keeping them in navbar', () => {
    for (const sec of LEARN_SECTION_LIST) {
      expect(PLACEHOLDER_SLUGS).not.toContain(sec.slug);
      expect(LEARN_NAV_ITEMS.some((item) => item.href === `/${sec.slug}`)).toBe(
        true
      );
    }
  });
});
