import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SearchStatus } from './SearchStatus';

describe('SearchStatus (TЗ Task 5 UX state)', () => {
  it('renders cancelling message during status="cancelling"', () => {
    render(<SearchStatus status="cancelling" error={null} isEmpty={false} />);
    expect(screen.getByText('Скасовуємо попередній пошук...')).toBeInTheDocument();
  });

  it('renders polling message during status="polling"', () => {
    render(<SearchStatus status="polling" error={null} isEmpty={false} />);
    expect(screen.getByText('Шукаємо тури...')).toBeInTheDocument();
  });

  it('renders error message when status="error"', () => {
    render(<SearchStatus status="error" error="Network failed" isEmpty={false} />);
    expect(screen.getByText('Network failed')).toBeInTheDocument();
  });

  it('renders empty state when status="done" and isEmpty=true', () => {
    render(<SearchStatus status="done" error={null} isEmpty={true} />);
    expect(screen.getByText('За вашим запитом турів не знайдено')).toBeInTheDocument();
  });
});
