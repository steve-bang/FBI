# ADR-0003: Multi-tenant và phạm vi truy cập

**Trạng thái:** Proposed · **Ngày:** 2026-12-22 · **Người quyết:** chờ Steve (theo `docs/10` §5.1)

## Bối cảnh

Mọi giao dịch thuộc đúng một Business (DB-01, DB-07). Một người dùng có thể thuộc nhiều Business (`UserBusinessRole`) và bị giới hạn theo Branch, Department. Steve chốt: Giai đoạn 1 vận hành một Store mặc định, nhưng schema và phân quyền hỗ trợ Branch từ đầu.

## Quyết định

1. **Business nằm trong đường dẫn:** mọi tài nguyên nghiệp vụ ở `/v1/businesses/{businessId}/…`. Server **kiểm tra** `businessId` thuộc danh sách Business của người dùng (từ token và `UserBusinessRole`); không tin `BusinessId` trong body. Body không có trường `businessId`.
2. Lý do chọn đường dẫn thay vì header: dễ log, dễ cache theo URL, dễ viết test cô lập, và người dùng nhiều Business không nhầm ngữ cảnh.
3. Truy cập dữ liệu qua EF Core **global query filter** theo `BusinessId` đã xác thực, cộng filter `BranchId` khi vai trò có `ScopeBranchId`.
4. **Branch từ đầu:** mọi bảng nghiệp vụ có `BranchId` (null được). Giai đoạn 1: mỗi Business có đúng một Branch mặc định, tự tạo khi tạo Business; giao dịch không có `branchId` thì gán Branch mặc định. API cho phép `branchId` tùy chọn nhưng không có endpoint quản lý Branch ở Giai đoạn 1 (`SCR-ORG-002` thuộc Giai đoạn 2).
5. Truy vấn ra ngoài scope trả **404** (không phải 403) cho tài nguyên của Business khác, để không lộ sự tồn tại. 403 dùng khi tài nguyên thuộc Business hợp lệ nhưng thiếu quyền hoặc ngoài phạm vi Branch.
6. Test bắt buộc: hai Business, hai Branch, chứng minh không rò rỉ ở mọi endpoint list và get (`docs/05` §3.3). Row-Level Security ở DB để giai đoạn hardening.

## Phương án đã loại

| Phương án | Lý do loại |
| --- | --- |
| `X-Business-Id` header | Dễ quên khi gọi, khó audit, dễ lẫn khi nhiều tab |
| Subdomain theo Business | Hạ tầng phức tạp, không cần ở Giai đoạn 1 |
| Database riêng mỗi Business | Chi phí vận hành lớn, khó báo cáo tổng hợp nhiều Store |

## Hệ quả

- Mỗi URL dài hơn; client lưu `businessId` hiện hành.
- Endpoint cấp hệ thống (`GET /v1/me`, `GET/POST /v1/businesses`) nằm ngoài `{businessId}`.
- Thêm Branch về sau không đổi hợp đồng API, chỉ thêm endpoint.

## Liên kết
`docs/02` §3, DB-01, DB-07; `docs/05` §3.3; `docs/10` §5.1.
