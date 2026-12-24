import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE } from './site';

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

interface LoadedFonts {
  bricolageBold: ArrayBuffer;
  figtreeRegular: ArrayBuffer;
  figtreeSemiBold: ArrayBuffer;
  amiriRegular: ArrayBuffer;
}

let cachedFonts: LoadedFonts | null = null;

function readFontBuffer(relativeSegments: string[]): ArrayBuffer {
  const filePath = path.join(process.cwd(), ...relativeSegments);
  const buffer = fs.readFileSync(filePath);
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  );
}

/**
 * Loads local @fontsource .woff fonts once so Open Graph and share card images
 * render with DeenAthar's real typography without external network calls.
 */
export function getBrandImageFonts(): LoadedFonts {
  if (cachedFonts) {
    return cachedFonts;
  }

  cachedFonts = {
    bricolageBold: readFontBuffer([
      'node_modules',
      '@fontsource',
      'bricolage-grotesque',
      'files',
      'bricolage-grotesque-latin-700-normal.woff',
    ]),
    figtreeRegular: readFontBuffer([
      'node_modules',
      '@fontsource',
      'figtree',
      'files',
      'figtree-latin-400-normal.woff',
    ]),
    figtreeSemiBold: readFontBuffer([
      'node_modules',
      '@fontsource',
      'figtree',
      'files',
      'figtree-latin-600-normal.woff',
    ]),
    amiriRegular: readFontBuffer([
      'node_modules',
      '@fontsource',
      'amiri',
      'files',
      'amiri-arabic-400-normal.woff',
    ]),
  };

  return cachedFonts;
}

export function BrandLogoSvg({ size = 56 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-5 -7 110 110"
      width={size}
      height={size}
    >
      <path
        d="M14 94V50C14 28 34 16 50 6C66 16 86 28 86 50V94"
        fill="none"
        stroke="#7F8FD6"
        strokeWidth="7"
      />
      <path
        d="M28 94V56C28 41 40 33 50 26C60 33 72 41 72 56V94"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="7"
      />
      <path
        d="M40 94V66C40 57 45 52 50 47C55 52 60 57 60 66V94Z"
        fill="#F4B740"
      />
    </svg>
  );
}

export function createOgImageResponse(options: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  const fonts = getBrandImageFonts();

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
          padding: '64px 72px',
          fontFamily: 'Figtree',
          border: '16px solid #39458C',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <BrandLogoSvg size={56} />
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
          </div>

          <div
            style={{
              display: 'flex',
              padding: '10px 22px',
              borderRadius: '999px',
              backgroundColor: '#39458C',
              color: '#F4B740',
              fontSize: '22px',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {options.eyebrow}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '940px',
          }}
        >
          <div
            style={{
              fontFamily: 'Bricolage Grotesque',
              fontSize: '72px',
              fontWeight: 700,
              lineHeight: 1.06,
              color: '#FFFFFF',
            }}
          >
            {options.title}
          </div>
          <div
            style={{
              fontSize: '30px',
              lineHeight: 1.4,
              color: '#CDD5F0',
            }}
          >
            {options.subtitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(205, 213, 240, 0.24)',
            paddingTop: '24px',
          }}
        >
          <span
            style={{
              fontSize: '24px',
              fontWeight: 600,
              color: '#F4B740',
            }}
          >
            {SITE.tagline}
          </span>
          <span style={{ fontSize: '22px', color: '#CDD5F0' }}>
            deenathar.org
          </span>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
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
      ],
    }
  );
}
