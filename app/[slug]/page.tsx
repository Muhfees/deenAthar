import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo';
import { PLACEHOLDER_PAGES, PLACEHOLDER_SLUGS } from '@/lib/site';

export function generateStaticParams() {
  return PLACEHOLDER_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = PLACEHOLDER_PAGES[slug];

  if (!page) {
    return {};
  }

  return buildPageMetadata({
    title: page.title,
    description: page.subtitle,
    path: `/${page.slug}`,
    noIndex: true,
  });
}

export default async function PlaceholderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = PLACEHOLDER_PAGES[slug];

  if (!page) {
    notFound();
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="card placeholder-card">
          <span className="badge">Coming soon</span>
          <h1 className="page-title">{page.title}</h1>
          <p className="page-lead">{page.subtitle}</p>
          <p className="muted-note">{page.stageNote}</p>
          <div className="placeholder-actions">
            {page.slug === 'daily-plan' ? (
              <Link href="/share/daily-ayah" className="btn btn-primary">
                Preview daily ayah share card
              </Link>
            ) : (
              <Link href="/prayer-times" className="btn btn-primary">
                View prayer times
              </Link>
            )}
            <Link href="/" className="btn btn-secondary">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
