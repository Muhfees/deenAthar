import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { sanitizeSearchQuery } from '@/lib/dua-validation';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import {
  LEARN_SECTION_LIST,
  LEARN_SECTIONS,
  LearnSectionSlug,
  SCHOLARLY_DISCLAIMER,
} from '@/lib/learn';
import { getPublicLearnSectionData } from '@/lib/learn-queries';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

interface LearnSectionViewProps {
  section: LearnSectionSlug;
  rawQuery?: string;
}

export async function LearnSectionView({
  section,
  rawQuery,
}: LearnSectionViewProps) {
  const meta = LEARN_SECTIONS[section];
  const searchQuery = sanitizeSearchQuery(rawQuery);
  const { locale, href } = await getRequestLocale();
  const { messages } = getPublishedMessages(locale);
  const data = await getPublicLearnSectionData(section, searchQuery, locale);

  return (
    <section className="page-section">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: meta.title, path: `/${meta.slug}` },
        ])}
      />

      <div className="container">
        <div className="prayer-header">
          <h1 className="page-title">{meta.title}</h1>
          <p className="page-lead">{meta.lead}</p>
        </div>

        {/* Section switcher across all 4 Learn areas */}
        <nav className="dua-category-list learn-tabs-nav" aria-label="Learn sections">
          {LEARN_SECTION_LIST.map((item) => (
            <Link
              key={item.slug}
              href={href(`/${item.slug}`)}
              className={
                item.slug === section
                  ? 'dua-category-chip dua-category-chip-active'
                  : 'dua-category-chip'
              }
            >
              {item.shortLabel}
            </Link>
          ))}
        </nav>

        {!data.configured ? (
          <div className="card dua-empty-card">
            <span className="badge">Database setup needed</span>
            <h2 className="schedule-title">{meta.title} is not connected yet</h2>
            <p className="muted-note">
              Add your Supabase credentials to <code>.env.local</code>, run the
              migrations in <code>supabase/migrations/</code> (including Stage 6),
              and publish reviewed entries from <code>/admin/learn</code>.
            </p>
            <div className="placeholder-actions">
              <Link href="/quran" className="btn btn-primary">
                Read the Quran
              </Link>
              <Link href="/admin/learn" className="btn btn-secondary">
                Open admin learn editor
              </Link>
            </div>
          </div>
        ) : data.error ? (
          <div className="card dua-empty-card" role="alert">
            <h2 className="schedule-title">Unable to load {meta.shortLabel}</h2>
            <p className="muted-note">{data.error}</p>
            <Link href={`/${meta.slug}`} className="btn btn-secondary">
              Try again
            </Link>
          </div>
        ) : (
          <div className="duas-stack">
            <section
              className="card dua-filter-card"
              aria-label={`Search ${meta.shortLabel}`}
            >
              <form method="GET" action={href(`/${meta.slug}`)} className="dua-search-form">
                <div className="dua-search-field">
                  <label htmlFor={`search-${meta.slug}`} className="field-label">
                    Search {meta.shortLabel}
                  </label>
                  <div className="dua-search-row">
                    <input
                      id={`search-${meta.slug}`}
                      type="search"
                      name="q"
                      defaultValue={searchQuery}
                      placeholder={`Search ${meta.shortLabel.toLowerCase()} by title, meaning, or source...`}
                      className="input-control"
                    />
                    <button type="submit" className="btn btn-night">
                      {messages.searchLabel}
                    </button>
                    {searchQuery && (
                      <Link href={href(`/${meta.slug}`)} className="btn btn-secondary">
                        {messages.clearLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </form>
            </section>

            {data.items.length === 0 ? (
              <div className="card dua-empty-card">
                <h2 className="schedule-title">
                  {searchQuery
                    ? `No published entries matched "${searchQuery}"`
                    : `No published ${meta.shortLabel} entries yet`}
                </h2>
                <p className="muted-note">
                  {searchQuery
                    ? 'Try a different search term or clear your filter.'
                    : meta.emptyHint}
                </p>
                {searchQuery && (
                  <Link href={`/${meta.slug}`} className="btn btn-secondary">
                    Show all
                  </Link>
                )}
              </div>
            ) : (
              <div
                className={
                  section === '99-names' ? 'learn-names-grid' : 'dua-grid'
                }
              >
                {data.items.map((item) => (
                  <article key={item.id} className="card dua-list-card">
                    <div className="dua-card-meta">
                      {item.sortOrder > 0 && (
                        <span className="badge">#{item.sortOrder}</span>
                      )}
                      {section === 'hadith' && (
                        <span className="dua-grading-label">{item.grading}</span>
                      )}
                    </div>

                    {item.arabicText && (
                      <p
                        className={
                          section === '99-names'
                            ? 'learn-name-arabic'
                            : 'dua-arabic-preview'
                        }
                        lang="ar"
                        dir="rtl"
                      >
                        {item.arabicText}
                      </p>
                    )}

                    <h2 className="dua-list-title">
                      <Link
                        href={`/${meta.slug}/${item.slug}`}
                        className="dua-list-link"
                      >
                        {item.english?.title ?? item.slug}
                      </Link>
                    </h2>

                    {item.transliteration && (
                      <p className="learn-translit-inline">{item.transliteration}</p>
                    )}

                    {(item.english?.summary || item.english?.body) && (
                      <p className="dua-translation-preview">
                        {item.english.summary ||
                          item.english.body.slice(0, 180)}
                      </p>
                    )}

                    <div className="dua-card-footer">
                      <span className="dua-source-inline">
                        {item.source?.bookName ?? '[NEEDS SOURCE]'} &middot;{' '}
                        {item.referenceNumber}
                      </span>
                      <Link
                        href={`/${meta.slug}/${item.slug}`}
                        className="dua-read-more"
                      >
                        Read &rarr;
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <p className="mosque-note">{SCHOLARLY_DISCLAIMER}</p>
          </div>
        )}
      </div>
    </section>
  );
}
