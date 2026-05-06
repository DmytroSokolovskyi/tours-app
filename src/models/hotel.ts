import type { HotelBasic } from './geo';

export type HotelServiceValue = 'yes' | 'none';
export type HotelServices = Record<string, HotelServiceValue>;

export type Hotel = HotelBasic & {
  description: string;
  services: HotelServices;
};
