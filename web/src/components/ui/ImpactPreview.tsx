import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export interface ImpactRow { label: ReactNode; value: ReactNode; tone?: 'pos' | 'neg'; total?: boolean }

/** G-1 ImpactPreview: số tạm tính; số chính thức do server xác nhận khi lưu. */
export function ImpactPreview({ rows, loading, stale }: { rows: ImpactRow[]; loading?: boolean; stale?: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="impact" aria-busy={loading || undefined}>
      <div className="impact-h">
        <span className="lbl">{t('impact.title')}</span>
        <span className="badge badge-neutral">{t('impact.provisional')}</span>
      </div>
      {rows.length === 0 ? (
        <p className="cap">{t('impact.empty')}</p>
      ) : (
        <div className={loading || stale ? 'impact-rows is-loading' : 'impact-rows'}>
          {rows.map((r, i) => (
            <div key={i} className={`ir${r.total ? ' tot' : ''}`}>
              <span>{r.label}</span>
              <span className={`amt ${r.tone ?? ''}`}>{r.value}</span>
            </div>
          ))}
        </div>
      )}
      <p className="note">{t('impact.note')}</p>
    </div>
  );
}
