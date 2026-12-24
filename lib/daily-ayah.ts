import { SRI_LANKA_TIME_ZONE } from './cities';

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;

export type DailyAyahStatus = 'draft' | 'published';

export interface DailyAyahRecord {
  status: DailyAyahStatus;
  dateLabel: string;
  arabicText: string | null;
  translation: string;
  reference: string;
  translator: string | null;
}

export function formatDailyAyahDate(
  instant: Date = new Date(),
  timeZone: string = SRI_LANKA_TIME_ZONE
): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(instant);
}

/**
 * Returns today's daily ayah record for the 1080x1350 share card.
 *
 * Religious content rule: never invent, type, or guess Quranic text or translations.
 * Until Stage 5 imports verified Quran text from an approved licensed source, this
 * record remains in "draft" status marked with [NEEDS SOURCE].
 */
export function getDailyAyahRecord(instant: Date = new Date()): DailyAyahRecord {
  return {
    status: 'draft',
    dateLabel: formatDailyAyahDate(instant),
    arabicText: null,
    translation:
      'Verified daily ayah text will appear here once Quran text and translations are imported from an approved source.',
    reference: '[NEEDS SOURCE]',
    translator: null,
  };
}

export function buildShareCaption(record: DailyAyahRecord, pageUrl: string): string {
  if (record.status === 'published' && record.arabicText) {
    return `"${record.translation}" — ${record.reference}\n\nDeenAthar — Leave a trace of good.\n${pageUrl}`;
  }
  return `DeenAthar Daily Ayah Share Card (1080x1350 preview)\n${pageUrl}`;
}
