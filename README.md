# FBI – Business Financial OS

Kho tài liệu đặc tả cho **Business Financial OS**: hệ thống quản trị tài chính dành cho doanh nghiệp, cửa hàng và SME Việt Nam.

Repo hiện chỉ chứa tài liệu (chưa có mã nguồn).

## Tổng quan sản phẩm

- **Phạm vi:** Management Accounting (kế toán quản trị) và Tax Tracking (theo dõi thuế). Không phải phần mềm kế toán pháp định hay khai thuế điện tử.
- **Kiến trúc nghiệp vụ:** Universal Financial Core + cấu hình theo ngành (Industry Template) + quy tắc cấu hình được.
- **Phân cấp cấu hình:** System → Business → Store/Branch, có kế thừa, override, versioning và EffectiveFrom/EffectiveTo.
- **Nguyên tắc cốt lõi:**
  - Tách sự kiện kinh tế khỏi dòng tiền: Revenue ≠ Collection, Expense ≠ Payment, Profit ≠ Cash Flow.
  - Hỗ trợ cả Accrual View và Cash View.
  - Sổ quản trị `FinancialJournal`, không xóa cứng giao dịch (dùng reversal/adjustment).
  - Đóng kỳ (Open/Closing/Closed) và AuditLog.
- **Hướng thiết kế UI:** Modern Enterprise SaaS (lấy cảm hứng từ Stripe/Linear), desktop-first, mobile web là nền tảng phụ.

## Cấu trúc thư mục

```
.
├── README.md
├── tools/          # script sinh tài liệu (traceability, edge cases, contrast audit, icon check)
└── docs/
    ├── 01-SRS.md
    ├── 02-Data-Model-and-Data-Dictionary.md
    ├── 03-User-Stories-and-Acceptance-Criteria.md
    ├── 04-Test-Scenarios.md
    ├── 05-Tech-Stack-Proposal.md
    ├── 06-Implementation-Plan.md
    ├── 07-Traceability-Matrix.md
    ├── 08-Edge-Cases.md
    ├── 09-Acceptance-Criteria.md
    ├── source/     # tài liệu gốc (PRD, addendum, business rules)
    └── ux/         # tài liệu UI/UX và Design System
```

## 1. Bộ tài liệu đặc tả (`docs/`)

Viết bằng tiếng Việt, giữ nguyên thuật ngữ cốt lõi tiếng Anh. Tài liệu 01–04 được soạn dựa trên `docs/source/`; tài liệu 05–06 là đề xuất kỹ thuật, không có trong nguồn.

| # | Tài liệu | Nội dung |
|---|----------|----------|
| 01 | [SRS theo module](docs/01-SRS.md) | Yêu cầu chức năng (FR-xxx) theo từng module, công thức tính toán |
| 02 | [Data Model & Data Dictionary](docs/02-Data-Model-and-Data-Dictionary.md) | Mô hình dữ liệu, từ điển dữ liệu |
| 03 | [User Stories & Acceptance Criteria](docs/03-User-Stories-and-Acceptance-Criteria.md) | User stories theo epic, ưu tiên P0/P1 |
| 04 | [Test Scenarios](docs/04-Test-Scenarios.md) | Kịch bản kiểm thử (TC-xxx) và ma trận truy vết |
| 05 | [Tech Stack Proposal](docs/05-Tech-Stack-Proposal.md) | Đề xuất công nghệ, kiến trúc, quyết định còn mở (đề xuất, chưa chốt) |
| 06 | [Implementation Plan](docs/06-Implementation-Plan.md) | Kế hoạch triển khai theo phase, backlog sprint đầu (ước lượng theo giả định) |
| 07 | [Traceability Matrix](docs/07-Traceability-Matrix.md) | Ma trận truy vết Rule → FR → Story → Test → Screen, khoảng trống và vấn đề cần quyết định (sinh bằng `tools/gen_traceability.py`) |
| 08 | [Edge Cases](docs/08-Edge-Cases.md) | 111 tình huống biên theo module (60 từ tài liệu gốc, 51 đề xuất chờ xác nhận), kèm test hiện có (sinh bằng `tools/gen_edge_cases.py`) |
| 09 | [Acceptance Criteria](docs/09-Acceptance-Criteria.md) | Nghiệm thu 3 tầng: 23 tiêu chí bản phát hành, điều kiện bàn giao epic, invariant; kết quả kỳ vọng của bộ dữ liệu chuẩn (đề xuất), quy trình UAT |
| 10 | [Release Phasing](docs/10-Release-Phasing.md) | Phân giai đoạn sản phẩm theo định hướng của Steve: phạm vi Giai đoạn 1 (ghi nhận doanh thu/chi phí/lợi nhuận, công nợ cơ bản, P&L + Cash Flow + Overview), việc để Giai đoạn 2, ánh xạ AC-REL và Decision Register. **Đã chốt theo định hướng; chờ áp dụng vào tài liệu khác** |
| ADR | [Architecture Decision Records](docs/adr/README.md) | 8 ADR: modular monolith, biểu diễn tiền, multi-tenant, journal bất biến, quy ước API, đồng thời và idempotency, mô hình lệnh, DB và xác thực. **Đề xuất, chờ Steve duyệt** |
| API | [API lõi (OpenAPI 3.1)](docs/api/README.md) | Hợp đồng nháp cho Business, Account, Revenue, Expense, Payment, Transfers: 40 thao tác, qua lint; danh sách giả định và khoảng trống so với UX. Danh sách endpoint tự sinh bằng `tools/gen_api_summary.py` |

