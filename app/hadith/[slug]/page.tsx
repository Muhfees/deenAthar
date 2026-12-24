import type { Metadata } from 'next';
import { LearnDetailView } from '@/components/LearnDetailView';
import { getPublicLearnItemBySlug } from '@/lib/learn-queries';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { item } = await getPublicLearnItemBySlug('hadith', slug);

  if (!item) {
    return buildPageMetadata({
      title: 'Hadith not found',
      description: 'This narration is not currently published on DeenAthar.',
      path: `/hadith/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: item.english?.title ?? item.slug,
    description:
      item.english?.summary ||
      item.english?.body.slice(0, 155) ||
      'Verified Hadith narration on DeenAthar.',
    path: `/hadith/${item.slug}`,
  });
}

export default async function HadithDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <LearnDetailView section="hadith" slug={slug} />;
}
