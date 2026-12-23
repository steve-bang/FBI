import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import Decimal from 'decimal.js';
import { Plus, Trash2 } from 'lucide-react';
import { useBusiness } from '@/app/BusinessContext';
import { ApiError, type FieldError } from '@/lib/api/client';
import { REVENUE_TYPES, type RevenueIntent } from '@/lib/api/types';
import { compareMoney, formatMoney } from '@/lib/money';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { Alert, SegmentedControl, Switch } from '@/components/ui/controls';
import { ImpactPreview, type ImpactRow } from '@/components/ui/ImpactPreview';
import { newIdempotencyKey, useAccounts, useCreateRevenue, usePreviewRevenue, useRefList } from './api';
import { canPreview, defaultValues, emptyItem, formSchema, toRequest, type FormValues } from './schema';
import { useDebounced } from './useDebounced';

const today = () => new Date().toISOString().slice(0, 10);

/** 'collection.amount' → 'collectedAmount', 'items[0].unitPrice' → 'items.0.unitPrice' */
function mapFieldPath(field: string): string {
  const map: Record<string, string> = {
    'collection.amount': 'collectedAmount', 'collection.accountId': 'accountId',
    'collection.paymentDate': 'paymentDate', 'collection.method': 'method',
  };
  return map[field] ?? field.replace(/\[(\d+)\]/g, '.$1');
}

