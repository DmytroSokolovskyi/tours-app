import { Navigate, useParams } from 'react-router-dom';
import { Loader } from '@/components/primitives/Loader/Loader';
import { Icon } from '@/components/primitives/Icon/Icon';
import { Button } from '@/components/primitives/Button/Button';
import { TourDetails } from '@/components/features/TourDetails/TourDetails';
import { useTourDetails } from '@/hooks/useTourDetails';
import styles from './TourDetailsPage.module.css';

export const TourDetailsPage = () => {
  const { priceId, hotelId } = useParams<{ priceId: string; hotelId: string }>();
  const hotelIdNum = hotelId !== undefined ? Number(hotelId) : null;
  const isValid = priceId !== undefined && hotelIdNum !== null && !Number.isNaN(hotelIdNum);

  const { viewModel, loading, error } = useTourDetails(
    isValid ? priceId : null,
    isValid ? hotelIdNum : null
  );

  if (!isValid) return <Navigate to="/" replace />;

  return (
    <main className={styles.page}>
      <Button to="/" variant="ghost" size="sm" className={styles.back}>
        <Icon name="chevron-left" size={16} />
        До результатів
      </Button>
      {loading && (
        <div className={styles.centered}>
          <Loader size="lg" />
        </div>
      )}
      {error !== null && <p className={styles.error}>{error}</p>}
      {viewModel !== null && <TourDetails viewModel={viewModel} />}
    </main>
  );
};
