import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { QiblaClient } from '@/components/QiblaClient';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebApplicationJsonLd,
} from '@/lib/seo';

const PAGE_DESCRIPTION =
  'Find the Qibla bearing in degrees from North for Sri Lankan cities or your current location, plus a live compass on supported phones.';

export const metadata: Metadata = buildPageMetadata({
  title: 'Qibla direction',
  description: PAGE_DESCRIPTION,
  path: '/qibla',
});

export default async function QiblaPage() {
  const { locale } = await getRequestLocale();
  const { messages } = getPublishedMessages(locale);

  return (
    <section className="page-section">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Qibla direction',
          description: PAGE_DESCRIPTION,
          path: '/qibla',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Qibla direction', path: '/qibla' },
        ])}
      />
      <div className="container">
        <div className="prayer-header">
          <h1 className="page-title">{messages.qiblaTitle}</h1>
          <p className="page-lead">{messages.qiblaLead}</p>
        </div>

        <QiblaClient />
      </div>
    </section>
  );
}
