import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';
import { SITE } from '@/lib/site';

export const runtime = 'nodejs';
export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Free Islamic Companion',
    title: SITE.tagline,
    subtitle: SITE.description,
  });
}
