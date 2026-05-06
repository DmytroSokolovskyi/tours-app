import { useEffect, useState } from 'react';
import { tourDetailsService } from '@/services/tours/tourDetailsService';
import type { TourDetailsViewModel } from '@/models/tourViewModel';

type State = {
  requestKey: string | null;
  viewModel: TourDetailsViewModel | null;
  error: string | null;
};

const initial: State = { requestKey: null, viewModel: null, error: null };

export const useTourDetails = (priceId: string | null, hotelId: number | null) => {
  const [state, setState] = useState<State>(initial);
  const requestKey = priceId !== null && hotelId !== null ? `${priceId}:${hotelId}` : null;

  useEffect(() => {
    if (priceId === null || hotelId === null || requestKey === null) {
      return;
    }

    let cancelled = false;

    void tourDetailsService
      .get(priceId, hotelId)
      .then(viewModel => {
        if (!cancelled) {
          setState({ requestKey, viewModel, error: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            requestKey,
            viewModel: null,
            error: 'Не вдалося завантажити деталі туру',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [priceId, hotelId, requestKey]);

  return {
    viewModel: state.requestKey === requestKey ? state.viewModel : null,
    loading: requestKey !== null && state.requestKey !== requestKey,
    error: state.requestKey === requestKey ? state.error : null,
  };
};
