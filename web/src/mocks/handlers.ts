import { http, HttpResponse } from 'msw';
import Decimal from 'decimal.js';
import type { RevenueCreate } from '@/lib/api/types';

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

export const handlers = [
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
