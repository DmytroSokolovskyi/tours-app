import { Icon } from '@/components/primitives/Icon/Icon';
import styles from './HotelLocation.module.css';

type HotelLocationProps = {
  country: string;
  city: string;
  variant?: 'compact' | 'split';
};

export const HotelLocation = ({ country, city, variant = 'compact' }: HotelLocationProps) => {
  if (variant === 'split') {
    return (
      <p className={styles.split}>
        <span className={styles.item}>
          <Icon name="globe" size={14} />
          {country}
        </span>
        <span className={styles.item}>
          <Icon name="building" size={14} />
          {city}
        </span>
      </p>
    );
  }

  return (
    <p className={styles.compact}>
      <Icon name="globe" size={14} />
      {country}, {city}
    </p>
  );
};
