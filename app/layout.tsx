import type { Metadata } from 'next';
import '@fontsource/bricolage-grotesque/600.css';
import '@fontsource/bricolage-grotesque/700.css';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
import './globals.css';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { LocaleProvider } from '@/components/LocaleProvider';
import { Logo } from '@/components/Logo';
import { Navbar } from '@/components/Navbar';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import { buildWebSiteJsonLd, getSiteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: siteUrl,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, isPrefixed, href } = await getRequestLocale();
  const resolved = getPublishedMessages(locale);
  const { messages } = resolved;

  return (
    <html lang={locale}>
      <body>
        <JsonLd data={buildWebSiteJsonLd(siteUrl)} />
        <LocaleProvider locale={locale} isPrefixed={isPrefixed}>
          <a href="#main-content" className="skip-link">
            {messages.skipToContent}
          </a>
          <Navbar />

          {!resolved.isFullyReviewed && (
            <div className="locale-review-banner" role="status">
              <div className="container locale-review-banner-inner">
                <strong>{messages.unreviewedBannerTitle}:</strong>{' '}
                <span>{messages.unreviewedBannerBody}</span>{' '}
                <span className="locale-review-count">
                  ({resolved.reviewedKeys}/{resolved.totalKeys} reviewed)
                </span>
              </div>
            </div>
          )}

          <main id="main-content" className="site-main">
            {children}
          </main>

          <footer className="site-footer-night">
            <div className="container">
              <div className="footer-grid">
                <div className="footer-brand-col">
                  <Link href={href('/')} className="footer-logo-link">
                    <Logo variant="night" size={38} decorative />
                    <span className="footer-brand-night">{messages.siteName}</span>
                  </Link>
                  <p className="footer-desc-night">{messages.description}</p>
                  <Link href={href('/support')} className="btn btn-primary footer-support-cta">
                    {messages.navSupport}
                  </Link>
                </div>

                <div className="footer-col">
                  <h2 className="footer-col-heading">Use online</h2>
                  <ul className="footer-col-list">
                    <li>
                      <Link href={href('/quran')} className="footer-col-link">
                        {messages.navQuran}
                      </Link>
                    </li>
                    <li>
                      <Link href={href('/prayer-times')} className="footer-col-link">
                        {messages.navPrayerTimes}
                      </Link>
                    </li>
                    <li>
                      <Link href={href('/qibla')} className="footer-col-link">
                        {messages.navQibla}
                      </Link>
                    </li>
                    <li>
                      <Link href={href('/duas')} className="footer-col-link">
                        {messages.navDuas}
                      </Link>
                    </li>
                    <li>
                      <Link href={href('/tasbih')} className="footer-col-link">
                        {messages.navTasbih}
                      </Link>
                    </li>
                    <li>
                      <Link href={href('/share/daily-ayah')} className="footer-col-link">
                        {messages.footerShareCard}
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="footer-col">
                  <h2 className="footer-col-heading">{messages.navLearn}</h2>
                  <ul className="footer-col-list">
                    <li>
                      <Link href={href('/99-names')} className="footer-col-link">
                        {messages.nav99Names}
                      </Link>
                    </li>
                    <li>
                      <Link href={href('/prophet-stories')} className="footer-col-link">
                        {messages.navProphetStories}
                      </Link>
                    </li>
                    <li>
                      <Link href={href('/hadith')} className="footer-col-link">
                        {messages.navHadith}
                      </Link>
                    </li>
                    <li>
                      <Link href={href('/new-to-islam')} className="footer-col-link">
                        {messages.navNewToIslam}
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="footer-bottom-bar">
                <div className="footer-bottom-left">
                  <span>{messages.siteName} &middot; {messages.tagline}</span>
                  <Link href={href('/privacy')} className="footer-bottom-link">
                    {messages.footerPrivacy}
                  </Link>
                </div>
                <div className="footer-lang-pills" aria-label="Language links">
                  <Link
                    href="/en"
                    hrefLang="en"
                    className={
                      locale === 'en'
                        ? 'footer-lang-pill footer-lang-pill-active'
                        : 'footer-lang-pill'
                    }
                  >
                    EN
                  </Link>
                  <Link
                    href="/ta"
                    hrefLang="ta"
                    className={
                      locale === 'ta'
                        ? 'footer-lang-pill footer-lang-pill-active'
                        : 'footer-lang-pill'
                    }
                  >
                    TA
                  </Link>
                </div>
              </div>
            </div>
          </footer>
        </LocaleProvider>
      </body>
    </html>
  );
}
