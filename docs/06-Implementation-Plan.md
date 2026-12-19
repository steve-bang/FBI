# Business Financial OS – Implementation Plan

> Trạng thái: **Đề xuất (draft v0.1)**. Kế hoạch này sắp xếp công việc theo phạm vi MVP trong `docs/01-SRS.md` (mục 16) và các epic trong `docs/03-User-Stories-and-Acceptance-Criteria.md`. Quy mô đội và thời lượng là **giả định**, chưa phải cam kết; cần điều chỉnh khi biết nguồn lực thực tế.

## 1. Giả định

| # | Giả định | Nếu sai thì |
| --- | --- | --- |
| A1 | Đội 3–5 người: 2–3 backend, 1–2 frontend, QA kiêm nhiệm hoặc hỗ trợ | Co giãn số sprint tương ứng |
| A2 | Sprint 2 tuần | Quy đổi lại thời lượng |
| A3 | Tech stack theo `docs/05-Tech-Stack-Proposal.md` (các quyết định D1–D9 được xác nhận) | Phase 0 có thể kéo dài |
| A4 | Phạm vi MVP đúng như SRS mục 16.1 | Thay đổi phạm vi làm đổi kế hoạch |
| A5 | Chưa có yêu cầu tích hợp ngân hàng, sàn TMĐT, đa tiền tệ trong MVP | Thêm phase tích hợp |
| A6 | Chỉ tiêu hiệu năng và retention sẽ được bổ sung trước Phase 2 | Có rủi ro thiết kế lại báo cáo |

Số sprint trong bảng dưới là **ước lượng sơ bộ theo giả định A1–A2**, nên ước lượng lại cùng đội sau Phase 0.

## 2. Nguyên tắc triển khai

1. **Lát cắt dọc (vertical slice):** mỗi phase giao chức năng chạy được từ UI đến DB, không làm riêng từng tầng.
2. **Nền tảng tài chính trước:** Money, Journal, kỳ tài chính, audit, cấu hình phải đúng trước khi xây nhiều module trên đó.
3. **Bất biến trước tính năng:** INV-001..015 và CAL-001..010 có test tự động ngay khi module tương ứng được xây.
4. **Không bỏ qua trạng thái UI:** loading/empty/error/permission cho mọi màn hình.
5. **Mỗi phase kết thúc bằng bản demo và checklist nghiệm thu** gắn với Test Scenarios (`docs/04`).
6. **Thay đổi phạm vi** phải có quyết định ghi nhận (ADR hoặc ghi chú phase).

## 3. Tổng quan các phase

| Phase | Mục tiêu | Epic liên quan | Ước lượng (sprint) |
| --- | --- | --- | --- |
| 0 | Nền tảng kỹ thuật và Design System lõi | — | 2–3 |
| 1 | Cấu hình, tổ chức, phân quyền, tài khoản tài chính | Epic 1, 2, 12 (phần quyền) | 3–4 |
| 2 | Lõi tài chính: Revenue, Expense, Payment, AR/AP, Journal | Epic 3, 4, 5 | 5–6 |
| 3 | Báo cáo MVP, COGS cơ bản, phí, audit, vòng đời giao dịch | Epic 6 (cơ bản), 7 (phí), 9, 11 (phần audit/lifecycle) | 4–5 |
| — | **Mốc MVP P0 (kết thúc Phase 3)** | | **≈ 14–18** |
| 4 | Kiểm soát tài chính P1: duyệt, đóng kỳ, thuế, tài sản/nợ, ngân sách | Epic 7, 8, 10, 11 | 5–6 |
| 5 | Import/Export, Mobile web hoàn thiện, hardening | Epic 12 | 3–4 |

Tổng cộng khoảng 22–28 sprint theo giả định. Con số này chỉ để lập kế hoạch sơ bộ.

### Quan hệ với lộ trình sản phẩm trong SRS

SRS mục 16.4 chia lộ trình **sản phẩm** thành 4 giai đoạn (Financial Foundation, Financial Control, Business Intelligence, Financial Ecosystem). Kế hoạch này là kế hoạch **kỹ thuật** để thực hiện hai giai đoạn đầu:

| Lộ trình sản phẩm (SRS 16.4) | Phase kỹ thuật |
| --- | --- |
| Phase 1: Financial Foundation | Phase 0–3 |
| Phase 2: Financial Control | Phase 4–5 (một phần) |
| Phase 3–4: Business Intelligence, Financial Ecosystem | Ngoài phạm vi kế hoạch này |

Lưu ý: bảng MVP ở SRS mục 16.1 gồm cả hạng mục P1 (ví dụ Tax Tracking, Period Closing, Approval). Mốc "MVP P0" trong kế hoạch này là **tập con P0**; các hạng mục P1 thuộc Phase 4–5.

