import { searchService } from '@/services/search/searchService';
import { hotelsService } from '@/services/hotels/hotelsService';
import { buildViewModels } from './toursAggregator';
import type { SearchCriteria, SearchStatus } from '@/services/search/searchTypes';
import type { TourCardViewModel } from '@/models/tourViewModel';

type RunCallbacks = {
  onStatus: (status: SearchStatus) => void;
  onResults: (results: TourCardViewModel[]) => void;
  onError: (message: string) => void;
};

export const toursSearchService = {
  async run(criteria: SearchCriteria, callbacks: RunCallbacks): Promise<void> {
    await searchService.run(criteria, {
      onStatus: callbacks.onStatus,
      onPrices: async prices => {
        try {
          const hotels = await hotelsService.getHotelsByCountry(criteria.countryId);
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
