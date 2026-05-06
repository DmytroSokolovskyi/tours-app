export type SearchStatus = 'idle' | 'starting' | 'polling' | 'cancelling' | 'done' | 'error';

export type SearchCriteria = {
  countryId: string;
  geoId: string;
  geoType: 'country' | 'city' | 'hotel';
  label: string;
};
