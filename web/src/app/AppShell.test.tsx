import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import '@/i18n';
import { AppShell } from './AppShell';

it('hiển thị điều hướng chính', () => {
  const router = createMemoryRouter([{ path: '/', element: <AppShell />, children: [{ index: true, element: <p>x</p> }] }]);
  render(<RouterProvider router={router} />);
  expect(screen.getByRole('navigation', { name: 'Điều hướng chính' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Doanh thu' })).toBeInTheDocument();
});
