import { render, screen } from '@testing-library/react';
import '@/i18n';
import { FinancialStatusBadge } from './FinancialStatusBadge';

it('hiển thị nhãn chữ cho trạng thái, không chỉ màu', () => {
  render(<FinancialStatusBadge status="Reversed" />);
  expect(screen.getByText('Đã đảo')).toBeInTheDocument();
});
