import { http, HttpResponse } from 'msw';
import Decimal from 'decimal.js';
import type { RevenueCreate, RevenueDetail, TimelineEvent } from '@/lib/api/types';

/** Mock theo docs/api/openapi.yaml cho dev/test. Số liệu do "server giả" tính, không phải frontend. */
const B = '/v1/businesses/:businessId';
const page = <T,>(items: T[]) => ({ items, total: items.length, page: 1, size: 100, asOf: new Date().toISOString() });

export const refs = {
  categories: [{ id: 'cat-1', name: 'Bán phụ kiện ô tô' }, { id: 'cat-2', name: 'Dịch vụ lắp đặt' }],
  channels: [{ id: 'ch-1', name: 'TikTok Shop' }, { id: 'ch-2', name: 'Cửa hàng' }],
  customers: [{ id: 'cus-1', name: 'Khách hàng A' }, { id: 'cus-2', name: 'Khách hàng B' }],
  accounts: [
    { id: 'acc-1', name: 'Vietcombank VND', accountType: 'Bank', currency: 'VND', status: 'Active', bookBalance: '100000000' },
    { id: 'acc-2', name: 'Tiền mặt', accountType: 'Cash', currency: 'VND', status: 'Active', bookBalance: '5000000' },
  ],
};

function compute(r: RevenueCreate) {
  const gross = r.items ? r.items.reduce((s, i) => s.plus(new Decimal(i.quantity).times(i.unitPrice)), new Decimal(0)) : new Decimal(r.grossAmount ?? 0);
  const net = gross.minus(r.discountAmount ?? 0);
  const collected = new Decimal(r.collection?.amount ?? 0);
  return { gross, net, collected, outstanding: Decimal.max(net.minus(collected), 0) };
}

const fixture = (id: string): RevenueDetail => ({
  id, reference: 'REV-0142', status: 'Posted', paymentStatus: 'PartiallyPaid', netAmount: '10000000', currency: 'VND', version: 3,
  revenueDate: '2026-12-22', revenueType: 'ProductSales', categoryId: 'cat-1', channelId: 'ch-1', customerId: 'cus-1',
  customerName: 'Khách hàng A', categoryName: 'Bán phụ kiện ô tô', channelName: 'TikTok Shop', createdByName: 'Phạm Thanh Sang',
  description: 'Bán bộ mâm 18 inch và công lắp đặt', documentStatus: 'Present',
  items: [{ itemName: 'Bộ mâm xe 18 inch', quantity: '2', unitPrice: '4500000', lineAmount: '9000000' }, { itemName: 'Công lắp đặt', quantity: '1', unitPrice: '1200000', lineAmount: '1200000' }],
  grossAmount: '10200000', discountAmount: '200000', adjustmentAmount: '0', collectedAmount: '6000000', dueDate: '2027-01-19',
  receivable: { id: 'debt-1', originalAmount: '10000000', outstandingAmount: '4000000', dueDate: '2027-01-19', status: 'Open' },
  collections: [{ paymentId: 'pay-1', amount: '6000000', paymentDate: '2026-12-22', status: 'Posted', reference: 'PAY-0087', accountName: 'Vietcombank VND' }],
  period: { label: '12/2026', status: 'Open' }, permittedActions: ['View', 'Reverse', 'RecordCollection', 'Duplicate'],
  updatedAt: '2026-12-22T11:02:00Z',
});

/** Trạng thái giả lập, reset giữa các test. */
export const mockDb: { reversed: boolean } = { reversed: false };
export const resetMockDb = () => { mockDb.reversed = false; };

const reversedView = (r: RevenueDetail): RevenueDetail => ({
  ...r, status: 'Reversed', paymentStatus: 'Unapplied', version: 4, permittedActions: ['View', 'Duplicate'],
  reversedBy: { id: 'rev-reversal', reference: 'REV-0150', reason: 'nhập nhầm khách hàng', date: '2026-12-22' },
  effectiveNetAmount: '0', unappliedCreditAmount: '6000000', collectedAmount: '0',
  receivable: { ...r.receivable!, outstandingAmount: '0', status: 'Cancelled' },
  collections: r.collections!.map((c) => ({ ...c, amount: '0' })),
});

