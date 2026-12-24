import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'Digital Tasbih counter — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function TasbihOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Daily Tools',
    title: 'Tasbih counter',
    subtitle:
      'Keep count of your dhikr with 33, 99, or custom targets and reset with undo, saved in your browser.',
  });
}
