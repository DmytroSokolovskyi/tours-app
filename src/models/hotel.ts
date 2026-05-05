import type { HotelBasic } from './geo';

export type HotelServices = Partial<
  Record<'wifi' | 'aquapark' | 'tennis_court' | 'laundry' | 'parking', 'yes' | 'none'>
>;

export type Hotel = HotelBasic & {
  description: string;
  services: HotelServices;
};