const timeline = (): TimelineEvent[] => [
  ...(mockDb.reversed ? [{ id: 'e4', type: 'Reversed' as const, occurredAt: '2026-12-22T11:30:00Z', actorName: 'Phạm Thanh Sang', data: { reason: 'nhập nhầm khách hàng' } }] : []),
  { id: 'e3', type: 'CollectionRecorded', occurredAt: '2026-12-22T11:02:00Z', actorName: 'Phạm Thanh Sang', data: { amount: '6.000.000 ₫', account: 'Vietcombank VND' } },
  { id: 'e2', type: 'Posted', occurredAt: '2026-12-22T11:02:00Z', actorName: 'Phạm Thanh Sang' },
  { id: 'e1', type: 'Created', occurredAt: '2026-12-22T10:58:00Z', actorName: 'Phạm Thanh Sang' },
];

export const handlers = [
  http.get(`${B}/revenues/:id`, ({ params }) => {
    if (params.id === 'missing') return HttpResponse.json({ type: 'about:blank', title: 'Không tìm thấy', status: 404, code: 'not_found' }, { status: 404 });
    const r = fixture(String(params.id));
    return HttpResponse.json(mockDb.reversed ? reversedView(r) : r);
  }),
  http.get(`${B}/revenues/:id/timeline`, () => HttpResponse.json({ items: timeline() })),
  http.get(`${B}/revenues/:id/reverse-preview`, () => HttpResponse.json({ collectedAmount: '6000000', unappliedCreditAmount: '6000000', customerName: 'Khách hàng A', warnings: [] })),
  http.post(`${B}/revenues/:id/reverse`, async ({ request }) => {
    const body = (await request.json()) as { version: number; reason?: string };
    if (body.version !== 3) return HttpResponse.json({ type: 'about:blank', title: 'Xung đột phiên bản', status: 409, code: 'version_conflict' }, { status: 409 });
    mockDb.reversed = true;
    return HttpResponse.json(reversedView(fixture('rev-1')));
  }),

  http.get(`${B}/revenue-categories`, () => HttpResponse.json({ items: refs.categories })),
  http.get(`${B}/revenue-channels`, () => HttpResponse.json({ items: refs.channels })),
  http.get(`${B}/customers`, () => HttpResponse.json({ items: refs.customers })),
  http.get(`${B}/accounts`, () => HttpResponse.json(page(refs.accounts))),

  http.post(`${B}/revenues/preview`, async ({ request }) => {
    const r = (await request.json()) as RevenueCreate;
    const c = compute(r);
    return HttpResponse.json({
      currency: 'VND', grossAmount: c.gross.toFixed(), netAmount: c.net.toFixed(), collectedAmount: c.collected.toFixed(),
      outstandingAmount: c.outstanding.toFixed(), recognizedAmount: r.treatAsAdvance ? '0' : c.net.toFixed(),
      periodStatus: 'Open', warnings: [],
    });
  }),

  http.post(`${B}/revenues`, async ({ request }) => {
    const r = (await request.json()) as RevenueCreate;
    const c = compute(r);
    if (c.collected.gt(c.net)) {
      return HttpResponse.json({
        type: 'about:blank', title: 'Dữ liệu không hợp lệ', status: 422, code: 'validation_failed',
        errors: [{ field: 'collection.amount', code: 'collected_exceeds_net', message: 'Số tiền thu vượt Net.' }],
      }, { status: 422 });
    }
    return HttpResponse.json({
      id: 'rev-new', status: r.intent === 'draft' ? 'Draft' : 'Posted', paymentStatus: c.outstanding.isZero() ? 'Paid' : c.collected.gt(0) ? 'PartiallyPaid' : 'Unpaid',
      netAmount: c.net.toFixed(), currency: 'VND', version: 1,
    }, { status: 201 });
  }),
];
