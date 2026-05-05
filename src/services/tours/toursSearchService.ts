import { searchService } from '@/services/search/searchService';
import { hotelsService } from '@/services/hotels/hotelsService';
import { buildViewModels } from './toursAggregator';
import type { SearchCriteria, SearchStatus } from '@/services/search/searchTypes';
import type { TourCardViewModel } from '@/models/tourViewModel';
import type { HotelBasic } from '@/models/geo';

type RunCallbacks = {
  onStatus: (status: SearchStatus) => void;
  onResults: (results: TourCardViewModel[]) => void;
  onError: (message: string) => void;
};

const filterHotels = (
  hotels: Record<number, HotelBasic>,
  criteria: SearchCriteria
): Record<number, HotelBasic> => {
  if (criteria.geoType === 'country') return hotels;

  const geoId = Number(criteria.geoId);
  const filtered: Record<number, HotelBasic> = {};

  for (const [key, hotel] of Object.entries(hotels)) {
    const matches = criteria.geoType === 'city' ? hotel.cityId === geoId : hotel.id === geoId;
    if (matches) filtered[Number(key)] = hotel;
  }

  return filtered;
};

export const toursSearchService = {
  async run(criteria: SearchCriteria, callbacks: RunCallbacks): Promise<void> {
    await searchService.run(criteria, {
      onStatus: callbacks.onStatus,
      onPrices: async prices => {
        try {
          const allHotels = await hotelsService.getHotelsByCountry(criteria.countryId);
          const hotels = filterHotels(allHotels, criteria);
          const results = buildViewModels(prices, hotels);
          callbacks.onResults(results);
        } catch {
          callbacks.onError('Failed to load hotels');
        }
      },
      onError: callbacks.onError,
    });
  },

  stop(): Promise<void> {
    return searchService.stop();
  },
};
