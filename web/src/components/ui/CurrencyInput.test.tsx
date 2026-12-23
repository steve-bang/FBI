import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CurrencyInput } from './CurrencyInput';

function Harness({ onChange }: { onChange: (v: string) => void }) {
  const [v, setV] = useState('');
  return <CurrencyInput aria-label="tiền" value={v} onValueChange={(x) => { setV(x); onChange(x); }} />;
}

it('nhóm hàng nghìn theo vi-VN và phát ra chuỗi decimal chuẩn', async () => {
  const spy = vi.fn();
  render(<Harness onChange={spy} />);
  const input = screen.getByLabelText('tiền');
  await userEvent.type(input, '6000000');
  expect(input).toHaveValue('6.000.000');
  expect(spy).toHaveBeenLastCalledWith('6000000');
});

it('VND không cho phần thập phân và bỏ ký tự lạ', async () => {
  const spy = vi.fn();
  render(<Harness onChange={spy} />);
  await userEvent.type(screen.getByLabelText('tiền'), '12a,5');
  expect(spy).toHaveBeenLastCalledWith('125');
});
