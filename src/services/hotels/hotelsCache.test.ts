import { afterEach, describe, expect, it, vi } from 'vitest';
import { hotelsCache } from './hotelsCache';
import type { Hotel } from '@/models/hotel';

const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 20;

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
  afterEach(() => {
    hotelsCache.clear();
    vi.useRealTimers();
  });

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

  it('TTL: getHotel returns undefined after TTL_MS expires', () => {
    vi.useFakeTimers();
    hotelsCache.setHotel(sampleHotel.id, sampleHotel);
    vi.advanceTimersByTime(TTL_MS + 1);
    expect(hotelsCache.getHotel(sampleHotel.id)).toBeUndefined();
  });

  it('max size: setting MAX_ENTRIES + 1 evicts the oldest entry', () => {
    for (let i = 0; i <= MAX_ENTRIES; i += 1) {
      hotelsCache.setHotel(i, { ...sampleHotel, id: i });
    }
    expect(hotelsCache.getHotel(0)).toBeUndefined();
    expect(hotelsCache.getHotel(MAX_ENTRIES)).toBeDefined();
  });
});
