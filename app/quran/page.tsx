import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { SurahListClient } from '@/components/SurahListClient';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import { getQuranIndex } from '@/lib/quran-data';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

const PAGE_DESCRIPTION =
  'Read all 114 surahs of the Noble Quran with verbatim Uthmani Arabic text, English translation choices, adjustable font size, bookmarks, last-read position, and verse-by-verse audio.';

export const metadata: Metadata = buildPageMetadata({
  title: 'Quran',
  description: PAGE_DESCRIPTION,
  path: '/quran',
});

export default async function QuranPage() {
  const { locale } = await getRequestLocale();
  const { messages } = getPublishedMessages(locale);
  const index = getQuranIndex();

  return (
    <section className="page-section">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Quran', path: '/quran' },
        ])}
      />

      <div className="container">
        <div className="prayer-header">
          <h1 className="page-title">{messages.quranTitle}</h1>
          <p className="page-lead">
            All {index.surahCount} surahs ({index.totalAyahs.toLocaleString()}{' '}
            ayahs) with translation options, bookmarks, last-read tracking, and
            ayah-by-ayah recitation.
          </p>
        </div>

        <SurahListClient surahs={index.surahs} />

        <aside className="card quran-credits-card" aria-labelledby="quran-sources-heading">
          <h2 id="quran-sources-heading" className="controls-title">
            Sources &amp; licences
          </h2>
          <ul className="qibla-tips-list">
            <li>
              <strong>Arabic text:</strong> {index.sources.arabic.name} —{' '}
              <a
                href={index.sources.arabic.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                tanzil.net
              </a>{' '}
              (
              <a
                href={index.sources.arabic.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                {index.sources.arabic.license}
              </a>
              ). {index.sources.arabic.copyrightNotice}
            </li>
            {index.sources.translations.map((trans) => (
              <li key={trans.key}>
                <strong>Translation:</strong> {trans.title} (v{trans.version}) —
                via{' '}
                <a
                  href={trans.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  {trans.sourceName}
                </a>
                .
              </li>
            ))}
            <li>
              <strong>Audio recitations:</strong>{' '}
              <a
                href={index.sources.audio.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                {index.sources.audio.name}
              </a>
              . {index.sources.audio.note}
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