**Lưu ý về độ tin cậy:**
- Tên cột, kiểu dữ liệu, bộ dữ liệu kiểm thử và giá trị kỳ vọng trong tài liệu 02 và 04 là bản đề xuất, không có trong tài liệu gốc.
- Số lượng story, test case, tỷ lệ P0/P1 đã được đối chiếu bằng script (`tools/gen_traceability.py`). Ánh xạ module–epic–screen và tiêu chí nghiệm thu vẫn đặt tay.
- Chưa có yêu cầu phi chức năng về hiệu năng, tải hay lưu trữ vì tài liệu gốc không đề cập.
- Business Rules mục 34 trùng với SRS mục 2.1; mục 35 được đối chiếu ở SRS Phụ lục A. Ma trận truy vết (`docs/07`) sinh bằng script nên số liệu đã được đối chiếu với docs 03, 04.

## 2. Tài liệu gốc (`docs/source/`)

| Tài liệu | File |
|----------|------|
| PRD – Business Financial OS | [PRD-Business-Financial-OS.txt](docs/source/PRD-Business-Financial-OS.txt) |
| Addendum: Configuration-Driven & Hierarchical Inheritance | [Configuration-Driven-Addendum.txt](docs/source/Configuration-Driven-Addendum.txt) |
| Business Rules & Financial Scenarios Specification | [Business-Rules-and-Financial-Scenarios.txt](docs/source/Business-Rules-and-Financial-Scenarios.txt) |

## 3. Tài liệu UI/UX (`docs/ux/`)

Thứ tự đọc đề xuất theo quy trình thiết kế:

