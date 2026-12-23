import { render, screen } from '@testing-library/react';
import '@/i18n';
import i18n from '@/i18n';
import { FinancialStatusBadge, PAYMENT_STATUS, TRANSACTION_STATUS } from './FinancialStatusBadge';

it('hiển thị nhãn chữ cho trạng thái, không chỉ màu', () => {
  render(<FinancialStatusBadge domain="transaction" status="Reversed" />);
  expect(screen.getByText('Đã đảo')).toBeInTheDocument();
});

it('mọi giá trị enum đều có nhãn dịch (vi và en), không rơi về mã thô', () => {
  for (const lng of ['vi', 'en']) {
    for (const s of Object.keys(TRANSACTION_STATUS)) expect(i18n.getFixedT(lng)(`status.transaction.${s}`, { defaultValue: '' })).not.toBe('');
    for (const s of Object.keys(PAYMENT_STATUS)) expect(i18n.getFixedT(lng)(`status.payment.${s}`, { defaultValue: '' })).not.toBe('');
  }
});

it('Reversed là trung tính ở cả hai nhóm (ux/10 §6)', () => {
  expect(TRANSACTION_STATUS.Reversed.tone).toBe('neutral');
  expect(PAYMENT_STATUS.Reversed.tone).toBe('neutral');
});

it('giá trị lạ hiển thị nhãn gốc, tông trung tính', () => {
  // @ts-expect-error giá trị ngoài enum
  render(<FinancialStatusBadge domain="payment" status="Weird" />);
  expect(screen.getByText('Weird').className).toContain('badge-neutral');
});
