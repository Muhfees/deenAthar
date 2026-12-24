import type { Metadata } from 'next';
import { LearnSectionView } from '@/components/LearnSectionView';
import { LEARN_SECTIONS } from '@/lib/learn';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const meta = LEARN_SECTIONS.hadith;

export const metadata: Metadata = buildPageMetadata({
  title: meta.title,
  description: meta.seoDescription,
  path: '/hadith',
});

export default async function HadithPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  return <LearnSectionView section="hadith" rawQuery={params.q} />;
}
