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
  const { item } = await getPublicLearnItemBySlug('new-to-islam', slug);

  if (!item) {
    return buildPageMetadata({
      title: 'Guide not found',
      description: 'This guide is not currently published on DeenAthar.',
      path: `/new-to-islam/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: item.english?.title ?? item.slug,
    description:
      item.english?.summary ||
      item.english?.body.slice(0, 155) ||
      'Source-backed beginner guide on DeenAthar.',
    path: `/new-to-islam/${item.slug}`,
  });
}

export default async function NewToIslamDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <LearnDetailView section="new-to-islam" slug={slug} />;
}
