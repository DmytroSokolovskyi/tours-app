import { beforeEach, describe, expect, it, vi } from 'vitest';
import { geoService } from './geoService';
import { api } from '@/services/api/api';

vi.mock('@/services/api/api', () => ({
  api: {
    getCountries: vi.fn(),
    getHotels: vi.fn(),
  },
}));

const countries = {
  '43': { id: '43', name: 'Єгипет', flag: '' },
  '115': { id: '115', name: 'Туреччина', flag: '' },
};

const egyptHotels = {
  '1': {
    id: 1,
    name: 'Albatros Makadi Resort',
    img: '',
    cityId: 100,
    cityName: 'Макаді Бей',
    countryId: '43',
    countryName: 'Єгипет',
  },
};

const turkeyHotels = {
  '2': {
    id: 2,
    name: 'Saphir Hotel',
    img: '',
    cityId: 200,
    cityName: 'Аланія',
    countryId: '115',
    countryName: 'Туреччина',
  },
};

describe('geoService contract', () => {
  beforeEach(() => {
    vi.mocked(api.getCountries).mockReset();
    vi.mocked(api.getHotels).mockReset();
    vi.mocked(api.getCountries).mockResolvedValue(countries);
    vi.mocked(api.getHotels).mockImplementation(async (countryId: string) => {
      if (countryId === '43') return egyptHotels;
      if (countryId === '115') return turkeyHotels;
      return {};
    });
  });

  it('getCountries returns countries marked with type "country"', async () => {
    const result = await geoService.getCountries();
    expect(result).toHaveLength(2);
    expect(result.every(item => item.type === 'country')).toBe(true);
  });

  it('search with empty query returns empty array', async () => {
    expect(await geoService.search('')).toEqual([]);
  });

  it('search returns items whose name includes query (case-insensitive)', async () => {
    const result = await geoService.search('albatros');
    expect(result.some(item => item.name === 'Albatros Makadi Resort')).toBe(true);
  });
});
