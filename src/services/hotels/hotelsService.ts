import { api } from '@/services/api/api';
import type { Hotel } from '@/models/hotel';
import type { HotelBasic } from '@/models/geo';
import { hotelsCache } from './hotelsCache';

export const hotelsService = {
  async getHotel(hotelId: number): Promise<Hotel> {
    const cached = hotelsCache.getHotel(hotelId);
    if (cached !== undefined) return cached;

    const hotel = await api.getHotel(hotelId);
    hotelsCache.setHotel(hotelId, hotel);
    return hotel;
  },

  async getHotelsByCountry(countryId: string): Promise<Record<number, HotelBasic>> {
    const cached = hotelsCache.getCountry(countryId);
    if (cached !== undefined) return cached;

    const raw = await api.getHotels(countryId);
    const result: Record<number, HotelBasic> = {};
    for (const [, hotel] of Object.entries(raw)) {
      result[hotel.id] = hotel;
    }
    hotelsCache.setCountry(countryId, result);
    return result;
  },
};
