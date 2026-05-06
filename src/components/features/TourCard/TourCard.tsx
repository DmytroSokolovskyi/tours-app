import { memo } from 'react';
import { Card } from '@/components/primitives/Card/Card';
import { Icon } from '@/components/primitives/Icon/Icon';
import type { TourCardViewModel } from '@/models/tourViewModel';
import styles from './TourCard.module.css';

type TourCardProps = {
  tour: TourCardViewModel;
};

export const TourCard = memo(({ tour }: TourCardProps) => (
  <Card className={styles.card}>
    <img src={tour.hotelImg} alt={tour.hotelName} className={styles.image} />
    <div className={styles.body}>
      <h3 className={styles.hotel}>{tour.hotelName}</h3>
      <p className={styles.location}>
        <Icon name="globe" size={14} />
        {tour.countryName}, {tour.cityName}
      </p>
      <p className={styles.dates}>
        <Icon name="calendar" size={14} />
        {tour.startDate}
      </p>
      <p className={styles.price}>{tour.priceFormatted}</p>
      <span className={styles.link}>Відкрити ціну</span>
    </div>
  </Card>
));

TourCard.displayName = 'TourCard';
