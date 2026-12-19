# Business Financial OS – Đề xuất Tech Stack

> Trạng thái: **Đề xuất (draft v0.1)**. Các tài liệu nguồn không quy định backend, database hay hạ tầng. Riêng frontend, `docs/ux/06` đã đề xuất React + TypeScript. Mọi lựa chọn còn lại trong tài liệu này là đề xuất của người soạn, cần xác nhận trước khi bắt đầu.

## 1. Cơ sở ra quyết định

Stack được chọn để đáp ứng các ràng buộc rút ra từ SRS (`docs/01-SRS.md`) và UX (`docs/ux/`):

| Ràng buộc | Hệ quả kỹ thuật |
| --- | --- |
| Tiền là decimal cố định, không làm tròn bước trung gian, quy tắc làm tròn lấy từ cấu hình | Kiểu `decimal` ở backend và DB, chuỗi decimal ở API, thư viện decimal ở frontend; không dùng `float`/`number` để tính tiền |
| Giao dịch đã Posted không sửa/xóa, chỉ reversal/adjustment | Journal append-only, bản ghi có `ReversalOfId`, không có API xóa cứng |
| Mọi con số truy xuất được: Report → Financial Journal → Source Transaction → Chứng từ | Báo cáo tính từ Financial Journal; có khóa liên kết xuyên suốt |
| Cùng dữ liệu, cấu hình, version quy tắc cho cùng kết quả (determinism) | Cấu hình có version và `EffectiveFrom/To`; engine tính toán thuần, không phụ thuộc thời gian chạy |
| Dữ liệu tách giữa các Business, phân quyền theo Business/Branch | Multi-tenant theo `BusinessId`, kiểm tra quyền ở backend cho mọi query và mutation |
| Hai người cùng sửa một bản ghi | Optimistic concurrency (row version) |
| Kế thừa cấu hình System → Business → Store/Branch | Dịch vụ tính "effective value" có cache và invalidate theo version |
| Audit: giá trị trước/sau, lý do, nguồn thay đổi | Cơ chế audit tập trung, không rải rác trong từng module |
| Đóng kỳ (Open/Closing/Closed), snapshot có version | Snapshot bất biến, kiểm tra kỳ trong mọi lệnh ghi |
| Desktop-first, mobile web, WCAG 2.2 AA, Design System token-driven | SPA React với Design System riêng |

## 2. Kiến trúc tổng thể

**Modular Monolith** theo Clean Architecture, một đơn vị triển khai, ranh giới module rõ ràng. Tách service chỉ khi có số liệu chứng minh cần thiết.

Lý do:
- MVP có nhiều module gắn chặt về dữ liệu (Revenue ↔ Receivable ↔ Payment ↔ Journal); transaction ACID xuyên module quan trọng hơn khả năng scale độc lập.
- Đội nhỏ; microservices làm tăng chi phí vận hành mà chưa có lợi ích tương ứng.
- Ranh giới module đặt theo SRS (mục 3–14) để có thể tách sau này.

```
┌───────────────────────────── Web (React SPA) ─────────────────────────────┐
│  Design System · Feature modules · TanStack Query · Zod                   │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │ HTTPS / JSON (money = decimal string)
┌───────────────────────────────────▼───────────────────────────────────────┐
│ ASP.NET Core API  (AuthN/Z, Scope resolver, Validation, ProblemDetails)   │
├───────────────────────────────────────────────────────────────────────────┤
│ Application (CQRS: Commands / Queries, Pipeline behaviors)                │
├───────────────────────────────────────────────────────────────────────────┤
│ Domain modules: Configuration · Organization · Accounts · Revenue ·       │
│ Expense · Payments/AR/AP · Inventory/COGS · Tax/Fee · Assets/Liabilities ·│
│ Budget · Period/Audit/Workflow · Reporting                                │
├───────────────────────────────────────────────────────────────────────────┤
│ Infrastructure: EF Core · Outbox · Cache · Jobs · File storage · Export   │
└──────────┬──────────────────┬──────────────────┬──────────────┬───────────┘
           │                  │                  │              │
      SQL Server            Redis          Object storage   Message broker
   (nguồn sự thật)      (cache/lock)     (chứng từ, export)    (giai đoạn sau)
```

### Quy ước kiến trúc

