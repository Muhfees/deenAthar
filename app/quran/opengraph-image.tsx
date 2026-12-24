import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'Read and listen to the Quran — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function QuranOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Verified Text & Audio',
    title: 'The Noble Quran',
    subtitle:
      'Read all 114 surahs with Uthmani Arabic text, English translations, bookmarks, and verse-by-verse audio.',
  });
}
