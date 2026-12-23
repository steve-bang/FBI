import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './i18n';
import './styles/tokens.css';
import './styles/global.css';
import { router } from './app/routes';
import { BusinessProvider } from './app/BusinessContext';
import { ApiError } from './lib/api/client';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // D-11: cache 60s
      retry: (count, err) => (err instanceof ApiError && err.status < 500 ? false : count < 2),
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BusinessProvider>
        <RouterProvider router={router} />
      </BusinessProvider>
    </QueryClientProvider>
  </StrictMode>,
);