export function CreateRevenuePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const biz = useBusiness();
  const fmt = (v: string | null | undefined) => formatMoney(v, { locale: biz.locale, currency: biz.currency });

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: defaultValues(today()), mode: 'onTouched' });
  const { control, register, handleSubmit, setError, clearErrors, setValue, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const values = useWatch({ control }) as FormValues;

  const categories = useRefList('revenue-categories');
  const channels = useRefList('revenue-channels');
  const customers = useRefList('customers');
  const accounts = useAccounts();
  const create = useCreateRevenue();

  const [formError, setFormError] = useState<string | null>(null);
  const [duplicates, setDuplicates] = useState<boolean>(false);
  const keyRef = useRef<{ body: string; key: string } | null>(null);

  // --- Xem trước hệ quả (debounce 400ms; chỉ gọi khi form đủ điều kiện)
  const debounced = useDebounced(values, 400);
  const previewReq = useMemo(
    () => (canPreview(debounced) ? toRequest(debounced, 'post') : null), [debounced],
  );
  const preview = usePreviewRevenue(previewReq);
  const p = preview.data;

  // Mặc định tài khoản: tài khoản đầu tiên khi chưa chọn
  useEffect(() => {
    if (!values.accountId && accounts.data?.[0]) setValue('accountId', accounts.data[0].id);
  }, [accounts.data, values.accountId, setValue]);

  const collected = values.collectedAmount || '0';
  const collectedExceedsNet = !!p && compareMoney(collected, p.netAmount) > 0;
  const hasOutstanding = !!p && compareMoney(p.outstandingAmount, '0') > 0;
  const account = accounts.data?.find((a) => a.id === values.accountId);

  const tErr = (m?: string) => (m ? t(`form.err.${m}`, { defaultValue: m }) : undefined);
  const collectedError = collectedExceedsNet
    ? t('revenue.create.err.collectedOverNet', { collected: fmt(collected), net: fmt(p!.netAmount) })
    : tErr(errors.collectedAmount?.message);

  async function submit(intent: RevenueIntent, confirmDuplicate = false) {
    setFormError(null);
    setDuplicates(false);
    await handleSubmit(async (v) => {
      let blocked = false;
      if (collectedExceedsNet) blocked = true;
      if (intent === 'post' && hasOutstanding) {
        if (!v.customerId) { setError('customerId', { message: 'customerRequiredForDebt' }); blocked = true; }
        if (!v.dueDate) { setError('dueDate', { message: 'dueDateRequiredForDebt' }); blocked = true; }
      }
      if (blocked) return;
      const req = { ...toRequest(v, intent), ...(confirmDuplicate ? { confirmDuplicate: true } : {}) };
      const body = JSON.stringify(req);
      if (keyRef.current?.body !== body) keyRef.current = { body, key: newIdempotencyKey() };
      try {
        const r = await create.mutateAsync({ req, idempotencyKey: keyRef.current.key });
        keyRef.current = null;
        navigate(`/revenues/${r.id}`);
      } catch (e) {
        if (!(e instanceof ApiError)) { setFormError(t('revenue.create.err.network')); return; }
        if (e.code === 'possible_duplicate') { setDuplicates(true); return; }
        const list: FieldError[] = e.problem.errors ?? [];
        list.forEach((fe) => setError(mapFieldPath(fe.field) as never, { message: fe.message ?? fe.code }));
        setFormError(list.length ? t('revenue.create.err.fixFields') : (e.problem.detail ?? e.problem.title));
      }
    })();
  }

  const rows: ImpactRow[] = [];
  if (p) {
    const isAdvance = values.treatAsAdvance;
    rows.push({ label: t('impact.recognized'), value: fmt(isAdvance ? '0' : p.netAmount) });
    // Khi số thu vượt Net, không hiển thị số thu/công nợ (tránh số sai trông như hợp lệ)
    if (!collectedExceedsNet) {
      if (compareMoney(p.collectedAmount, '0') > 0)
        rows.push({ label: t('impact.collectedInto', { account: account?.name ?? '' }), value: `+${fmt(p.collectedAmount)}`, tone: 'pos' });
      rows.push({
        label: hasOutstanding ? t('impact.outstandingDue', { date: values.dueDate || '—' }) : t('impact.outstanding'),
        value: fmt(p.outstandingAmount), total: true,
      });
    }
    if (p.periodStatus)
      rows.push({ label: t('impact.period'), value: <span className={`badge badge-${p.periodStatus === 'Open' ? 'success' : 'warning'}`}>{t(`impact.periodStatus.${p.periodStatus}`)}</span> });
  }

  const lineEstimate = (i: number) => {
    const it = values.items?.[i];
    if (!it?.unitPrice || !it.quantity) return null;
    return new Decimal(it.quantity).times(it.unitPrice).toFixed();
  };

  const sel = (name: keyof FormValues, label: string, opts: { id: string; name: string }[] | undefined, o: { required?: boolean; hint?: string; empty?: string } = {}) => (
    <Field label={label} required={o.required} hint={o.hint} error={tErr((errors[name] as { message?: string } | undefined)?.message)}>
      <select className="input" {...register(name as 'categoryId')}>
        <option value="">{o.empty ?? t('form.select')}</option>
        {opts?.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
      </select>
    </Field>
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit('post'); }} noValidate>
      <div className="crumb">{t('nav.revenues')} / {t('revenue.create.title')}</div>
      <div className="ph">
        <div>
          <h1 className="page-title">{t('revenue.create.title')}</h1>
          <p className="page-sub">{t('revenue.create.subtitle')}</p>
        </div>
      </div>

      {formError && <Alert tone="danger">{formError}</Alert>}
      {duplicates && (
        <Alert tone="warning">
          {t('revenue.create.duplicate')}{' '}
          <Button size="sm" variant="secondary" onClick={() => void submit('post', true)}>{t('revenue.create.confirmDuplicate')}</Button>
        </Alert>
      )}

      <div className="cols">
        <div className="col">
          <section className="sc">
            <h2>{t('revenue.create.basic')}</h2>
            <div className="g2">
              <Field label={t('revenue.f.date')} required error={tErr(errors.revenueDate?.message)}>
                <input type="date" className="input" {...register('revenueDate')} />
              </Field>
              <Field label={t('revenue.f.type')} required error={tErr(errors.revenueType?.message)}>
                <select className="input" {...register('revenueType')}>
                  {REVENUE_TYPES.map((x) => <option key={x} value={x}>{t(`revenue.type.${x}`)}</option>)}
                </select>
              </Field>
              {sel('customerId', t('revenue.f.customer'), customers.data, { required: hasOutstanding, hint: hasOutstanding ? t('revenue.f.customerHint') : undefined, empty: t('revenue.f.noCustomer') })}
              {sel('categoryId', t('revenue.f.category'), categories.data, { required: true })}
              {sel('channelId', t('revenue.f.channel'), channels.data, { hint: t('revenue.f.channelHint'), empty: t('revenue.f.noChannel') })}
              <Field label={t('revenue.f.reference')} error={tErr(errors.reference?.message)}>
                <input className="input" maxLength={50} placeholder={t('revenue.f.referencePh')} {...register('reference')} />
              </Field>
              <Field className="full" label={t('revenue.f.description')} hint={`${values.description?.length ?? 0}/500`} error={tErr(errors.description?.message)}>
                <textarea className="input textarea" maxLength={500} {...register('description')} />
              </Field>
            </div>
          </section>

          <section className="sc">
            <div className="sc-h">
              <h2>{t('revenue.create.details')}</h2>
              <Controller control={control} name="mode" render={({ field }) => (
                <SegmentedControl label={t('revenue.create.details')} value={field.value} onChange={field.onChange}
                  options={[{ value: 'items', label: t('revenue.mode.items') }, { value: 'total', label: t('revenue.mode.total') }]} />
              )} />
            </div>

            {values.mode === 'items' ? (
              <>
                <table className="tbl">
                  <thead><tr>
                    <th>{t('revenue.line.name')}</th><th className="r w-qty">{t('revenue.line.qty')}</th>
                    <th className="r w-price">{t('revenue.line.price')}</th><th className="r w-amt">{t('revenue.line.amount')}</th><th className="w-x"><span className="sr-only">{t('common.remove')}</span></th>
                  </tr></thead>
                  <tbody>
                    {fields.map((f, i) => (
                      <tr key={f.id}>
                        <td><input className="input" aria-label={t('revenue.line.name')} aria-invalid={errors.items?.[i]?.itemName ? true : undefined} {...register(`items.${i}.itemName`)} /></td>
                        <td><input className="input r" inputMode="decimal" aria-label={t('revenue.line.qty')} aria-invalid={errors.items?.[i]?.quantity ? true : undefined} {...register(`items.${i}.quantity`)} /></td>
                        <td>
                          <Controller control={control} name={`items.${i}.unitPrice`} render={({ field }) => (
                            <CurrencyInput aria-label={t('revenue.line.price')} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur}
                              invalid={!!errors.items?.[i]?.unitPrice} />
                          )} />
                        </td>
                        <td className="r amt" title={t('impact.provisional')}>{lineEstimate(i) ? fmt(lineEstimate(i)) : <span className="nul">—</span>}</td>
                        <td>
                          <Button variant="secondary" size="sm" aria-label={t('common.remove')} disabled={fields.length === 1} onClick={() => remove(i)}><Trash2 size={14} strokeWidth={1.75} aria-hidden /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {errors.items?.root?.message && <span className="err" role="alert">{tErr(errors.items.root.message)}</span>}
                <div><Button variant="secondary" size="sm" onClick={() => append(emptyItem())}><Plus size={14} strokeWidth={1.75} aria-hidden />{t('revenue.line.add')}</Button></div>
              </>
            ) : (
              <Field label={t('revenue.f.gross')} required error={tErr(errors.grossAmount?.message)}>
                <Controller control={control} name="grossAmount" render={({ field }) => (
                  <CurrencyInput value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} invalid={!!errors.grossAmount} />
                )} />
              </Field>
            )}

            <div className="sum">
              <div><span className="nul">{t('revenue.sum.gross')}</span><span className="amt">{p ? fmt(p.grossAmount ?? p.netAmount) : '—'}</span></div>
              <div className="sum-in"><label className="nul" htmlFor="discount">{t('revenue.sum.discount')}</label>
                <Controller control={control} name="discountAmount" render={({ field }) => (
                  <CurrencyInput id="discount" value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} />
                )} />
              </div>
              <div className="net"><span>Net</span><span className="amt">{p ? fmt(p.netAmount) : '—'}</span></div>
            </div>
          </section>

          <section className="sc">
            <h2>{t('revenue.create.collection')}</h2>
            <div className="g2">
              <Field label={t('revenue.f.collected')} hint={p ? t('revenue.f.collectedHint', { net: fmt(p.netAmount) }) : undefined} error={collectedError}>
                <Controller control={control} name="collectedAmount" render={({ field }) => (
                  <CurrencyInput value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} invalid={!!collectedError} />
                )} />
              </Field>
              <Field label={t('revenue.f.method')}>
                <select className="input" {...register('method')}>
                  {['Cash', 'BankTransfer', 'EWallet', 'Card'].map((m) => <option key={m} value={m}>{t(`revenue.method.${m}`)}</option>)}
                </select>
              </Field>
              {sel('accountId', t('revenue.f.account'), accounts.data, { required: new Decimal(collected).gt(0), hint: t('revenue.f.accountHint') })}
              <Field label={t('revenue.f.paymentDate')}>
                <input type="date" className="input" {...register('paymentDate')} />
              </Field>
              <Field label={t('revenue.f.dueDate')} required={hasOutstanding} hint={hasOutstanding ? t('revenue.f.dueDateHint') : undefined} error={tErr(errors.dueDate?.message)}>
                <input type="date" className="input" {...register('dueDate', { onChange: () => clearErrors('dueDate') })} />
              </Field>
              <div className="full">
                <Controller control={control} name="treatAsAdvance" render={({ field }) => (
                  <Switch checked={field.value} onChange={field.onChange} label={t('revenue.f.advance')} />
                )} />
              </div>
            </div>
            <Alert tone="info">{t('revenue.create.collectionNote')}</Alert>
          </section>
        </div>

        <aside className="sticky">
          <ImpactPreview rows={rows} loading={preview.isFetching} />
          {p?.warnings?.map((w) => <Alert key={w.code} tone="warning">{w.message ?? w.code}</Alert>)}
          <div className="card">
            <span className="lbl">{t('revenue.create.afterTitle')}</span>
            <p className="cap">{t('revenue.create.afterBody')}</p>
          </div>
        </aside>
      </div>

      <div className="foot">
        <span className="cap">{t('revenue.create.footNote')}</span>
        <div className="row">
          <Button variant="secondary" onClick={() => navigate('/revenues')}>{t('common.cancel')}</Button>
          <Button variant="secondary" disabled={create.isPending} onClick={() => void submit('draft')}>{t('revenue.create.saveDraft')}</Button>
          <Button type="submit" disabled={create.isPending || collectedExceedsNet}>{create.isPending ? t('common.saving') : t('revenue.create.post')}</Button>
        </div>
      </div>
    </form>
  );
}
