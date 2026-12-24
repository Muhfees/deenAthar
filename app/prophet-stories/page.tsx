import type { Metadata } from 'next';
import { LearnSectionView } from '@/components/LearnSectionView';
import { LEARN_SECTIONS } from '@/lib/learn';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const meta = LEARN_SECTIONS['prophet-stories'];

export const metadata: Metadata = buildPageMetadata({
  title: meta.title,
  description: meta.seoDescription,
  path: '/prophet-stories',
});

export default async function ProphetStoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  return <LearnSectionView section="prophet-stories" rawQuery={params.q} />;
}
