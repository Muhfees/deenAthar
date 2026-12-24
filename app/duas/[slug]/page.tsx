import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CopyDuaButton } from '@/components/CopyDuaButton';
import { JsonLd } from '@/components/JsonLd';
import { getPublicDuaBySlug } from '@/lib/duas-queries';
import { getRequestLocale } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { dua } = await getPublicDuaBySlug(slug);

  if (!dua) {
    return buildPageMetadata({
      title: "Du'a not found",
      description: "This du'a is not currently published on DeenAthar.",
      path: `/duas/${slug}`,
      noIndex: true,
    });
  }

  const title = dua.english?.title ?? dua.slug;
  const description =
    dua.english?.translation.slice(0, 155) ??
    `Read ${title} with Arabic text, transliteration, translation, and source reference on DeenAthar.`;

  return buildPageMetadata({
    title,
    description,
    path: `/duas/${dua.slug}`,
  });
}

export default async function DuaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale, href } = await getRequestLocale();
  const { configured, error, dua } = await getPublicDuaBySlug(slug, locale);

  if (!configured) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card dua-empty-card">
            <h1 className="page-title">Du&apos;as database not connected</h1>
            <p className="muted-note">
              Configure Supabase in <code>.env.local</code> to load published du&apos;as.
            </p>
            <div className="placeholder-actions">
              <Link href="/duas" className="btn btn-secondary">
                Back to du&apos;as
              </Link>
            </div>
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
            <h1 className="page-title">Unable to load du&apos;a</h1>
            <p className="muted-note">{error}</p>
            <div className="placeholder-actions">
              <Link href="/duas" className="btn btn-secondary">
                Back to du&apos;as
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!dua) {
    notFound();
  }

  const title = dua.english?.title ?? dua.slug;
  const sourceBook = dua.source?.bookName ?? '[NEEDS SOURCE]';
  const sourceLabel = `${sourceBook}, ${dua.referenceNumber} (${dua.grading})`;

  return (
    <section className="page-section">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: "Du'as", path: '/duas' },
          { name: title, path: `/duas/${dua.slug}` },
        ])}
      />

      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <Link href={href('/duas')} className="breadcrumb-link">
            &larr; All du&apos;as
          </Link>
          {dua.category && (
            <Link
              href={`/duas?category=${encodeURIComponent(dua.category.slug)}`}
              className="badge"
            >
              {dua.category.name}
            </Link>
          )}
        </nav>

        <article className="card dua-detail-card">
          <h1 className="page-title">{title}</h1>

          <div className="dua-arabic-box">
            <p className="dua-arabic-detail" lang="ar" dir="rtl">
              {dua.arabicText}
            </p>
          </div>

          {dua.transliteration && (
            <div className="dua-detail-block">
              <h2 className="dua-detail-label">Transliteration</h2>
              <p className="dua-detail-translit">{dua.transliteration}</p>
            </div>
          )}

          {dua.english && (
            <div className="dua-detail-block">
              <h2 className="dua-detail-label">Translation (English)</h2>
              <p className="dua-detail-translation">{dua.english.translation}</p>
            </div>
          )}

          {dua.english?.virtueOrContext && (
            <div className="dua-detail-block">
              <h2 className="dua-detail-label">Context</h2>
              <p className="muted-note">{dua.english.virtueOrContext}</p>
            </div>
          )}

          <dl className="dua-verification-grid">
            <div className="dua-verification-item">
              <dt>Source book</dt>
              <dd>
                {sourceBook}
                {dua.source?.author ? ` — ${dua.source.author}` : ''}
              </dd>
            </div>
            <div className="dua-verification-item">
              <dt>Reference number</dt>
              <dd>{dua.referenceNumber}</dd>
            </div>
            <div className="dua-verification-item">
              <dt>Grading</dt>
              <dd>{dua.grading}</dd>
            </div>
            <div className="dua-verification-item">
              <dt>Reviewed by</dt>
              <dd>
                {dua.reviewer?.fullName ?? '[NEEDS REVIEWER]'}
                {dua.reviewer?.credentials
                  ? ` (${dua.reviewer.credentials})`
                  : ''}
              </dd>
            </div>
          </dl>

          <div className="dua-detail-actions">
            <CopyDuaButton
              title={title}
              arabicText={dua.arabicText}
              transliteration={dua.transliteration}
              translation={dua.english?.translation ?? ''}
              sourceLabel={sourceLabel}
            />
            <Link href="/duas" className="btn btn-night">
              Browse more du&apos;as
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
