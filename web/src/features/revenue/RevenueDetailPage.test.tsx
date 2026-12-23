import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import '@/i18n';
import { server } from '@/mocks/server';
import { BusinessProvider } from '@/app/BusinessContext';
import { RevenueDetailPage } from './RevenueDetailPage';

function setup(id = 'rev-1') {
  const router = createMemoryRouter([{ path: '/revenues/:revenueId', element: <RevenueDetailPage /> }], { initialEntries: [`/revenues/${id}`] });
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={qc}><BusinessProvider><RouterProvider router={router} /></BusinessProvider></QueryClientProvider>);
  return userEvent.setup();
}

it('hiển thị doanh thu đã ghi nhận, thu một phần, kèm lịch sử', async () => {
  setup();
  expect(await screen.findByRole('heading', { name: 'REV-0142' })).toBeInTheDocument();
  expect(screen.getAllByText('Đã ghi nhận', { selector: '.badge' })).toHaveLength(2); // doanh thu + khoản thu PAY-0087
  expect(screen.getByText('Thu một phần')).toBeInTheDocument();
  expect(screen.getByText('Đủ chứng từ')).toBeInTheDocument();
  expect(screen.getByText('PAY-0087')).toBeInTheDocument();
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
  expect(await screen.findByText(/Thu tiền 6\.000\.000 ₫ vào Vietcombank VND/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Ghi nhận thu tiền' })).toHaveAttribute('href', '/payments/new?revenueId=rev-1');
});

it('đảo doanh thu: nêu hệ quả, bắt buộc lý do, rồi khoản thu thành tín dụng', async () => {
  const user = setup();
  await user.click(await screen.findByRole('button', { name: 'Đảo doanh thu' }));
  const dlg = await screen.findByRole('dialog');
  expect(await within(dlg).findByText(/Thành tín dụng chưa áp dụng của Khách hàng A/)).toBeInTheDocument();
  expect(within(dlg).getByText(/không hoàn tiền cho khách/)).toBeInTheDocument();
  const confirm = within(dlg).getByRole('button', { name: 'Đảo doanh thu' });
  expect(confirm).toBeDisabled();
  await user.type(within(dlg).getByLabelText(/Lý do đảo/), 'nhập nhầm khách hàng');
  expect(confirm).toBeEnabled();
  await user.click(confirm);
  expect(await screen.findByText(/Đã đảo bởi REV-0150/)).toBeInTheDocument();
  expect(screen.getByText(/thành tín dụng chưa áp dụng của Khách hàng A: 6\.000\.000 ₫/)).toBeInTheDocument();
  expect(screen.getByText('0 ₫ (đã gỡ phân bổ)')).toBeInTheDocument();
  expect(screen.getByText('Chưa áp dụng', { selector: '.badge' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Đảo doanh thu' })).not.toBeInTheDocument();
});

it('xung đột phiên bản khi đảo: báo lỗi, không đóng hộp thoại', async () => {
  server.use(http.post('*/reverse', () => HttpResponse.json({ type: 'about:blank', title: 'x', status: 409, code: 'version_conflict' }, { status: 409 })));
  const user = setup();
  await user.click(await screen.findByRole('button', { name: 'Đảo doanh thu' }));
  const dlg = await screen.findByRole('dialog');
  await user.type(within(dlg).getByLabelText(/Lý do đảo/), 'sai số liệu');
  await user.click(within(dlg).getByRole('button', { name: 'Đảo doanh thu' }));
  expect(await within(dlg).findByText(/vừa được người khác thay đổi/)).toBeInTheDocument();
  expect(screen.getByRole('dialog')).toBeInTheDocument();
});

it('không tìm thấy: trang 404 có đường về danh sách', async () => {
  setup('missing');
  expect(await screen.findByRole('heading', { name: 'Không tìm thấy doanh thu' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Về danh sách doanh thu' })).toBeInTheDocument();
});

it('không có quyền đảo: không hiện nút', async () => {
  server.use(http.get('*/revenues/rev-1', () => HttpResponse.json({
    id: 'rev-1', status: 'Posted', paymentStatus: 'Paid', netAmount: '1000', currency: 'VND', version: 1,
    revenueDate: '2026-12-22', revenueType: 'ProductSales', categoryId: 'c', permittedActions: ['View'],
  })));
  setup();
  await screen.findByRole('heading', { level: 1 });
  expect(screen.queryByRole('button', { name: 'Đảo doanh thu' })).not.toBeInTheDocument();
});
