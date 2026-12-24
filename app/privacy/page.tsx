import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { getRequestLocale } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

const PAGE_DESCRIPTION =
  'How DeenAthar protects your privacy: no account required for core features, no GPS coordinates stored on servers, and no tracking or selling of worship habits.';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy policy',
  description: PAGE_DESCRIPTION,
  path: '/privacy',
});

export default async function PrivacyPage() {
  const { href } = await getRequestLocale();

  return (
    <section className="page-section">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Privacy policy', path: '/privacy' },
        ])}
      />

      <div className="container">
        <div className="prayer-header">
          <h1 className="page-title">Privacy policy</h1>
          <p className="page-lead">
            DeenAthar is designed to respect your privacy and your worship. Core
            features work without an account.
          </p>
        </div>

        <article className="card privacy-card">
          <section className="privacy-section">
            <h2 className="schedule-title">1. Location data</h2>
            <p>
              We only ask for your device location if you press{' '}
              <strong>Use my location</strong> on the Prayer times or Qibla
              pages. Your exact latitude and longitude stay in temporary browser
              memory for that visit only. They are{' '}
              <strong>never saved in localStorage</strong> and{' '}
              <strong>never sent to our servers</strong>.
            </p>
          </section>

          <section className="privacy-section">
            <h2 className="schedule-title">2. Data saved in your browser</h2>
            <p>
              To remember your preferences without requiring an account,
              DeenAthar saves the following settings locally in your browser
              (<code>localStorage</code>) only:
            </p>
            <ul className="qibla-tips-list">
              <li>
                Selected Sri Lankan city, prayer calculation method, and Asr
                madhab.
              </li>
              <li>Tasbih counter value, target, and completed rounds.</li>
              <li>
                Quran reading preferences (selected translation, font size,
                reciter), bookmarks, and last-read ayah.
              </li>
            </ul>
            <p>
              We cannot see this data, and we never sell or share worship
              habits. You can delete all saved preferences at any time by
              clearing site data in your browser settings.
            </p>
          </section>

          <section className="privacy-section">
            <h2 className="schedule-title">
              3. No invasive trackers or session recording
            </h2>
            <p>
              DeenAthar does not use Google Tag Manager, ad networks, or session
              recording scripts. If privacy-friendly, cookieless analytics (such
              as Umami) are added in the future, this page will be updated
              beforehand.
            </p>
          </section>

          <section className="privacy-section">
            <h2 className="schedule-title">4. External services used</h2>
            <ul className="qibla-tips-list">
              <li>
                <strong>Supabase (PostgreSQL &amp; Auth):</strong> stores
                published Du&apos;as and Learn content, and authenticates site
                administrators signing into <code>/admin</code>.
              </li>
              <li>
                <strong>EveryAyah.com:</strong> streams verse-by-verse Quran
                audio MP3 files only when you press Play on a surah page.
              </li>
              <li>
                <strong>Cloudflare &amp; Hosting:</strong> standard network
                security and DNS infrastructure may process technical request
                metadata (such as IP address) briefly to protect the site from
                abuse.
              </li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2 className="schedule-title">5. Religious content &amp; questions</h2>
            <p>
              DeenAthar shares source-cited educational content and does not
              issue personal religious rulings (fatwas). For personal Islamic
              rulings, please consult a qualified scholar.
            </p>
          </section>

          <div className="placeholder-actions">
            <Link href={href('/prayer-times')} className="btn btn-primary">
              Today&apos;s prayer times
            </Link>
            <Link href={href('/')} className="btn btn-secondary">
              Back to home
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
