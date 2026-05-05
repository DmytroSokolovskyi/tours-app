import type { Price } from '@/models/price';
import type { HotelBasic } from '@/models/geo';
import type { TourCardViewModel } from '@/models/tourViewModel';
import { formatPrice } from '@/utils/formatPrice';
import { formatDate } from '@/utils/formatDate';

export function buildViewModels(
  prices: Record<string, Price>,
  hotels: Record<number, HotelBasic>
): TourCardViewModel[] {
  const result: TourCardViewModel[] = [];

  for (const [, price] of Object.entries(prices)) {
    if (price.hotelID === undefined) continue;

    const hotelId = Number(price.hotelID);
    const hotel = hotels[hotelId];
    if (hotel === undefined) continue;

    result.push({
      priceId: price.id,
      hotelId,
      hotelName: hotel.name,
      hotelImg: hotel.img,
      countryName: hotel.countryName,
      cityName: hotel.cityName,
      startDate: formatDate(price.startDate),
      endDate: formatDate(price.endDate),
      priceFormatted: formatPrice(price.amount, price.currency),
      priceAmount: price.amount,
    });
  }

  return result.sort((a, b) => a.priceAmount - b.priceAmount);
}
