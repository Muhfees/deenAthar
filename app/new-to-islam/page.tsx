import type { Metadata } from 'next';
import { LearnSectionView } from '@/components/LearnSectionView';
import { LEARN_SECTIONS } from '@/lib/learn';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const meta = LEARN_SECTIONS['new-to-islam'];

export const metadata: Metadata = buildPageMetadata({
  title: meta.title,
  description: meta.seoDescription,
  path: '/new-to-islam',
});

export default async function NewToIslamPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  return <LearnSectionView section="new-to-islam" rawQuery={params.q} />;
}
