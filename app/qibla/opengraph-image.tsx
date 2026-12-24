import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'Qibla direction and compass — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function QiblaOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Daily Tools',
    title: 'Qibla direction',
    subtitle:
      'Find the Qibla bearing in degrees from North, plus a live compass on supported phones.',
  });
}
