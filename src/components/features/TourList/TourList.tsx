import type { TourCardViewModel } from '@/models/tourViewModel';
import { TourCard } from '@/components/features/TourCard/TourCard';
import styles from './TourList.module.css';

type TourListProps = {
  tours: TourCardViewModel[];
};

export const TourList = ({ tours }: TourListProps) => (
  <section className={styles.container}>
    <ul className={styles.grid}>
      {tours.map(tour => (
        <li key={tour.priceId}>
          <TourCard tour={tour} />
        </li>
      ))}
    </ul>
  </section>
);
