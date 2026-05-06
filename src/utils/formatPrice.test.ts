import { describe, expect, it } from 'vitest';
import { formatPrice } from './formatPrice';

const NBSP = ' ';

describe('formatPrice', () => {
  it('formats USD with thousands separator', () => {
    expect(formatPrice(12345, 'usd')).toBe(`12${NBSP}345 USD`);
  });

  it('formats zero amount', () => {
    expect(formatPrice(0, 'usd')).toBe('0 USD');
  });

  it('uppercases unknown currency code', () => {
    expect(formatPrice(1234, 'eur')).toBe(`1${NBSP}234 EUR`);
  });
});
