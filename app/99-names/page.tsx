import type { Metadata } from 'next';
import { LearnSectionView } from '@/components/LearnSectionView';
import { LEARN_SECTIONS } from '@/lib/learn';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const meta = LEARN_SECTIONS['99-names'];

export const metadata: Metadata = buildPageMetadata({
  title: meta.title,
  description: meta.seoDescription,
  path: '/99-names',
});

export default async function NinetyNineNamesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  return <LearnSectionView section="99-names" rawQuery={params.q} />;
}
