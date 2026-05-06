import type { Hotel } from '@/models/hotel';
import type { HotelBasic } from '@/models/geo';

type CacheEntry<T> = { data: T; expiresAt: number };

const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 20;

const hotelById = new Map<number, CacheEntry<Hotel>>();
const hotelsByCountryId = new Map<string, CacheEntry<Record<number, HotelBasic>>>();

const isExpired = (entry: { expiresAt: number }): boolean => Date.now() > entry.expiresAt;

const evictOldestIfFull = <K, V>(map: Map<K, V>): void => {
  if (map.size < MAX_ENTRIES) return;
  const firstKey = map.keys().next().value;
  if (firstKey !== undefined) map.delete(firstKey);
};

export const hotelsCache = {
  getHotel(hotelId: number): Hotel | undefined {
    const entry = hotelById.get(hotelId);
    if (entry === undefined) return undefined;
    if (isExpired(entry)) {
      hotelById.delete(hotelId);
      return undefined;
    }
    return entry.data;
  },

  setHotel(hotelId: number, hotel: Hotel): void {
    evictOldestIfFull(hotelById);
    hotelById.set(hotelId, { data: hotel, expiresAt: Date.now() + TTL_MS });
  },

  getCountry(countryId: string): Record<number, HotelBasic> | undefined {
    const entry = hotelsByCountryId.get(countryId);
    if (entry === undefined) return undefined;
    if (isExpired(entry)) {
      hotelsByCountryId.delete(countryId);
      return undefined;
    }
    return entry.data;
  },

  setCountry(countryId: string, hotels: Record<number, HotelBasic>): void {
    evictOldestIfFull(hotelsByCountryId);
    hotelsByCountryId.set(countryId, { data: hotels, expiresAt: Date.now() + TTL_MS });
  },

  clear(): void {
    hotelById.clear();
    hotelsByCountryId.clear();
  },
};
