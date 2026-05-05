import { api, type ApiError } from '@/services/api/api';
import type { Price } from '@/models/price';
import type { SearchCriteria, SearchStatus } from './searchTypes';

type SearchCallbacks = {
  onStatus: (status: SearchStatus) => void;
  onPrices: (prices: Record<string, Price>) => void;
  onError: (message: string) => void;
};

let currentToken: string | null = null;
let activeSessionId = 0;
let currentSessionId = 0;

const MAX_RETRIES = 2;

export const searchService = {
  async run(criteria: SearchCriteria, callbacks: SearchCallbacks): Promise<void> {
    await searchService.stop();

    callbacks.onStatus('starting');

    let startResult: { token: string; waitUntil: string };
    try {
      startResult = await api.startSearchPrices(criteria.countryId);
    } catch {
      callbacks.onError('Failed to start search');
      return;
    }

    currentSessionId = activeSessionId + 1;
    activeSessionId = currentSessionId;
    currentToken = startResult.token;
    callbacks.onStatus('polling');

    let waitUntil = startResult.waitUntil;
    let retries = 0;
    while (searchService.isActive(currentSessionId, currentToken)) {
      await waitUntilReady(waitUntil, currentSessionId);
      if (!searchService.isActive(currentSessionId, currentToken)) return;

      const token = currentToken;
      if (token === null) return;

      try {
        const { prices } = await api.getSearchPrices(token);
        if (!searchService.isActive(currentSessionId, currentToken)) return;

        callbacks.onPrices(prices);
        callbacks.onStatus('done');
        currentToken = null;
        return;
      } catch (error) {
        if (!searchService.isActive(currentSessionId, currentToken)) return;

        const apiError = error as ApiError;
        if (apiError.code === 425 && apiError.waitUntil !== undefined) {
          waitUntil = apiError.waitUntil;
          continue;
        }

        retries += 1;
        if (retries >= MAX_RETRIES) {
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

  isActive(sessionId: number, token: string | null): boolean {
    return token !== null && currentToken === token && activeSessionId === sessionId;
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
