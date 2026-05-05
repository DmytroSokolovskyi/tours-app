export type Country = { id: string; name: string; flag: string };
export type City = { id: number; name: string; countryId: string; countryName: string };
export type HotelBasic = {
  id: number;
  name: string;
  img: string;
  cityId: number;
  cityName: string;
  countryId: string;
  countryName: string;
};

export type GeoItem =
  | (Country & { type: 'country' })
  | (City & { type: 'city' })
  | (HotelBasic & { type: 'hotel' });