## 4. Chi tiết từng phase

### Phase 0 – Nền tảng

**Mục tiêu:** có khung chạy được, CI xanh, Design System lõi và Application Shell.

| Công việc | Tham chiếu |
| --- | --- |
| Chốt các quyết định D1–D9, ghi ADR | `docs/05` mục 9 |
| Khởi tạo repo (backend, frontend), cấu trúc module, CI/CD | `docs/05` mục 7 |
| Khung backend: pipeline (scope, quyền, kỳ, validation, audit), ProblemDetails, logging | `docs/05` mục 2 |
| Giá trị `Money`, Rounding Policy, bộ test property-based nền | SRS mục 2 |
| Xác thực và mô hình quyền theo scope (khung) | SRS mục 4 |
| Design tokens, Primitive components P0, Application Shell | `docs/ux/05`, `06`, `08` |
| Storybook, Vitest, Playwright, kiểm tra a11y trong CI | `docs/ux/06` |
| Môi trường dev bằng Docker Compose; môi trường staging | |

**Tiêu chí hoàn thành:**
- Đăng nhập được, đổi được Business/Branch, thấy Shell đúng quyền.
- CI chạy build, test, lint, type-check; không có màu/spacing hardcode trong component.
- Test chứng minh không rò rỉ dữ liệu giữa hai Business (dù mới có bảng mẫu).

### Phase 1 – Cấu hình, tổ chức, tài khoản

**Mục tiêu:** hoàn thiện nền tảng cấu hình và dữ liệu danh mục để các module nghiệp vụ dùng lại.

| Công việc | Tham chiếu |
| --- | --- |
| Configuration engine: kế thừa System → Business → Store/Branch, override, version, `EffectiveFrom/To`, Reset to Inherited | SRS mục 3, Epic 1 |
| Business Setup và Onboarding (tiền tệ, múi giờ, kỳ tài chính, Industry Template) | SRS mục 4, `docs/ux/03` mục 4 |
| Organization: Store/Branch, phòng ban cơ bản | SRS mục 4 |
| Vai trò và phân quyền cơ bản, scope theo Business/Branch | Epic 12 |
| Danh mục doanh thu/chi phí, phương thức thanh toán (kế thừa được) | SRS mục 3 |
| Financial Accounts (tiền mặt, ngân hàng, ví), số dư ban đầu, Internal Transfer | SRS mục 5, Epic 2 |
| Màn hình cấu hình và danh mục, hiển thị nguồn kế thừa/override | `docs/ux/07` (SCR-SET, SCR-REV-004, SCR-EXP-004, SCR-FIN-001) |

**Tiêu chí hoàn thành:**
- Ma trận kế thừa/override có test (Business kế thừa, Store override, thay đổi ở cấp cha).
- Internal Transfer không tạo Revenue/Expense; phí chuyển khoản ghi riêng.
- Test cases nhóm TC-CFG và TC-CASH liên quan đạt.

### Phase 2 – Lõi tài chính

**Mục tiêu:** ghi nhận được doanh thu, chi phí, thu/chi tiền và công nợ đúng quy tắc tách Revenue/Collection và Expense/Payment.

| Công việc | Tham chiếu |
| --- | --- |
| Financial Journal append-only, reversal/adjustment, `ReversalOfId` | SRS mục 2, 13 |
| Revenue: tạo, Draft/Posted, giảm trừ, hoàn trả, điều chỉnh | SRS mục 6, Epic 3 |
| Expense: danh mục, Cost Behavior, recurring (khung), chi phí trả trước/phân bổ cơ bản | SRS mục 7, Epic 4 |
| Payments: thu/chi, thanh toán một phần, phân bổ nhiều-nhiều, thu thừa (Unapplied Credit) | SRS mục 8, Epic 5 |
| Receivables/Payables, aging, write-off có lý do và quyền | SRS mục 8 |
| Xử lý đúng tối thiểu: tiền vay nhận (không phải doanh thu), trả gốc (không phải chi phí lãi), góp vốn (không phải doanh thu) | SRS mục 16.3 tiêu chí 7, `docs/ux/06` FIN-UI-006..008 |
| Concurrency (`rowversion`), chống trùng giao dịch | SRS mục 15.3 |
| Màn hình: danh sách, tạo, chi tiết cho Revenue, Expense, Payment, AR, AP; Financial Impact Preview | `docs/ux/07`, `docs/ux/03` mục 6–10 |
| Mobile web cho luồng nhập nhanh (thêm doanh thu, chi phí, ghi nhận thanh toán) | SRS mục 15.2 |

