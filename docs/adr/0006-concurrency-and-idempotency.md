# ADR-0006: Đồng thời và idempotency

**Trạng thái:** Proposed · **Ngày:** 2026-12-22 · **Người quyết:** chờ Steve (theo `docs/05` §3.2 và `ux/14` P-5)

## Bối cảnh

Hai người có thể sửa cùng bản nháp. Mạng chập chờn khiến client gửi lại lệnh; không được tạo hai giao dịch (`ux/14` P-5 mục 8). Phân bổ Payment phải không vượt số còn lại dù có hai Payment cùng lúc.

## Quyết định

### Khóa lạc quan
1. Mọi bản ghi sửa được có `version` (số nguyên, ánh xạ `RowVersion`). `GET` trả `version`; `PUT`/`PATCH` và lệnh trạng thái (`post`, `cancel`, `reverse`) **bắt buộc** gửi `version`.
2. Không khớp: `409` với `code = version_conflict`, thân lỗi gồm `current` (bản ghi hiện tại) để UI hiển thị so sánh.
3. Dùng trường `version` trong body thay vì `If-Match`/ETag để khớp đặc tả UX (`PUT … + version`). Server cũng trả header `ETag` để cache.

### Idempotency
4. Mọi `POST` tạo hoặc thực hiện lệnh tài chính bắt buộc header `Idempotency-Key` (UUID do client sinh một lần cho mỗi lần mở form).
5. Server lưu `(businessId, key, hash(request), response)` ít nhất 24 giờ. Cùng key và cùng nội dung: trả **lại đúng phản hồi cũ** (HTTP code gốc, kèm header `Idempotent-Replayed: true`). Cùng key khác nội dung: `409 idempotency_key_reuse`. Đang xử lý cùng key: `409 idempotency_in_progress`.
6. Ràng buộc unique `(BusinessId, IdempotencyKey)` ở DB làm lớp phòng thủ.

### Phân bổ và số dư
7. Tạo Payment và Allocation chạy trong **một transaction**; khóa các Receivable/Payable đích (UPDLOCK hoặc rowversion có thử lại) và kiểm tra `allocated ≤ outstanding` trong cùng transaction.
8. Số dư tài khoản (Book) tính từ `AccountTransaction` Posted; kiểm tra chính sách số dư âm khi ghi, trong cùng transaction với việc ghi giao dịch.
9. Cảnh báo giao dịch nghi trùng (FR-ACC-09): server trả `422 possible_duplicate` kèm danh sách nghi trùng; client gửi lại với `confirmDuplicate: true` (và Idempotency-Key mới).

## Phương án đã loại

| Phương án | Lý do loại |
| --- | --- |
| Khóa bi quan toàn bản ghi | Người dùng giữ form mở lâu làm treo bản ghi |
| Idempotency bằng nội dung (tự phát hiện trùng) | Hai giao dịch hợp lệ giống hệt nhau (hai khách mua cùng món) bị chặn nhầm; chỉ dùng cho cảnh báo nghi trùng |
| Last-write-wins | Mất dữ liệu tài chính |

## Hệ quả

- Client phải sinh và giữ key đúng vòng đời form; retry dùng lại key cũ, "Lưu lại" sau khi sửa dùng key mới.
- Cần bảng idempotency và job dọn sau thời hạn.
- Test đồng thời bắt buộc: hai Payment cùng phân bổ vào một Receivable.

## Liên kết
`docs/05` §3.2, `docs/02` DB-03, DB-04; `ux/14` P-5; `ux/12` Combobox.
