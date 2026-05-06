import { describe, expect, it } from 'vitest';
import { formatDuration } from './formatDuration';

describe('formatDuration', () => {
  it('formats 7 nights with many plural form', () => {
    expect(formatDuration('2025-06-01', '2025-06-08')).toBe('7 ночей');
  });

  it('formats 1 night with singular form', () => {
    expect(formatDuration('2025-06-01', '2025-06-02')).toBe('1 ніч');
  });

  it('formats 2 nights with few plural form', () => {
    expect(formatDuration('2025-06-01', '2025-06-03')).toBe('2 ночі');
  });

  it('formats 4 nights with few plural form', () => {
    expect(formatDuration('2025-06-01', '2025-06-05')).toBe('4 ночі');
  });

  it('formats 21 nights with one form (Slavic edge case)', () => {
    expect(formatDuration('2025-06-01', '2025-06-22')).toBe('21 ніч');
  });

  it('formats 23 nights with few form', () => {
    expect(formatDuration('2025-06-01', '2025-06-24')).toBe('23 ночі');
  });

  it('formats 25 nights with many form', () => {
    expect(formatDuration('2025-06-01', '2025-06-26')).toBe('25 ночей');
  });
});
