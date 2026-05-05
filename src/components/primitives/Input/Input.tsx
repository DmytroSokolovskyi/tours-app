import { forwardRef } from 'react';
import type { KeyboardEvent } from 'react';
import styles from './Input.module.css';

type InputProps = {
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClick?: () => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  readOnly?: boolean;
  'aria-expanded'?: boolean;
  'aria-autocomplete'?: 'list';
  'aria-controls'?: string;
  'aria-activedescendant'?: string;
  id?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { value, onChange, onFocus, onBlur, onClick, onKeyDown, placeholder, readOnly, ...aria },
    ref
  ) => (
    <input
      ref={ref}
      className={styles.input}
      value={value}
      onChange={e => onChange(e.target.value)}
      onFocus={onFocus}
      onBlur={onBlur}
      onClick={onClick}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      readOnly={readOnly}
      {...aria}
    />
  )
);

Input.displayName = 'Input';
