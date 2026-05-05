import { createBrowserRouter } from 'react-router-dom';
import { SearchPage } from '@/pages/SearchPage/SearchPage';

export const router = createBrowserRouter([{ path: '/', element: <SearchPage /> }]);
