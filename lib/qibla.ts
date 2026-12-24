import { Coordinates, Qibla } from 'adhan';

export interface OrientationSample {
  alpha?: number | null;
  absolute?: boolean;
  webkitCompassHeading?: number;
}

const COMPASS_POINTS = [
  { short: 'N', full: 'North' },
  { short: 'NNE', full: 'North-Northeast' },
  { short: 'NE', full: 'Northeast' },
  { short: 'ENE', full: 'East-Northeast' },
  { short: 'E', full: 'East' },
  { short: 'ESE', full: 'East-Southeast' },
  { short: 'SE', full: 'Southeast' },
  { short: 'SSE', full: 'South-Southeast' },
  { short: 'S', full: 'South' },
  { short: 'SSW', full: 'South-Southwest' },
  { short: 'SW', full: 'Southwest' },
  { short: 'WSW', full: 'West-Southwest' },
  { short: 'W', full: 'West' },
  { short: 'WNW', full: 'West-Northwest' },
  { short: 'NW', full: 'Northwest' },
  { short: 'NNW', full: 'North-Northwest' },
] as const;

/**
 * Normalizes any angle in degrees into [0, 360).
 */
export function normalizeAngle(degrees: number): number {
  const wrapped = degrees % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

/**
 * Calculates the Qibla bearing in degrees clockwise from True North [0, 360)
 * using adhan's built-in Qibla formula.
 */
export function getQiblaBearing(latitude: number, longitude: number): number {
  const bearing = Qibla(new Coordinates(latitude, longitude));
  return normalizeAngle(bearing);
}

/**
 * Returns the 16-point compass abbreviation and full name (e.g., "WNW", "West-Northwest").
 */
export function getCardinalDirection(degrees: number): {
  short: string;
  full: string;
} {
  const normalized = normalizeAngle(degrees);
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_POINTS[index];
}

/**
 * Computes the clockwise angle [0, 360) for the Qibla pointer relative to the
 * direction the top of the phone is currently pointing.
 */
export function getRelativeQiblaAngle(
  qiblaBearing: number,
  deviceHeading: number
): number {
  return normalizeAngle(qiblaBearing - deviceHeading);
}

/**
 * Computes the shortest turn in degrees (-180, 180] needed to face the Qibla.
 * Positive means turn right (clockwise); negative means turn left (counter-clockwise).
 */
export function getShortestTurnDegrees(
  qiblaBearing: number,
  deviceHeading: number
): number {
  const relative = getRelativeQiblaAngle(qiblaBearing, deviceHeading);
  if (relative > 180) {
    return relative - 360;
  }
  return relative;
}

/**
 * Extracts a clockwise compass heading [0, 360) from a DeviceOrientationEvent.
 * - iOS Safari exposes `webkitCompassHeading` directly (0 = North, 90 = East).
 * - Android / standard browsers expose `alpha` counter-clockwise from North when `absolute` is true.
 * Returns null if the event does not contain an absolute compass reading.
 */
export function extractDeviceHeading(sample: OrientationSample): number | null {
  if (
    typeof sample.webkitCompassHeading === 'number' &&
    Number.isFinite(sample.webkitCompassHeading)
  ) {
    return normalizeAngle(sample.webkitCompassHeading);
  }

  if (
    sample.absolute === true &&
    typeof sample.alpha === 'number' &&
    Number.isFinite(sample.alpha)
  ) {
    return normalizeAngle(360 - sample.alpha);
  }

  return null;
}

/**
 * Formats a degree reading for display (e.g., 294.7 -> "295°").
 */
export function formatDegrees(degrees: number): string {
  const rounded = Math.round(normalizeAngle(degrees)) % 360;
  return `${rounded}°`;
}