1. Domain không phụ thuộc framework; giá trị tiền là value object `Money { Amount: decimal, Currency }`.
2. Quy tắc tài chính (INV-001..015, CAL-001..010) nằm ở Domain/Application, có unit test riêng, không nằm trong controller hay UI.
3. Mọi lệnh ghi đi qua pipeline: xác thực → giải quyết scope → kiểm tra quyền → kiểm tra kỳ tài chính → validate → transaction → ghi journal + audit → outbox.
4. Module chỉ giao tiếp qua interface công khai hoặc domain event; không truy cập bảng của module khác.
5. Báo cáo đọc từ Financial Journal và read model, không tính lại trong UI.

## 3. Backend

| Hạng mục | Đề xuất | Ghi chú |
| --- | --- | --- |
| Runtime | .NET bản LTS mới nhất tại thời điểm bắt đầu | Khớp kinh nghiệm hiện có của đội (ASP.NET Core, Clean Architecture) |
| Web API | ASP.NET Core Web API (controller hoặc minimal API, chọn một) | Lỗi theo chuẩn ProblemDetails; OpenAPI sinh tự động |
| Kiến trúc | Clean Architecture + CQRS | Command/Query tách biệt; báo cáo dùng Query riêng |
| Mediator | MediatR **hoặc** handler tự viết | Cần kiểm tra điều khoản license của phiên bản MediatR mới trước khi chốt; phương án thay thế: tự viết dispatcher nhẹ hoặc thư viện tương đương |
| ORM | EF Core | Dùng Dapper/SQL thuần cho truy vấn báo cáo nặng khi cần |
| Validation | FluentValidation | Trong pipeline behavior |
| Mapping | Map thủ công hoặc Mapperly | Tránh reflection mapper ở đường tính tiền |
| Background jobs | Hangfire hoặc Quartz.NET | Chi phí định kỳ, nhắc công nợ, export bất đồng bộ, snapshot |
| Cache | Redis (distributed cache) | Effective configuration, session/permission; không cache số liệu tài chính chưa có chiến lược invalidate |
| Messaging | Outbox pattern từ MVP; RabbitMQ khi cần | Xem mục 6 |
| Xác thực | ASP.NET Core Identity + JWT/cookie, hoặc Keycloak nếu cần SSO | Quyết định ở mục 9 |
| Phân quyền | Policy-based, quyền gắn với scope (Business/Branch) | Backend là nơi thực thi; UI chỉ ẩn/hiện |
| Logging | Serilog | Structured log, không ghi dữ liệu nhạy cảm |
| Observability | OpenTelemetry (trace, metric) | Correlation id xuyên request và job |
| Excel | ClosedXML hoặc MiniExcel | Kiểm tra license khi chọn thư viện có điều khoản thương mại |
| PDF | QuestPDF hoặc tương đương | Kiểm tra điều kiện license theo quy mô doanh nghiệp |

### 3.1 Xử lý tiền và làm tròn

- Backend dùng `decimal`; không chuyển qua `double` ở bất kỳ bước nào.
- Lưu DB bằng `decimal` cố định; độ chính xác (precision/scale) cần chốt theo danh sách tiền tệ hỗ trợ (VND không có phần thập phân, nhưng phải chứa được kết quả trung gian và tiền tệ khác). Đề xuất bắt đầu từ `decimal(19,4)` và xác nhận khi chốt Data Model.
- API trả và nhận tiền dạng **chuỗi decimal** (ví dụ `"12500000.00"`), kèm mã tiền tệ.
- Quy tắc làm tròn đọc từ cấu hình (Rounding Policy) và áp dụng ở một điểm duy nhất trong domain.
- Có bộ test property-based cho các công thức CAL-xxx (tổng khớp, không mất/sinh thêm tiền khi phân bổ).

### 3.2 Concurrency và tính toàn vẹn

- `rowversion` trên các bản ghi có thể bị sửa đồng thời; xung đột trả `409` kèm dữ liệu mới.
- Phân bổ Payment ↔ Receivable/Payable chạy trong một transaction với mức cô lập phù hợp, kiểm tra không vượt số dư còn lại.
- Ràng buộc DB (check/unique/foreign key) làm lớp phòng thủ thứ hai cho các bất biến quan trọng.

### 3.3 Multi-tenant

- Mọi bảng nghiệp vụ có `BusinessId` (và `BranchId` khi áp dụng).
- EF Core global query filter theo scope đã xác thực; không tin `BusinessId` do client gửi.
- Có test tự động chứng minh không rò rỉ dữ liệu giữa hai Business và hai Branch.
- Row-Level Security ở DB là lớp bảo vệ bổ sung, cân nhắc ở giai đoạn hardening.

