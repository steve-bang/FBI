# ADR-0007: Mô hình lệnh, thời điểm ghi nhận tiền, Transfers

**Trạng thái:** Proposed · **Ngày:** 2026-12-22 · **Người quyết:** chờ Steve; dựa trên các câu đã chốt Q03, Q04, Q18 (`docs/10` §2)

## Bối cảnh

Steve chọn: chỉ Draft → Posted (Approval để Giai đoạn 2); thu/chi tiền chỉ thực hiện khi Post; Payment không gắn công nợ không có ở P0; đặt cọc là công tắc trong Create Revenue; Transfers đơn tiền tệ ở Giai đoạn 1; phí chuyển là Expense riêng.

## Quyết định

### Vòng đời
1. Trạng thái sự kiện Giai đoạn 1: `Draft → Posted → Reversed`, và `Draft → Cancelled`. Các giá trị `PendingApproval`, `Approved` vẫn nằm trong enum nhưng **không đến được** ở Giai đoạn 1. `intent = submit` trả `422 approval_not_enabled`.
2. Tạo Revenue/Expense nhận `intent`: `draft` (lưu nháp, **không** ghi Journal, **không** động đến tiền) hoặc `post` (ghi ngay). Bản nháp sau đó `POST …/post`.

### Thu/chi tiền khi tạo
3. Khối `collection` (Revenue) hoặc `settlement` (Expense) chỉ là **ý định**, lưu cùng Draft nhưng chỉ tạo Payment khi Post. Save Draft không tạo Payment.
4. Khi Post: tạo Revenue (+Journal), rồi nếu có `collection`: tạo Payment liên kết `origin = Revenue`. Phần chưa thu (Gross − collection) sinh Receivable với `dueDate` (bắt buộc khi còn nợ, Q17). Tất cả trong một transaction; thất bại một bước thì không bước nào được ghi.
5. Payment độc lập (`POST /payments`) **bắt buộc có ít nhất một allocation** vào Receivable hoặc Payable; nghĩa là không có Payment "lơ lửng" (Q18). Phần dư (`unappliedAmount`) chỉ phát sinh do phân bổ ít hơn số tiền và hiển thị rõ; DB-04 chuyển phần thừa của công nợ thành Unapplied Credit.
6. Đặt cọc: `treatAsAdvance = true` trên Revenue không ghi doanh thu, tạo `CustomerAdvance`; cần `collection` bằng toàn bộ khoản cọc. Chuyển cọc thành doanh thu: Giai đoạn 2.

### Transfers
7. `Transfer` là **sự kiện riêng**, không phải Revenue hay Expense (PAY-012). Gồm hai `AccountTransaction` (nguồn Out = amount + fee, đích In = amount) và, nếu `feeAmount > 0`, một **Expense riêng** (danh mục phí, mặc định Fee Category BankFee), tất cả cùng transaction.
8. Giai đoạn 1: hai tài khoản **cùng tiền tệ**, khác nhau, cùng Business. Khác tiền tệ: `422 transfer_currency_mismatch` (tỷ giá là Giai đoạn 2).
9. Chính sách số dư âm: nguồn âm thì `422 negative_balance_confirmation_required`; client gửi lại với `confirmNegativeBalance: true` nếu cấu hình cho phép thấu chi; nếu cấu hình cấm: `422 negative_balance_not_allowed`.

### Công nợ
10. Receivable/Payable là **chỉ đọc** qua API Giai đoạn 1; được tạo khi Post Revenue/Expense còn nợ, giảm bởi allocation, và đảo bởi reverse Payment. Điều chỉnh/Write-off là Giai đoạn 2.

## Phương án đã loại

| Phương án | Lý do loại |
| --- | --- |
| Tạo tiền ngay khi Save Draft | Draft thay đổi số dư tài khoản; trái Q18 |
| Payment không gắn công nợ | Trái Q18; dễ sinh tiền không rõ nguồn |
| Transfer biểu diễn bằng cặp Revenue/Expense | Sai báo cáo (PAY-012) |

## Hệ quả

- API Revenue/Expense có hai nhánh (nháp, post) nhưng cùng một schema.
- Cần endpoint `POST /revenues/preview` và `/expenses/preview` chỉ đọc (tính Gross/Net/Receivable theo cấu hình); số chỉ để hiển thị.
- Khi bật Approval ở Giai đoạn 2, thêm `submit`/`approve` mà không đổi schema hiện có.

## Liên kết
`docs/10` §2–3; `ux/14` D-xx, P-2; `ux/15` Phần VI; `docs/02` §15.1.
