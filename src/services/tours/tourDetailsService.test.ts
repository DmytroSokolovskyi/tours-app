import { beforeEach, describe, expect, it, vi } from 'vitest';
import { tourDetailsService } from './tourDetailsService';
import { api } from '@/services/api/api';
import { hotelsService } from '@/services/hotels/hotelsService';
import type { Hotel } from '@/models/hotel';
import type { Price } from '@/models/price';

const NBSP = ' ';

vi.mock('@/services/api/api', () => ({
  api: {
    getPrice: vi.fn(),
  },
}));

vi.mock('@/services/hotels/hotelsService', () => ({
  hotelsService: {
    getHotel: vi.fn(),
  },
}));

const samplePrice: Price = {
  id: 'p1',
  amount: 2485,
  currency: 'usd',
  startDate: '2025-06-01',
  endDate: '2025-06-08',
  hotelID: '1',
};

const sampleHotel: Hotel = {
  id: 1,
  name: 'Albatros Makadi Resort',
  img: 'https://example.com/img.jpg',
  cityId: 100,
  cityName: 'Макаді Бей',
  countryId: '43',
  countryName: 'Єгипет',
  description: 'Готель з видом на море',
  services: { wifi: 'yes', aquapark: 'yes', tennis_court: 'none' },
};

describe('tourDetailsService.get', () => {
  beforeEach(() => {
    vi.mocked(api.getPrice).mockReset();
    vi.mocked(hotelsService.getHotel).mockReset();
  });

  it('calls api.getPrice with priceId and hotelsService.getHotel with hotelId', async () => {
    vi.mocked(api.getPrice).mockResolvedValue(samplePrice);
    vi.mocked(hotelsService.getHotel).mockResolvedValue(sampleHotel);

    await tourDetailsService.get('p1', 1);

    expect(api.getPrice).toHaveBeenCalledWith('p1');
    expect(hotelsService.getHotel).toHaveBeenCalledWith(1);
  });

  it('returns TourDetailsViewModel with all fields populated', async () => {
    vi.mocked(api.getPrice).mockResolvedValue(samplePrice);
    vi.mocked(hotelsService.getHotel).mockResolvedValue(sampleHotel);

    const result = await tourDetailsService.get('p1', 1);

    expect(result).toEqual({
      hotelName: 'Albatros Makadi Resort',
      hotelImg: 'https://example.com/img.jpg',
      countryName: 'Єгипет',
      cityName: 'Макаді Бей',
      description: 'Готель з видом на море',
      services: { wifi: 'yes', aquapark: 'yes', tennis_court: 'none' },
      dateLabel: `01.06.2025 · 7 ночей`,
      priceFormatted: `2${NBSP}485 USD`,
    });
  });

  it('composes dateLabel as "{startDate} · {duration}"', async () => {
    vi.mocked(api.getPrice).mockResolvedValue({
      ...samplePrice,
      startDate: '2025-08-16',
      endDate: '2025-08-17',
    });
    vi.mocked(hotelsService.getHotel).mockResolvedValue(sampleHotel);

    const result = await tourDetailsService.get('p1', 1);

    expect(result.dateLabel).toBe('16.08.2025 · 1 ніч');
  });
});
