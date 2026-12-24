import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = '99 Names of Allah — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function NinetyNineNamesOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Learn',
    title: '99 Names of Allah',
    subtitle:
      'Study the Names of Allah with verified Quran and Hadith references and scholarly review.',
  });
}
