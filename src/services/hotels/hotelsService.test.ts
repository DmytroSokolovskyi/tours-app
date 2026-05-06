import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hotelsService } from './hotelsService';
import { hotelsCache } from './hotelsCache';
import { api } from '@/services/api/api';
import type { Hotel } from '@/models/hotel';

vi.mock('@/services/api/api', () => ({
  api: {
    getHotel: vi.fn(),
    getHotels: vi.fn(),
  },
}));

const sampleHotel: Hotel = {
  id: 1,
  name: 'Sample',
  img: '',
  cityId: 10,
  cityName: 'City',
  countryId: '43',
  countryName: 'Country',
  description: '',
  services: { wifi: 'yes' },
};

describe('hotelsService caching (TЗ Task 3)', () => {
  beforeEach(() => {
    hotelsCache.clear();
    vi.mocked(api.getHotel).mockReset();
    vi.mocked(api.getHotels).mockReset();
  });

  afterEach(() => hotelsCache.clear());

  it('getHotel called twice with same id calls api.getHotel once', async () => {
    vi.mocked(api.getHotel).mockResolvedValue(sampleHotel);

    await hotelsService.getHotel(1);
    await hotelsService.getHotel(1);

    expect(api.getHotel).toHaveBeenCalledTimes(1);
  });

  it('getHotelsByCountry called twice with same id calls api.getHotels once', async () => {
    vi.mocked(api.getHotels).mockResolvedValue({ '1': sampleHotel });

    await hotelsService.getHotelsByCountry('43');
    await hotelsService.getHotelsByCountry('43');

    expect(api.getHotels).toHaveBeenCalledTimes(1);
  });

  it('different country ids result in separate api calls', async () => {
    vi.mocked(api.getHotels).mockResolvedValue({});

    await hotelsService.getHotelsByCountry('43');
    await hotelsService.getHotelsByCountry('115');

    expect(api.getHotels).toHaveBeenCalledTimes(2);
  });
});
