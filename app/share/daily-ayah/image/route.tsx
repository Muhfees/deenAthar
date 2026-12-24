import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import {
  getDailyAyahRecord,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
} from '@/lib/daily-ayah';
import { BrandLogoSvg, getBrandImageFonts } from '@/lib/og-image';
import { SITE } from '@/lib/site';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const fonts = getBrandImageFonts();
  const record = getDailyAyahRecord();
  const isDownload = request.nextUrl.searchParams.get('download') === '1';

  const headers: Record<string, string> = {
    'Cache-Control':
      record.status === 'published'
        ? 'public, max-age=3600, s-maxage=3600'
        : 'no-store',
  };

  if (isDownload) {
    headers['Content-Disposition'] =
      'attachment; filename="deenathar-daily-ayah-1080x1350.png"';
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#1B2350',
          color: '#FFFFFF',
          padding: '76px',
          fontFamily: 'Figtree',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: '4px solid #39458C',
            borderRadius: '36px',
            padding: '64px',
            backgroundColor: '#13193B',
          }}
        >
          {/* Top header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '12px 26px',
                borderRadius: '999px',
                backgroundColor: '#1B2350',
                border: '2px solid #39458C',
                color: '#F4B740',
                fontSize: '24px',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Daily Ayah
            </div>

            <span style={{ fontSize: '26px', color: '#CDD5F0' }}>
              {record.dateLabel}
            </span>
          </div>

          {/* Center ayah / draft content area */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '36px',
              padding: '32px 12px',
            }}
          >
            <div
              style={{
                width: '110px',
                height: '6px',
                borderRadius: '999px',
                backgroundColor: '#F4B740',
              }}
            />

            {record.status === 'published' && record.arabicText ? (
              <div
                style={{
                  fontFamily: 'Amiri',
                  fontSize: '58px',
                  lineHeight: 1.8,
                  color: '#FFFFFF',
                  direction: 'rtl',
                  textAlign: 'center',
                }}
              >
                {record.arabicText}
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  padding: '14px 28px',
                  borderRadius: '999px',
                  backgroundColor: '#F4B740',
                  color: '#1B2350',
                  fontFamily: 'Bricolage Grotesque',
                  fontSize: '28px',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                }}
              >
                DRAFT · {record.reference}
              </div>
            )}

            <div
              style={{
                fontFamily: 'Bricolage Grotesque',
                fontSize: record.status === 'published' ? '40px' : '38px',
                fontWeight: 700,
                lineHeight: 1.38,
                color: '#FFFFFF',
                maxWidth: '760px',
              }}
            >
              {record.translation}
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  fontSize: '28px',
                  fontWeight: 600,
                  color: '#F4B740',
                }}
              >
                {record.reference}
              </span>
              {record.translator && (
                <span style={{ fontSize: '22px', color: '#CDD5F0' }}>
                  Translation: {record.translator}
                </span>
              )}
            </div>

            <div
              style={{
                width: '110px',
                height: '6px',
                borderRadius: '999px',
                backgroundColor: '#39458C',
              }}
            />
          </div>

          {/* Footer brand bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '2px solid rgba(205, 213, 240, 0.22)',
              paddingTop: '32px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <BrandLogoSvg size={64} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span
                  style={{
                    fontFamily: 'Bricolage Grotesque',
                    fontSize: '36px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                  }}
                >
                  {SITE.name}
                </span>
                <span style={{ fontSize: '24px', color: '#F4B740' }}>
                  {SITE.tagline}
                </span>
              </div>
            </div>

            <span style={{ fontSize: '24px', color: '#CDD5F0' }}>
              deenathar.org
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: SHARE_CARD_WIDTH,
      height: SHARE_CARD_HEIGHT,
      headers,
      fonts: [
        {
          name: 'Bricolage Grotesque',
          data: fonts.bricolageBold,
          weight: 700,
          style: 'normal',
        },
        {
          name: 'Figtree',
          data: fonts.figtreeRegular,
          weight: 400,
          style: 'normal',
        },
        {
          name: 'Figtree',
          data: fonts.figtreeSemiBold,
          weight: 600,
          style: 'normal',
        },
        {
          name: 'Amiri',
          data: fonts.amiriRegular,
          weight: 400,
          style: 'normal',
        },
      ],
    }
  );
}
