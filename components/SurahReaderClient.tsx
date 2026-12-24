'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildEveryAyahAudioUrl,
  DEFAULT_QURAN_PREFERENCES,
  formatAyahKey,
  QURAN_FONT_SIZES,
  QURAN_RECITERS,
  QuranBookmark,
  QuranFontSizeId,
  QuranLastRead,
  QuranReaderPreferences,
  QuranReciterId,
  QuranSurahDetail,
  QuranTranslationSourceInfo,
  toggleBookmarkList,
} from '@/lib/quran';
import {
  loadLastReadPosition,
  loadQuranBookmarks,
  loadQuranPreferences,
  saveLastReadPosition,
  saveQuranBookmarks,
  saveQuranPreferences,
} from '@/lib/quran-storage';

interface SurahReaderClientProps {
  surah: QuranSurahDetail;
  translations: QuranTranslationSourceInfo[];
  arabicSourceName: string;
  arabicSourceUrl: string;
  arabicLicense: string;
  arabicLicenseUrl: string;
}

export function SurahReaderClient({
  surah,
  translations,
  arabicSourceName,
  arabicSourceUrl,
  arabicLicense,
  arabicLicenseUrl,
}: SurahReaderClientProps) {
  const allowedTranslationKeys = translations.map((item) => item.key);

  const [prefs, setPrefs] = useState<QuranReaderPreferences>(
    DEFAULT_QURAN_PREFERENCES
  );
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);
  const [lastRead, setLastRead] = useState<QuranLastRead | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeAyah, setActiveAyah] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(true);

  useEffect(() => {
    setPrefs(loadQuranPreferences(allowedTranslationKeys));
    setBookmarks(loadQuranBookmarks());
    setLastRead(loadLastReadPosition());
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stop audio cleanly if leaving the surah page.
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  function updatePreferences(next: QuranReaderPreferences) {
    setPrefs(next);
    saveQuranPreferences(next);
  }

  function handleMarkLastRead(ayahNumber: number) {
    const saved = saveLastReadPosition(surah.number, ayahNumber);
    setLastRead(saved);
  }

  function handleToggleBookmark(ayahNumber: number) {
    const updated = toggleBookmarkList(bookmarks, surah.number, ayahNumber);
    setBookmarks(updated);
    saveQuranBookmarks(updated);
  }

  const playAyah = useCallback(
    (ayahNumber: number, reciterOverride?: QuranReciterId) => {
      const audio = audioRef.current;
      if (!audio) {
        return;
      }

      const reciter = reciterOverride ?? prefs.reciterId;
      const url = buildEveryAyahAudioUrl(reciter, surah.number, ayahNumber);

      setAudioError(null);
      setActiveAyah(ayahNumber);
      setAudioLoading(true);
      handleMarkLastRead(ayahNumber);

      audio.src = url;
      audio.load();
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setAudioLoading(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setAudioLoading(false);
          setAudioError(
            'Could not play this audio right now. Check your internet connection or try another reciter.'
          );
        });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [prefs.reciterId, surah.number]
  );

  function handleTogglePlayAyah(ayahNumber: number) {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (activeAyah === ayahNumber && isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (activeAyah === ayahNumber && !isPlaying && audio.src) {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setAudioError(null);
        })
        .catch(() => {
          setAudioError('Could not resume playback.');
        });
      return;
    }

    playAyah(ayahNumber);
  }

  function handlePlayerPlayPause() {
    const targetAyah = activeAyah ?? 1;
    handleTogglePlayAyah(targetAyah);
  }

  function handlePlayerPrev() {
    const prev = Math.max(1, (activeAyah ?? 1) - 1);
    playAyah(prev);
  }

  function handlePlayerNext() {
    const next = Math.min(surah.ayahCount, (activeAyah ?? 1) + 1);
    playAyah(next);
  }

  function handlePlayerStop() {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setAudioLoading(false);
    setActiveAyah(null);
    setAudioError(null);
  }

  function handleAudioEnded() {
    if (autoAdvance && activeAyah !== null && activeAyah < surah.ayahCount) {
      playAyah(activeAyah + 1);
    } else {
      setIsPlaying(false);
    }
  }

  function handleReciterChange(reciterId: QuranReciterId) {
    updatePreferences({ ...prefs, reciterId });
    if (activeAyah !== null && isPlaying) {
      playAyah(activeAyah, reciterId);
    }
  }

  const activeTranslationInfo =
    translations.find((item) => item.key === prefs.translationKey) ?? null;
  const activeReciter =
    QURAN_RECITERS.find((item) => item.id === prefs.reciterId) ??
    QURAN_RECITERS[0];

  return (
    <div className="quran-stack">
      {/* Hidden native audio element controlled by accessible buttons */}
      <audio
        ref={audioRef}
        preload="none"
        onEnded={handleAudioEnded}
        onPause={() => setIsPlaying(false)}
        onPlaying={() => {
          setIsPlaying(true);
          setAudioLoading(false);
        }}
        onError={() => {
          setIsPlaying(false);
          setAudioLoading(false);
          setAudioError(
            'Unable to load recitation audio. Please check your connection and try again.'
          );
        }}
      />

      {/* Reader controls */}
      <section className="card quran-controls-card" aria-label="Reading settings">
        <div className="quran-controls-grid">
          <div className="field-group">
            <label htmlFor="quran-translation-select" className="field-label">
              Translation
            </label>
            <select
              id="quran-translation-select"
              className="select-control"
              value={prefs.translationKey}
              onChange={(event) =>
                updatePreferences({
                  ...prefs,
                  translationKey: event.target.value,
                })
              }
            >
              {translations.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.title}
                </option>
              ))}
              <option value="none">Arabic only (hide translation)</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="quran-reciter-select" className="field-label">
              Reciter (EveryAyah)
            </label>
            <select
              id="quran-reciter-select"
              className="select-control"
              value={prefs.reciterId}
              onChange={(event) =>
                handleReciterChange(event.target.value as QuranReciterId)
              }
            >
              {QURAN_RECITERS.map((reciter) => (
                <option key={reciter.id} value={reciter.id}>
                  {reciter.name} ({reciter.bitrate})
                </option>
              ))}
            </select>
          </div>

          <fieldset className="madhab-group">
            <legend className="madhab-legend">Font size</legend>
            <div className="quran-font-row">
              {QURAN_FONT_SIZES.map((option) => {
                const isSelected = prefs.fontSize === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={
                      isSelected
                        ? 'tasbih-preset-btn tasbih-preset-btn-active'
                        : 'tasbih-preset-btn'
                    }
                    aria-pressed={isSelected}
                    onClick={() =>
                      updatePreferences({
                        ...prefs,
                        fontSize: option.id as QuranFontSizeId,
                      })
                    }
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Surah audio bar */}
        <div className="quran-audio-bar" aria-label="Surah audio player">
          <div className="quran-audio-info">
            <span className="quran-audio-status">
              {audioLoading
                ? `Loading ${formatAyahKey(surah.number, activeAyah ?? 1)}...`
                : activeAyah
                  ? `${isPlaying ? 'Playing' : 'Paused'} ${formatAyahKey(surah.number, activeAyah)} · ${activeReciter.name}`
                  : `Listen with ${activeReciter.name}`}
            </span>
          </div>

          <div className="quran-audio-buttons">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handlePlayerPrev}
              disabled={(activeAyah ?? 1) <= 1}
              aria-label="Previous ayah"
            >
              Prev
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePlayerPlayPause}
            >
              {isPlaying ? 'Pause' : activeAyah ? 'Resume' : 'Play from Ayah 1'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handlePlayerNext}
              disabled={(activeAyah ?? 1) >= surah.ayahCount}
              aria-label="Next ayah"
            >
              Next
            </button>
            {activeAyah !== null && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handlePlayerStop}
              >
                Stop
              </button>
            )}
          </div>

          <label className="quran-autoadvance-label">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(event) => setAutoAdvance(event.target.checked)}
            />
            <span>Play next ayah automatically</span>
          </label>
        </div>

        {audioError && (
          <p role="alert" className="location-status location-status-error">
            {audioError}
          </p>
        )}
      </section>

      {/* Verbatim Bismillah header from Tanzil where applicable */}
      {surah.bismillah && (
        <div className="card quran-bismillah-card">
          <p
            className={`quran-bismillah quran-arabic-${prefs.fontSize}`}
            lang="ar"
            dir="rtl"
          >
            {surah.bismillah}
          </p>
        </div>
      )}

      {/* Ayahs */}
      <ol className="quran-ayah-list">
        {surah.ayahs.map((ayah) => {
          const ayahKey = formatAyahKey(surah.number, ayah.number);
          const isBookmarked =
            hydrated &&
            bookmarks.some(
              (item) => item.surah === surah.number && item.ayah === ayah.number
            );
          const isLastRead =
            hydrated &&
            lastRead?.surah === surah.number &&
            lastRead?.ayah === ayah.number;
          const isThisPlaying = activeAyah === ayah.number && isPlaying;
          const translationEntry =
            prefs.translationKey !== 'none'
              ? ayah.translations[prefs.translationKey]
              : null;

          const cardClassName = [
            'card',
            'quran-ayah-card',
            isThisPlaying ? 'quran-ayah-card-playing' : '',
            isLastRead ? 'quran-ayah-card-lastread' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <li
              key={ayah.number}
              id={`ayah-${ayah.number}`}
              className={cardClassName}
            >
              <div className="quran-ayah-header">
                <div className="quran-ayah-badges">
                  <span className="quran-ayah-num">{ayahKey}</span>
                  {isLastRead && (
                    <span className="status-pill status-pill-published">
                      Last read
                    </span>
                  )}
                  {isThisPlaying && (
                    <span className="status-pill status-pill-reviewed">
                      Playing
                    </span>
                  )}
                </div>

                <div className="quran-ayah-actions">
                  <button
                    type="button"
                    className="btn btn-secondary quran-mini-btn"
                    onClick={() => handleTogglePlayAyah(ayah.number)}
                    aria-label={
                      isThisPlaying
                        ? `Pause ayah ${ayahKey}`
                        : `Play ayah ${ayahKey}`
                    }
                  >
                    {isThisPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    className={
                      isBookmarked
                        ? 'btn btn-primary quran-mini-btn'
                        : 'btn btn-secondary quran-mini-btn'
                    }
                    aria-pressed={isBookmarked}
                    onClick={() => handleToggleBookmark(ayah.number)}
                  >
                    {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary quran-mini-btn"
                    onClick={() => handleMarkLastRead(ayah.number)}
                  >
                    {isLastRead ? 'Saved' : 'Mark last read'}
                  </button>
                </div>
              </div>

              <p
                className={`quran-arabic-text quran-arabic-${prefs.fontSize}`}
                lang="ar"
                dir="rtl"
              >
                {ayah.arabicText}
              </p>

              {translationEntry && (
                <div className="quran-translation-block">
                  <p
                    className={`quran-translation-text quran-trans-${prefs.fontSize}`}
                  >
                    {translationEntry.text}
                  </p>
                  {translationEntry.footnotes && (
                    <details className="quran-footnotes">
                      <summary className="quran-footnotes-summary">
                        Translation notes
                      </summary>
                      <p className="quran-footnotes-body">
                        {translationEntry.footnotes}
                      </p>
                    </details>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {/* Bottom surah navigation */}
      <nav className="quran-surah-nav" aria-label="Surah navigation">
        {surah.number > 1 ? (
          <Link href={`/quran/${surah.number - 1}`} className="btn btn-secondary">
            &larr; Previous surah
          </Link>
        ) : (
          <span />
        )}
        <Link href="/quran" className="btn btn-night">
          All surahs
        </Link>
        {surah.number < 114 ? (
          <Link href={`/quran/${surah.number + 1}`} className="btn btn-secondary">
            Next surah &rarr;
          </Link>
        ) : (
          <span />
        )}
      </nav>

      {/* Attribution footer */}
      <aside className="card quran-credits-card" aria-label="Source attribution">
        <p className="privacy-hint">
          Arabic text:{' '}
          <a
            href={arabicSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            {arabicSourceName}
          </a>{' '}
          (
          <a
            href={arabicLicenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            {arabicLicense}
          </a>
          ).{' '}
          {activeTranslationInfo && (
            <>
              Translation: {activeTranslationInfo.title} (v
              {activeTranslationInfo.version}) via{' '}
              <a
                href={activeTranslationInfo.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                {activeTranslationInfo.sourceName}
              </a>
              .{' '}
            </>
          )}
          Audio: {activeReciter.name} via{' '}
          <a
            href="https://everyayah.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            EveryAyah.com
          </a>
          . Bookmarks, font size, and last-read position are saved only in your
          browser.
        </p>
      </aside>
    </div>
  );
}
