import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Decimal from 'decimal.js';
import { useBusiness } from '@/app/BusinessContext';
import { ApiError, newIdempotencyKey } from '@/lib/api/client';
import { formatDate, formatDateTime } from '@/lib/format';
import { compareMoney, formatMoney } from '@/lib/money';
import type { RevenueDetail, TimelineEvent } from '@/lib/api/types';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Alert } from '@/components/ui/controls';
import { FinancialStatusBadge } from '@/components/ui/FinancialStatusBadge';
import { useReversePreview, useRevenue, useRevenueCommand, useRevenueTimeline } from './detailApi';

export function RevenueDetailPage() {
  const { revenueId = '' } = useParams();
  const { t } = useTranslation();
  const biz = useBusiness();
  const q = useRevenue(revenueId);
  const [reverseOpen, setReverseOpen] = useState(false);
  const post = useRevenueCommand(revenueId, 'post');
  const cancel = useRevenueCommand(revenueId, 'cancel');
  const [actionError, setActionError] = useState<string | null>(null);
  const money = (v?: string | null) => formatMoney(v ?? null, { locale: biz.locale, currency: biz.currency });
  const date = (v?: string | null) => formatDate(v, biz.locale);

  if (q.isPending) return <DetailSkeleton />;
  if (q.isError) {
    const notFound = q.error instanceof ApiError && q.error.status === 404;
    return (
      <section>
        <h1 className="page-title">{notFound ? t('revenue.detail.notFound') : t('revenue.detail.loadError')}</h1>
        <p className="page-sub">{notFound ? t('revenue.detail.notFoundHint') : ''}</p>
        <div className="row" style={{ marginTop: 16 }}>
          {!notFound && <Button onClick={() => void q.refetch()}>{t('common.retry')}</Button>}
          <Link className="btn btn-secondary" to="/revenues">{t('revenue.detail.backToList')}</Link>
        </div>
      </section>
    );
  }

  const r = q.data;
  const can = (a: string) => r.permittedActions?.includes(a as never) ?? false;
  const reversed = r.status === 'Reversed';
  const collections = r.collections ?? [];
  const pct = compareMoney(r.netAmount, '0') > 0 ? Decimal.min(new Decimal(r.collectedAmount ?? 0).div(r.netAmount).times(100), 100).toDecimalPlaces(0).toNumber() : 0;

  async function run(cmd: typeof post) {
    setActionError(null);
    try { await cmd.mutateAsync({ body: { version: r.version }, idempotencyKey: newIdempotencyKey() }); }
    catch (e) { setActionError(e instanceof ApiError ? (e.code === 'version_conflict' ? t('revenue.detail.versionConflict') : (e.problem.detail ?? e.problem.title)) : t('revenue.create.err.network')); }
  }

  return (
    <div>
      <div className="crumb">{t('nav.revenues')} / {r.reference ?? r.id}</div>

      {reversed && r.reversedBy && (
        <Alert tone="info">
          <strong>{t('revenue.detail.reversedBy', { ref: r.reversedBy.reference, date: date(r.reversedBy.date) })}</strong>
          <div>
            {r.reversedBy.reason && t('revenue.detail.reason', { reason: r.reversedBy.reason }) + ' '}
            {t('revenue.detail.reversedBanner')}
            {r.unappliedCreditAmount && compareMoney(r.unappliedCreditAmount, '0') > 0 && ' ' + t('revenue.detail.creditBanner', { amount: money(r.unappliedCreditAmount), customer: r.customerName ?? '' })}
          </div>
        </Alert>
      )}
      {actionError && <Alert tone="danger">{actionError}</Alert>}

      <div className="ph ph-row">
        <div>
          <div className="row"><h1 className="page-title tnum">{r.reference ?? r.id}</h1><span className="amt big">{money(r.netAmount)}</span></div>
          <div className="row">
            <FinancialStatusBadge domain="transaction" status={r.status} />
            {r.paymentStatus !== 'NotApplicable' && <FinancialStatusBadge domain="payment" status={r.paymentStatus} />}
            {r.documentStatus && <span className={`badge badge-${r.documentStatus === 'Present' ? 'success' : 'warning'}`}>{t(`revenue.doc.${r.documentStatus}`)}</span>}
            {r.period && <span className="badge badge-neutral">{t('revenue.detail.period', { label: r.period.label })} · {t(`impact.periodStatus.${r.period.status}`)}</span>}
          </div>
        </div>
        <div className="row">
          {can('Reverse') && <Button variant="secondary" onClick={() => setReverseOpen(true)}>{t('revenue.detail.reverse')}</Button>}
          {can('Cancel') && <Button variant="secondary" disabled={cancel.isPending} onClick={() => void run(cancel)}>{t('revenue.detail.cancelDraft')}</Button>}
          {can('Post') && <Button disabled={post.isPending} onClick={() => void run(post)}>{t('revenue.create.post')}</Button>}
          {can('RecordCollection') && <Link className="btn btn-primary" to={`/payments/new?revenueId=${r.id}`}>{t('revenue.detail.recordCollection')}</Link>}
        </div>
      </div>

      <div className="cols">
        <div className="col">
          <section className="sc">
            <h2>{t('revenue.detail.info')}</h2>
            <div className="kv">
              <KV k={t('revenue.f.date')} v={date(r.revenueDate)} />
              <KV k={t('revenue.detail.recognizedOn')} v={date(r.revenueDate)} />
              <KV k={t('revenue.f.type')} v={t(`revenue.type.${r.revenueType}`)} />
              <KV k={t('revenue.f.customer')} v={r.customerName} />
              <KV k={t('revenue.f.category')} v={r.categoryName} />
              <KV k={t('revenue.f.channel')} v={r.channelName} />
              <KV k={t('revenue.f.description')} v={r.description} />
            </div>
          </section>

          {r.items && r.items.length > 0 && (
            <section className="sc">
              <h2>{t('revenue.detail.items')}</h2>
              <table className="tbl">
                <thead><tr><th>{t('revenue.line.name')}</th><th className="r">{t('revenue.line.qty')}</th><th className="r">{t('revenue.line.price')}</th><th className="r">{t('revenue.line.amount')}</th></tr></thead>
                <tbody>{r.items.map((it, i) => (
                  <tr key={i}><td>{it.itemName}</td><td className="r tnum">{it.quantity}</td><td className="r amt">{money(it.unitPrice)}</td><td className="r amt">{money(it.lineAmount)}</td></tr>
                ))}</tbody>
              </table>
            </section>
          )}

          <section className="sc">
            <h2>{t('revenue.detail.analysis')}</h2>
            <div className="bd">
              <BD l={t('revenue.sum.gross')} v={money(r.grossAmount)} />
              <BD l={t('revenue.sum.discount')} v={r.discountAmount && compareMoney(r.discountAmount, '0') > 0 ? `−${money(r.discountAmount)}` : money('0')} />
              <BD l={t('revenue.detail.adjustments')} v={money(r.adjustmentAmount ?? '0')} muted />
              <BD l="Net" v={money(r.netAmount)} total />
              {reversed && <BD l={t('revenue.detail.reversalLine', { ref: r.reversedBy?.reference ?? '' })} v={`−${money(r.netAmount)}`} neg />}
              {reversed && <BD l={t('revenue.detail.effective')} v={money(r.effectiveNetAmount ?? '0')} total />}
              <BD l={t('revenue.detail.collected')} v={reversed && r.unappliedCreditAmount && compareMoney(r.unappliedCreditAmount, '0') > 0
                ? t('revenue.detail.collectedReversed', { credit: money(r.unappliedCreditAmount) }) : `−${money(r.collectedAmount ?? '0')}`} />
              <BD l={t('revenue.detail.outstanding')} v={reversed ? '—' : money(r.receivable?.outstandingAmount ?? '0')} total />
            </div>
          </section>

          <section className="sc">
            <h2>{t('revenue.detail.collectionDebt')}</h2>
            <div className="col tight">
              <div className="row between"><span className="lbl">{t('revenue.detail.progress')}</span><span className="amt">{money(r.collectedAmount ?? '0')} / {money(r.netAmount)} ({pct}%)</span></div>
              <div className="prog" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('revenue.detail.progress')}><i style={{ width: `${pct}%` }} /></div>
            </div>
            <div className="kv">
              <KV k={t('revenue.detail.collectionCount')} v={String(collections.filter((c) => c.status === 'Posted' && compareMoney(c.amount, '0') > 0).length)} />
              <KV k={t('revenue.detail.lastCollection')} v={collections[0] ? date(collections[0].paymentDate) : undefined} />
              <KV k={t('revenue.f.dueDate')} v={date(r.receivable?.dueDate ?? r.dueDate)} />
              <KV k={t('revenue.detail.debtBalance')} v={reversed ? undefined : money(r.receivable?.outstandingAmount)} />
              <KV k={t('revenue.detail.debtStatus')} v={reversed ? t('revenue.detail.debtClosedByReversal') : r.receivable ? t(`revenue.debt.${r.receivable.status}`) : undefined} />
            </div>
            {collections.length > 0 && (
              <table className="tbl">
                <thead><tr><th>{t('revenue.detail.date')}</th><th>{t('revenue.detail.code')}</th><th>{t('revenue.f.account')}</th><th className="r">{t('revenue.detail.allocated')}</th><th>{t('revenue.detail.status')}</th></tr></thead>
                <tbody>{collections.map((c) => (
                  <tr key={c.paymentId}>
                    <td className="tnum">{date(c.paymentDate)}</td><td className="tnum">{c.reference ?? '—'}</td><td>{c.accountName ?? '—'}</td>
                    <td className="r amt">{compareMoney(c.amount, '0') === 0 && reversed ? t('revenue.detail.released') : money(c.amount)}</td>
                    <td><FinancialStatusBadge domain="transaction" status={c.status} /></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </section>
        </div>

        <aside className="sticky">
          <Timeline id={r.id} />
          <div className="card">
            <h2>{t('revenue.detail.audit')}</h2>
            <div className="bd">
              <BD l={t('revenue.detail.createdBy')} v={r.createdByName ?? '—'} muted />
              <BD l={t('revenue.detail.updatedAt')} v={formatDateTime(r.updatedAt, biz.locale)} muted />
              <BD l={t('revenue.detail.version')} v={String(r.version)} muted />
            </div>
          </div>
        </aside>
      </div>

      <ReverseDialog r={r} open={reverseOpen} onOpenChange={setReverseOpen} />
    </div>
  );
}

function KV({ k, v }: { k: string; v?: string | null }) {
  return <div><div className="k">{k}</div><div className="v">{v || '—'}</div></div>;
}
function BD({ l, v, total, muted, neg }: { l: string; v: string; total?: boolean; muted?: boolean; neg?: boolean }) {
  return <div className={`r${total ? ' t' : ''}`}><span className={muted ? 'nul' : ''}>{l}</span><span className={`amt${neg ? ' neg' : ''}${muted ? ' nul' : ''}`}>{v}</span></div>;
}

function Timeline({ id }: { id: string }) {
  const { t } = useTranslation();
  const biz = useBusiness();
  const q = useRevenueTimeline(id);
  const text = (e: TimelineEvent) => t(`revenue.timeline.${e.type}`, e.data ?? {});
  return (
    <div className="card">
      <h2>{t('revenue.detail.history')}</h2>
      {q.isPending && <div className="skel" style={{ height: 80 }} />}
      {q.isError && <p className="cap">{t('revenue.detail.historyError')}</p>}
      {q.data && (
        <ol className="tl">
          {q.data.map((e) => (
            <li key={e.id} className="it">
              <div className="dot" aria-hidden />
              <div>
                <div className="lbl">{text(e)}</div>
                <div className="cap">{formatDateTime(e.occurredAt, biz.locale)} · {e.actorName}</div>
                {e.data?.reason && <div className="cap">{t('revenue.detail.reason', { reason: e.data.reason })}</div>}
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="cap">{t('revenue.detail.historyNote')}</p>
    </div>
  );
}

function ReverseDialog({ r, open, onOpenChange }: { r: RevenueDetail; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { t } = useTranslation();
  const biz = useBusiness();
  const money = (v?: string | null) => formatMoney(v ?? null, { locale: biz.locale, currency: biz.currency });
  const preview = useReversePreview(r.id, open);
  const reverse = useRevenueCommand(r.id, 'reverse');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const key = useRef<{ reason: string; key: string } | null>(null);
  const tooShort = reason.trim().length < 3;
  const p = preview.data;
  const hasCredit = !!p && compareMoney(p.unappliedCreditAmount, '0') > 0;

  async function confirm() {
    setError(null);
    if (key.current?.reason !== reason) key.current = { reason, key: newIdempotencyKey() };
    try {
      await reverse.mutateAsync({ body: { version: r.version, reason: reason.trim() }, idempotencyKey: key.current.key });
      key.current = null; setReason(''); onOpenChange(false);
    } catch (e) {
      setError(e instanceof ApiError ? (e.code === 'version_conflict' ? t('revenue.detail.versionConflict') : (e.problem.detail ?? e.problem.title)) : t('revenue.create.err.network'));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t('revenue.reverseDlg.title', { ref: r.reference ?? '' })} description={t('revenue.reverseDlg.desc')}
      footer={<>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>{t('common.cancel')}</Button>
        <Button variant="destructive" disabled={tooShort || reverse.isPending || preview.isPending} onClick={() => void confirm()}>{reverse.isPending ? t('common.saving') : t('revenue.reverseDlg.confirm')}</Button>
      </>}>
      {error && <Alert tone="danger">{error}</Alert>}
      {preview.isPending ? <div className="skel" style={{ height: 72 }} /> : preview.isError ? <Alert tone="danger">{t('revenue.reverseDlg.previewError')}</Alert> : (
        <div className="impact">
          <div className="ir"><span>{t('revenue.reverseDlg.reversesRevenue')}</span><span className="amt neg">−{money(r.netAmount)}</span></div>
          {hasCredit && <>
            <div className="ir"><span>{t('revenue.reverseDlg.paymentStays')}</span><span className="amt">{money(p!.collectedAmount)}</span></div>
            <div className="ir tot"><span>{t('revenue.reverseDlg.credit', { customer: p!.customerName ?? '' })}</span><span className="amt">{money(p!.unappliedCreditAmount)}</span></div>
            <p className="note">{t('revenue.reverseDlg.noRefund')}</p>
          </>}
          {p?.warnings?.map((w) => <Alert key={w.code} tone="warning">{w.message ?? w.code}</Alert>)}
        </div>
      )}
      <div className="field">
        <label htmlFor="reverse-reason" className="lbl">{t('revenue.reverseDlg.reason')} <span className="req" aria-hidden>*</span></label>
        <textarea id="reverse-reason" className="input textarea" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        <span className="hint">{t('revenue.reverseDlg.reasonHint')}</span>
      </div>
    </Dialog>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="skel" style={{ height: 36, width: 280, marginBottom: 16 }} />
      <div className="cols"><div className="col"><div className="skel" style={{ height: 200 }} /><div className="skel" style={{ height: 160 }} /></div><div className="skel" style={{ height: 260 }} /></div>
    </div>
  );
}