| # | Tài liệu | Giai đoạn |
|---|----------|-----------|
| 00 | [UX Approach Proposal](docs/ux/00-UX-Approach-Proposal.txt) | Đề xuất hướng tiếp cận |
| 01 | [UX Strategy & Design Foundation](docs/ux/01-UX-Strategy-and-Design-Foundation.txt) | UX Foundation |
| 02 | [Information Architecture & Sitemap](docs/ux/02-Information-Architecture-and-Sitemap.txt) | Information Architecture |
| 03 | [User Journey & Core UX Flows](docs/ux/03-User-Journey-and-Core-UX-Flows.txt) | User Journey & UX Flow |
| 04 | [Design System Specification](docs/ux/04-Design-System-Specification.txt) | Design System |
| 05 | [Design Tokens & Component Library](docs/ux/05-Design-Tokens-and-Component-Library.txt) | Design Tokens, Component API |
| 06 | [Design System Implementation Blueprint](docs/ux/06-Design-System-Implementation-Blueprint.txt) | Hướng dẫn triển khai và chỉ dẫn cho AI Coding Agent |
| 07 | [Screen Inventory & Page Requirements](docs/ux/07-Screen-Inventory-and-Page-Requirements.txt) | Danh sách màn hình và yêu cầu trang |
| 08 | [Application Shell & Global Navigation Wireframe](docs/ux/08-Application-Shell-and-Global-Navigation-Wireframe.txt) | Wireframe khung ứng dụng (DOC-UI-001) |
| 09 | [Foundation Errata & Addendum](docs/ux/09-Foundation-Errata-and-Addendum.md) | Đính chính Color/Typography/Spacing/Radius/Elevation: kiểm tra contrast (sinh bằng `tools/gen_foundation_audit.py`), thống nhất mâu thuẫn `04` và `05`, token bổ sung, CSS baseline. **Đề xuất, chờ duyệt** |
| 10 | [Iconography Specification](docs/ux/10-Iconography-Specification.md) | Quy tắc stroke, màu, cỡ; bộ icon cho điều hướng, trạng thái tài chính, loại tài khoản/giao dịch, nguồn cấu hình; tên icon được kiểm bằng `tools/check_icons.py`. **Đề xuất, chờ duyệt** |
| 11 | [Motion Specification](docs/ux/11-Motion-Specification.md) | Chuyển động theo component, quy tắc cho số liệu tài chính, ngưỡng phản hồi khi tải, Reduce Motion, tiêu chí kiểm thử. **Đề xuất, chờ duyệt** |
| 12 | [Component Specification Addendum](docs/ux/12-Component-Specification-Addendum.md) | Đặc tả 10 component còn thiếu trong inventory, 5 component mới (FileUpload, PaymentAllocation, Stepper, SegmentedControl, Collapsible) và 6 đính chính cho `05` (status badge, alert, số dư tài khoản…). **Đề xuất, chờ duyệt** |
| 13 | [Financial Overview Dashboard Specification](docs/ux/13-Financial-Overview-Dashboard-Specification.md) | Screen spec SCR-OV-001 (P0) theo template 20 mục: layout, KPI, chart, cảnh báo, Recent Transactions, state, quyền, responsive, 20 AC, 11 quyết định cần chốt. **Đề xuất, chờ duyệt** |
| 14 | [Transaction Management Screen Specification](docs/ux/14-Transaction-Management-Screen-Specification.md) | Pattern dùng chung (trạng thái, ma trận hành động, list/detail/form, Reverse) + SCR-REV-001/002/003, SCR-EXP-001/002/003 (P0): trường, validation, 70+ AC, 20 quyết định cần chốt. **Đề xuất, chờ duyệt** |
| 15 | [Finance & Payment Screen Specification](docs/ux/15-Finance-and-Payment-Screen-Specification.md) | SCR-FIN-001..010: Accounts, Payments, Create Payment/Allocation, Receivables, Payables (aging), Transfers; số dư âm, nghi trùng, Reverse Payment; ~90 AC, 14 quyết định cần chốt. **Đề xuất, chờ duyệt** |
| 16 | [Reporting & Analytics Screen Specification](docs/ux/16-Reporting-and-Analytics-Screen-Specification.md) | Khung báo cáo dùng chung (danh mục metric tạm M-xx, bộ lọc, drill-down, bảng, export, snapshot kỳ đóng) + SCR-RPT-001..007: ~100 AC, 13 quyết định cần chốt. **Đề xuất, chờ duyệt** |
| 17 | [Decision Register](docs/ux/17-Decision-Register.md) | Gom 58 quyết định mở của docs 13–16 + V1–V8 thành 35 câu hỏi có đề xuất mặc định (★), kèm bảng ánh xạ ngược — để chốt một lượt. **Chờ trả lời** |
| 18 | [P0 Gap Screens Specification](docs/ux/18-P0-Gap-Screens-Specification.md) | SCR-INV-005 Manual COGS, SCR-SET-007 Fee Configuration (P0), SCR-SET-013 Income Tax Estimate (`report.income_tax_estimate`); đăng ký vào `ux/07`; độ phủ 37 màn hình P0; khoảng trống Fee P0. **Đề xuất, chờ duyệt** |

### Design System (bản hợp nhất)

| Mục | Tài liệu | Nội dung |
| --- | --- | --- |
| DS | [Design System](docs/design-system/README.md) | Điểm vào duy nhất: nguồn chuẩn và thứ tự ưu tiên giữa `ux/04`–`ux/12`, quy tắc foundation, quy ước hiển thị tiền tệ, pattern, 6 khoảng trống component (G-1…G-6), quy trình duyệt, CI. **Bản nháp chờ duyệt** |
| DS | [tokens.css](docs/design-system/tokens/tokens.css), [tokens.json](docs/design-system/tokens/tokens.json) | 206 token, tự sinh từ `ux/09` §8 và `ux/11` §2.2 (`tools/gen_design_system.py`) |
| DS | [Contrast report](docs/design-system/contrast-report.md), [Component Registry](docs/design-system/component-registry.md) | 34 cặp contrast tính từ token; 50 component kèm nguồn đặc tả, trạng thái duyệt, màn hình sử dụng |

## Lộ trình sử dụng tài liệu

1. Đọc PRD và Business Rules (`docs/source/`) để nắm bối cảnh và quy tắc nghiệp vụ.
2. Dùng SRS, Data Model, User Stories và Test Scenarios (`docs/01`–`04`) cho phân tích, thiết kế dữ liệu và kiểm thử.
3. Dùng bộ tài liệu `docs/ux/` từ 01 đến 08 để thiết kế giao diện và xây dựng Design System.

## Ghi chú

- Phiên bản tài liệu: v1.0.
- Mức ưu tiên dùng xuyên suốt: P0 (cốt lõi MVP), P1 (kiểm soát tài chính), P2 (nâng cao).
- Khi các tài liệu mâu thuẫn nhau, ưu tiên tài liệu trong `docs/source/` và ghi nhận xung đột để làm rõ, không tự chọn ngầm.
