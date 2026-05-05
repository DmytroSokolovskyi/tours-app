import { useState, useRef, useCallback, useEffect } from 'react';
import { geoService } from '@/services/geo/geoService';
import type { GeoItem } from '@/models/geo';

const DEBOUNCE_MS = 300;

export const useGeoSearch = () => {
  const [items, setItems] = useState<GeoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  const cancelPending = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    requestIdRef.current += 1;
  }, []);

  const search = useCallback((query: string) => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
    }

    if (query.trim().length === 0) {
      requestIdRef.current += 1;
      setItems([]);
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setLoading(true);
    setError(null);

    debounceTimerRef.current = setTimeout(async () => {
      debounceTimerRef.current = null;
      try {
        const results = await geoService.search(query);
        if (requestIdRef.current !== requestId) return;
        setItems(results);
        setLoading(false);
      } catch {
        if (requestIdRef.current !== requestId) return;
        setError('Geo search failed');
        setLoading(false);
      }
    }, DEBOUNCE_MS);
  }, []);

  const loadCountries = useCallback(async () => {
    cancelPending();
    setLoading(true);
    setError(null);
    try {
      const nextItems = await geoService.getCountries();
      setItems(nextItems);
    } catch {
      setItems([]);
      setError('Failed to load countries');
    } finally {
      setLoading(false);
    }
  }, [cancelPending]);

  const clear = useCallback(() => {
    cancelPending();
    setItems([]);
    setLoading(false);
    setError(null);
  }, [cancelPending]);

  useEffect(() => {
    return cancelPending;
  }, [cancelPending]);

  return { items, loading, error, search, loadCountries, clear };
};
