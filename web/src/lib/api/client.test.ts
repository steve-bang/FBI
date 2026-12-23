import { ApiError, api, bizPath, scopeKey } from './client';

afterEach(() => vi.restoreAllMocks());

describe('api client', () => {
  it('ném ApiError với code từ ProblemDetails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () =>
      new Response(JSON.stringify({ title: 'Lỗi', status: 422, code: 'allocation_exceeds_outstanding' }), { status: 422 }),
    ));
    await expect(api('/v1/x')).rejects.toMatchObject({ code: 'allocation_exceeds_outstanding', status: 422 });
    await expect(api('/v1/x')).rejects.toBeInstanceOf(ApiError);
  });
  it('gửi Idempotency-Key', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', f);
    await api('/v1/x', { method: 'POST', body: {}, idempotencyKey: 'k1' });
    expect((f.mock.calls[0]![1] as RequestInit).headers).toMatchObject({ 'Idempotency-Key': 'k1' });
  });
  it('khóa cache gắn business và branch', () => {
    expect(scopeKey('b1', null, 'revenues')).toEqual(['biz', 'b1', 'branch', 'all', 'revenues']);
    expect(bizPath('b 1', '/revenues')).toBe('/v1/businesses/b%201/revenues');
  });
});
