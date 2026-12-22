# ADR-0005: Quy ước API

**Trạng thái:** Proposed · **Ngày:** 2026-12-22 · **Người quyết:** chờ Steve

## Bối cảnh

Frontend (React SPA, Vite) và backend cùng một đội, hợp đồng phải rõ và kiểm thử được. `docs/05` yêu cầu lỗi theo ProblemDetails và OpenAPI sinh hoặc kiểm tra tự động. `ux/14` P-3 yêu cầu phân trang, sắp xếp, lọc phía server và `permitted_actions` cho từng dòng.

## Quyết định

| Hạng mục | Quy ước |
| --- | --- |
| Kiểu | REST, JSON, UTF-8 |
| Phiên bản | Tiền tố đường dẫn `/v1`. Thay đổi phá vỡ: `/v2`; thêm trường tùy chọn không phải phá vỡ |
| Tên | Đường dẫn kebab-case số nhiều (`/revenues`); trường JSON camelCase; enum PascalCase như `docs/02` §14 |
| Ngày | `date` = `YYYY-MM-DD` (ngày nghiệp vụ, không múi giờ); `date-time` = ISO 8601 UTC |
| Tiền | `MoneyString` theo ADR-0002 |
| ID | UUID |
| Hợp đồng | `docs/api/openapi.yaml` (OpenAPI 3.1) là **nguồn hợp đồng**; code phải khớp, CI kiểm tra bằng kiểm thử hợp đồng |
| Lỗi | RFC 9457 `application/problem+json`, thêm `code` (ổn định, snake_case), `traceId`, `errors[]` cho lỗi theo trường |
| Mã lỗi | 400 sai định dạng; 401 chưa xác thực; 403 thiếu quyền/ngoài phạm vi; 404 không thấy hoặc ngoài Business; 409 xung đột phiên bản hoặc idempotency; 422 vi phạm quy tắc nghiệp vụ hoặc validate; 429 giới hạn tốc độ |
| Danh sách | Phân trang kiểu trang: `page` (từ 1), `size` (25, 50, 100; mặc định 25), `sort=field:asc` hoặc `field:desc`, có whitelist. Trả `{ items, total, page, size, summary?, asOf }`. `summary` và `items` cùng snapshot (`asOf`) |
| Lọc | Tham số theo tên trường; tìm kiếm `q` (tối thiểu 2 ký tự) |
| Hành động | `permittedActions[]` trong từng bản ghi, tính từ trạng thái + quyền + kỳ (ma trận `ux/14` P-2); client dùng để hiện/ẩn nút, **server vẫn kiểm tra lại** |
| Lệnh không phải CRUD | `POST /{id}/post`, `/reverse`, `/cancel` |
| Quyền | Mỗi thao tác khai báo `x-permission`; tên quyền **tạm** theo `ux/17` Q34, thay bằng Permission Matrix khi có |
| Bảo mật | `bearerAuth` (JWT). Không đưa dữ liệu nhạy cảm (số tài khoản đầy đủ) vào danh sách; cần `account.view_sensitive` |

Cursor pagination **chưa dùng**: danh sách Giai đoạn 1 cần tổng số bản ghi và nhảy trang để đối chiếu (`ux/14` P-3 mục 3). Journal và audit (khối lượng lớn) sẽ dùng cursor khi thiết kế, ADR riêng.

## Phương án đã loại

| Phương án | Lý do loại |
| --- | --- |
| GraphQL | Truy vấn báo cáo cần hợp đồng cố định và kiểm soát chi phí truy vấn; đội ưu tiên REST |
| gRPC | Client là trình duyệt |
| Bao lỗi tự chế | ProblemDetails là chuẩn, ASP.NET Core hỗ trợ sẵn |

## Hệ quả

- Cần bộ kiểm thử hợp đồng (ví dụ Schemathesis hoặc Dredd) và lint OpenAPI (Spectral) trong CI.
- Frontend sinh client có kiểu từ OpenAPI; `MoneyString` ánh xạ sang `string`, không sang `number`.
- Mã lỗi `code` là hợp đồng: không đổi tên khi đã phát hành.

## Liên kết
`docs/05` §3, `ux/14` P-2, P-3, P-5; `docs/api/openapi.yaml`.
