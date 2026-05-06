import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchService } from './searchService';
import { api, type ApiError } from '@/services/api/api';
import type { Price } from '@/models/price';

vi.mock('@/services/api/api', () => ({
  api: {
    startSearchPrices: vi.fn(),
    getSearchPrices: vi.fn(),
    stopSearchPrices: vi.fn(),
  },
}));

const criteria = { countryId: '43', geoId: '43', geoType: 'country' as const, label: 'Egypt' };

const samplePrice: Price = {
  id: 'p1',
  amount: 1000,
  currency: 'usd',
  startDate: '2025-06-01',
  endDate: '2025-06-08',
  hotelID: '1',
};

const apiError = (overrides: Partial<ApiError>): ApiError => ({
  code: 500,
  error: true,
  message: 'fail',
  ...overrides,
});

const makeCallbacks = () => ({
  onStatus: vi.fn(),
  onPrices: vi.fn().mockResolvedValue(undefined),
  onError: vi.fn(),
});

describe('searchService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(api.startSearchPrices).mockReset();
    vi.mocked(api.getSearchPrices).mockReset();
    vi.mocked(api.stopSearchPrices).mockReset().mockResolvedValue(undefined);
  });

  afterEach(async () => {
    await searchService.stop();
    vi.useRealTimers();
  });

  describe('TЗ Task 2: happy path', () => {
    it('emits starting → polling → onPrices on success', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValue({
        token: 't1',
        waitUntil: new Date(Date.now() - 1).toISOString(),
      });
      vi.mocked(api.getSearchPrices).mockResolvedValue({ prices: { p1: samplePrice } });

      const cb = makeCallbacks();
      await searchService.run(criteria, cb);

      expect(cb.onStatus).toHaveBeenNthCalledWith(1, 'starting');
      expect(cb.onStatus).toHaveBeenNthCalledWith(2, 'polling');
      expect(cb.onPrices).toHaveBeenCalledWith({ p1: samplePrice });
      expect(cb.onError).not.toHaveBeenCalled();
    });

    it('reschedules on 425 with waitUntil and eventually succeeds', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValue({
        token: 't1',
        waitUntil: new Date(Date.now() - 1).toISOString(),
      });
      vi.mocked(api.getSearchPrices)
        .mockRejectedValueOnce(
          apiError({ code: 425, waitUntil: new Date(Date.now() + 100).toISOString() })
        )
        .mockResolvedValueOnce({ prices: { p1: samplePrice } });

      const cb = makeCallbacks();
      const runPromise = searchService.run(criteria, cb);
      await vi.advanceTimersByTimeAsync(200);
      await runPromise;

      expect(cb.onPrices).toHaveBeenCalledWith({ p1: samplePrice });
      expect(api.getSearchPrices).toHaveBeenCalledTimes(2);
    });
  });

  describe('TЗ Task 2: retries', () => {
    it('retries up to MAX_RETRIES (2) then onError fires', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValue({
        token: 't1',
        waitUntil: new Date(Date.now() - 1).toISOString(),
      });
      vi.mocked(api.getSearchPrices).mockRejectedValue(apiError({ code: 500, message: 'boom' }));

      const cb = makeCallbacks();
      await searchService.run(criteria, cb);

      expect(api.getSearchPrices).toHaveBeenCalledTimes(3);
      expect(cb.onError).toHaveBeenCalledWith('boom');
      expect(cb.onPrices).not.toHaveBeenCalled();
    });

    it('succeeds after one transient error (within retry budget)', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValue({
        token: 't1',
        waitUntil: new Date(Date.now() - 1).toISOString(),
      });
      vi.mocked(api.getSearchPrices)
        .mockRejectedValueOnce(apiError({ code: 500 }))
        .mockResolvedValueOnce({ prices: { p1: samplePrice } });

      const cb = makeCallbacks();
      await searchService.run(criteria, cb);

      expect(cb.onPrices).toHaveBeenCalledWith({ p1: samplePrice });
      expect(cb.onError).not.toHaveBeenCalled();
    });
  });

  describe('TЗ Task 2: errors', () => {
    it('startSearchPrices failure → onError("Failed to start search")', async () => {
      vi.mocked(api.startSearchPrices).mockRejectedValue(new Error('network'));

      const cb = makeCallbacks();
      await searchService.run(criteria, cb);

      expect(cb.onError).toHaveBeenCalledWith('Failed to start search');
      expect(cb.onPrices).not.toHaveBeenCalled();
    });
  });

  describe('TЗ Task 5: cancellation and restart', () => {
    it('stop() with no active session does not call api.stopSearchPrices', async () => {
      await searchService.stop();
      expect(api.stopSearchPrices).not.toHaveBeenCalled();
    });

    it('stop() mid-polling prevents further callbacks (race protection)', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValue({
        token: 't1',
        waitUntil: new Date(Date.now() + 1000).toISOString(),
      });
      vi.mocked(api.getSearchPrices).mockResolvedValue({ prices: { p1: samplePrice } });

      const cb = makeCallbacks();
      const runPromise = searchService.run(criteria, cb);
      await vi.advanceTimersByTimeAsync(10);
      await searchService.stop();
      await vi.advanceTimersByTimeAsync(2000);
      await runPromise;

      expect(api.stopSearchPrices).toHaveBeenCalledWith('t1');
      expect(cb.onPrices).not.toHaveBeenCalled();
    });

    it('run() with active token emits cancelling before stop, then starting', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValueOnce({
        token: 't1',
        waitUntil: new Date(Date.now() + 10000).toISOString(),
      });
      vi.mocked(api.getSearchPrices).mockResolvedValue({ prices: { p1: samplePrice } });

      const firstCb = makeCallbacks();
      const firstRun = searchService.run(criteria, firstCb);
      await vi.advanceTimersByTimeAsync(10);

      vi.mocked(api.startSearchPrices).mockResolvedValueOnce({
        token: 't2',
        waitUntil: new Date(Date.now() - 1).toISOString(),
      });

      const secondCb = makeCallbacks();
      const secondRun = searchService.run(criteria, secondCb);
      await vi.advanceTimersByTimeAsync(15000);
      await Promise.allSettled([firstRun, secondRun]);

      const statuses = secondCb.onStatus.mock.calls.map(call => call[0]);
      expect(statuses[0]).toBe('cancelling');
      expect(statuses).toContain('starting');
      expect(statuses).toContain('polling');
    });

    it('run() without active token emits starting immediately (no cancelling)', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValue({
        token: 't1',
        waitUntil: new Date(Date.now() - 1).toISOString(),
      });
      vi.mocked(api.getSearchPrices).mockResolvedValue({ prices: { p1: samplePrice } });

      const cb = makeCallbacks();
      await searchService.run(criteria, cb);

      const statuses = cb.onStatus.mock.calls.map(call => call[0]);
      expect(statuses).not.toContain('cancelling');
      expect(statuses[0]).toBe('starting');
    });

    it('overlapping run() calls: only second runs callbacks (last-wins race protection)', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValueOnce({
        token: 't1',
        waitUntil: new Date(Date.now() + 5000).toISOString(),
      });
      vi.mocked(api.getSearchPrices).mockResolvedValue({ prices: { p1: samplePrice } });

      const firstCb = makeCallbacks();
      const firstRun = searchService.run(criteria, firstCb);
      await vi.advanceTimersByTimeAsync(10);

      vi.mocked(api.startSearchPrices).mockResolvedValueOnce({
        token: 't2',
        waitUntil: new Date(Date.now() - 1).toISOString(),
      });

      const secondCb = makeCallbacks();
      const secondRun = searchService.run(criteria, secondCb);
      await vi.advanceTimersByTimeAsync(10000);
      await Promise.allSettled([firstRun, secondRun]);

      expect(firstCb.onPrices).not.toHaveBeenCalled();
      expect(secondCb.onPrices).toHaveBeenCalledWith({ p1: samplePrice });
    });

    it('stop() ignores api.stopSearchPrices error', async () => {
      vi.mocked(api.startSearchPrices).mockResolvedValue({
        token: 't1',
        waitUntil: new Date(Date.now() - 1).toISOString(),
      });
      vi.mocked(api.getSearchPrices).mockResolvedValue({ prices: { p1: samplePrice } });
      vi.mocked(api.stopSearchPrices).mockRejectedValue(new Error('network down'));

      const cb = makeCallbacks();
      await searchService.run(criteria, cb);
      await expect(searchService.stop()).resolves.toBeUndefined();
    });
  });
});
