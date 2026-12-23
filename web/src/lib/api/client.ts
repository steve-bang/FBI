/**
 * API client theo ADR-0005/0006 và docs/api/openapi.yaml:
 *  - Đường dẫn có businessId: /v1/businesses/{businessId}/...
 *  - Lỗi dạng ProblemDetails (RFC 9457) có `code`
 *  - Lệnh ghi gửi Idempotency-Key
 *  - Tiền là chuỗi decimal, không parse thành number
 */
export interface FieldError {
  field: string; // đường dẫn JSON, ví dụ items[0].unitPrice
  code: string;
  message?: string;
}

export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  code?: string;
  errors?: FieldError[];
  traceId?: string;
}

export class ApiError extends Error {
  constructor(public readonly problem: ProblemDetails) {
    super(problem.detail ?? problem.title);
  }
  get code() {
    return this.problem.code;
  }
  get status() {
    return this.problem.status;
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  idempotencyKey?: string;
  signal?: AbortSignal;
}

let accessToken: string | null = null;
export const setAccessToken = (t: string | null) => {
  accessToken = t;
};

export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

export async function api<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const url = new URL(path, window.location.origin);
  for (const [k, v] of Object.entries(opts.query ?? {})) {
    if (v !== undefined) url.searchParams.set(k, String(v));
  }
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.idempotencyKey) headers['Idempotency-Key'] = opts.idempotencyKey;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(url, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    signal: opts.signal,
  });
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    throw new ApiError(
      data ?? { title: res.statusText || 'Lỗi không xác định', status: res.status },
    );
  }
  return data as T;
}

/** Cache key luôn kèm business/branch để đổi Context không dùng nhầm dữ liệu cũ (docs/05 §5). */
export const scopeKey = (businessId: string, branchId: string | null, ...rest: unknown[]) =>
  ['biz', businessId, 'branch', branchId ?? 'all', ...rest] as const;

export const bizPath = (businessId: string, suffix: string) =>
  `/v1/businesses/${encodeURIComponent(businessId)}${suffix}`;
