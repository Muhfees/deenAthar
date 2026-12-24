import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { NEEDS_SOURCE_MARKER } from '@/lib/dua-validation';
import { getRequestLocale } from '@/lib/i18n/server';
import {
  LEARN_SECTIONS,
  LearnSectionSlug,
  SCHOLARLY_DISCLAIMER,
} from '@/lib/learn';
import { getPublicLearnItemBySlug } from '@/lib/learn-queries';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

interface LearnDetailViewProps {
  section: LearnSectionSlug;
  slug: string;
}

export async function LearnDetailView({ section, slug }: LearnDetailViewProps) {
  const meta = LEARN_SECTIONS[section];
  const { locale, href } = await getRequestLocale();
  const { configured, error, item } = await getPublicLearnItemBySlug(
    section,
    slug,
    locale
  );

  if (!configured) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card dua-empty-card">
            <h1 className="page-title">{meta.title} not connected</h1>
            <p className="muted-note">
              Configure Supabase in <code>.env.local</code> to load published{' '}
              {meta.shortLabel} entries.
            </p>
            <Link href={`/${meta.slug}`} className="btn btn-secondary">
              Back to {meta.shortLabel}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card dua-empty-card" role="alert">
            <h1 className="page-title">Unable to load entry</h1>
            <p className="muted-note">{error}</p>
            <Link href={`/${meta.slug}`} className="btn btn-secondary">
              Back to {meta.shortLabel}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!item) {
    notFound();
  }

  const title = item.english?.title ?? item.slug;
  const sourceBook = item.source?.bookName ?? NEEDS_SOURCE_MARKER;
  const showGrading =
    section === 'hadith' ||
    (item.grading.trim().length > 0 &&
      item.grading.trim().toUpperCase() !== NEEDS_SOURCE_MARKER);

  return (
    <section className="page-section">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: meta.title, path: `/${meta.slug}` },
          { name: title, path: `/${meta.slug}/${item.slug}` },
        ])}
      />

      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <Link href={href(`/${meta.slug}`)} className="breadcrumb-link">
            &larr; All {meta.shortLabel}
          </Link>
          {item.sortOrder > 0 && (
            <span className="badge">
              {meta.shortLabel} #{item.sortOrder}
            </span>
          )}
        </nav>

        <article className="card dua-detail-card">
          <h1 className="page-title">{title}</h1>

          {item.arabicText && (
            <div className="dua-arabic-box">
              <p className="dua-arabic-detail" lang="ar" dir="rtl">
                {item.arabicText}
              </p>
            </div>
          )}

          {item.transliteration && (
            <div className="dua-detail-block">
              <h2 className="dua-detail-label">Transliteration</h2>
              <p className="dua-detail-translit">{item.transliteration}</p>
            </div>
          )}

          {item.english?.summary && (
            <div className="dua-detail-block">
              <h2 className="dua-detail-label">Summary</h2>
              <p className="dua-detail-translation">{item.english.summary}</p>
            </div>
          )}

          {item.english?.body && (
            <div className="dua-detail-block">
              <h2 className="dua-detail-label">
                {section === 'hadith' ? 'Translation & notes' : 'Explanation'}
              </h2>
              <div className="learn-body-text">{item.english.body}</div>
            </div>
          )}

          <dl className="dua-verification-grid">
            <div className="dua-verification-item">
              <dt>Source book</dt>
              <dd>
                {sourceBook}
                {item.source?.author ? ` — ${item.source.author}` : ''}
              </dd>
            </div>
            <div className="dua-verification-item">
              <dt>Reference</dt>
              <dd>{item.referenceNumber}</dd>
            </div>
            {showGrading && (
              <div className="dua-verification-item">
                <dt>Grading</dt>
                <dd>{item.grading}</dd>
              </div>
            )}
            <div className="dua-verification-item">
              <dt>Reviewed by</dt>
              <dd>
                {item.reviewer?.fullName ?? '[NEEDS REVIEWER]'}
                {item.reviewer?.credentials
                  ? ` (${item.reviewer.credentials})`
                  : ''}
              </dd>
            </div>
          </dl>

          <p className="mosque-note">{SCHOLARLY_DISCLAIMER}</p>

          <div className="dua-detail-actions">
            <Link href={`/${meta.slug}`} className="btn btn-night">
              Browse all {meta.shortLabel}
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
