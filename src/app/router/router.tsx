import { createBrowserRouter } from 'react-router-dom';
import { SearchPage } from '@/pages/SearchPage/SearchPage';
import { TourDetailsPage } from '@/pages/TourDetailsPage/TourDetailsPage';

export const router = createBrowserRouter(
  [
    { path: '/', element: <SearchPage /> },
    { path: '/tour/:priceId/:hotelId', element: <TourDetailsPage /> },
  ],
  { basename: import.meta.env.BASE_URL }
);
