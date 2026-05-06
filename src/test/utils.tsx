import { Provider } from 'react-redux';
import type { ReactNode } from 'react';
import type { TestStore } from './store';

export const TestProviders = ({ children, store }: { children: ReactNode; store: TestStore }) => (
  <Provider store={store}>{children}</Provider>
);
