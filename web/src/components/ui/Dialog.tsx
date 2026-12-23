import * as RD from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';

/** Hộp thoại có focus trap, Esc đóng, trả focus (Radix). */
export function Dialog({ open, onOpenChange, title, description, children, footer }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children: ReactNode; footer: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="dlg-overlay" />
        <RD.Content className="dlg" aria-describedby={description ? undefined : undefined}>
          <div className="dlg-h">
            <RD.Title className="dlg-t">{title}</RD.Title>
            <RD.Close className="btn btn-secondary btn-sm" aria-label={t('common.close')}><X size={14} strokeWidth={1.75} aria-hidden /></RD.Close>
          </div>
          {description && <RD.Description className="cap">{description}</RD.Description>}
          <div className="dlg-b">{children}</div>
          <div className="dlg-f">{footer}</div>
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}
