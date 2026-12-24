import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = "Authentic Du'as with verified sources — DeenAthar";
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function DuasOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Verified Collection',
    title: "Daily Du'as",
    subtitle:
      'Browse categories, search, and read reviewed du\u2019as with Arabic text, translation, source book, reference, and grading.',
  });
}
