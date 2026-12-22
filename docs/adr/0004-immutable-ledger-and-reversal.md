# ADR-0004: Journal append-only, bản ghi Posted bất biến, đảo bút toán

**Trạng thái:** Accepted (yêu cầu) · **Ngày:** 2026-12-22 · **Người quyết:** yêu cầu từ SRS và `docs/02` (DB-06, DB-08, DB-11, DB-14)

## Bối cảnh

Dữ liệu tài chính phải truy vết được và báo cáo phải khớp nguồn. Bản ghi đã Posted không được sửa hoặc xóa; sửa bằng đảo hoặc điều chỉnh.

## Quyết định

1. Mỗi sự kiện Posted sinh `JournalEntry` và `JournalLine` (bảng append-only, quyền DB của ứng dụng chỉ INSERT/SELECT). Báo cáo đọc từ Journal.
2. Bản ghi Posted (Revenue, Expense, Payment, Transfer) **bất biến**. API không có `PUT` hay `DELETE` cho bản ghi Posted. Hành động duy nhất là `POST …/reverse`, tạo bản ghi đảo có `ReversalOfId`, bản gốc chuyển `Reversed`.
3. **Draft** sửa được (`PUT`) và hủy được (`POST …/cancel`, chuyển `Cancelled`, không xóa vật lý).
4. Đảo trong kỳ **Open**: tạo bản đảo cùng kỳ. Đảo của bản ghi trong kỳ **Closed**: tạo **Adjustment ở kỳ đang mở** (EC-REV-11); kỳ Closed là Giai đoạn 2 nhưng API giữ lỗi `period_closed` sẵn.
5. Đảo Payment đảo biến động tài khoản và xử lý lại Allocation (FR-PAY-03); công nợ liên quan trở về trạng thái trước khi phân bổ. Payment đã đối soát: từ chối (`422 payment_reconciled`), vì đối soát thuộc Giai đoạn 2.
6. Đảo Transfer đảo cả hai tài khoản và Expense phí (AC-TF-07).
7. Bảng audit append-only ghi giá trị trước/sau, lý do, người, thời điểm, nguồn (DB-11). Ghi audit ở Giai đoạn 1 (xem màn hình ở Giai đoạn 2, `docs/10` §4).
8. Đối soát tự động: tổng JournalLine theo Event khớp ảnh hưởng của Event; tổng chi tiết báo cáo khớp tổng nguồn (DB-14); chạy như job kiểm tra, cảnh báo khi lệch.

## Phương án đã loại

| Phương án | Lý do loại |
| --- | --- |
| Cho sửa bản ghi Posted có log | Làm báo cáo kỳ trước đổi ngầm; trái DB-06 |
| Soft delete bằng cờ `IsDeleted` | Che dấu thay vì đảo; số dư và công nợ không tự điều chỉnh |
| Event sourcing đầy đủ | Độ phức tạp vượt nhu cầu Giai đoạn 1; Journal append-only đã đủ truy vết |

## Hệ quả

- Mọi báo cáo xử lý cặp gốc và đảo; UI hiển thị đảo là dòng riêng liên kết bản gốc (`ux/14` P-3).
- Sửa lỗi nhập liệu sau khi Post luôn cần lý do và để lại hai bản ghi.
- Cần trigger hoặc quyền DB chặn UPDATE/DELETE trên bảng Journal và Audit.

## Liên kết
`docs/02` §15.2, `docs/05` §4, `ux/14` P-2, P-6.