**Tiêu chí hoàn thành:**
- Luồng "tạo doanh thu chưa thu → thu một phần → thu nốt" cho kết quả đúng ở Revenue, Receivable, Cash.
- Không phân bổ vượt số dư; không sửa/xóa giao dịch đã Posted.
- Nhóm TC-REV, TC-EXP, TC-AR, TC-AP, TC-INV (bất biến) liên quan đạt.

### Phase 3 – Báo cáo MVP và vòng đời giao dịch

**Mục tiêu:** trả lời câu hỏi cốt lõi của MVP: doanh thu, chi phí, lợi nhuận, dòng tiền và tình hình tài chính trong một kỳ.

| Công việc | Tham chiếu |
| --- | --- |
| Dashboard (KPI, xu hướng, cảnh báo điều kiện cụ thể) | SRS mục 14, `docs/ux/07` SCR-OV-001 |
| P&L quản trị (Accrual View) và Cash Flow (Cash View), không gộp hai góc nhìn | SRS mục 14, `docs/ux/03` mục 12 |
| Báo cáo Revenue, Expense, AR/AP, Financial Account; drill-down Report → Journal → Giao dịch | SRS mục 14, 15.3 |
| COGS thủ công và cơ bản | SRS mục 9 |
| Fee Management: phí sàn, thanh toán, ngân hàng | SRS mục 10 |
| Audit Log (trước/sau, lý do, nguồn) và vòng đời giao dịch Draft → Posted → Reversed | SRS mục 13, Epic 11 |
| Trạng thái dữ liệu: Partial, N/A, Zero ≠ Null; nhãn Actual/Estimate/Forecast | `docs/ux/01` |
| Đối soát tự động: tổng báo cáo khớp tổng Journal | SRS mục 15.3 |
| Export báo cáo cơ bản (Excel/PDF, có kiểm soát quyền xuất); bản đầy đủ và bất đồng bộ ở Phase 5 | SRS mục 16.3 tiêu chí 9, FR-IMP-03 |

**Tiêu chí hoàn thành (nghiệm thu MVP P0):**
- Đạt đủ 10 tiêu chí nghiệm thu MVP ở SRS mục 16.3 (mỗi tiêu chí có test hoặc kịch bản demo tương ứng).
- Cùng dữ liệu và cấu hình cho cùng kết quả (test determinism).
- Nhóm TC-FIN, TC-FEE và các TC còn lại thuộc P0 đạt.
- Đánh giá usability với các kịch bản trong `docs/ux/01` mục 16.4.

### Phase 4 – Kiểm soát tài chính (P1)

| Công việc | Tham chiếu |
| --- | --- |
| Approval Workflow (cấu hình theo ngưỡng/loại giao dịch), Approval Center | SRS mục 13, `docs/ux/07` SCR-APR |
| Period Closing: checklist, snapshot có version, mở lại kỳ có lý do và audit | SRS mục 13, `docs/ux/03` mục 17 |
| Tax Tracking: nghĩa vụ, lịch thanh toán (quản trị, không phải khai thuế) | SRS mục 10, Epic 7 |
| Assets, Liabilities, Equity cơ bản, khoản vay (gốc ≠ lãi) | SRS mục 11, Epic 8 |
| Budget, Budget vs Actual, Forecast cơ bản (tách rõ Actual/Forecast) | SRS mục 12, Epic 10 |
| Recurring Expenses hoàn chỉnh (Expected → Draft → Posted) | SRS mục 7 |
| Inventory & COGS mở rộng theo phạm vi P1 | SRS mục 9, Epic 6 |
| Multi-store comparison, Reconciliation (thủ công) | `docs/ux/03` mục 16 |

**Tiêu chí hoàn thành:** kỳ đã đóng không thể sửa âm thầm; điều chỉnh phải tham chiếu giao dịch gốc; nhóm TC-BUD, TC-TAX, TC-PER, TC-INVT đạt.

### Phase 5 – Import/Export, hoàn thiện và hardening

| Công việc | Tham chiếu |
| --- | --- |
| Import Excel (Revenue, Expense, danh mục, số dư đầu kỳ), báo lỗi theo dòng | SRS mục 15.1 |
| Export hoàn chỉnh: mở rộng bộ báo cáo, export lớn chạy bất đồng bộ | SRS mục 15.1 |
| Hoàn thiện Mobile web, accessibility (WCAG 2.2 AA) | `docs/ux/04`, `06` |
| Kiểm thử tải, tối ưu truy vấn báo cáo theo chỉ tiêu đã chốt (D6) | `docs/05` mục 4 |
| Rà soát bảo mật, phân quyền, nhật ký thao tác nhạy cảm | SRS mục 15.3 |
| Sao lưu/khôi phục thử, runbook vận hành, giám sát và cảnh báo | `docs/05` mục 7 |
| Tài liệu hướng dẫn người dùng, tài liệu vận hành | |

