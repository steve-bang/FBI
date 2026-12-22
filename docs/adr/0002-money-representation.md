# ADR-0002: Biểu diễn tiền

**Trạng thái:** Accepted (yêu cầu) cho nguyên tắc; **Proposed** cho precision và danh sách tiền tệ · **Ngày:** 2026-12-22 · **Người quyết:** nguyên tắc từ `docs/02` §1.1; precision chờ Steve (D4)

## Bối cảnh

Sai số làm tròn giữa báo cáo và giao dịch là rủi ro kỹ thuật hàng đầu (`docs/05` §10). Dữ liệu mô hình yêu cầu decimal cố định, không số thực, không làm tròn trung gian.

## Quyết định

1. Backend dùng `decimal`; DB dùng `decimal(19,4)` (D4: đề xuất; VND không có phần thập phân nhưng cần chứa kết quả trung gian và tiền tệ khác).
2. **API nhận và trả tiền dạng chuỗi decimal** (`"12500000.00"`), không bao giờ dùng số JSON. Mã tiền tệ ISO 4217 nằm ở trường `currency` **một lần cho mỗi bản ghi** (mọi số tiền của bản ghi dùng chung tiền tệ đó); không lặp `{amount, currency}` cho từng trường. Giai đoạn 1 chỉ chấp nhận tiền tệ của Business.
3. Định dạng chuỗi: `^(0|[1-9][0-9]{0,14})(\.[0-9]{1,4})?$` (không dấu âm, không phân cách nghìn, tối đa 15 chữ số nguyên, 4 thập phân). Số âm không xuất hiện trong API ghi (DB-02); hướng của tiền được diễn đạt bằng `direction` hoặc loại bản ghi. Một số trường **chỉ đọc** có thể âm (ví dụ chênh lệch), dùng kiểu `SignedMoneyString`.
4. Quy tắc làm tròn đọc từ cấu hình (Rounding Policy) và áp dụng **tại một điểm duy nhất** trong Domain. API không làm tròn; nếu số gửi lên có nhiều chữ số thập phân hơn precision của tiền tệ, trả lỗi `422 amount_precision_exceeded`, không tự cắt.
5. Phân bổ (allocation) dùng thuật toán bảo toàn tổng (phần dư dồn vào dòng cuối theo quy tắc cấu hình); có test property-based: tổng các phần luôn bằng tổng gốc.
6. Phép tính preview ở UI chỉ để hiển thị; số chính thức do server trả (`ux/14` P-5).

## Phương án đã loại

| Phương án | Lý do loại |
| --- | --- |
| Số nguyên đơn vị nhỏ nhất (minor unit) | Tiền tệ khác nhau có số thập phân khác nhau; dễ nhầm đơn vị; không khớp mô hình `decimal` đã chọn |
| Số JSON | Mất chính xác với số lớn và thập phân ở nhiều client |

## Hệ quả

- Client phải dùng thư viện decimal (frontend: giữ chuỗi, chỉ format hiển thị bằng `Intl`).
- Hợp đồng OpenAPI khai báo `MoneyString` có `pattern`; có kiểm thử hợp đồng.
- Đổi precision sau khi có dữ liệu cần migration; chốt D4 trước khi tạo schema.

## Liên kết
`docs/02` §1.1, `docs/05` §3.1, `docs/ux/09` K-09.
