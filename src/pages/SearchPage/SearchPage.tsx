import { SearchForm } from '@/components/features/SearchForm/SearchForm';
import { SearchStatus } from '@/components/features/SearchStatus/SearchStatus';
import { TourList } from '@/components/features/TourList/TourList';
import { useTourSearch } from '@/hooks/useTourSearch';
import styles from './SearchPage.module.css';

export const SearchPage = () => {
  const { search, status, results, error } = useTourSearch();
  const isTransitioning = status === 'starting' || status === 'cancelling';

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Пошук турів</h1>
        <SearchForm onSubmit={search} disabled={isTransitioning} />
      </header>
      <SearchStatus status={status} error={error} isEmpty={results.length === 0} />
      {status === 'done' && results.length > 0 && <TourList tours={results} />}
    </main>
  );
};
