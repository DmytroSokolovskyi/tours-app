import { Icon } from '@/components/primitives/Icon/Icon';
import styles from './DateLabel.module.css';

type DateLabelProps = {
  text: string;
};

export const DateLabel = ({ text }: DateLabelProps) => (
  <p className={styles.label}>
    <Icon name="calendar" size={14} />
    {text}
  </p>
);
