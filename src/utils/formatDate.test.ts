import { describe, expect, it } from 'vitest';
import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('formats ISO date YYYY-MM-DD to DD.MM.YYYY', () => {
    expect(formatDate('2025-06-01')).toBe('01.06.2025');
  });

  it('handles leap year date', () => {
    expect(formatDate('2024-02-29')).toBe('29.02.2024');
  });

  it('handles end-of-year date', () => {
    expect(formatDate('2025-12-31')).toBe('31.12.2025');
  });
});
