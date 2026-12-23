import { Navigate, createBrowserRouter } from 'react-router-dom';
import { AppShell } from './AppShell';
import { Placeholder } from '@/features/Placeholder';
import { RevenueDetailPage } from '@/features/revenue/RevenueDetailPage';
import { CreateRevenuePage } from '@/features/revenue/CreateRevenuePage';

/** Khung route cho các màn hình P0 (docs/ux/07). Mỗi feature thay Placeholder bằng màn hình thật. */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/overview" replace /> },
      { path: 'overview', element: <Placeholder titleKey="nav.overview" screen="SCR-OV-001" /> },
      { path: 'revenues', element: <Placeholder titleKey="nav.revenues" screen="SCR-REV-001" /> },
      { path: 'revenues/new', element: <CreateRevenuePage /> },
      { path: 'revenues/:revenueId', element: <RevenueDetailPage /> },
      { path: 'payments/new', element: <Placeholder titleKey="nav.payments" screen="SCR-FIN-005" /> },
      { path: 'expenses', element: <Placeholder titleKey="nav.expenses" screen="SCR-EXP-001" /> },
      { path: 'payments', element: <Placeholder titleKey="nav.payments" screen="SCR-FIN-001" /> },
      { path: 'accounts', element: <Placeholder titleKey="nav.accounts" screen="SCR-FIN-001" /> },
      { path: 'reports', element: <Placeholder titleKey="nav.reports" screen="SCR-RPT-001" /> },
      { path: 'settings', element: <Placeholder titleKey="nav.settings" screen="SCR-SET-001" /> },
    ],
  },
]);
