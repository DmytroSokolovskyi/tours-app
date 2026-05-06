import { Card } from '@/components/primitives/Card/Card';
import { Icon, type IconName } from '@/components/primitives/Icon/Icon';
import { HotelLocation } from '@/components/composed/HotelLocation/HotelLocation';
import { DateLabel } from '@/components/composed/DateLabel/DateLabel';
import { PriceLabel } from '@/components/composed/PriceLabel/PriceLabel';
import type { TourDetailsViewModel } from '@/models/tourViewModel';
import styles from './TourDetails.module.css';

const SERVICE_LABELS: Record<string, { label: string; icon: IconName }> = {
  wifi: { label: 'Wi-Fi', icon: 'wifi' },
  aquapark: { label: 'Аквапарк', icon: 'pool' },
  tennis_court: { label: 'Теніс', icon: 'tennis' },
  laundry: { label: 'Пральня', icon: 'laundry' },
  parking: { label: 'Парковка', icon: 'parking' },
};

const humanizeKey = (key: string): string =>
  key.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

type TourDetailsProps = {
  viewModel: TourDetailsViewModel;
};

export const TourDetails = ({ viewModel }: TourDetailsProps) => {
  const activeServices = Object.entries(viewModel.services)
    .filter(([, value]) => value === 'yes')
    .map(([key]) => ({
      key,
      label: SERVICE_LABELS[key]?.label ?? humanizeKey(key),
      icon: SERVICE_LABELS[key]?.icon,
    }));

  return (
    <Card className={styles.card}>
      <header className={styles.header}>
        <h1 className={styles.hotel}>{viewModel.hotelName}</h1>
        <HotelLocation country={viewModel.countryName} city={viewModel.cityName} variant="split" />
      </header>
      <img src={viewModel.hotelImg} alt={viewModel.hotelName} className={styles.image} />
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Опис</h2>
        <p className={styles.description}>{viewModel.description}</p>
      </section>
      {activeServices.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Сервіси</h2>
          <ul className={styles.services}>
            {activeServices.map(({ key, label, icon }) => (
              <li key={key} className={styles.service}>
                {icon !== undefined && <Icon name={icon} size={16} />}
                {label}
              </li>
            ))}
          </ul>
        </section>
      )}
      <footer className={styles.footer}>
        <DateLabel text={viewModel.dateLabel} />
        <PriceLabel value={viewModel.priceFormatted} size="lg" />
      </footer>
    </Card>
  );
};
