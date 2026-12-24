'use client';

import { useState } from 'react';
import {
  buildShareCaption,
  DailyAyahRecord,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
} from '@/lib/daily-ayah';

interface ShareCardClientProps {
  record: DailyAyahRecord;
  imageUrl: string;
}

export function ShareCardClient({ record, imageUrl }: ShareCardClientProps) {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  async function handleNativeShare() {
    if (typeof navigator === 'undefined' || !('share' in navigator)) {
      setStatusMessage(
        'Direct sharing is not supported in this browser. Use Download PNG to save and post on Instagram or WhatsApp.'
      );
      return;
    }

    setSharing(true);
    setStatusMessage(null);

    try {
      const pageUrl = window.location.href;
      const caption = buildShareCaption(record, pageUrl);
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const file = new File([blob], 'deenathar-daily-ayah-1080x1350.png', {
        type: 'image/png',
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'DeenAthar — Daily Ayah',
          text: caption,
          files: [file],
        });
        setStatusMessage('Share sheet opened.');
      } else {
        await navigator.share({
          title: 'DeenAthar — Daily Ayah',
          text: caption,
          url: pageUrl,
        });
        setStatusMessage('Share link opened. Use Download PNG to share the image directly.');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setStatusMessage(null);
      } else {
        setStatusMessage(
          'Could not open the share menu. Use Download PNG to save the image instead.'
        );
      }
    } finally {
      setSharing(false);
    }
  }

  async function handleCopyLink() {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      setStatusMessage('Copy is not supported in this browser. Copy the URL from your address bar.');
      return;
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatusMessage('Page link copied to clipboard.');
    } catch {
      setStatusMessage('Could not copy the link. Copy it from your browser address bar.');
    }
  }

  return (
    <div className="share-layout">
      <div className="share-preview-col">
        <div className="card share-preview-card">
          <div className="share-preview-frame">
            {/* Standard img tag ensures exact 1080x1350 PNG route renders directly */}
            <img
              src={imageUrl}
              alt={
                record.status === 'published'
                  ? `Daily ayah share card (${record.reference})`
                  : 'Daily ayah share card draft preview marked NEEDS SOURCE'
              }
              width={SHARE_CARD_WIDTH}
              height={SHARE_CARD_HEIGHT}
              className="share-preview-img"
            />
          </div>
        </div>
      </div>

      <aside className="prayer-controls-col" aria-label="Share card actions">
        <section className="card controls-card">
          <div className="share-badges">
            <span className="badge">
              {SHARE_CARD_WIDTH} &times; {SHARE_CARD_HEIGHT} px
            </span>
            <span className="badge">
              {record.status === 'published' ? 'Published' : 'Draft · [NEEDS SOURCE]'}
            </span>
          </div>

          <h2 className="controls-title">Instagram &amp; WhatsApp card</h2>
          <p className="muted-note share-copy">
            Sized in 4:5 portrait format (1080 &times; 1350 PNG) so it fits cleanly
            in Instagram feed posts and WhatsApp messages.
          </p>

          {record.status === 'draft' && (
            <p className="mosque-note">
              Status: <strong>Draft ({record.reference})</strong>. Verified Quran
              text and translations will appear here automatically after Stage 5
              imports an approved, licensed Quran source.
            </p>
          )}

          <div className="share-actions">
            <a
              href={`${imageUrl}?download=1`}
              download="deenathar-daily-ayah-1080x1350.png"
              className="btn btn-primary location-btn"
            >
              Download PNG (1080 &times; 1350)
            </a>

            <button
              type="button"
              className="btn btn-night location-btn"
              onClick={handleNativeShare}
              disabled={sharing}
            >
              {sharing ? 'Preparing image...' : 'Share image'}
            </button>

            <button
              type="button"
              className="btn btn-secondary location-btn"
              onClick={handleCopyLink}
            >
              Copy page link
            </button>
          </div>

          {statusMessage && (
            <p role="status" className="location-status location-status-info">
              {statusMessage}
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
