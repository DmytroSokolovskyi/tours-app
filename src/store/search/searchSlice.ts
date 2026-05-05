import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SearchState, SearchStatus, SearchCriteria } from './searchTypes';
import type { TourCardViewModel } from '@/models/tourViewModel';

const initialState: SearchState = {
  status: 'idle',
  criteria: null,
  results: [],
  error: null,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<SearchStatus>) => {
      state.status = action.payload;
    },
    setCriteria: (state, action: PayloadAction<SearchCriteria>) => {
      state.criteria = action.payload;
      state.results = [];
      state.error = null;
    },
    setResults: (state, action: PayloadAction<TourCardViewModel[]>) => {
      state.results = action.payload;
      state.status = 'done';
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.status = 'error';
    },
    reset: () => initialState,
  },
  selectors: {
    selectStatus: state => state.status,
    selectResults: state => state.results,
    selectError: state => state.error,
    selectCriteria: state => state.criteria,
  },
});

export const { setStatus, setCriteria, setResults, setError, reset } = searchSlice.actions;
export const { selectStatus, selectResults, selectError, selectCriteria } = searchSlice.selectors;
export const searchReducer = searchSlice.reducer;
