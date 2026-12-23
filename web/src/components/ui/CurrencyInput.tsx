import { forwardRef, useMemo, type InputHTMLAttributes } from 'react';
import { useBusiness } from '@/app/BusinessContext';
import { useFieldIds } from './Field';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  /** Chuỗi decimal chuẩn (dấu '.', không nhóm). Rỗng = chưa nhập. */
  value: string;
  onValueChange: (v: string) => void;
  decimals?: number;
  invalid?: boolean;
}

const FRACTION: Record<string, number> = { VND: 0, JPY: 0, KRW: 0 };

export function separators(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(1234567.5);
  return {
    group: parts.find((p) => p.type === 'group')?.value ?? ',',
    decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
  };
}

/** Hiển thị theo locale Business (K-09); đầu ra luôn là chuỗi decimal chuẩn (ADR-0002). */
export const CurrencyInput = forwardRef<HTMLInputElement, Props>(function CurrencyInput(
  { value, onValueChange, decimals, invalid, className = '', ...rest }, ref,
) {
  const { locale, currency } = useBusiness();
  const fid = useFieldIds();
  const { group, decimal } = useMemo(() => separators(locale), [locale]);
  const digits = decimals ?? FRACTION[currency] ?? 2;

  const display = useMemo(() => {
    if (!value) return '';
    const [int = '', frac] = value.split('.');
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, group);
    return frac !== undefined ? `${grouped}${decimal}${frac}` : grouped;
  }, [value, group, decimal]);

  function onChange(raw: string) {
    let out = '';
    let seenDec = false;
    let fracLen = 0;
    for (const ch of raw) {
      if (/\d/.test(ch)) {
        if (seenDec) { if (fracLen >= digits) continue; fracLen++; }
        out += ch;
      } else if (digits > 0 && !seenDec && (ch === decimal || ch === '.' || ch === ',')) {
        // chỉ coi là dấu thập phân nếu không phải dấu nhóm của locale
        if (ch === group && ch !== decimal) continue;
        seenDec = true;
        out += '.';
      }
    }
    out = out.replace(/^0+(?=\d)/, '');
    if (out.startsWith('.')) out = `0${out}`;
    onValueChange(out);
  }

  return (
    <div className={`input num${invalid || fid.invalid ? ' is-error' : ''} ${className}`}>
      <input ref={ref} id={fid.id} aria-describedby={fid.describedBy} aria-invalid={invalid || fid.invalid || undefined} inputMode="decimal" autoComplete="off" value={display} onChange={(e) => onChange(e.target.value)} {...rest} />
      <span className="addon" aria-hidden>{new Intl.NumberFormat(locale, { style: 'currency', currency }).formatToParts(0).find((p) => p.type === 'currency')?.value}</span>
    </div>
  );
});
