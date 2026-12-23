import { useTranslation } from 'react-i18next';
import { Check, FileEdit, Undo2, Unlink, type LucideIcon } from 'lucide-react';

/** Trạng thái chuẩn hóa từ backend (không suy luận từ nhãn). Theo ux/12 C1. */
export type FinancialStatus = 'Draft' | 'Posted' | 'Reversed' | 'Unapplied';

const MAP: Record<FinancialStatus, { tone: string; Icon: LucideIcon }> = {
  Draft: { tone: 'neutral', Icon: FileEdit },
  Posted: { tone: 'success', Icon: Check },
  Reversed: { tone: 'danger', Icon: Undo2 },
  Unapplied: { tone: 'info', Icon: Unlink },
};

export function FinancialStatusBadge({ status }: { status: FinancialStatus }) {
  const { t } = useTranslation();
  const { tone, Icon } = MAP[status];
  return (
    <span className={`badge badge-${tone}`}>
      <Icon size={14} strokeWidth={1.75} aria-hidden />
      {t(`status.${status}`)}
    </span>
  );
}
