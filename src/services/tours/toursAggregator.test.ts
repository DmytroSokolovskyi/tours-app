import { describe, expect, it } from 'vitest';
import { buildViewModels } from './toursAggregator';
import type { Price } from '@/models/price';
import type { HotelBasic } from '@/models/geo';

const NBSP = ' ';

const hotel = (id: number, overrides: Partial<HotelBasic> = {}): HotelBasic => ({
  id,
  name: `Hotel ${id}`,
  img: '',
  cityId: 100,
  cityName: 'City',
  countryId: '43',
  countryName: 'Egypt',
  ...overrides,
});

const price = (id: string, amount: number, hotelID?: string): Price => ({
  id,
  amount,
  currency: 'usd',
  startDate: '2025-06-01',
  endDate: '2025-06-08',
  ...(hotelID !== undefined ? { hotelID } : {}),
});

describe('toursAggregator.buildViewModels', () => {
  it('maps Price + Hotel into TourCardViewModel with formatted fields', () => {
    const result = buildViewModels({ p1: price('p1', 12345, '1') }, { 1: hotel(1) });

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      priceId: 'p1',
      hotelId: 1,
      hotelName: 'Hotel 1',
      hotelImg: '',
      countryName: 'Egypt',
      cityName: 'City',
      startDate: '01.06.2025',
      endDate: '08.06.2025',
      priceFormatted: `12${NBSP}345 USD`,
      priceAmount: 12345,
    });
  });

  it('filters out price with undefined hotelID', () => {
    const result = buildViewModels({ p1: price('p1', 1000) }, { 1: hotel(1) });
    expect(result).toEqual([]);
  });

  it('filters out price whose hotelID is missing in hotels map', () => {
    const result = buildViewModels({ p1: price('p1', 1000, '999') }, { 1: hotel(1) });
    expect(result).toEqual([]);
  });

  it('sorts results by priceAmount ascending', () => {
    const prices = {
      a: price('a', 3000, '1'),
      b: price('b', 1000, '2'),
      c: price('c', 2000, '3'),
    };
    const hotels = { 1: hotel(1), 2: hotel(2), 3: hotel(3) };

    const result = buildViewModels(prices, hotels);
    expect(result.map(r => r.priceAmount)).toEqual([1000, 2000, 3000]);
  });

  it('returns empty array for empty prices', () => {
    expect(buildViewModels({}, { 1: hotel(1) })).toEqual([]);
  });

  it('returns empty array when no hotels match any price', () => {
    expect(buildViewModels({ p1: price('p1', 1000, '1') }, {})).toEqual([]);
  });
});
