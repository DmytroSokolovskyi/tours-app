import { configureStore } from '@reduxjs/toolkit';
import { searchReducer } from '@/store/search/searchSlice';

export const createTestStore = () => configureStore({ reducer: { search: searchReducer } });

export type TestStore = ReturnType<typeof createTestStore>;
