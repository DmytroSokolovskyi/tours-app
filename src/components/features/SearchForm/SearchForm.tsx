import { useState, useMemo } from 'react';
import { Combobox, type ComboboxItem } from '@/components/composed/Combobox/Combobox';
import { Button } from '@/components/primitives/Button/Button';
import { useGeoSearch } from '@/hooks/useGeoSearch';
import type { IconName } from '@/components/primitives/Icon/Icon';
import type { GeoItem } from '@/models/geo';
import type { SearchCriteria } from '@/services/search/searchTypes';
import styles from './SearchForm.module.css';

const GEO_ICONS: Record<GeoItem['type'], IconName> = {
  country: 'globe',
  city: 'building',
  hotel: 'hotel',
};

const toComboboxItem = (item: GeoItem): ComboboxItem => {
  const base = { id: String(item.id), label: item.name, icon: GEO_ICONS[item.type] } as const;
  if (item.type === 'city') return { ...base, meta: item.countryName };
  if (item.type === 'hotel') return { ...base, meta: `${item.cityName}, ${item.countryName}` };
  return base;
};

const buildCriteria = (item: GeoItem): SearchCriteria => ({
  countryId: item.type === 'country' ? item.id : item.countryId,
  geoId: String(item.id),
  geoType: item.type,
  label: item.name,
});

type SearchFormProps = {
  onSubmit: (criteria: SearchCriteria) => void;
  disabled?: boolean;
};

export const SearchForm = ({ onSubmit, disabled = false }: SearchFormProps) => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<GeoItem | null>(null);
  const { items, loading, search, loadCountries } = useGeoSearch();

  const comboboxItems = useMemo(() => items.map(toComboboxItem), [items]);

  const handleOpen = () => {
    if (selected === null || selected.type === 'country') {
      void loadCountries();
      return;
    }
    search(selected.name);
  };

  return (
    <form
      className={styles.form}
      onSubmit={e => {
        e.preventDefault();
        if (disabled || selected === null) return;
        onSubmit(buildCriteria(selected));
      }}
    >
      <Combobox
        items={comboboxItems}
        value={query}
        placeholder="Де відпочити?"
        loading={loading}
        className={styles.combobox}
        onChange={value => {
          setQuery(value);
          if (value.length === 0) {
            setSelected(null);
            void loadCountries();
            return;
          }
          if (selected !== null && value !== selected.name) {
            setSelected(null);
          }
        }}
        onSearch={search}
        onOpen={handleOpen}
        onSelect={item => {
          const match = items.find(geo => String(geo.id) === item.id) ?? null;
          setSelected(match);
          setQuery(item.label);
        }}
      />
      <Button type="submit" disabled={selected === null || disabled}>
        Знайти тури
      </Button>
    </form>
  );
};
