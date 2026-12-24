import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { sanitizeSearchQuery } from '@/lib/dua-validation';
import { getPublicDuasPageData } from '@/lib/duas-queries';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const PAGE_DESCRIPTION =
  "Read authentic daily du'as with Arabic text, transliteration, English translation, source book, reference number, grading, and reviewer details.";

export const metadata: Metadata = buildPageMetadata({
  title: "Du'as",
  description: PAGE_DESCRIPTION,
  path: '/duas',
});

export default async function DuasPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = params.category?.trim() || '';
  const searchQuery = sanitizeSearchQuery(params.q);
  const { locale, href } = await getRequestLocale();
  const { messages } = getPublishedMessages(locale);

  const data = await getPublicDuasPageData({
    categorySlug: activeCategory,
    query: searchQuery,
    locale,
  });

  const hasActiveFilters = Boolean(activeCategory || searchQuery);

  return (
    <section className="page-section">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: "Du'as", path: '/duas' },
        ])}
      />

      <div className="container">
        <div className="prayer-header">
          <h1 className="page-title">{messages.duasTitle}</h1>
          <p className="page-lead">{messages.duasLead}</p>
        </div>

        {!data.configured ? (
          <div className="card dua-empty-card">
            <span className="badge">Database setup needed</span>
            <h2 className="schedule-title">Du&apos;as library is not connected yet</h2>
            <p className="muted-note">
              Add your Supabase URL and public anon key to{' '}
              <code>.env.local</code>, apply the SQL migrations in{' '}
              <code>supabase/migrations/</code>, and publish verified du&apos;as
              from <code>/admin</code>.
            </p>
            <div className="placeholder-actions">
              <Link href="/prayer-times" className="btn btn-primary">
                Today&apos;s prayer times
              </Link>
              <Link href="/admin" className="btn btn-secondary">
                Open admin area
              </Link>
            </div>
          </div>
        ) : data.error ? (
          <div className="card dua-empty-card" role="alert">
            <h2 className="schedule-title">Unable to load du&apos;as</h2>
            <p className="muted-note">{data.error}</p>
            <div className="placeholder-actions">
              <Link href="/duas" className="btn btn-secondary">
                Try again
              </Link>
            </div>
          </div>
        ) : (
          <div className="duas-stack">
            {/* Du'a of the day */}
            {data.duaOfTheDay && !hasActiveFilters && (
              <article
                className="dua-featured-card"
                aria-labelledby="dua-of-the-day-heading"
              >
                <div className="dua-featured-top">
                  <span id="dua-of-the-day-heading" className="next-prayer-kicker">
                    {messages.duaOfTheDay}
                  </span>
                  {data.duaOfTheDay.category && (
                    <span className="dua-featured-cat">
                      {data.duaOfTheDay.category.name}
                    </span>
                  )}
                </div>

                <h2 className="dua-featured-title">
                  {data.duaOfTheDay.english?.title ?? data.duaOfTheDay.slug}
                </h2>

                <p className="dua-arabic-large" lang="ar" dir="rtl">
                  {data.duaOfTheDay.arabicText}
                </p>

                {data.duaOfTheDay.transliteration && (
                  <p className="dua-featured-translit">
                    {data.duaOfTheDay.transliteration}
                  </p>
                )}

                {data.duaOfTheDay.english && (
                  <p className="dua-featured-translation">
                    {data.duaOfTheDay.english.translation}
                  </p>
                )}

                <div className="dua-featured-footer">
                  <span className="dua-featured-source">
                    {data.duaOfTheDay.source?.bookName ?? '[NEEDS SOURCE]'} &middot;{' '}
                    {data.duaOfTheDay.referenceNumber} &middot;{' '}
                    {data.duaOfTheDay.grading}
                  </span>
                  <Link
                    href={href(`/duas/${data.duaOfTheDay.slug}`)}
                    className="btn btn-primary"
                  >
                    Read full du&apos;a
                  </Link>
                </div>
              </article>
            )}

            {/* Search & category filters */}
            <section className="card dua-filter-card" aria-label="Search and filter du'as">
              <form method="GET" action={href('/duas')} className="dua-search-form">
                {activeCategory && (
                  <input type="hidden" name="category" value={activeCategory} />
                )}
                <div className="dua-search-field">
                  <label htmlFor="dua-search-input" className="field-label">
                    Search du&apos;as
                  </label>
                  <div className="dua-search-row">
                    <input
                      id="dua-search-input"
                      type="search"
                      name="q"
                      defaultValue={searchQuery}
                      placeholder="Search by title, meaning, source, or Arabic..."
                      className="input-control"
                    />
                    <button type="submit" className="btn btn-night">
                      {messages.searchLabel}
                    </button>
                    {hasActiveFilters && (
                      <Link href={href('/duas')} className="btn btn-secondary">
                        {messages.clearLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </form>

              {data.categories.length > 0 && (
                <nav
                  className="dua-category-list"
                  aria-label="Du'a categories"
                >
                  <Link
                    href={searchQuery ? `/duas?q=${encodeURIComponent(searchQuery)}` : '/duas'}
                    className={
                      activeCategory === ''
                        ? 'dua-category-chip dua-category-chip-active'
                        : 'dua-category-chip'
                    }
                  >
                    All categories
                  </Link>
                  {data.categories.map((category) => {
                    const queryParts = new URLSearchParams();
                    queryParts.set('category', category.slug);
                    if (searchQuery) {
                      queryParts.set('q', searchQuery);
                    }
                    const isSelected = activeCategory === category.slug;
                    return (
                      <Link
                        key={category.id}
                        href={`/duas?${queryParts.toString()}`}
                        className={
                          isSelected
                            ? 'dua-category-chip dua-category-chip-active'
                            : 'dua-category-chip'
                        }
                      >
                        {category.name}
                      </Link>
                    );
                  })}
                </nav>
              )}
            </section>

            {/* Results list */}
            {data.duas.length === 0 ? (
              <div className="card dua-empty-card">
                <h2 className="schedule-title">
                  {hasActiveFilters
                    ? "No published du'as matched your filter"
                    : "No published du'as yet"}
                </h2>
                <p className="muted-note">
                  {hasActiveFilters
                    ? 'Try another search word or switch back to all categories.'
                    : "Published du'as will appear here once they have a verified source, reference, grading, and reviewer approval in /admin."}
                </p>
                {hasActiveFilters && (
                  <div className="placeholder-actions">
                    <Link href="/duas" className="btn btn-secondary">
                      Show all du&apos;as
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="dua-grid">
                {data.duas.map((dua) => (
                  <article key={dua.id} className="card dua-list-card">
                    <div className="dua-card-meta">
                      {dua.category && (
                        <span className="badge">{dua.category.name}</span>
                      )}
                      <span className="dua-grading-label">{dua.grading}</span>
                    </div>

                    <h2 className="dua-list-title">
                      <Link href={`/duas/${dua.slug}`} className="dua-list-link">
                        {dua.english?.title ?? dua.slug}
                      </Link>
                    </h2>

                    <p className="dua-arabic-preview" lang="ar" dir="rtl">
                      {dua.arabicText}
                    </p>

                    {dua.english && (
                      <p className="dua-translation-preview">
                        {dua.english.translation}
                      </p>
                    )}

                    <div className="dua-card-footer">
                      <span className="dua-source-inline">
                        {dua.source?.bookName ?? '[NEEDS SOURCE]'} &middot;{' '}
                        {dua.referenceNumber}
                      </span>
                      <Link href={`/duas/${dua.slug}`} className="dua-read-more">
                        Read &rarr;
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
