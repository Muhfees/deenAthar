'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import {
  filterSurahs,
  formatAyahKey,
  QuranBookmark,
  QuranLastRead,
  QuranSurahSummary,
  toggleBookmarkList,
} from '@/lib/quran';
import {
  loadLastReadPosition,
  loadQuranBookmarks,
  saveQuranBookmarks,
} from '@/lib/quran-storage';

interface SurahListClientProps {
  surahs: QuranSurahSummary[];
}

export function SurahListClient({ surahs }: SurahListClientProps) {
  const { messages, href } = useLocale();
  const [query, setQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [lastRead, setLastRead] = useState<QuranLastRead | null>(null);
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);

  useEffect(() => {
    setLastRead(loadLastReadPosition());
    setBookmarks(loadQuranBookmarks());
    setHydrated(true);
  }, []);

  const surahByNumber = new Map(surahs.map((s) => [s.number, s]));
  const filteredSurahs = filterSurahs(surahs, query);
  const lastReadSurah = lastRead ? surahByNumber.get(lastRead.surah) : null;

  function handleRemoveBookmark(surah: number, ayah: number) {
    const updated = toggleBookmarkList(bookmarks, surah, ayah);
    setBookmarks(updated);
    saveQuranBookmarks(updated);
  }

  return (
    <div className="quran-stack">
      {/* Last-read position & bookmarks (browser-saved, no account required) */}
      {hydrated && (lastReadSurah || bookmarks.length > 0) && (
        <div className="quran-saved-grid">
          {lastRead && lastReadSurah && (
            <section
              className="quran-resume-card"
              aria-labelledby="continue-reading-heading"
            >
              <span id="continue-reading-heading" className="next-prayer-kicker">
                Continue reading
              </span>
              <h2 className="quran-resume-title">
                {lastReadSurah.number}. {lastReadSurah.transliterationName}
              </h2>
              <p className="quran-resume-meta">
                Last read: Ayah {lastRead.ayah} of {lastReadSurah.ayahCount}
              </p>
              <div className="quran-resume-actions">
                <Link
                  href={href(`/quran/${lastRead.surah}#ayah-${lastRead.ayah}`)}
                  className="btn btn-primary"
                >
                  Resume at {formatAyahKey(lastRead.surah, lastRead.ayah)}
                </Link>
              </div>
            </section>
          )}

          {bookmarks.length > 0 && (
            <section
              className="card quran-bookmarks-card"
              aria-labelledby="quran-bookmarks-heading"
            >
              <h2 id="quran-bookmarks-heading" className="schedule-title">
                Bookmarks ({bookmarks.length})
              </h2>
              <ul className="quran-bookmark-list">
                {bookmarks.map((item) => {
                  const surahInfo = surahByNumber.get(item.surah);
                  const key = formatAyahKey(item.surah, item.ayah);
                  return (
                    <li key={key} className="quran-bookmark-row">
                      <Link
                        href={href(`/quran/${item.surah}#ayah-${item.ayah}`)}
                        className="quran-bookmark-link"
                      >
                        <strong>{key}</strong>
                        <span>
                          {surahInfo
                            ? `${surahInfo.transliterationName} — Ayah ${item.ayah}`
                            : `Surah ${item.surah}, Ayah ${item.ayah}`}
                        </span>
                      </Link>
                      <button
                        type="button"
                        className="btn btn-secondary quran-bookmark-remove"
                        aria-label={`Remove bookmark ${key}`}
                        onClick={() =>
                          handleRemoveBookmark(item.surah, item.ayah)
                        }
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Surah search */}
      <section className="card quran-search-card" aria-label="Filter surahs">
        <div className="field-group">
          <label htmlFor="surah-search-input" className="field-label">
            {messages.findSurahLabel}
          </label>
          <div className="dua-search-row">
            <input
              id="surah-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by number, name, meaning, or Meccan / Medinan..."
              className="input-control"
            />
            {query && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setQuery('')}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Surah cards */}
      {filteredSurahs.length === 0 ? (
        <div className="card dua-empty-card">
          <h2 className="schedule-title">No surah matched &ldquo;{query}&rdquo;</h2>
          <p className="muted-note">
            Try searching by surah number (1 to 114) or English name.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setQuery('')}
          >
            Show all 114 surahs
          </button>
        </div>
      ) : (
        <div className="surah-grid">
          {filteredSurahs.map((surah) => (
            <Link
              key={surah.number}
              href={href(`/quran/${surah.number}`)}
              className="surah-card"
            >
              <span className="surah-number" aria-hidden="true">
                {surah.number}
              </span>
              <div className="surah-info">
                <h2 className="surah-name">{surah.transliterationName}</h2>
                <p className="surah-meaning">{surah.englishName}</p>
                <p className="surah-meta">
                  {surah.revelationType} &middot; {surah.ayahCount} ayahs
                </p>
              </div>
              <span className="surah-arabic-name" lang="ar" dir="rtl">
                {surah.arabicName}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
