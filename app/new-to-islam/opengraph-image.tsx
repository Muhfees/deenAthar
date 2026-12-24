import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'New to Islam starting guides — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function NewToIslamOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Learn',
    title: 'New to Islam',
    subtitle:
      'Clear, welcoming, source-backed introductory guides reviewed before publication.',
  });
}
