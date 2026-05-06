import { memo } from 'react';
import { Card } from '@/components/primitives/Card/Card';
import { Button } from '@/components/primitives/Button/Button';
import { HotelLocation } from '@/components/composed/HotelLocation/HotelLocation';
import { DateLabel } from '@/components/composed/DateLabel/DateLabel';
import { PriceLabel } from '@/components/composed/PriceLabel/PriceLabel';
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
      <HotelLocation country={tour.countryName} city={tour.cityName} />
      <DateLabel text={tour.startDate} />
      <PriceLabel value={tour.priceFormatted} className={styles.price} />
      <Button to={`/tour/${tour.priceId}/${tour.hotelId}`} size="sm" className={styles.link}>
        Відкрити ціну
      </Button>
    </div>
  </Card>
));

TourCard.displayName = 'TourCard';
