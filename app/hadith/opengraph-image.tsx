import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'Verified Hadith collection — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function HadithOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Learn',
    title: 'Hadith',
    subtitle:
      'Checked prophetic narrations with Arabic text, source book, reference number, and grading.',
  });
}
