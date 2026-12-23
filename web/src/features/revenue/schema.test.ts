import { canPreview, defaultValues, formSchema, toRequest } from './schema';

const base = () => ({ ...defaultValues('2026-12-22'), categoryId: 'c1', accountId: 'a1' });

describe('toRequest', () => {
  it('bán chịu, thu một phần (AC-REL-07)', () => {
    const v = { ...base(), mode: 'total' as const, grossAmount: '10000000', collectedAmount: '6000000', dueDate: '2027-01-19', customerId: 'k1' };
    expect(toRequest(v, 'post')).toEqual({
      intent: 'post', revenueDate: '2026-12-22', revenueType: 'ProductSales', categoryId: 'c1', customerId: 'k1',
      grossAmount: '10000000', dueDate: '2027-01-19',
      collection: { accountId: 'a1', amount: '6000000', paymentDate: '2026-12-22', method: 'BankTransfer' },
    });
  });
  it('bỏ trường rỗng và không gửi collection khi chưa thu', () => {
    const r = toRequest({ ...base(), mode: 'total', grossAmount: '5' }, 'draft');
    expect(r.collection).toBeUndefined();
    expect(r.channelId).toBeUndefined();
  });
  it('theo dòng hàng gửi items, không gửi grossAmount', () => {
    const v = { ...base(), items: [{ itemName: 'Mâm', quantity: '2', unitPrice: '4500000' }] };
    const r = toRequest(v, 'post');
    expect(r.items).toHaveLength(1);
    expect(r.grossAmount).toBeUndefined();
  });
});

describe('validation', () => {
  it('thu tiền mà thiếu tài khoản là lỗi', () => {
    const r = formSchema.safeParse({ ...base(), accountId: '', mode: 'total', grossAmount: '10', collectedAmount: '5' });
    expect(r.success).toBe(false);
    expect(r.error?.issues.some((i) => i.path[0] === 'accountId')).toBe(true);
  });
  it('canPreview false khi form trống', () => {
    expect(canPreview(defaultValues('2026-12-22'))).toBe(false);
    expect(canPreview({ ...base(), mode: 'total', grossAmount: '1' })).toBe(true);
  });
});
