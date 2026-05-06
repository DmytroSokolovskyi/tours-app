import clsx from 'clsx';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import styles from './Button.module.css';

type CommonProps = {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: ReactNode;
};

type ButtonProps =
  | (CommonProps & { to: string })
  | (CommonProps & {
      to?: undefined;
      type?: 'button' | 'submit' | 'reset';
      loading?: boolean;
      disabled?: boolean;
      onClick?: () => void;
    });

export const Button = (props: ButtonProps) => {
  const { variant = 'primary', size = 'md', className, children } = props;
  const classes = clsx(styles.button, styles[variant], styles[size], className);

  if (props.to !== undefined) {
    return (
      <Link to={props.to} className={classes}>
        {children}
      </Link>
    );
  }

  const { type = 'button', loading = false, disabled = false, onClick } = props;
  return (
    <button
      type={type}
      className={clsx(classes, loading && styles.loading)}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {children}
    </button>
  );
};
