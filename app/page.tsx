import Link from 'next/link';
import { HomeFeatureShowcase } from '@/components/HomeFeatureShowcase';
import { HomeHeroStage } from '@/components/HomeHeroStage';
import { HomePrayerBento } from '@/components/HomePrayerBento';
import { IphoneProMaxFrame } from '@/components/IphoneProMaxFrame';
import { Logo } from '@/components/Logo';
import { getPublicDuasPageData } from '@/lib/duas-queries';
import { getPublishedMessages } from '@/lib/i18n/index';
import { getRequestLocale } from '@/lib/i18n/server';
import { getQuranIndex, getQuranSurah } from '@/lib/quran-data';

function ResourceIcon({ name }: { name: string }) {
  switch (name) {
    case 'quran':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <path d="M7 11C13 11 18 13 21 16C24 13 29 11 35 11V30C29 30 24 32 21 35C18 32 13 30 7 30V11Z" fill="#CDD5F0" stroke="#1B2350" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M21 16V35" stroke="#1B2350" strokeWidth="2.2" />
          <path d="M12 18H17M25 18H30M12 23H17M25 23H30" stroke="#39458C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'names':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <rect x="8" y="7" width="26" height="28" rx="6" fill="#FFFFFF" stroke="#1B2350" strokeWidth="2.2" />
          <rect x="12" y="11" width="18" height="20" rx="3" fill="#E9EDF8" stroke="#F4B740" strokeWidth="2" />
          <text x="21" y="25" textAnchor="middle" fill="#1B2350" fontSize="11" fontWeight="700">99</text>
        </svg>
      );
    case 'duas':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <path d="M19 30V15C19 13 17 12 15.5 13.5L11 19V28C11 31 14 33 17 33H19V30Z" fill="#CDD5F0" stroke="#1B2350" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M23 30V15C23 13 25 12 26.5 13.5L31 19V28C31 31 28 33 25 33H23V30Z" fill="#F4B740" stroke="#1B2350" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'prophets':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <polygon points="21,6 26,12 34,12 31,19 36,25 29,28 27,36 21,32 15,36 13,28 6,25 11,19 8,12 16,12" fill="#CDD5F0" stroke="#1B2350" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="21" cy="21" r="6" fill="#F4B740" stroke="#1B2350" strokeWidth="2" />
        </svg>
      );
    case 'hadith':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <rect x="9" y="8" width="24" height="26" rx="4" fill="#FFFFFF" stroke="#1B2350" strokeWidth="2.2" />
          <path d="M14 15H28M14 21H28M14 27H23" stroke="#39458C" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="28" cy="27" r="3" fill="#F4B740" />
        </svg>
      );
    default:
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <path d="M10 33V19C10 12 15 8 21 6C27 8 32 12 32 19V33" fill="#CDD5F0" stroke="#1B2350" strokeWidth="2.2" />
          <path d="M16 33V23C16 20 18 18 21 16C24 18 26 20 26 23V33H16Z" fill="#F4B740" stroke="#1B2350" strokeWidth="2" />
        </svg>
      );
  }
}

