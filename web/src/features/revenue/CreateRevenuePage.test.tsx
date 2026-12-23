import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import '@/i18n';
import { server } from '@/mocks/server';
import { BusinessProvider } from '@/app/BusinessContext';
import { CreateRevenuePage } from './CreateRevenuePage';

function setup() {
  const router = createMemoryRouter(
    [{ path: '/revenues/new', element: <CreateRevenuePage /> }, { path: '/revenues/:id', element: <p>DETAIL</p> }, { path: '/revenues', element: <p>LIST</p> }],
    { initialEntries: ['/revenues/new'] },
  );
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={qc}><BusinessProvider><RouterProvider router={router} /></BusinessProvider></QueryClientProvider>);
  return userEvent.setup();
}

async function fillTotal(user: ReturnType<typeof userEvent.setup>, gross: string) {
  await screen.findByRole('option', { name: 'Bán phụ kiện ô tô' });
  await user.selectOptions(screen.getByLabelText(/Danh mục doanh thu/), 'cat-1');
  await user.click(screen.getByRole('radio', { name: 'Theo tổng' }));
  await user.type(screen.getByLabelText(/Tổng tiền/), gross);
}

it('bán chịu, thu một phần: preview hiện công nợ và ghi nhận chuyển sang trang chi tiết', async () => {
  const user = setup();
  await fillTotal(user, '10000000');
  await user.type(screen.getByLabelText('Số tiền đã thu'), '6000000');
  await user.selectOptions(screen.getByLabelText(/Khách hàng/), 'cus-1');
  await user.type(screen.getByLabelText(/Hạn thanh toán/), '2027-01-19');
  expect(await screen.findByText(/Công nợ phải thu, hạn 2027-01-19/)).toBeInTheDocument();
  await waitFor(() => expect(screen.getByText(/4\.000\.000/)).toBeInTheDocument());
  await user.click(screen.getByRole('button', { name: 'Ghi nhận doanh thu' }));
  expect(await screen.findByText('DETAIL')).toBeInTheDocument();
});

it('thu vượt Net: báo lỗi tại ô và chặn nút ghi nhận, không tự cắt số tiền', async () => {
  const user = setup();
  await fillTotal(user, '10000000');
  await user.type(screen.getByLabelText('Số tiền đã thu'), '12500000');
  expect(await screen.findByText(/vượt Net/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Ghi nhận doanh thu' })).toBeDisabled();
  expect(screen.getByLabelText('Số tiền đã thu')).toHaveValue('12.500.000');
  expect(screen.queryByText(/Thu ngay vào/)).not.toBeInTheDocument();
});

it('còn công nợ mà thiếu khách hàng: chặn và nêu lý do', async () => {
  const user = setup();
  await fillTotal(user, '10000000');
  await user.type(screen.getByLabelText('Số tiền đã thu'), '6000000');
  await screen.findByText(/Công nợ phải thu/);
  await user.click(screen.getByRole('button', { name: 'Ghi nhận doanh thu' }));
  expect(await screen.findByText(/Bắt buộc chọn khách hàng/)).toBeInTheDocument();
  expect(screen.queryByText('DETAIL')).not.toBeInTheDocument();
});

it('lỗi 422 từ server được gắn vào đúng trường', async () => {
  server.use(http.post('*/revenues', () => HttpResponse.json({
    type: 'about:blank', title: 'x', status: 422, code: 'validation_failed',
    errors: [{ field: 'categoryId', code: 'category_inactive', message: 'Danh mục đã ngừng dùng.' }],
  }, { status: 422 })));
  const user = setup();
  await fillTotal(user, '1000000');
  await user.click(screen.getByRole('button', { name: 'Ghi nhận doanh thu' }));
  expect(await screen.findByText('Danh mục đã ngừng dùng.')).toBeInTheDocument();
});
