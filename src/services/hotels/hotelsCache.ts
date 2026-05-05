import type { Hotel } from '@/models/hotel';
import type { HotelBasic } from '@/models/geo';

const hotelById = new Map<number, Hotel>();
const hotelsByCountryId = new Map<string, Record<number, HotelBasic>>();

export const hotelsCache = {
  getHotel(hotelId: number): Hotel | undefined {
    return hotelById.get(hotelId);
  },

  setHotel(hotelId: number, hotel: Hotel): void {
    hotelById.set(hotelId, hotel);
  },

  getCountry(countryId: string): Record<number, HotelBasic> | undefined {
    return hotelsByCountryId.get(countryId);
  },

  setCountry(countryId: string, hotels: Record<number, HotelBasic>): void {
    hotelsByCountryId.set(countryId, hotels);
  },

  clear(): void {
    hotelById.clear();
    hotelsByCountryId.clear();
  },
};