## 5. Ma trận phụ thuộc chính

```
Phase 0 ──► Phase 1 ──► Phase 2 ──► Phase 3 ──► Phase 4 ──► Phase 5
 nền tảng    cấu hình     lõi TC      báo cáo     kiểm soát    hoàn thiện
 + Money     + quyền      + Journal   + audit     + đóng kỳ    + hardening
```

- Journal, kỳ tài chính và audit (Phase 0–2) là điều kiện tiên quyết của báo cáo và đóng kỳ.
- Configuration engine (Phase 1) là điều kiện tiên quyết của mọi module có danh mục/chính sách.
- Có thể song song: frontend Design System với backend ở Phase 0–1; báo cáo với COGS/Fee ở Phase 3.

## 6. Backlog sprint đầu (gợi ý)

Dùng để khởi động ngay sau khi chốt các quyết định mở.

**Sprint 1**
1. Chốt D1–D9 và ghi ADR.
2. Khởi tạo repo, CI, môi trường dev bằng Docker Compose.
3. Khung backend: cấu trúc module, pipeline, ProblemDetails, logging.
4. Value object `Money`, Rounding Policy, test property-based đầu tiên.
5. Design tokens và 5 component đầu (Button, Input, FormField, Card, Badge).

**Sprint 2**
1. Xác thực và khung phân quyền theo scope.
2. Multi-tenant: global filter và test cô lập dữ liệu.
3. Application Shell (Sidebar, Topbar, Context Selector) theo `docs/ux/08`.
4. Storybook, Vitest, Playwright, a11y trong CI.
5. Bắt đầu Configuration engine (mô hình dữ liệu, version, `EffectiveFrom/To`).

## 7. Quản trị chất lượng

| Hạng mục | Quy định |
| --- | --- |
| Definition of Done (backend) | Có test domain và integration; không `float` trong tính tiền; scope/quyền/kỳ được kiểm tra; audit được ghi; không lỗi lint/type |
| Definition of Done (frontend) | Dùng token và component Design System; đủ trạng thái loading/empty/error/permission; a11y và responsive đã kiểm tra; có story |
| Review | Mọi truy vấn thô và mọi chỗ tính tiền cần review bắt buộc |
| Truy vết | Mỗi user story liên kết yêu cầu SRS và test case; cập nhật ma trận ở `docs/04` |
| Báo cáo tiến độ | Cuối mỗi sprint: đã xong, chưa xong, rủi ro, quyết định cần đưa ra |

## 8. Rủi ro của kế hoạch

| Rủi ro | Tác động | Giảm thiểu |
| --- | --- | --- |
| Quyết định kỹ thuật mở (D1–D9) chưa chốt | Phase 0 kéo dài | Chốt trong Sprint 1, ghi ADR |
| Thiếu chỉ tiêu hiệu năng/retention | Thiết kế lại báo cáo muộn | Bổ sung (D6) trước Phase 2 |
| Mục 34 "Non-negotiable Principles" của Business Rules chưa được đưa vào docs | Bỏ sót ràng buộc | Đọc và đối chiếu trước Phase 2 |
| Một số số liệu trong docs (đếm story/test) chưa kiểm lại | Kế hoạch dựa trên số sai | Kiểm lại backlog tổng hợp trước khi chia sprint |
| Tiêu chí nghiệm thu 16.3 yêu cầu cả vài khả năng gắn với module P1 (xử lý vay/góp vốn, nhiều Store/Branch, export) | Mốc P0 bị hiểu là chưa đạt | Phase 1–3 đã đưa phần tối thiểu vào; cần xác nhận mức tối thiểu chấp nhận được với chủ sản phẩm |
| Phạm vi MVP trượt (P1 lẫn vào P0) | Trễ mốc MVP | Bám bảng SRS mục 16.1; thay đổi cần quyết định ghi nhận |
| Đội nhỏ, phụ thuộc cá nhân | Nghẽn | Chia module rõ ràng, review chéo, tài liệu ADR |
| Phức tạp của phân bổ Payment nhiều-nhiều và các ca ngoại lệ | Lỗi số liệu công nợ | Ưu tiên test sớm cho INV liên quan; dữ liệu kiểm thử từ `docs/04` |

## 9. Việc cần quyết định ngay

1. Xác nhận quy mô đội và ngày bắt đầu để quy đổi sprint sang lịch.
2. Xác nhận các quyết định D1–D9.
3. Bổ sung chỉ tiêu phi chức năng (hiệu năng, tải, retention, sao lưu).
4. Cung cấp phần còn lại của Business Rules (từ mục 34 trở đi) để rà soát.
