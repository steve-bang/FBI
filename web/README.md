# web — Business Financial OS (frontend)

React 19 + TypeScript strict + Vite (SPA), theo `docs/05` §5 và ADR-0001..0008.

## Chạy
```bash
cd web
npm ci
npm run dev:mock   # API giả (msw) theo openapi.yaml, dùng khi backend chưa có
npm run dev        # http://localhost:5173, proxy /v1 -> VITE_API_TARGET (mặc định http://localhost:5000)
npm run typecheck && npm run lint && npm test && npm run build
```

## Cấu trúc
| Thư mục | Nội dung |
| --- | --- |
| `src/styles/tokens.css` | Bản sao của `docs/design-system/tokens/tokens.css` (tự sinh, **không sửa tay**; sửa nguồn rồi chép lại) |
| `src/styles/global.css` | Shell và component cơ bản, chỉ dùng semantic token |
| `src/lib/money.ts` | Tiền là chuỗi decimal (ADR-0002); định dạng theo locale của Business (K-09) |
| `src/lib/api/client.ts` | fetch + ProblemDetails + `Idempotency-Key`; `scopeKey` cho cache theo Business/Branch |
| `src/app/` | AppShell, routes (các màn P0), BusinessContext |
| `src/features/` | Mỗi màn hình P0 là một feature; hiện là `Placeholder` |
| `src/components/ui/` | Component Design System (Button, FinancialStatusBadge, MoneyText, ...) |
| `src/i18n/` | vi/en, không hardcode nhãn |

## Quy tắc
- Không tính chỉ số tài chính ở frontend; chỉ hiển thị giá trị từ backend.
- Không dùng `number`/`parseFloat` cho tiền (ESLint chặn `parseFloat`).
- Trạng thái dùng mã chuẩn hóa, không suy từ nhãn. Phân biệt `0`, `null`, `N/A`.
- Thiết kế tham chiếu: `design/canvas-*`. Danh sách component P0/P1: `docs/ux/12` §2.

## Màn hình đã dựng
- SCR-REV-002 Tạo doanh thu, SCR-REV-003 Chi tiết doanh thu (gồm đảo doanh thu). Chưa làm: Nhân bản, In, khối Chứng từ, Financial Journal drawer.

## Chưa làm
Context Selector thật, auth, sinh client từ `docs/api/openapi.yaml`, Radix primitives (thêm khi dựng Dialog/Tabs), Storybook, Playwright.
