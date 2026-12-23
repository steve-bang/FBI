# API lõi (Giai đoạn 1): hợp đồng nháp

> Ngày: 2026-12-22. Trạng thái: **bản nháp, chưa duyệt, chưa có backend hiện thực**.
> Hợp đồng: [`openapi.yaml`](openapi.yaml) (OpenAPI 3.1). Bảng thao tác: [`endpoints.md`](endpoints.md) (tự sinh). Quyết định kỹ thuật: [`../adr/`](../adr/README.md).

## Phạm vi

Business, Account, Revenue, Expense, Payment, Transfers, kèm đọc tối thiểu Receivable/Payable (cần cho phân bổ Payment). 40 thao tác, 30 đường dẫn, 60 schema. Đã qua lint Redocly (`recommended`, không lỗi, không cảnh báo).

Chưa có: Category, Channel, Customer, Supplier, Branch, Configuration, Fee, COGS, Income Tax, Report, Period, Approval, đính kèm tệp, nhật ký audit. Các tài nguyên này chỉ được tham chiếu bằng ID.

## Cách kiểm tra

```bash
npx @redocly/cli@1.25.0 lint docs/api/openapi.yaml
python3 tools/gen_api_summary.py      # sinh lại endpoints.md
```

## Ánh xạ yêu cầu → endpoint

| Yêu cầu | Endpoint |
| --- | --- |
| FR-REV-01…08, TC-REV-01…08 | `POST /revenues`, `…/post`, `…/reverse`, `…/preview` |
| AC-REL-07 (Revenue ≠ tiền thu) | `POST /revenues` với `collection` một phần, sinh `receivable` |
| AC-REL-08 (chi phí trả nhiều lần) | `POST /expenses` không `settlement`, rồi `POST /payments` ba lần vào Payable |
| AC-REL-10 (thanh toán một phần, nhiều lần, một Payment nhiều khoản) | `POST /payments` với nhiều `allocations`; `POST /payments/{id}/allocations` |
| AC-REL-12 (đảo Payment không đổi Revenue/Expense) | `POST /payments/{id}/reverse` |
| FR-ACC-01…04, 07 | `/accounts`, `/accounts/{id}/balance`, `/accounts/{id}/transactions` |
| FR-ACC-05, AC-TF-01…09 | `POST /transfers`, `…/reverse` |
| FR-PAY-01…03 | `/payments` |
| DB-01, DB-07 (tách Business) | Tiền tố `/v1/businesses/{businessId}` (ADR-0003) |
| DB-03, DB-04 | Kiểm tra trong `createPayment`, mã lỗi `allocation_exceeds_outstanding` |

## Những gì tôi **đã giả định** (cần xác nhận)

| # | Giả định | Vì sao |
| --- | --- | --- |
| 1 | `AccountType` dùng `Other`, không dùng `OtherFinancialAccount` | `docs/02` §4 và §14 mâu thuẫn; SRS FR-ACC-01 ghi "Other". Nên sửa `docs/02` §4 |
| 2 | `AccountStatus` = `Active`/`Inactive`; `BusinessStatus` = `Active`/`Inactive` | `docs/02` chưa định nghĩa enum; `ux/15` D-03 cũng đang mở |
| 3 | `method` của Payment là chuỗi mã từ cấu hình | Không có enum phương thức thanh toán trong tài liệu; SCR-SET-005 là P1 |
| 4 | Tên quyền (`revenue.create`, `transfer.create`…) là tạm. `transfer.*`, `receivable.view`, `payable.view`, `business.*` do tôi đặt, chưa có ở `ux` | Chờ Permission Matrix (Q34) |
| 5 | `treatAsAdvance` là tên trường của công tắc đặt cọc | `ux/14` chỉ mô tả công tắc, chưa đặt tên trường |
| 6 | Phí chuyển khoản dùng `feeCategoryId` (danh mục chi phí); mặc định Fee Category BankFee lấy từ cấu hình | `ux/15` Phần VI |
| 7 | Đặt cọc yêu cầu `collection` bằng toàn bộ khoản cọc | Suy từ mô tả `CustomerAdvance`; chưa có quy tắc nói rõ |
| 8 | Không có `taxTreatment` | `ux/14` ẩn đến khi bật hồ sơ thuế (Giai đoạn 2) |
| 9 | Không có thời hạn lưu key idempotency trong nguồn; chọn 24 giờ | ADR-0006 |
| 10 | Phân trang kiểu trang với `size` 25/50/100 | `ux/14` P-3 |

### Khoảng trống phát hiện khi dựng màn Tạo doanh thu (2026-12-23, cần quyết định)

