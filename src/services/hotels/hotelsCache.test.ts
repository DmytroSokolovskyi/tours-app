import { afterEach, describe, expect, it } from 'vitest';
import { hotelsCache } from './hotelsCache';
import type { Hotel } from '@/models/hotel';

const sampleHotel: Hotel = {
  id: 1,
  name: 'Sample',
  img: '',
  cityId: 10,
  cityName: 'City',
  countryId: '43',
  countryName: 'Country',
  description: '',
  services: { wifi: 'yes' },
};

describe('hotelsCache', () => {
  afterEach(() => hotelsCache.clear());

  it('returns undefined for unknown id', () => {
    expect(hotelsCache.getHotel(999)).toBeUndefined();
  });

  it('setHotel + getHotel returns the saved hotel', () => {
    hotelsCache.setHotel(sampleHotel.id, sampleHotel);
    expect(hotelsCache.getHotel(sampleHotel.id)).toBe(sampleHotel);
  });

  it('clear empties the cache', () => {
    hotelsCache.setHotel(sampleHotel.id, sampleHotel);
    hotelsCache.clear();
    expect(hotelsCache.getHotel(sampleHotel.id)).toBeUndefined();
  });
});
