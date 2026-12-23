import { formatDate } from './format';
it('định dạng ngày theo vi-VN, không lệch múi giờ', () => {
  expect(formatDate('2026-12-22', 'vi-VN')).toBe('22/12/2026');
  expect(formatDate(null, 'vi-VN')).toBe('—');
});
