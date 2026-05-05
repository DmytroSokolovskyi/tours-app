import type { HotelServices } from './hotel';

export type TourCardViewModel = {
  priceId: string;
  hotelId: number;
  hotelName: string;
  hotelImg: string;
  countryName: string;
  cityName: string;
  startDate: string;
  endDate: string;
  priceFormatted: string;
  priceAmount: number;
};

export type TourDetailsViewModel = {
  hotelName: string;
  hotelImg: string;
  countryName: string;
  cityName: string;
  description: string;
  services: HotelServices;
  startDate: string;
  endDate: string;
  priceFormatted: string;
};
