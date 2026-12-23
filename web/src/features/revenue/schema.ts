import { z } from 'zod';
import Decimal from 'decimal.js';
import { REVENUE_TYPES, type RevenueCreate, type RevenueIntent } from '@/lib/api/types';

const money = z.string().regex(/^(0|[1-9][0-9]{0,14})(\.[0-9]{1,4})?$/, 'invalid_money').or(z.literal(''));
const qty = z.string().regex(/^(0|[1-9][0-9]{0,11})(\.[0-9]{1,4})?$/, 'invalid_quantity');

export const formSchema = z.object({
  revenueDate: z.string().min(1, 'required'),
  revenueType: z.enum(REVENUE_TYPES as [string, ...string[]], { error: 'required' }),
  categoryId: z.string().min(1, 'required'),
  channelId: z.string(),
  customerId: z.string(),
  reference: z.string().max(50),
  description: z.string().max(500),
  mode: z.enum(['items', 'total']),
  items: z.array(z.object({ itemName: z.string().max(200), quantity: qty.or(z.literal('')), unitPrice: money })),
  grossAmount: money,
  discountAmount: money,
  collectedAmount: money,
  method: z.string(),
  accountId: z.string(),
  paymentDate: z.string(),
  dueDate: z.string(),
  treatAsAdvance: z.boolean(),
}).superRefine((v, ctx) => {
  if (v.mode === 'total' && !v.grossAmount) ctx.addIssue({ code: 'custom', path: ['grossAmount'], message: 'required' });
  if (v.mode === 'items') {
    if (v.items.length === 0) ctx.addIssue({ code: 'custom', path: ['items'], message: 'required' });
    v.items.forEach((it, i) => {
      if (!it.itemName) ctx.addIssue({ code: 'custom', path: ['items', i, 'itemName'], message: 'required' });
      if (!it.quantity) ctx.addIssue({ code: 'custom', path: ['items', i, 'quantity'], message: 'required' });
      if (!it.unitPrice) ctx.addIssue({ code: 'custom', path: ['items', i, 'unitPrice'], message: 'required' });
    });
  }
  const collected = v.collectedAmount && new Decimal(v.collectedAmount).gt(0);
  if (collected && !v.accountId) ctx.addIssue({ code: 'custom', path: ['accountId'], message: 'required' });
});

export type FormValues = z.infer<typeof formSchema>;

export const emptyItem = () => ({ itemName: '', quantity: '1', unitPrice: '' });

export function defaultValues(today: string): FormValues {
  return {
    revenueDate: today, revenueType: 'ProductSales', categoryId: '', channelId: '', customerId: '',
    reference: '', description: '', mode: 'items', items: [emptyItem()], grossAmount: '', discountAmount: '',
    collectedAmount: '', method: 'BankTransfer', accountId: '', paymentDate: today, dueDate: '', treatAsAdvance: false,
  };
}

/** Form → RevenueCreate. Chuỗi rỗng bị bỏ; tiền giữ nguyên dạng chuỗi decimal. */
export function toRequest(v: FormValues, intent: RevenueIntent): RevenueCreate {
  const req: RevenueCreate = {
    intent, revenueDate: v.revenueDate, revenueType: v.revenueType as RevenueCreate['revenueType'], categoryId: v.categoryId,
  };
  if (v.channelId) req.channelId = v.channelId;
  if (v.customerId) req.customerId = v.customerId;
  if (v.reference) req.reference = v.reference;
  if (v.description) req.description = v.description;
  if (v.mode === 'items') req.items = v.items.map((i) => ({ itemName: i.itemName, quantity: i.quantity, unitPrice: i.unitPrice || '0' }));
  else req.grossAmount = v.grossAmount;
  if (v.discountAmount && new Decimal(v.discountAmount).gt(0)) req.discountAmount = v.discountAmount;
  if (v.dueDate) req.dueDate = v.dueDate;
  if (v.treatAsAdvance) req.treatAsAdvance = true;
  if (v.collectedAmount && new Decimal(v.collectedAmount).gt(0) && v.accountId) {
    req.collection = { accountId: v.accountId, amount: v.collectedAmount, paymentDate: v.paymentDate || v.revenueDate, method: v.method || undefined };
  }
  return req;
}

/** Đủ điều kiện gọi preview (tránh gọi API khi form còn trống). */
export function canPreview(v: FormValues): boolean {
  if (!v.revenueDate || !v.categoryId) return false;
  if (v.mode === 'total') return !!v.grossAmount && new Decimal(v.grossAmount).gt(0);
  return v.items.length > 0 && v.items.every((i) => i.itemName && i.unitPrice) ;
}
