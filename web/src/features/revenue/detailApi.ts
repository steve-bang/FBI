import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, bizPath, scopeKey } from '@/lib/api/client';
import { useBusiness } from '@/app/BusinessContext';
import type { ReversePreview, RevenueDetail, TimelineEvent } from '@/lib/api/types';

export function useRevenue(id: string) {
  const b = useBusiness();
  return useQuery({
    queryKey: scopeKey(b.businessId, b.branchId, 'revenue', id),
    queryFn: ({ signal }) => api<RevenueDetail>(bizPath(b.businessId, `/revenues/${id}`), { signal }),
  });
}

export function useRevenueTimeline(id: string) {
  const b = useBusiness();
  return useQuery({
    queryKey: scopeKey(b.businessId, b.branchId, 'revenue', id, 'timeline'),
    queryFn: ({ signal }) => api<{ items: TimelineEvent[] }>(bizPath(b.businessId, `/revenues/${id}/timeline`), { signal }),
    select: (r) => r.items,
  });
}

export function useReversePreview(id: string, enabled: boolean) {
  const b = useBusiness();
  return useQuery({
    queryKey: scopeKey(b.businessId, b.branchId, 'revenue', id, 'reverse-preview'),
    queryFn: ({ signal }) => api<ReversePreview>(bizPath(b.businessId, `/revenues/${id}/reverse-preview`), { signal }),
    enabled, staleTime: 0, gcTime: 0,
  });
}

export function useRevenueCommand(id: string, command: 'post' | 'cancel' | 'reverse') {
  const b = useBusiness();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ body, idempotencyKey }: { body: { version: number; reason?: string }; idempotencyKey: string }) =>
      api<RevenueDetail>(bizPath(b.businessId, `/revenues/${id}/${command}`), { method: 'POST', body, idempotencyKey }),
    // Sau lệnh ghi: làm mới chi tiết, lịch sử và mọi danh sách/số liệu cùng Business
    onSuccess: () => qc.invalidateQueries({ queryKey: ['biz', b.businessId] }),
  });
}
