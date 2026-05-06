import { Loader } from '@/components/primitives/Loader/Loader';
import { Icon } from '@/components/primitives/Icon/Icon';
import type { SearchStatus as SearchStatusType } from '@/services/search/searchTypes';
import styles from './SearchStatus.module.css';

type SearchStatusProps = {
  status: SearchStatusType;
  error: string | null;
  isEmpty: boolean;
  onRetry?: () => void;
};

export const SearchStatus = ({ status, error, isEmpty, onRetry }: SearchStatusProps) => {
  if (status === 'idle') return null;

  if (status === 'starting' || status === 'polling' || status === 'cancelling') {
    const label = status === 'cancelling' ? 'Скасовуємо попередній пошук...' : 'Шукаємо тури...';
    return (
      <div className={styles.wrapper}>
        <Loader size="md" />
        <span className={styles.loading}>{label}</span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={styles.wrapper}>
        <p className={styles.error}>{error ?? 'Щось пішло не так'}</p>
        {onRetry !== undefined && (
          <button type="button" className={styles.retry} onClick={onRetry}>
            Спробувати ще раз
          </button>
        )}
      </div>
    );
  }

  if (status === 'done' && isEmpty) {
    return (
      <div className={styles.wrapper}>
        <Icon name="search" size={48} className={styles.emptyIcon} />
        <p className={styles.emptyTitle}>За вашим запитом турів не знайдено</p>
        <p className={styles.emptySubtitle}>Спробуйте змінити напрямок</p>
      </div>
    );
  }

  return null;
};
