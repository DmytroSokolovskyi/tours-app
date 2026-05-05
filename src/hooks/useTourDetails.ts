import { useState, useCallback } from 'react';
import { tourDetailsService } from '@/services/tours/tourDetailsService';
import type { TourDetailsViewModel } from '@/models/tourViewModel';

type State = {
  data: TourDetailsViewModel | null;
  loading: boolean;
  error: string | null;
};

const initial: State = { data: null, loading: false, error: null };

export const useTourDetails = () => {
  const [state, setState] = useState<State>(initial);

  const load = useCallback(async (priceId: string, hotelId: number) => {
    setState({ data: null, loading: true, error: null });
    try {
      const data = await tourDetailsService.get(priceId, hotelId);
      setState({ data, loading: false, error: null });
    } catch {
      setState({ data: null, loading: false, error: 'Failed to load tour details' });
    }
  }, []);

  return { ...state, load };
};
