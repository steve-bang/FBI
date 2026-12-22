# Architecture Decision Records (ADR)

Theo `docs/05` §11, mỗi quyết định kỹ thuật quan trọng được ghi dưới dạng ADR ngắn: bối cảnh, quyết định, phương án đã loại, hệ quả.

## Trạng thái

| Trạng thái | Ý nghĩa |
| --- | --- |
| **Accepted (yêu cầu)** | Là hệ quả trực tiếp của SRS hoặc Data Model đã có; không phải lựa chọn mới |
| **Proposed** | Tôi đề xuất; **chờ Steve xác nhận**. Code có thể bắt đầu theo đề xuất nhưng đổi quyết định sẽ tốn công |
| Superseded | Bị ADR khác thay thế |

Chưa có ADR nào ở trạng thái Accepted do Steve duyệt trực tiếp. Dòng "Người quyết" ghi rõ nguồn.

## Danh sách

| ADR | Quyết định | Trạng thái | Giải quyết |
| --- | --- | --- | --- |
| [0001](0001-modular-monolith-clean-architecture.md) | Modular monolith, Clean Architecture, pipeline lệnh ghi | Proposed | `docs/05` §2 |
| [0002](0002-money-representation.md) | Tiền là decimal, API dùng chuỗi decimal, một điểm làm tròn | Accepted (yêu cầu) + Proposed (precision) | D4 |
| [0003](0003-multi-tenancy-and-scope.md) | Phạm vi Business trong đường dẫn, Branch từ đầu, global filter | Proposed | `docs/10` §5.1, DB-01, DB-07 |
| [0004](0004-immutable-ledger-and-reversal.md) | Journal append-only, bản ghi Posted bất biến, đảo bút toán | Accepted (yêu cầu) | DB-06, DB-11 |
| [0005](0005-api-conventions.md) | REST JSON `/v1`, ProblemDetails, phân trang, quyền theo thao tác | Proposed | `docs/05` §3 |
| [0006](0006-concurrency-and-idempotency.md) | Khóa lạc quan bằng `version`, `Idempotency-Key`, phân bổ trong một transaction | Proposed | `docs/05` §3.2, `ux/14` P-5 |
| [0007](0007-command-model-and-posting.md) | Lệnh ghi theo `intent`, thu/chi tiền chỉ khi Post, Transfers là sự kiện riêng | Proposed | Q03, Q18, Q04 |
| [0008](0008-database-and-authentication.md) | SQL Server; Identity + JWT cho Giai đoạn 1 | Proposed | D1, D2 |

D3 (hạ tầng), D5 (MediatR), D6 (hiệu năng, retention), D7 (dữ liệu cá nhân), D8 (Vite SPA), D9 (monorepo) **chưa có ADR**: chưa có đủ dữ kiện hoặc không chặn việc viết API lõi. ADR-0001 nêu lựa chọn tạm cho D5 và D9.

## Mẫu

```
# ADR-NNNN: Tiêu đề
Trạng thái · Ngày · Người quyết
## Bối cảnh
## Quyết định
## Phương án đã loại
## Hệ quả (tốt, xấu, việc phải làm)
## Liên kết
```
