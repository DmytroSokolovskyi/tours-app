import { toursSearchService } from '@/services/tours/toursSearchService';
import type { SearchCriteria } from '@/services/search/searchTypes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  setCriteria,
  setStatus,
  setResults,
  setError,
  reset,
  selectStatus,
  selectResults,
  selectError,
  selectCriteria,
} from '@/store/search/searchSlice';

const ACTIVE_STATUSES = new Set(['starting', 'polling', 'cancelling']);

export const useTourSearch = () => {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectStatus);
  const results = useAppSelector(selectResults);
  const error = useAppSelector(selectError);
  const currentCriteria = useAppSelector(selectCriteria);

  const search = (criteria: SearchCriteria) => {
    const isSameSelection =
      currentCriteria !== null &&
      criteria.countryId === currentCriteria.countryId &&
      criteria.geoId === currentCriteria.geoId &&
      criteria.geoType === currentCriteria.geoType;

    if (isSameSelection && ACTIVE_STATUSES.has(status)) {
      return;
    }

    dispatch(setCriteria(criteria));

    toursSearchService.run(criteria, {
      onStatus: status => dispatch(setStatus(status)),
      onResults: results => dispatch(setResults(results)),
      onError: message => dispatch(setError(message)),
    });
  };

  const stop = () => {
    dispatch(reset());
    return toursSearchService.stop();
  };

  return { search, stop, status, results, error };
};
