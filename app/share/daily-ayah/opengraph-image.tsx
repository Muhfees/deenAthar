import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'Daily ayah 1080x1350 share card — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function ShareDailyAyahOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Share Card · 1080 × 1350',
    title: 'Daily ayah card',
    subtitle:
      'Portrait 1080x1350 PNG share card ready for Instagram and WhatsApp.',
  });
}
