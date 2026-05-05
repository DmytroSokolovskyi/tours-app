import clsx from 'clsx';
import styles from './Loader.module.css';

type LoaderProps = {
  size?: 'sm' | 'md' | 'lg';
};

export const Loader = ({ size = 'md' }: LoaderProps) => (
  <span className={clsx(styles.spinner, styles[size])} role="status" aria-label="Loading" />
);
