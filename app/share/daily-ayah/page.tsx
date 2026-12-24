import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { ShareCardClient } from '@/components/ShareCardClient';
import { getDailyAyahRecord } from '@/lib/daily-ayah';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

const PAGE_DESCRIPTION =
  'Download or share the DeenAthar daily ayah image card sized 1080x1350 for Instagram and WhatsApp.';

export const metadata: Metadata = buildPageMetadata({
  title: 'Daily ayah share card',
  description: PAGE_DESCRIPTION,
  path: '/share/daily-ayah',
});

export default async function DailyAyahSharePage() {
  const { locale } = await getRequestLocale();
  const { messages } = getPublishedMessages(locale);
  const record = getDailyAyahRecord();

  return (
    <section className="page-section">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Daily ayah share card', path: '/share/daily-ayah' },
        ])}
      />
      <div className="container">
        <div className="prayer-header">
          <h1 className="page-title">{messages.shareCardTitle}</h1>
          <p className="page-lead">{messages.shareCardLead}</p>
        </div>

        <ShareCardClient record={record} imageUrl="/share/daily-ayah/image" />
      </div>
    </section>
  );
}
