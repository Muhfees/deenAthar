import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { SurahReaderClient } from '@/components/SurahReaderClient';
import { getQuranIndex, getQuranSurah } from '@/lib/quran-data';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export function generateStaticParams() {
  return Array.from({ length: 114 }, (_, index) => ({
    surah: String(index + 1),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ surah: string }>;
}): Promise<Metadata> {
  const { surah: rawParam } = await params;
  const surahNumber = Number(rawParam);
  const surah = getQuranSurah(surahNumber);

  if (!surah) {
    return buildPageMetadata({
      title: 'Surah not found',
      description: 'The requested surah could not be found.',
      path: `/quran/${rawParam}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `Surah ${surah.number}. ${surah.transliterationName} (${surah.englishName})`,
    description: `Read Surah ${surah.transliterationName} (${surah.englishName}, ${surah.ayahCount} ayahs) with Uthmani Arabic text, English translation, bookmarks, and verse-by-verse audio on DeenAthar.`,
    path: `/quran/${surah.number}`,
  });
}

export default async function SurahPage({
  params,
}: {
  params: Promise<{ surah: string }>;
}) {
  const { surah: rawParam } = await params;
  if (!/^\d+$/.test(rawParam)) {
    notFound();
  }

  const surahNumber = Number(rawParam);
  const surah = getQuranSurah(surahNumber);
  if (!surah) {
    notFound();
  }

  const index = getQuranIndex();

  return (
    <section className="page-section">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Quran', path: '/quran' },
          {
            name: `${surah.number}. ${surah.transliterationName}`,
            path: `/quran/${surah.number}`,
          },
        ])}
      />

      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <Link href="/quran" className="breadcrumb-link">
            &larr; All 114 surahs
          </Link>
          <span className="badge">
            {surah.revelationType} &middot; {surah.ayahCount} ayahs
          </span>
        </nav>

        <header className="quran-surah-hero">
          <div>
            <span className="next-prayer-kicker">Surah {surah.number}</span>
            <h1 className="quran-surah-title">{surah.transliterationName}</h1>
            <p className="quran-surah-subtitle">{surah.englishName}</p>
          </div>
          <p className="quran-surah-arabic" lang="ar" dir="rtl">
            {surah.arabicName}
          </p>
        </header>

        <SurahReaderClient
          surah={surah}
          translations={index.sources.translations}
          arabicSourceName={index.sources.arabic.name}
          arabicSourceUrl={index.sources.arabic.sourceUrl}
          arabicLicense={index.sources.arabic.license}
          arabicLicenseUrl={index.sources.arabic.licenseUrl}
        />
      </div>
    </section>
  );
}
