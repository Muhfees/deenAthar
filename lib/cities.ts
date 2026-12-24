export interface City {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

export const SRI_LANKA_TIME_ZONE = 'Asia/Colombo';

export const CITIES: readonly City[] = [
  {
    id: 'colombo',
    name: 'Colombo',
    latitude: 6.9271,
    longitude: 79.8612,
    timeZone: SRI_LANKA_TIME_ZONE,
  },
  {
    id: 'kandy',
    name: 'Kandy',
    latitude: 7.2906,
    longitude: 80.6337,
    timeZone: SRI_LANKA_TIME_ZONE,
  },
  {
    id: 'galle',
    name: 'Galle',
    latitude: 6.0535,
    longitude: 80.221,
    timeZone: SRI_LANKA_TIME_ZONE,
  },
  {
    id: 'jaffna',
    name: 'Jaffna',
    latitude: 9.6615,
    longitude: 80.0255,
    timeZone: SRI_LANKA_TIME_ZONE,
  },
  {
    id: 'trincomalee',
    name: 'Trincomalee',
    latitude: 8.5874,
    longitude: 81.2152,
    timeZone: SRI_LANKA_TIME_ZONE,
  },
  {
    id: 'batticaloa',
    name: 'Batticaloa',
    latitude: 7.731,
    longitude: 81.6747,
    timeZone: SRI_LANKA_TIME_ZONE,
  },
  {
    id: 'kurunegala',
    name: 'Kurunegala',
    latitude: 7.4863,
    longitude: 80.3647,
    timeZone: SRI_LANKA_TIME_ZONE,
  },
  {
    id: 'puttalam',
    name: 'Puttalam',
    latitude: 8.0362,
    longitude: 79.8283,
    timeZone: SRI_LANKA_TIME_ZONE,
  },
] as const;

export const DEFAULT_CITY_ID = 'colombo';

export function getCityById(id: string): City {
  return CITIES.find((city) => city.id === id) ?? CITIES[0];
}
