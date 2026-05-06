import { api } from '@/services/api/api';
import { hotelsService } from '@/services/hotels/hotelsService';
import type { TourDetailsViewModel } from '@/models/tourViewModel';
import { formatPrice } from '@/utils/formatPrice';
import { formatDate } from '@/utils/formatDate';
import { formatDuration } from '@/utils/formatDuration';

export const tourDetailsService = {
  async get(priceId: string, hotelId: number): Promise<TourDetailsViewModel> {
    const [price, hotel] = await Promise.all([
      api.getPrice(priceId),
      hotelsService.getHotel(hotelId),
    ]);

    return {
      hotelName: hotel.name,
      hotelImg: hotel.img,
      countryName: hotel.countryName,
      cityName: hotel.cityName,
      description: hotel.description,
      services: hotel.services,
      dateLabel: `${formatDate(price.startDate)} · ${formatDuration(price.startDate, price.endDate)}`,
      priceFormatted: formatPrice(price.amount, price.currency),
    };
  },
};
