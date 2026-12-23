import { useTranslation } from 'react-i18next';
import { Ban, BookCheck, ChartPie, CheckCheck, CircleCheck, Circle, Clock, FilePen, Minus, Undo2, Unlink, type LucideIcon } from 'lucide-react';

type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
interface Def { Icon: LucideIcon; tone: Tone }

/** Bảng ánh xạ tập trung theo docs/ux/10 §6.1 và §6.2. Trạng thái là mã chuẩn hóa từ API (PascalCase). */
export const TRANSACTION_STATUS = {
  Draft: { Icon: FilePen, tone: 'neutral' },
  PendingApproval: { Icon: Clock, tone: 'warning' },
  Approved: { Icon: CircleCheck, tone: 'info' },
  Posted: { Icon: BookCheck, tone: 'success' },
  Reversed: { Icon: Undo2, tone: 'neutral' },
  Cancelled: { Icon: Ban, tone: 'neutral' },
} as const satisfies Record<string, Def>;

export const PAYMENT_STATUS = {
  Unpaid: { Icon: Circle, tone: 'warning' },
  PartiallyPaid: { Icon: ChartPie, tone: 'info' },
  Paid: { Icon: CheckCheck, tone: 'success' },
  Unapplied: { Icon: Unlink, tone: 'info' },
  Reversed: { Icon: Undo2, tone: 'neutral' },
  NotApplicable: { Icon: Minus, tone: 'neutral' },
} as const satisfies Record<string, Def>;

export type TransactionStatus = keyof typeof TRANSACTION_STATUS;
export type PaymentStatusValue = keyof typeof PAYMENT_STATUS;

type Props =
  | { domain: 'transaction'; status: TransactionStatus }
  | { domain: 'payment'; status: PaymentStatusValue };

export function FinancialStatusBadge(props: Props) {
  const { t } = useTranslation();
  const table: Record<string, Def> = props.domain === 'transaction' ? TRANSACTION_STATUS : PAYMENT_STATUS;
  const def = table[props.status] ?? { Icon: Circle, tone: 'neutral' as Tone }; // giá trị lạ: trung tính, không làm hỏng trang
  const label = t(`status.${props.domain}.${props.status}`, { defaultValue: props.status });
  return (
    <span className={`badge badge-${def.tone}`}>
      <def.Icon size={14} strokeWidth={1.75} aria-hidden />
      {label}
    </span>
  );
}
