import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { TasbihClient } from '@/components/TasbihClient';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebApplicationJsonLd,
} from '@/lib/seo';

const PAGE_DESCRIPTION =
  'A simple digital tasbih counter with targets of 33, 99, or custom, reset with undo, saved in your browser.';

export const metadata: Metadata = buildPageMetadata({
  title: 'Tasbih counter',
  description: PAGE_DESCRIPTION,
  path: '/tasbih',
});

export default async function TasbihPage() {
  const { locale } = await getRequestLocale();
  const { messages } = getPublishedMessages(locale);

  return (
    <section className="page-section">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Tasbih counter',
          description: PAGE_DESCRIPTION,
          path: '/tasbih',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Tasbih counter', path: '/tasbih' },
        ])}
      />
      <div className="container">
        <div className="prayer-header">
          <h1 className="page-title">{messages.tasbihTitle}</h1>
          <p className="page-lead">{messages.tasbihLead}</p>
        </div>

        <TasbihClient />
      </div>
    </section>
  );
}