## 4. Cơ sở dữ liệu

| Hạng mục | Đề xuất | Ghi chú |
| --- | --- | --- |
| RDBMS chính | **SQL Server** | Khớp kinh nghiệm đội; hỗ trợ tốt `decimal`, `rowversion`, temporal table |
| Phương án thay thế | PostgreSQL | Cân nhắc nếu muốn giảm chi phí license; đổi RDBMS cần xem lại kiểu dữ liệu và truy vấn |
| Migration | EF Core Migrations, kiểm duyệt script trước khi áp dụng | Không tự động migrate ở production |
| Báo cáo | Truy vấn trực tiếp trên Journal + chỉ mục phù hợp; read model/materialized khi đo được nhu cầu | Chưa có chỉ tiêu hiệu năng trong nguồn, cần bổ sung |
| Audit | Bảng append-only, ghi giá trị trước/sau, lý do, nguồn | Không cho phép UPDATE/DELETE ở mức quyền DB của ứng dụng |
| Journal | Append-only; sửa bằng bút toán đảo | Một nguồn sự thật cho báo cáo |
| Snapshot đóng kỳ | Bảng bất biến, có version | Dùng để tái hiện báo cáo lịch sử |
| Sao lưu | Sao lưu định kỳ và thử khôi phục | Retention chưa có trong nguồn, cần chốt |

## 5. Frontend

Theo `docs/ux/06-Design-System-Implementation-Blueprint.txt`:

| Hạng mục | Đề xuất |
| --- | --- |
| Framework | React + TypeScript (strict) |
| Build | Vite (SPA) |
| Routing | React Router (deep link, bảo vệ route) |
| Server state | TanStack Query (cache theo scope, hủy phản hồi cũ khi đổi context) |
| Form | React Hook Form + Zod |
| UI primitives | Radix UI (hoặc tương đương) bọc bằng component của Design System |
| Styling | CSS Variables (design tokens) + CSS Modules hoặc Tailwind |
| Icon | Lucide |
| Chart | Recharts, bọc bằng `ChartContainer` |
| Tiền tệ | Giữ chuỗi decimal; dùng thư viện decimal (ví dụ `decimal.js`/`big.js`) nếu cần tính phía client; định dạng bằng `Intl` |
| i18n | Thư viện i18n (ví dụ i18next); tiếng Việt và tiếng Anh; không hardcode nhãn hay định dạng |
| Tài liệu component | Storybook |
| Test | Vitest, Testing Library, Playwright, kiểm tra accessibility tự động |

**Ghi chú về Next.js:** hồ sơ kỹ thuật của đội có Next.js, nhưng ứng dụng này là hệ thống nội bộ sau đăng nhập, không cần SEO/SSR, nên SPA Vite đơn giản hơn và khớp blueprint. Nếu muốn dùng Next.js để thống nhất công nghệ, cần cập nhật blueprint.

### Quy tắc frontend bắt buộc (rút từ blueprint)

- Component dùng semantic token, không hardcode màu/spacing.
- Không tính chỉ số tài chính ở frontend; chỉ hiển thị giá trị từ backend.
- Không suy luận trạng thái từ nhãn hiển thị; dùng mã trạng thái chuẩn hóa.
- Phân biệt `0`, `null`, `N/A`.
- Bảng dữ liệu lớn dùng phân trang/lọc phía server.

## 6. Messaging, job và tích hợp

| Nhu cầu | MVP | Giai đoạn sau |
| --- | --- | --- |
| Domain event nội bộ | In-process + Outbox | Giữ nguyên |
| Chi phí định kỳ, nhắc công nợ, snapshot | Hangfire/Quartz | Giữ nguyên |
| Export Excel/PDF lớn | Job bất đồng bộ + lưu file | Giữ nguyên |
| Thông báo (email, push) | Outbox → worker | RabbitMQ khi cần tách worker hoặc nhiều consumer |
| Tích hợp bên ngoài (ngân hàng, sàn TMĐT) | Ngoài phạm vi MVP | Thiết kế adapter riêng |

RabbitMQ **chưa** cần ở MVP. Đưa vào khi có nhiều consumer độc lập hoặc cần tách worker; Outbox từ đầu giúp chuyển đổi không đổi nghiệp vụ.

## 7. Hạ tầng và DevOps

