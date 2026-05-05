import { api } from '@/services/api/api';
import type { GeoItem } from '@/models/geo';
import type { Country, HotelBasic, City } from '@/models/geo';
import { rankGeoItems } from './geoMatcher';

const geoKey = (item: GeoItem) => `${item.type}:${item.id}`;

let catalogPromise: Promise<GeoItem[]> | null = null;

const buildCityMap = (hotels: HotelBasic[]): Map<number, City> => {
  const cities = new Map<number, City>();

  for (const hotel of hotels) {
    if (!cities.has(hotel.cityId)) {
      cities.set(hotel.cityId, {
        id: hotel.cityId,
        name: hotel.cityName,
        countryId: hotel.countryId,
        countryName: hotel.countryName,
      });
    }
  }

  return cities;
};

const loadCatalog = async (): Promise<GeoItem[]> => {
  const countriesRaw = await api.getCountries();
  const countries = Object.values(countriesRaw);
  const hotelsByCountry = await Promise.all(
    countries.map(country => api.getHotels(country.id).then(raw => Object.values(raw)))
  );
  const hotels = hotelsByCountry.flat();
  const cities = Array.from(buildCityMap(hotels).values());

  return [
    ...countries.map(country => ({ ...country, type: 'country' as const })),
    ...cities.map(city => ({ ...city, type: 'city' as const })),
    ...hotels.map(hotel => ({ ...hotel, type: 'hotel' as const })),
  ];
};

const getCatalog = (): Promise<GeoItem[]> => {
  if (catalogPromise === null) {
    catalogPromise = loadCatalog();
  }

  return catalogPromise;
};

const enrichRemoteGeoItems = (
  rawItems: GeoItem[],
  countriesById: Map<string, Country>,
  catalogByKey: Map<string, GeoItem>
): GeoItem[] =>
  rawItems.map(item => {
    if (item.type === 'country') {
      return item;
    }

    const cached = catalogByKey.get(geoKey(item));
    if (cached !== undefined) {
      return cached;
    }

    if (item.type === 'city') {
      return {
        ...item,
        countryName: countriesById.get(item.countryId)?.name ?? item.countryId,
      };
    }

    return item;
  });

const mergeUniqueItems = (items: GeoItem[]): GeoItem[] => {
  const unique = new Map<string, GeoItem>();

  for (const item of items) {
    unique.set(geoKey(item), item);
  }

  return Array.from(unique.values());
};

export const geoService = {
  async getCountries(): Promise<GeoItem[]> {
    const catalog = await getCatalog();
    return catalog.filter(item => item.type === 'country');
  },

  async search(query: string): Promise<GeoItem[]> {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length === 0) {
      return [];
    }

    const [catalog, remoteRaw] = await Promise.all([
      getCatalog(),
      api.searchGeo(normalizedQuery).catch(() => ({})),
    ]);

    const countriesById = new Map<string, Country>(
      catalog
        .filter((item): item is Country & { type: 'country' } => item.type === 'country')
        .map(item => [item.id, item])
    );
    const catalogByKey = new Map<string, GeoItem>(catalog.map(item => [geoKey(item), item]));
    const remoteItems = enrichRemoteGeoItems(Object.values(remoteRaw), countriesById, catalogByKey);

    return rankGeoItems(mergeUniqueItems([...catalog, ...remoteItems]), normalizedQuery);
  },
};
