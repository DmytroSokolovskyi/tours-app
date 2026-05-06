import clsx from 'clsx';
import styles from './PriceLabel.module.css';

type PriceLabelProps = {
  value: string;
  size?: 'md' | 'lg';
  className?: string;
};

export const PriceLabel = ({ value, size = 'md', className }: PriceLabelProps) => (
  <p className={clsx(styles.price, styles[size], className)}>{value}</p>
);
