import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { useTourSearch } from './useTourSearch';
import { toursSearchService } from '@/services/tours/toursSearchService';
import { createTestStore } from '@/test/store';
import { TestProviders } from '@/test/utils';

vi.mock('@/services/tours/toursSearchService', () => ({
  toursSearchService: {
    run: vi.fn(),
    stop: vi.fn(),
  },
}));

const criteriaA = { countryId: '43', geoId: '43', geoType: 'country' as const, label: 'Egypt' };
const criteriaB = { countryId: '43', geoId: '712', geoType: 'city' as const, label: 'Hurghada' };

describe('useTourSearch (TЗ Task 5: same-selection skip / different-selection restart)', () => {
  beforeEach(() => {
    vi.mocked(toursSearchService.run).mockReset();
  });

  const setup = () => {
    const store = createTestStore();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <TestProviders store={store}>{children}</TestProviders>
    );
    const { result } = renderHook(() => useTourSearch(), { wrapper });
    return { result, store };
  };

  it('search with idle status calls toursSearchService.run', () => {
    const { result } = setup();

    act(() => {
      result.current.search(criteriaA);
    });

    expect(toursSearchService.run).toHaveBeenCalledTimes(1);
    expect(toursSearchService.run).toHaveBeenCalledWith(criteriaA, expect.any(Object));
  });

  it('search with same selection during polling skips run (no-op)', () => {
    const { result, store } = setup();

    act(() => {
      result.current.search(criteriaA);
    });

    act(() => {
      store.dispatch({ type: 'search/setStatus', payload: 'polling' });
    });

    act(() => {
      result.current.search(criteriaA);
    });

    expect(toursSearchService.run).toHaveBeenCalledTimes(1);
  });

  it('search with different geo (same country) during polling restarts with new criteria', () => {
    const { result, store } = setup();

    act(() => {
      result.current.search(criteriaA);
    });

    act(() => {
      store.dispatch({ type: 'search/setStatus', payload: 'polling' });
    });

    act(() => {
      result.current.search(criteriaB);
    });

    expect(toursSearchService.run).toHaveBeenCalledTimes(2);
    expect(toursSearchService.run).toHaveBeenLastCalledWith(criteriaB, expect.any(Object));
  });
});