| # | Khoảng trống | Hiện trạng | Đề xuất |
| --- | --- | --- | --- |
| G1 | Danh mục doanh thu, kênh doanh thu, khách hàng chưa có endpoint | Frontend đang giả định `GET …/revenue-categories`, `…/revenue-channels`, `…/customers` trả `{items:[{id,name}]}` (mock) | Thêm nhóm tham chiếu ở OpenAPI vòng 2 |
| G2 | Canvas 2 có cột "Giảm giá" theo từng dòng, API chỉ có `discountAmount` toàn phiếu | Frontend làm theo API (một ô Giảm giá ở phần tổng) | Chọn: giữ theo API, hoặc thêm `discountAmount` vào `RevenueItem` |
| G3 | Panel tác động trong canvas hiển thị "Số dư sau khi thu", `TransactionPreview` không có | Frontend bỏ dòng này (không tự tính số dư ở client) | Thêm `accountBalanceAfter` vào `TransactionPreview` |
| G4 | Preview không trả `lineAmount` từng dòng | Frontend hiển thị Thành tiền theo dòng là số ước tính (số lượng × đơn giá), tổng và Net lấy từ server | Trả `items[].lineAmount` trong preview |

### Khoảng trống phát hiện khi dựng màn Chi tiết doanh thu (2026-12-23, cần quyết định)

| # | Khoảng trống | Hiện trạng | Đề xuất |
| --- | --- | --- | --- |
| G5 | `Revenue` chỉ có ID, thiếu trường hiển thị | Frontend giả định thêm: `customerName`, `categoryName`, `channelName`, `createdByName`, `period {label,status}`, `reversedBy {id,reference,reason,date}`, `collectedAmount`, `effectiveNetAmount`, `unappliedCreditAmount`; `LinkedPayment.reference` và `accountName` | Thêm vào schema `Revenue` và `LinkedPayment` (tên hiển thị do server trả, tránh tải cả danh sách khách hàng ở client) |
| G6 | Chưa có lịch sử hoạt động | Frontend giả định `GET …/revenues/{id}/timeline` trả `{items:[{id,type,occurredAt,actorName,data}]}`; `type` là mã (Created, Posted, CollectionRecorded, Reversed, Cancelled), frontend tự dịch | Thêm endpoint (đã dự kiến ở vòng 2) |
| G7 | Hộp thoại đảo cần hệ quả trước khi đảo | Frontend giả định `GET …/revenues/{id}/reverse-preview` trả `{collectedAmount, unappliedCreditAmount, customerName, warnings}` | Thêm endpoint; một endpoint cho từng loại giao dịch |
| G8 | **Lỗ hổng nghiệp vụ:** đảo doanh thu đã thu tiền nhưng **không có khách hàng** (khách lẻ) thì tín dụng chưa áp dụng gắn cho ai? | Chưa có quy tắc. Preview trả `warnings` để hiển thị | Chọn: bắt buộc có khách hàng khi tạo doanh thu có thu tiền, hoặc chặn đảo cho đến khi có khách, hoặc tạo "Khách lẻ" mặc định. Cần quyết định cùng kế toán (liên quan C1 ở doc 11) |
| G9 | Chứng từ đính kèm | OpenAPI chưa có endpoint tệp đính kèm; màn hình chưa hiển thị khối Chứng từ, chỉ có badge `documentStatus` | Thêm nhóm Attachments (`FileUpload`, ux/12 B1) |

## Khoảng trống giữa màn hình UX và hợp đồng này

Các màn hình `ux/14`, `ux/15` đã yêu cầu những thứ dưới đây mà hợp đồng **chưa có**. Cần bổ sung trước khi nối giao diện:

| Màn hình cần | Thiếu trong API |
| --- | --- |
| Detail: `timeline`, `breakdown`, `journal_link`, tài liệu đính kèm | Endpoint timeline/audit của một bản ghi; đính kèm tệp (`FileUpload`); tóm tắt `breakdown` |
| Reverse dialog (P-6) hiển thị hệ quả trước khi đảo | Endpoint xem trước hệ quả của reverse (ví dụ `GET …/reverse-preview`) |
| Create form (`ux/14` mục 18): `config_snapshot` (trường hiện/ẩn, chính sách) | Endpoint cấu hình hiệu lực cho form |
| Combobox Category, Channel, Customer, Supplier, Account, Branch | Các endpoint tham chiếu (ngoài phạm vi bản này) |
| Create Payment (`ux/15`): gợi ý công nợ còn nợ theo khách/NCC | Có `GET /receivables?customerId&hasOutstanding`; chưa có tổng hợp theo khách |
| Aging (`ux/15` F-7) | Có `agingBucket` từng dòng; chưa có tổng hợp 5 bucket |
| Hoàn tiền phần chưa áp dụng (`payment.refund`) | Chưa có; Giai đoạn 1 chỉ có `apply` (phân bổ lại) |
| Duplicate (`ux/14` P-2) | Client tự lấy bản ghi rồi `POST` mới; chưa có endpoint riêng |
| Export (CSV/XLSX) | Giai đoạn 2 |

## Việc tiếp theo đề xuất

1. Steve duyệt (hoặc sửa) 10 giả định ở trên và ADR-0001…0008.
2. Bổ sung nhóm tham chiếu và timeline/reverse-preview (một vòng OpenAPI nữa).
3. Viết Permission Matrix (Q34) và thay `x-permission` tạm.
4. Dựng backend skeleton theo ADR-0001 và sinh stub từ `openapi.yaml`.
