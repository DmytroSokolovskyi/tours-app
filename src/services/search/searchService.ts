import { api, type ApiError } from '@/services/api/api';
import type { Price } from '@/models/price';
import type { SearchCriteria, SearchStatus } from './searchTypes';

type SearchCallbacks = {
  onStatus: (status: SearchStatus) => void;
  onPrices: (prices: Record<string, Price>) => Promise<void>;
  onError: (message: string) => void;
};

let currentToken: string | null = null;
let activeSessionId = 0;

const MAX_RETRIES = 2;
const MIN_CANCELLING_VISIBLE_MS = 250;

export const searchService = {
  async run(criteria: SearchCriteria, callbacks: SearchCallbacks): Promise<void> {
    if (currentToken !== null) {
      callbacks.onStatus('cancelling');
      await Promise.all([searchService.stop(), delay(MIN_CANCELLING_VISIBLE_MS)]);
    }

    const sessionId = ++activeSessionId;
    callbacks.onStatus('starting');

    let startResult: { token: string; waitUntil: string };
    try {
      startResult = await api.startSearchPrices(criteria.countryId);
    } catch {
      if (activeSessionId !== sessionId) return;
      callbacks.onError('Failed to start search');
      return;
    }

    if (activeSessionId !== sessionId) return;

    const token = startResult.token;
    currentToken = token;
    callbacks.onStatus('polling');

    let waitUntil = startResult.waitUntil;
    let retries = 0;

    while (activeSessionId === sessionId) {
      await waitUntilReady(waitUntil, sessionId);
      if (activeSessionId !== sessionId) return;

      try {
        const { prices } = await api.getSearchPrices(token);
        if (activeSessionId !== sessionId) return;

        await callbacks.onPrices(prices);
        if (activeSessionId !== sessionId) return;
        currentToken = null;
        return;
      } catch (error) {
        if (activeSessionId !== sessionId) return;

        const apiError = error as ApiError;
        if (apiError.code === 425 && apiError.waitUntil !== undefined) {
          waitUntil = apiError.waitUntil;
          continue;
        }

        retries += 1;
        if (retries > MAX_RETRIES) {
          callbacks.onError(apiError.message || 'Search failed after retries');
          currentToken = null;
          return;
        }
      }
    }
  },

  async stop(): Promise<void> {
    activeSessionId += 1;
    if (currentToken !== null) {
      await api.stopSearchPrices(currentToken).catch(() => undefined);
      currentToken = null;
    }
  },
};

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitUntilReady(waitUntil: string, sessionId: number): Promise<void> {
  const delayMs = Math.max(0, new Date(waitUntil).getTime() - Date.now());
  if (delayMs === 0) return;

  await delay(delayMs);
  if (activeSessionId !== sessionId) {
    return;
  }
}