| Hạng mục | Đề xuất |
| --- | --- |
| Container | Docker; Docker Compose cho môi trường dev |
| Điều phối | Kubernetes khi cần; chưa bắt buộc ở giai đoạn đầu |
| CI/CD | GitHub Actions: build, test, lint, type-check, quét phụ thuộc, build image |
| Môi trường | dev → staging → production, dữ liệu tách biệt |
| Cấu hình bí mật | Secret manager của nền tảng; không commit secret |
| File lưu trữ | Object storage tương thích S3 hoặc Azure Blob cho chứng từ và file export |
| Giám sát | OpenTelemetry + hệ thống log/metric tập trung; cảnh báo lỗi job và lỗi đóng kỳ |

## 8. Chiến lược kiểm thử

| Lớp | Công cụ đề xuất | Trọng tâm |
| --- | --- | --- |
| Unit (domain) | xUnit | Công thức CAL-xxx, bất biến INV-xxx, làm tròn, phân bổ |
| Property-based | FsCheck | Tổng khớp, không mất/sinh tiền |
| Integration | xUnit + Testcontainers + Respawn | DB thật, transaction, concurrency, global filter |
| API/contract | Kiểm thử OpenAPI | Hợp đồng tiền dạng chuỗi decimal |
| Component | Vitest + Testing Library + Storybook | State, a11y, định dạng tiền |
| E2E | Playwright | Luồng P0: tạo doanh thu → thu tiền → báo cáo |
| Traceability | Ánh xạ test ↔ `docs/04-Test-Scenarios.md` | Mỗi TC có test tự động hoặc lý do chưa tự động hóa |

## 9. Quyết định còn mở

Cần xác nhận với chủ sản phẩm/đội trước khi bắt đầu.

| # | Câu hỏi | Đề xuất mặc định | Ảnh hưởng |
| --- | --- | --- | --- |
| D1 | SQL Server hay PostgreSQL? | SQL Server | Chi phí license, kiểu dữ liệu, truy vấn |
| D2 | Mô hình xác thực: tự quản (Identity) hay IdP ngoài (Keycloak, Entra...)? | Identity + JWT/cookie cho MVP | SSO, MFA, quản lý người dùng |
| D3 | Triển khai on-premise, cloud nào? | Chưa xác định | Lưu trữ, secret, chi phí vận hành |
| D4 | Danh sách tiền tệ MVP và precision/scale | VND, `decimal(19,4)` | Schema, làm tròn, hiển thị |
| D5 | Mediator: MediatR hay tự viết? | Kiểm tra license rồi quyết | Cấu trúc Application layer |
| D6 | Chỉ tiêu hiệu năng, tải, retention, sao lưu | Chưa có trong nguồn | Kiến trúc báo cáo, chỉ mục, hạ tầng |
| D7 | Tuân thủ dữ liệu cá nhân và lưu trữ dữ liệu tại Việt Nam | Chưa xác định | Vị trí hạ tầng, mã hóa, quyền xuất dữ liệu |
| D8 | Next.js hay Vite SPA | Vite SPA (theo blueprint) | Công cụ build, cấu trúc repo |
| D9 | Cấu trúc repo: monorepo hay tách backend/frontend | Monorepo | CI, versioning, chia sẻ hợp đồng API |

## 10. Rủi ro kỹ thuật chính

| Rủi ro | Giảm thiểu |
| --- | --- |
| Sai lệch làm tròn/tổng giữa báo cáo và giao dịch | Một điểm làm tròn duy nhất, test property-based, đối soát tự động tổng báo cáo với Journal |
| Rò rỉ dữ liệu giữa Business/Branch | Global filter, test cô lập, review bắt buộc cho truy vấn thô |
| Cấu hình kế thừa tính sai hoặc cache cũ | Version cấu hình trong khóa cache, test ma trận kế thừa/override |
| Báo cáo chậm khi dữ liệu lớn | Đo sớm, chỉ mục, read model có chọn lọc; bổ sung chỉ tiêu ở D6 |
| Quy tắc nghiệp vụ lan vào UI hoặc controller | Quy ước kiến trúc mục 2, review theo checklist |
| Phụ thuộc thư viện có license thương mại | Kiểm tra license trước khi thêm; ghi vào Decision Record |
| Phạm vi trượt | Bám bảng MVP ở SRS mục 16; thay đổi phải qua quyết định có ghi nhận |

## 11. Decision Record

Mỗi quyết định ở mục 9 khi chốt cần được ghi lại dưới dạng ADR ngắn (bối cảnh, quyết định, phương án đã loại, hệ quả) trong `docs/adr/`.
