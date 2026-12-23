import { useMutation, useQuery } from '@tanstack/react-query';
import { api, bizPath, newIdempotencyKey, scopeKey } from '@/lib/api/client';
import { useBusiness } from '@/app/BusinessContext';
import type { Account, Page, RefItem, Revenue, RevenueCreate, TransactionPreview } from '@/lib/api/types';

export function useAccounts() {
  const b = useBusiness();
  return useQuery({
    queryKey: scopeKey(b.businessId, b.branchId, 'accounts'),
    queryFn: ({ signal }) => api<Page<Account>>(bizPath(b.businessId, '/accounts'), { query: { status: 'Active', size: 100 }, signal }),
    select: (p) => p.items,
  });
}

/** GIẢ ĐỊNH: nhóm tham chiếu chưa có trong openapi.yaml (docs/api/README, bước OpenAPI vòng 2). */
export type RefKind = 'revenue-categories' | 'revenue-channels' | 'customers';
export function useRefList(kind: RefKind) {
  const b = useBusiness();
  return useQuery({
    queryKey: scopeKey(b.businessId, b.branchId, kind),
    queryFn: ({ signal }) => api<{ items: RefItem[] }>(bizPath(b.businessId, `/${kind}`), { signal }),
    select: (r) => r.items,
    staleTime: 5 * 60_000,
  });
}

export function usePreviewRevenue(req: RevenueCreate | null) {
  const b = useBusiness();
  return useQuery({
    queryKey: scopeKey(b.businessId, b.branchId, 'revenue-preview', req),
    queryFn: ({ signal }) => api<TransactionPreview>(bizPath(b.businessId, '/revenues/preview'), { method: 'POST', body: req, signal }),
    enabled: req !== null,
    placeholderData: (prev) => prev, // giữ số cũ khi đang tải, tránh nhấp nháy
    staleTime: 0,
  });
}

export function useCreateRevenue() {
  const b = useBusiness();
  return useMutation({
    mutationFn: ({ req, idempotencyKey }: { req: RevenueCreate; idempotencyKey: string }) =>
      api<Revenue>(bizPath(b.businessId, '/revenues'), { method: 'POST', body: req, idempotencyKey }),
  });
}

export { newIdempotencyKey };
