import { addMoney, compareMoney, formatMoney, isMoneyString, subMoney } from './money';

describe('money', () => {
  it('cộng/trừ không sai số nhị phân', () => {
    expect(addMoney('0.1', '0.2')).toBe('0.3');
    expect(subMoney('10000000', '6000000')).toBe('4000000');
  });
  it('so sánh', () => {
    expect(compareMoney('100.00', '99.99')).toBe(1);
    expect(compareMoney('5', '5.0')).toBe(0);
  });
  it('kiểm tra chuỗi decimal', () => {
    expect(isMoneyString('-12.50')).toBe(true);
    expect(isMoneyString('1e3')).toBe(false);
    expect(isMoneyString(12)).toBe(false);
  });
  it('định dạng VND theo locale vi-VN', () => {
    const s = formatMoney('10000000', { locale: 'vi-VN', currency: 'VND' });
    expect(s.replace(/\s/g, ' ')).toBe('10.000.000 ₫');
  });
  it('phân biệt 0, null, N/A', () => {
    const o = { locale: 'vi-VN', currency: 'VND' };
    expect(formatMoney('0', o)).toContain('0');
    expect(formatMoney(null, o)).toBe('—');
    expect(formatMoney(undefined, o)).toBe('N/A');
  });
});
