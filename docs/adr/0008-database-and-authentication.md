# ADR-0008: Cơ sở dữ liệu và xác thực cho Giai đoạn 1

**Trạng thái:** Proposed · **Ngày:** 2026-12-22 · **Người quyết:** chờ Steve (D1, D2 trong `docs/05` §9)

## Bối cảnh
D1: SQL Server hay PostgreSQL. D2: tự quản (ASP.NET Core Identity) hay IdP ngoài. Đội quen SQL Server; MVP chưa cần SSO.

## Quyết định
1. **SQL Server**: có `rowversion`, kiểu `decimal` chuẩn, temporal table cho cấu hình, quen thuộc với đội. `decimal(19,4)` (ADR-0002).
2. **Không đóng cửa PostgreSQL:** truy cập qua EF Core, tránh T-SQL đặc thù trong Domain/Application; nếu cần SQL tay, đặt trong Infrastructure và có test. Đổi RDBMS sẽ phải xem lại `rowversion`, kiểu và truy vấn báo cáo.
3. **ASP.NET Core Identity + JWT** (access ngắn hạn, refresh có xoay vòng) cho Giai đoạn 1. Claims chứa `sub`; danh sách Business và vai trò **không** nhét hết vào token; server tra `UserBusinessRole` theo `businessId` trong đường dẫn (ADR-0003) để thu hồi quyền có hiệu lực tức thì.
4. MFA, SSO, quên mật khẩu theo chuẩn Identity ở Giai đoạn 1 chỉ gồm đăng nhập email/mật khẩu và đặt lại; MFA và SSO là Giai đoạn 2. Thiết kế `IUserDirectory` để đổi sang Keycloak/Entra mà không đụng Domain.
5. Migration bằng EF Core Migrations, duyệt script, không tự migrate ở production.

## Phương án đã loại
| Phương án | Lý do loại |
| --- | --- |
| PostgreSQL ngay | Chi phí đổi công cụ, không có yêu cầu bắt buộc; có thể xem lại khi tính chi phí license (D3) |
| Keycloak ngay | Thêm một dịch vụ vận hành khi chưa cần SSO |

## Hệ quả
- Chi phí license SQL Server chưa tính (D3 chưa chốt).
- D4 (precision), D6 (hiệu năng, retention), D7 (dữ liệu cá nhân) vẫn **mở**, có thể làm đổi quyết định này.

## Liên kết
`docs/05` §4, §9; ADR-0002, ADR-0003.
