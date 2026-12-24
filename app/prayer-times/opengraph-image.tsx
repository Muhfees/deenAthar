import { createOgImageResponse, OG_IMAGE_SIZE } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'Prayer times for Sri Lanka and worldwide — DeenAthar';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function PrayerTimesOpenGraphImage() {
  return createOgImageResponse({
    eyebrow: 'Daily Tools',
    title: 'Prayer times',
    subtitle:
      'Calculated Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha times for Sri Lankan cities and your location.',
  });
}
