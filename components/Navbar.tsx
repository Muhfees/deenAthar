'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  LOCALE_META,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
  withLocalePrefix,
} from '@/lib/i18n/config';
import { isLocalePublished } from '@/lib/i18n/index';
import { useLocale } from './LocaleProvider';
import { Logo } from './Logo';

type DropdownKey = 'tools' | 'learn' | 'language' | null;

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={open ? 'nav-chevron nav-chevron-open' : 'nav-chevron'}
    >
      <path
        d="M3.25 5.25L7 9L10.75 5.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  const rawPathname = usePathname() || '/';
  const { pathname: normalizedPathname } = stripLocalePrefix(rawPathname);
  const { locale, messages, href } = useLocale();

  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const toolsItems = [
    {
      label: messages.navPrayerTimes,
      href: '/prayer-times',
      description: messages.navPrayerTimesDesc,
    },
    {
      label: messages.navQibla,
      href: '/qibla',
      description: messages.navQiblaDesc,
    },
    {
      label: messages.navTasbih,
      href: '/tasbih',
      description: messages.navTasbihDesc,
    },
    {
      label: messages.navDailyPlan,
      href: '/daily-plan',
      description: messages.navDailyPlanDesc,
    },
  ];

  const learnItems = [
    {
      label: messages.nav99Names,
      href: '/99-names',
      description: messages.nav99NamesDesc,
    },
    {
      label: messages.navProphetStories,
      href: '/prophet-stories',
      description: messages.navProphetStoriesDesc,
    },
    {
      label: messages.navHadith,
      href: '/hadith',
      description: messages.navHadithDesc,
    },
    {
      label: messages.navNewToIslam,
      href: '/new-to-islam',
      description: messages.navNewToIslamDesc,
    },
  ];

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [rawPathname]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isToolsActive = toolsItems.some(
    (item) => normalizedPathname === item.href
  );
  const isLearnActive = learnItems.some(
    (item) => normalizedPathname === item.href
  );
  const currentLocaleInfo = LOCALE_META[locale];

  function toggleDropdown(key: Exclude<DropdownKey, null>) {
    setOpenDropdown((current) => (current === key ? null : key));
  }

  return (
    <header className="site-header" ref={navRef}>
      <div className="container nav-bar">
        <Link href={href('/')} className="nav-brand">
          <Logo variant="night" size={36} decorative />
          <span className="nav-brand-name">{messages.siteName}</span>
        </Link>

        <nav className="nav-desktop" aria-label="Main navigation">
          <Link
            href={href('/quran')}
            className={
              normalizedPathname === '/quran' ||
              normalizedPathname.startsWith('/quran/')
                ? 'nav-link nav-link-active'
                : 'nav-link'
            }
          >
            {messages.navQuran}
          </Link>
          <Link
            href={href('/duas')}
            className={
              normalizedPathname === '/duas' ||
              normalizedPathname.startsWith('/duas/')
                ? 'nav-link nav-link-active'
                : 'nav-link'
            }
          >
            {messages.navDuas}
          </Link>

          <div className="nav-dropdown">
            <button
              type="button"
              className={
                openDropdown === 'tools' || isToolsActive
                  ? 'nav-trigger nav-trigger-active'
                  : 'nav-trigger'
              }
              aria-expanded={openDropdown === 'tools'}
              aria-controls="nav-tools-menu"
              onClick={() => toggleDropdown('tools')}
            >
              <span>{messages.navTools}</span>
              <ChevronIcon open={openDropdown === 'tools'} />
            </button>
            {openDropdown === 'tools' && (
              <div id="nav-tools-menu" className="nav-menu">
                {toolsItems.map((item) => (
                  <Link
                    key={item.href}
                    href={href(item.href)}
                    className={
                      normalizedPathname === item.href
                        ? 'nav-menu-item nav-menu-item-active'
                        : 'nav-menu-item'
                    }
                  >
                    <span className="nav-menu-title">{item.label}</span>
                    <span className="nav-menu-desc">{item.description}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="nav-dropdown">
            <button
              type="button"
              className={
                openDropdown === 'learn' || isLearnActive
                  ? 'nav-trigger nav-trigger-active'
                  : 'nav-trigger'
              }
              aria-expanded={openDropdown === 'learn'}
              aria-controls="nav-learn-menu"
              onClick={() => toggleDropdown('learn')}
            >
              <span>{messages.navLearn}</span>
              <ChevronIcon open={openDropdown === 'learn'} />
            </button>
            {openDropdown === 'learn' && (
              <div id="nav-learn-menu" className="nav-menu">
                {learnItems.map((item) => (
                  <Link
                    key={item.href}
                    href={href(item.href)}
                    className={
                      normalizedPathname === item.href
                        ? 'nav-menu-item nav-menu-item-active'
                        : 'nav-menu-item'
                    }
                  >
                    <span className="nav-menu-title">{item.label}</span>
                    <span className="nav-menu-desc">{item.description}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="nav-actions-desktop">
          <div className="nav-dropdown">
            <button
              type="button"
              className={
                openDropdown === 'language'
                  ? 'nav-trigger nav-trigger-active'
                  : 'nav-trigger'
              }
              aria-expanded={openDropdown === 'language'}
              aria-controls="nav-language-menu"
              aria-label={`${messages.navLanguageMenu}: ${currentLocaleInfo.englishName}`}
              onClick={() => toggleDropdown('language')}
            >
              <span>{currentLocaleInfo.nativeName}</span>
              <ChevronIcon open={openDropdown === 'language'} />
            </button>
            {openDropdown === 'language' && (
              <div id="nav-language-menu" className="nav-menu nav-menu-right">
                {SUPPORTED_LOCALES.map((code) => {
                  const info = LOCALE_META[code];
                  const published = isLocalePublished(code);
                  const targetHref = withLocalePrefix(normalizedPathname, code);
                  const isActive = locale === code;
                  return (
                    <Link
                      key={code}
                      href={targetHref}
                      hrefLang={code}
                      className={
                        isActive
                          ? 'nav-menu-item nav-menu-item-active'
                          : 'nav-menu-item'
                      }
                    >
                      <span className="nav-menu-title">
                        {info.nativeName}{' '}
                        {info.nativeName !== info.englishName
                          ? `(${info.englishName})`
                          : ''}
                      </span>
                      <span className="nav-menu-desc">
                        {isActive
                          ? 'Current'
                          : published
                            ? `/${code}`
                            : `${messages.languageInReviewTag} (/${code})`}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link href={href('/support')} className="btn btn-primary nav-support-btn">
            {messages.navSupport}
          </Link>
        </div>

        <button
          type="button"
          className="nav-mobile-toggle"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? messages.navCloseMenu : messages.navOpenMenu}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 7H20M4 12H20M4 17H20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          className="mobile-drawer"
          aria-label="Mobile navigation"
        >
          <div className="container mobile-drawer-inner">
            <div className="mobile-nav-group">
              <Link
                href={href('/quran')}
                className={
                  normalizedPathname === '/quran'
                    ? 'mobile-nav-link mobile-nav-link-active'
                    : 'mobile-nav-link'
                }
              >
                {messages.navQuran}
              </Link>
              <Link
                href={href('/duas')}
                className={
                  normalizedPathname === '/duas'
                    ? 'mobile-nav-link mobile-nav-link-active'
                    : 'mobile-nav-link'
                }
              >
                {messages.navDuas}
              </Link>
            </div>

            <div className="mobile-nav-group">
              <p className="mobile-nav-heading">{messages.navTools}</p>
              {toolsItems.map((item) => (
                <Link
                  key={item.href}
                  href={href(item.href)}
                  className={
                    normalizedPathname === item.href
                      ? 'mobile-nav-link mobile-nav-link-active'
                      : 'mobile-nav-link'
                  }
                >
                  <span>{item.label}</span>
                  <span className="mobile-nav-desc">{item.description}</span>
                </Link>
              ))}
            </div>

            <div className="mobile-nav-group">
              <p className="mobile-nav-heading">{messages.navLearn}</p>
              {learnItems.map((item) => (
                <Link
                  key={item.href}
                  href={href(item.href)}
                  className={
                    normalizedPathname === item.href
                      ? 'mobile-nav-link mobile-nav-link-active'
                      : 'mobile-nav-link'
                  }
                >
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            <div className="mobile-nav-group">
              <p className="mobile-nav-heading">{messages.navLanguageMenu}</p>
              <div className="mobile-lang-switcher">
                {SUPPORTED_LOCALES.map((code) => {
                  const info = LOCALE_META[code];
                  const targetHref = withLocalePrefix(normalizedPathname, code);
                  const isActive = locale === code;
                  return (
                    <Link
                      key={code}
                      href={targetHref}
                      hrefLang={code}
                      className={
                        isActive
                          ? 'mobile-nav-link mobile-nav-link-active'
                          : 'mobile-nav-link'
                      }
                    >
                      <span>
                        {info.nativeName}
                        {!isLocalePublished(code)
                          ? ` (${messages.languageInReviewTag})`
                          : ''}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mobile-nav-footer">
              <Link
                href={href('/support')}
                className="btn btn-primary mobile-support-btn"
              >
                {messages.navSupport}
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
