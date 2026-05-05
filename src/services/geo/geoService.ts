import { api } from '@/services/api/api';
import type { GeoItem, City } from '@/models/geo';

let catalogPromise: Promise<GeoItem[]> | null = null;

const buildCatalog = async (): Promise<GeoItem[]> => {
  const countriesRaw = await api.getCountries();
  const countries = Object.values(countriesRaw);

  const hotelsByCountry = await Promise.all(
    countries.map(country => api.getHotels(country.id).then(raw => Object.values(raw)))
  );
  const hotels = hotelsByCountry.flat();

  const citiesMap = new Map<number, City>();
  for (const hotel of hotels) {
    if (!citiesMap.has(hotel.cityId)) {
      citiesMap.set(hotel.cityId, {
        id: hotel.cityId,
        name: hotel.cityName,
        countryId: hotel.countryId,
        countryName: hotel.countryName,
      });
    }
  }

  return [
    ...countries.map(country => ({ ...country, type: 'country' as const })),
    ...Array.from(citiesMap.values()).map(city => ({ ...city, type: 'city' as const })),
    ...hotels.map(hotel => ({ ...hotel, type: 'hotel' as const })),
  ];
};

const getCatalog = (): Promise<GeoItem[]> => {
  if (catalogPromise === null) catalogPromise = buildCatalog();
  return catalogPromise;
};

export const geoService = {
  async getCountries(): Promise<GeoItem[]> {
    const catalog = await getCatalog();
    return catalog.filter(item => item.type === 'country');
  },

  async search(query: string): Promise<GeoItem[]> {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length === 0) return [];
    const catalog = await getCatalog();
    const needle = normalizedQuery.toLocaleLowerCase('uk-UA');
    return catalog.filter(item => item.name.toLocaleLowerCase('uk-UA').includes(needle));
  },
};
