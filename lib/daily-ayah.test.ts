import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET } from '@/app/share/daily-ayah/image/route';
import {
  buildShareCaption,
  getDailyAyahRecord,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
} from './daily-ayah';

describe('Daily ayah share card', () => {
  it('uses exact 1080x1350 dimensions for Instagram and WhatsApp', () => {
    expect(SHARE_CARD_WIDTH).toBe(1080);
    expect(SHARE_CARD_HEIGHT).toBe(1350);
  });

  it('keeps daily ayah in draft status with [NEEDS SOURCE] until verified Quran import', () => {
    const record = getDailyAyahRecord(new Date('2026-12-24T05:00:00Z'));

    expect(record.status).toBe('draft');
    expect(record.arabicText).toBeNull();
    expect(record.reference).toBe('[NEEDS SOURCE]');
    expect(
      buildShareCaption(record, 'https://deenathar.org/share/daily-ayah')
    ).toContain('1080x1350');
  });

  it('renders a valid 1080x1350 PNG image response', async () => {
    const request = new NextRequest(
      'http://localhost:3000/share/daily-ayah/image?download=1'
    );
    const response = await GET(request);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('image/png');
    expect(response.headers.get('content-disposition')).toContain(
      'deenathar-daily-ayah-1080x1350.png'
    );

    const bytes = new Uint8Array(await response.arrayBuffer());
    // PNG magic signature: 89 50 4E 47 0D 0A 1A 0A
    expect(Array.from(bytes.slice(0, 8))).toEqual([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);

    // PNG IHDR width and height are big-endian 32-bit integers at bytes 16..23.
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const width = view.getUint32(16, false);
    const height = view.getUint32(20, false);
    expect(width).toBe(1080);
    expect(height).toBe(1350);
  });
});
