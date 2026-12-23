import Decimal from 'decimal.js';

/**
 * Tiền là CHUỖI decimal (ADR-0002). Không dùng number/parseFloat cho tiền.
 * Frontend chỉ định dạng và so sánh; không tính chỉ số tài chính (docs/05 §5).
 */
export type MoneyString = string;

const DECIMAL_RE = /^-?\d+(\.\d+)?$/;

export function isMoneyString(v: unknown): v is MoneyString {
  return typeof v === 'string' && DECIMAL_RE.test(v);
}

export function compareMoney(a: MoneyString, b: MoneyString): -1 | 0 | 1 {
  return new Decimal(a).comparedTo(b) as -1 | 0 | 1;
}

export function addMoney(a: MoneyString, b: MoneyString): MoneyString {
  return new Decimal(a).plus(b).toFixed();
}

export function subMoney(a: MoneyString, b: MoneyString): MoneyString {
  return new Decimal(a).minus(b).toFixed();
}

export interface FormatMoneyOptions {
  locale: string; // locale của Business (K-09), không hardcode dấu
  currency: string; // ISO 4217, ví dụ VND
}

const FRACTION: Record<string, number> = { VND: 0, JPY: 0, KRW: 0 };

/** Định dạng theo locale của Business. Phân biệt 0, null, N/A (docs/05 §5). */
export function formatMoney(value: MoneyString | null | undefined, opts: FormatMoneyOptions): string {
  if (value === undefined) return 'N/A';
  if (value === null) return '—';
  if (!isMoneyString(value)) throw new Error(`Giá trị tiền không hợp lệ: ${value}`);
  const digits = FRACTION[opts.currency] ?? 2;
  const rounded = new Decimal(value).toDecimalPlaces(digits, Decimal.ROUND_HALF_UP).toFixed(digits);
  return new Intl.NumberFormat(opts.locale, {
    style: 'currency',
    currency: opts.currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(rounded as unknown as number);
}
