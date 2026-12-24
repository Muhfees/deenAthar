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
  const { item } = await getPublicLearnItemBySlug('99-names', slug);

  if (!item) {
    return buildPageMetadata({
      title: 'Entry not found',
      description: 'This entry is not currently published on DeenAthar.',
      path: `/99-names/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: item.english?.title ?? item.slug,
    description:
      item.english?.summary ||
      item.english?.body.slice(0, 155) ||
      'Verified Name of Allah on DeenAthar.',
    path: `/99-names/${item.slug}`,
  });
}

export default async function NameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <LearnDetailView section="99-names" slug={slug} />;
}
