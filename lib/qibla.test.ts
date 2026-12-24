import { describe, expect, it } from 'vitest';
import { getCityById } from './cities';
import {
  extractDeviceHeading,
  formatDegrees,
  getCardinalDirection,
  getQiblaBearing,
  getRelativeQiblaAngle,
  getShortestTurnDegrees,
  normalizeAngle,
} from './qibla';

describe('Qibla bearing calculations', () => {
  it('computes West-Northwest Qibla bearings for major Sri Lankan cities', () => {
    const cityIds = ['colombo', 'kandy', 'jaffna', 'trincomalee'] as const;

    for (const id of cityIds) {
      const city = getCityById(id);
      const bearing = getQiblaBearing(city.latitude, city.longitude);

      expect(bearing).toBeGreaterThanOrEqual(290);
      expect(bearing).toBeLessThanOrEqual(300);
      expect(getCardinalDirection(bearing).short).toBe('WNW');
    }
  });

  it('computes sensible bearings outside Sri Lanka as well', () => {
    // London is northwest of Makkah -> Qibla is roughly East-Southeast (~119°)
    const london = getQiblaBearing(51.5074, -0.1278);
    expect(london).toBeGreaterThan(115);
    expect(london).toBeLessThan(123);

    // Nairobi is south of Makkah -> Qibla is roughly North (~7°)
    const nairobi = getQiblaBearing(-1.2921, 36.8219);
    expect(nairobi).toBeGreaterThan(3);
    expect(nairobi).toBeLessThan(12);
  });
});

describe('Compass angle and sensor helpers', () => {
  it('normalizes negative and overflow angles into [0, 360)', () => {
    expect(normalizeAngle(-30)).toBe(330);
    expect(normalizeAngle(360)).toBe(0);
    expect(normalizeAngle(725)).toBe(5);
  });

  it('computes relative pointer angle and shortest turn across 0°/360°', () => {
    expect(getRelativeQiblaAngle(295, 295)).toBe(0);
    expect(getShortestTurnDegrees(10, 350)).toBe(20);
    expect(getShortestTurnDegrees(350, 10)).toBe(-20);
    expect(getShortestTurnDegrees(180, 0)).toBe(180);
  });

  it('extracts iOS webkitCompassHeading and Android absolute alpha', () => {
    expect(extractDeviceHeading({ webkitCompassHeading: 295.4 })).toBeCloseTo(
      295.4
    );
    expect(extractDeviceHeading({ alpha: 65, absolute: true })).toBe(295);
    expect(extractDeviceHeading({ alpha: 65, absolute: false })).toBeNull();
    expect(extractDeviceHeading({ alpha: null, absolute: true })).toBeNull();
  });

  it('formats degree labels and cardinal names cleanly', () => {
    expect(formatDegrees(294.7)).toBe('295°');
    expect(formatDegrees(359.8)).toBe('0°');
    expect(getCardinalDirection(0)).toEqual({ short: 'N', full: 'North' });
    expect(getCardinalDirection(90)).toEqual({ short: 'E', full: 'East' });
  });
});
