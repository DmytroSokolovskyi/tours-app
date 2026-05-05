import type { SearchStatus, SearchCriteria } from '@/services/search/searchTypes';
import type { TourCardViewModel } from '@/models/tourViewModel';

export type { SearchStatus, SearchCriteria };

export type SearchState = {
  status: SearchStatus;
  criteria: SearchCriteria | null;
  results: TourCardViewModel[];
  error: string | null;
};
