import { formatMoney, type MoneyString } from '@/lib/money';
import { useBusiness } from '@/app/BusinessContext';

/** Hiển thị tiền theo locale/tiền tệ của Business (K-09). Giá trị đầu vào luôn là chuỗi decimal. */
export function MoneyText({ value }: { value: MoneyString | null | undefined }) {
  const { locale, currency } = useBusiness();
  return <span className="tnum">{formatMoney(value, { locale, currency })}</span>;
}
