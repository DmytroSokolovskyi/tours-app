import {
  getCountries,
  searchGeo,
  startSearchPrices,
  getSearchPrices,
  stopSearchPrices,
  getHotels,
  getHotel,
  getPrice,
} from '@/api-client';

import type { Country, HotelBasic, GeoItem } from '@/models/geo';
import type { Price } from '@/models/price';
import type { Hotel } from '@/models/hotel';

export type ApiError = {
  code: number;
  error: true;
  message: string;
  waitUntil?: string;
};

async function unwrap<T>(promise: Promise<Response>): Promise<T> {
  let response: Response;
  try {
    response = await promise;
  } catch (rejected) {
    const err = (await (rejected as Response).json()) as ApiError;
    throw err;
  }
  return response.json() as Promise<T>;
}

async function unwrapVoid(promise: Promise<Response>): Promise<void> {
  try {
    await promise;
  } catch (rejected) {
    const err = (await (rejected as Response).json()) as ApiError;
    throw err;
  }
}

type RawCountriesMap = Record<string, Country>;
type RawHotelsMap = Record<string, HotelBasic>;
type RawGeoMap = Record<string, GeoItem>;
type RawPricesMap = Record<string, Price>;
type RawStartSearch = { token: string; waitUntil: string };

export const api = {
  getCountries: (): Promise<RawCountriesMap> => unwrap(getCountries()),

  searchGeo: (query: string): Promise<RawGeoMap> => unwrap(searchGeo(query)),

  startSearchPrices: (countryId: string): Promise<RawStartSearch> =>
    unwrap(startSearchPrices(countryId)),

  getSearchPrices: (token: string): Promise<{ prices: RawPricesMap }> =>
    unwrap(getSearchPrices(token)),

  stopSearchPrices: (token: string): Promise<void> => unwrapVoid(stopSearchPrices(token)),

  getHotels: (countryId: string): Promise<RawHotelsMap> => unwrap(getHotels(countryId)),

  getHotel: (hotelId: number): Promise<Hotel> => unwrap(getHotel(hotelId)),

  getPrice: (priceId: string): Promise<Price> => unwrap(getPrice(priceId)),
};
