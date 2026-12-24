import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'Prophet stories — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function ProphetStoriesOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Learn',
    title: 'Prophet stories',
    subtitle:
      'Reviewed stories and lessons from the Prophets grounded in authentic sources.',
  });
}