export default async function HomePage() {
  const { locale, href } = await getRequestLocale();
  const { messages } = getPublishedMessages(locale);

  // Load verified Surah 1 opening directly from our verified Tanzil/QuranEnc dataset.
  const quranIndex = getQuranIndex();
  const surahOne = getQuranSurah(1);
  const openingAyah = surahOne?.ayahs[0];
  const openingArabic = openingAyah?.arabicText ?? '';
  const openingTranslation =
    openingAyah?.translations.english_saheeh?.text ?? '';
  const topThreeSurahs = quranIndex.surahs.slice(0, 3);

  // Load published Du'a of the day if Supabase is configured and has published rows.
  const duasData = await getPublicDuasPageData({ locale });
  const featuredDua = duasData.duaOfTheDay;

  const resourceCards = [
    {
      icon: 'quran',
      title: 'INTERACTIVE QURAN',
      description:
        'Read all 114 surahs with verified Uthmani Arabic text, English translation choices, bookmarks, and verse-by-verse audio.',
      href: '/quran',
    },
    {
      icon: 'names',
      title: '99 NAMES OF ALLAH',
      description:
        'Study the Names of Allah with verified Quran and Hadith citations and scholarly review before publication.',
      href: '/99-names',
    },
    {
      icon: 'duas',
      title: "DU'AS COLLECTION",
      description:
        "Browse categorized daily du'as with Arabic, transliteration, English meaning, source book, reference, and grading.",
      href: '/duas',
    },
    {
      icon: 'prophets',
      title: 'PROPHET STORIES',
      description:
        'Read source-backed accounts and lessons from the lives of the Prophets, reviewed for accuracy.',
      href: '/prophet-stories',
    },
    {
      icon: 'hadith',
      title: 'HADITH LIBRARY',
      description:
        'Explore checked prophetic narrations complete with source books, reference numbers, and verified grading.',
      href: '/hadith',
    },
    {
      icon: 'guide',
      title: 'NEW TO ISLAM',
      description:
        'Clear, welcoming, source-backed starting guides written for anyone learning the foundations of Islam.',
      href: '/new-to-islam',
    },
  ];

  const principles = [
    {
      badge: 'Sadaqah Jariyah',
      title: '100% Free & Ad-Free',
      body: 'No pop-ups, no ad trackers, and no paywalls blocking prayer times, Qibla, Tasbih, or Quran reading.',
    },
    {
      badge: 'Editorial Standard',
      title: 'Verified Sources Only',
      body: 'Every du’a, hadith, and guide requires a cited source book, reference, and reviewer before it can be published.',
    },
    {
      badge: 'Private by Design',
      title: 'No Account Required',
      body: 'Preferences, bookmarks, and Tasbih counts stay in your browser. Exact GPS coordinates are never saved or sent to servers.',
    },
  ];

  return (
    <div className="home-page">
      {/* Section 1: Centered Hero + 3-Phone Showcase Stage */}
      <section className="home-hero-band">
        <div className="container">
          <div className="home-hero-center">
            <h1 className="home-hero-headline">
              {messages.tagline.toUpperCase()}
            </h1>
            <p className="home-hero-lead">{messages.description}</p>
            <div className="home-hero-ctas">
              <Link href={href('/prayer-times')} className="btn btn-primary home-cta-lg">
                {messages.homeCtaPrayerTimes}
              </Link>
              <Link href={href('/quran')} className="btn btn-night home-cta-lg">
                Read the Quran
              </Link>
            </div>
          </div>

          <HomeHeroStage
            openingArabic={openingArabic}
            openingTranslation={openingTranslation}
            surahOneName={surahOne?.transliterationName ?? 'Al-Faatiha'}
            surahOneEnglish={surahOne?.englishName ?? 'The Opening'}
          />
        </div>
      </section>

      {/* Section 2: Live Islamic Tools Bento Grid */}
      <section className="home-bento-band" aria-labelledby="resources-fingertips-heading">
        <div className="container">
          <div className="section-center-head">
            <h2 id="resources-fingertips-heading" className="home-section-title">
              ISLAMIC RESOURCES AT YOUR FINGERTIPS
            </h2>
            <p className="home-section-subtitle">
              Practical web tools built for Sri Lanka and worldwide — ready in
              seconds without an account.
            </p>
          </div>

          <HomePrayerBento
            featuredDuaTitle={featuredDua?.english?.title ?? null}
            featuredDuaArabic={featuredDua?.arabicText ?? null}
            featuredDuaTranslation={featuredDua?.english?.translation ?? null}
            featuredDuaSource={
              featuredDua
                ? `${featuredDua.source?.bookName ?? '[NEEDS SOURCE]'} · ${featuredDua.referenceNumber} · ${featuredDua.grading}`
                : null
            }
            featuredDuaSlug={featuredDua?.slug ?? null}
            openingArabic={openingArabic}
            openingTranslation={openingTranslation}
          />
        </div>
      </section>

      {/* Section 3: Interactive Feature Switcher Showcase */}
      <HomeFeatureShowcase />

      {/* Section 4: Deep Night Routine Showcase */}
      <section className="night-showcase-band" aria-labelledby="routine-heading">
        <div className="container">
          <div className="night-showcase-top">
            <h2 id="routine-heading" className="night-showcase-title">
              EMPOWER YOUR DAILY ROUTINE WITH DEENATHAR
            </h2>
            <div className="night-showcase-copy">
              <p>
                Keep prayer times, Qibla direction, verified Quran reading, and
                your daily dhikr in one calm, distraction-free space.
              </p>
              <Link href={href('/prayer-times')} className="btn btn-primary">
                Open daily tools
              </Link>
            </div>
          </div>

          <div className="night-collage-grid">
            {/* Column 1: Tasbih + Share Card */}
            <div className="night-collage-col">
              <Link href={href('/tasbih')} className="collage-card">
                <span className="collage-kicker">Tasbih Counter</span>
                <strong className="collage-big-num">33 / 99</strong>
                <p className="collage-desc">
                  Large tap target with custom goals and one-tap undo after reset.
                </p>
              </Link>

              <Link href={href('/share/daily-ayah')} className="collage-card">
                <span className="collage-kicker">Share Card · 1080&times;1350</span>
                <strong className="collage-title">Instagram &amp; WhatsApp Ready</strong>
                <p className="collage-desc">
                  Download portrait cards to pass on a trace of good each day.
                </p>
              </Link>
            </div>

            {/* Column 2: Verified Surahs + Prayer Times */}
            <div className="night-collage-col night-collage-col-raised">
              <div className="collage-card collage-card-surahs">
                <span className="collage-kicker">Verified Quran Index</span>
                <ul className="collage-surah-list">
                  {topThreeSurahs.map((surah) => (
                    <li key={surah.number} className="collage-surah-row">
                      <Link
                        href={href(`/quran/${surah.number}`)}
                        className="collage-surah-link"
                      >
                        <span className="collage-surah-num">{surah.number}</span>
                        <span className="collage-surah-meta">
                          <strong>{surah.transliterationName}</strong>
                          <span>
                            {surah.englishName} &middot; {surah.ayahCount} ayahs
                          </span>
                        </span>
                        <span
                          className="collage-surah-ar"
                          lang="ar"
                          dir="rtl"
                        >
                          {surah.arabicName}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <Link href={href('/prayer-times')} className="collage-card collage-card-lamp">
                <span className="collage-kicker-dark">Sri Lanka &amp; Worldwide</span>
                <strong className="collage-title-dark">
                  8 Sri Lankan Cities + GPS
                </strong>
                <p className="collage-desc-dark">
                  Colombo, Kandy, Galle, Jaffna, Trincomalee, Batticaloa,
                  Kurunegala &amp; Puttalam.
                </p>
              </Link>
            </div>

            {/* Column 3: Qibla + Surah 1 Opening */}
            <div className="night-collage-col">
              <Link href={href('/qibla')} className="collage-card">
                <span className="collage-kicker">Qibla Direction</span>
                <strong className="collage-big-num">295&deg; WNW</strong>
                <p className="collage-desc">
                  Degree bearing from True North plus live phone compass support.
                </p>
              </Link>

              <Link href={href('/quran/1')} className="collage-card">
                <span className="collage-kicker">Surah 1 · Al-Faatiha</span>
                <p className="collage-arabic" lang="ar" dir="rtl">
                  {openingArabic}
                </p>
                <p className="collage-desc">{openingTranslation}</p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: 6-Card Explore Resources Grid */}
      <section className="home-resources-band" aria-labelledby="explore-resources-heading">
        <div className="container">
          <div className="section-center-head">
            <h2 id="explore-resources-heading" className="home-section-title">
              EXPLORE OUR ONLINE ISLAMIC RESOURCES
            </h2>
            <p className="home-section-subtitle">
              Every section is built for clarity, accessibility, and trusted
              source attribution.
            </p>
          </div>

          <div className="resources-six-grid">
            {resourceCards.map((card) => (
              <Link
                key={card.href}
                href={href(card.href)}
                className="resource-tile"
              >
                <div className="resource-tile-top">
                  <ResourceIcon name={card.icon} />
                  <span className="resource-tile-arrow" aria-hidden="true">
                    &#8599;
                  </span>
                </div>
                <h3 className="resource-tile-title">{card.title}</h3>
                <p className="resource-tile-desc">{card.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Our Principles + Upcoming Mobile App Card */}
      <section className="home-closing-band" aria-labelledby="principles-heading">
        <div className="container">
          <div className="section-center-head">
            <h2 id="principles-heading" className="home-section-title">
              BUILT WITH CARE &amp; TRUST
            </h2>
            <p className="home-section-subtitle">
              Designed as sadaqah jariyah — clear, private, and grounded in
              verified sources.
            </p>
          </div>

          <div className="principles-grid">
            {principles.map((item) => (
              <article key={item.title} className="card principle-card">
                <span className="badge">{item.badge}</span>
                <h3 className="principle-title">{item.title}</h3>
                <p className="principle-body">{item.body}</p>
              </article>
            ))}
          </div>

          <div className="app-banner-card">
            <div className="app-banner-left">
              <span className="next-prayer-kicker">Next milestone</span>
              <h2 className="app-banner-title">FLUTTER MOBILE APP COMING NEXT</h2>
              <p className="app-banner-desc">
                DeenAthar&apos;s Supabase backend is already structured to share
                verified Du&apos;as, Learn content, and daily plans with our
                upcoming Android and iOS app.
              </p>

              <div className="app-banner-actions">
                <Link href={href('/prayer-times')} className="btn btn-primary">
                  Use web app now
                </Link>
                <Link href={href('/privacy')} className="btn btn-secondary">
                  Read privacy promise
                </Link>
              </div>

              <div className="app-banner-stats">
                <div className="app-stat">
                  <strong>114</strong>
                  <span>Verified Surahs</span>
                </div>
                <div className="app-stat">
                  <strong>8</strong>
                  <span>Sri Lankan Cities</span>
                </div>
                <div className="app-stat">
                  <strong>0</strong>
                  <span>Ad Trackers</span>
                </div>
              </div>
            </div>

            <div className="app-banner-phone-wrap" aria-hidden="true">
              <IphoneProMaxFrame
                finish="night-titanium"
                statusTheme="light"
                statusTime="9:41"
                showGlassOrb
                decorative
                className="ipm-banner-size"
              >
                <div className="phone-screen-night ipm-banner-screen">
                  <div className="phone-splash-center">
                    <Logo variant="night" size={62} decorative />
                    <span className="phone-splash-brand">DeenAthar</span>
                    <span className="phone-splash-tag">
                      Leave a trace of good.
                    </span>
                    <span className="phone-banner-pill">Web · iOS · Android</span>
                  </div>
                </div>
              </IphoneProMaxFrame>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
