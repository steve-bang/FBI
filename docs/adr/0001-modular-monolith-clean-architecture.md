# ADR-0001: Modular monolith, Clean Architecture, pipeline lệnh ghi

**Trạng thái:** Proposed · **Ngày:** 2026-12-22 · **Người quyết:** chờ Steve (đề xuất từ `docs/05` §2)

## Bối cảnh

Hệ thống có miền nghiệp vụ chặt (tiền, công nợ, kỳ, audit), đội nhỏ, Giai đoạn 1 chỉ vài module lõi. Quy tắc tài chính (INV, CAL) phải test được độc lập khỏi HTTP và DB. Đội quen .NET, Clean Architecture, CQRS (`profile`, `docs/05` §1).

## Quyết định

1. **Modular monolith**, một deployable, chia module theo miền: `Organization` (Business, Branch), `Accounts` (FinancialAccount, Transfer), `Revenue`, `Expense`, `Payments` (Payment, Allocation, Receivable, Payable), `Journal` (FinancialJournal, Audit), `Configuration`, `Reporting`.
2. Mỗi module có bốn lớp: Domain, Application, Infrastructure, Api. Domain không phụ thuộc framework; `Money` là value object.
3. Module chỉ gọi nhau qua interface công khai hoặc domain event; không đọc bảng của module khác.
4. Mọi lệnh ghi đi qua một pipeline cố định: xác thực → giải quyết scope → kiểm tra quyền → kiểm tra kỳ tài chính → validate → transaction → ghi Journal + Audit → outbox.
5. Truy vấn (đọc) tách khỏi lệnh (ghi) ở mức handler; chưa tách DB đọc riêng (xem ADR-0008).
6. D5 (MediatR): dùng interface `ICommandHandler`/`IQueryHandler` tự định nghĩa mỏng; có thể gắn MediatR sau mà không đổi Domain. Lý do: tránh khóa license ở lõi trước khi kiểm tra.
7. D9 (repo): **monorepo** `backend/`, `frontend/`, `docs/`, `contracts/` (OpenAPI), `tools/`.

## Phương án đã loại

| Phương án | Lý do loại |
| --- | --- |
| Microservices | Chi phí vận hành và giao dịch phân tán không cần thiết ở quy mô Giai đoạn 1; Journal cần nhất quán mạnh |
| Một dự án phẳng, không module | Quy tắc nghiệp vụ lan vào controller; khó tách sau này |

## Hệ quả

- Tốt: transaction ACID giữa Revenue, Payment, Journal; deploy đơn giản; ranh giới module rõ để tách sau.
- Xấu: kỷ luật ranh giới phải được ép bằng kiểm thử kiến trúc (ví dụ ArchUnitNET), nếu không module sẽ dính nhau.
- Việc phải làm: thêm kiểm thử kiến trúc vào CI; khung pipeline là việc đầu của Phase 0 (`docs/06`).

## Liên kết
`docs/05` §2, `docs/06` Phase 0.
