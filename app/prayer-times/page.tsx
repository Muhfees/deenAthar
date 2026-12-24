import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { PrayerTimesClient } from '@/components/PrayerTimesClient';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebApplicationJsonLd,
} from '@/lib/seo';

const PAGE_DESCRIPTION =
  'Daily calculated prayer times (Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha) for Sri Lankan cities and your location, with no account required.';

export const metadata: Metadata = buildPageMetadata({
  title: 'Prayer times',
  description: PAGE_DESCRIPTION,
  path: '/prayer-times',
});

export default async function PrayerTimesPage() {
  const { locale } = await getRequestLocale();
  const { messages } = getPublishedMessages(locale);

  return (
    <section className="page-section">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Prayer times',
          description: PAGE_DESCRIPTION,
          path: '/prayer-times',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Prayer times', path: '/prayer-times' },
        ])}
      />
      <div className="container">
        <div className="prayer-header">
          <h1 className="page-title">{messages.prayerTimesTitle}</h1>
          <p className="page-lead">{messages.prayerTimesLead}</p>
        </div>

        <PrayerTimesClient />
      </div>
    </section>
  );
}
