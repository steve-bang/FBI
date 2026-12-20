# 16 — Screen Specification: Reporting & Analytics

> **Trạng thái: ĐỀ XUẤT — chờ duyệt.** Document E (cuối) của Screen-level Design Specification (đợt 4).
> **Phạm vi:** khung báo cáo dùng chung + SCR-RPT-001..007 (P0). SCR-RPT-008/009/010 (P1/P2) chỉ ghi chú ở Phụ lục A.
> **Kế thừa:** quy tắc chart/KPI/bộ lọc/URL/trạng thái của `ux/13` (Dashboard), mẫu list/detail/form của `ux/14`, aging và số dư của `ux/15`. Tài liệu này chỉ nêu phần **khác hoặc thêm**; "doc 13/14/15" trỏ về các file đó.
> Nguồn: `ux/07` §18, `ux/04` §11.5, `docs/01` §14 (FR-RPT-01..10, §14.4–14.6), `docs/02` (ReportMapping, ReportSnapshot, CashFlowClass), `docs/04` §14.1 (P&L mẫu, TC-RPT-01/02, TC-INVT-12/13/16/17), `docs/07`, `docs/08` (EC-X-03/08/10/11, EC-FIN-09, EC-PER).

---

## Phần I — Khung báo cáo dùng chung

### R-0. Lỗ hổng nguồn cần biết trước

`ux/07` §18 quy định: *"Mọi report phải sử dụng metric definitions từ Financial Reporting & Analytics Specification."* **Tài liệu đó chưa tồn tại** trong repo. Vì vậy mục R-2 dưới đây là **danh mục metric tạm** (dựa trên SRS §14.4–14.5 và Data Model) để các màn hình có định nghĩa thống nhất. Danh mục này **cần kế toán/chủ sản phẩm xác nhận** và nên tách thành tài liệu riêng sau khi duyệt (D-01).

### R-1. Giải phẫu chung (Common Analytics Requirements, `ux/07` §18; `ux/04` §11.5)

Mọi màn hình RPT-002..007 có cùng thứ tự: **Report Header → Global Filters → KPI Summary → Main Chart → Supporting Charts → Data Table → Drill-down → Export**.

```
┌ Breadcrumb: Báo cáo / Doanh thu ─────────────────────────────────────────┐
│ Title · mô tả cơ sở (VD "Theo ngày ghi nhận — kế toán dồn tích")         │
│ [Chọn báo cáo: Tabs/Select]                         [Làm mới][Xuất ▾]    │
├──────────────────────────────────────────────────────────────────────────┤
│ Filters: [Kỳ][Độ chi tiết][So sánh][Cơ sở*][Bộ lọc khác ▾]  Tính đến hh:mm│
│ Chip phạm vi: Acme / Tất cả cửa hàng · 01/12–19/12/2026 · so với 01–19/11 │
├──────────────────────────────────────────────────────────────────────────┤
│ KPI Summary (3–6 thẻ)                                                    │
│ Main chart                  │ Supporting chart(s)                        │
│ Data table (có tổng, sắp xếp, phân trang/ nhóm mở rộng)                  │
└──────────────────────────────────────────────────────────────────────────┘
```
\* Chỉ hiện khi áp dụng (R-4).

Tab "báo cáo con" (ví dụ Revenue Summary / by Category / by Channel…) dùng `Tabs` (`ux/12` A3); **mỗi tab là một URL** (`/reports/revenue/by-category`), có thể chia sẻ.

### R-2. Danh mục metric (tạm thời — cần xác nhận)

Mọi con số do Financial Calculation Engine tính; frontend không tính lại tổng. Mỗi metric có ID `M-xx` để tooltip/xuất file tham chiếu cùng một định nghĩa (CAL-007: công thức có version, hiển thị `formula_version` trong "Thông tin báo cáo").

| ID | Metric | Công thức | Cơ sở | Ghi chú |
|---|---|---|---|---|
| M-01 | Gross Revenue | Σ doanh thu trước giảm trừ | Accrual (Recognition Date) | |
| M-02 | Discounts | Σ giảm giá | Accrual | REV-008: tách riêng |
| M-03 | Returns | Σ hàng trả/hoàn (Sales Return, Refund) | Accrual | |
| M-04 | Adjustments | Σ Price Adjustment, Revenue Correction | Accrual | |
| M-05 | **Net Revenue** | M-01 − M-02 − M-03 − M-04 | Accrual | SRS §14.4 |
| M-06 | COGS | Giá vốn theo phương pháp tính (Inventory/Manual) | Accrual | Không hiển thị chính xác nếu chưa triển khai định giá (07) |
| M-07 | **Gross Profit** | M-05 − M-06 | Accrual | |
| M-08 | Gross Margin % | M-07 / M-05 × 100 | Accrual | **N/A** khi M-05 = 0 |
| M-09 | Operating Expenses | Σ chi phí hoạt động **không gồm** COGS, chi phí tài chính, thuế | Accrual | Không phải "Tổng chi phí": Tổng chi phí (doc 13 K2, doc 14) = M-06 + M-09 theo doc 13 D-02 |
| M-10 | **Operating Profit** | M-07 − M-09 | Accrual | |
| M-11 | Financial Income / Expense | Theo mapping | Accrual | P1 (Loan) |
| M-12 | Other Income / Expense | Theo mapping | Accrual | |
| M-13 | Profit Before Tax | M-10 + FinInc − FinExp + OtherInc − OtherExp | Accrual | |
| M-14 | Income Tax Expense | Ước tính hoặc đã ghi nhận theo cấu hình | Accrual | Không là số kê khai (SRS §14.5) |
| M-15 | **Net Profit** | M-13 − M-14 | Accrual | Lợi nhuận quản trị |
| M-16 | Contribution Margin | M-05 − Chi phí biến đổi | Accrual | P1; chi phí biến đổi theo Cost Behavior (không suy từ tên, CAL-009) |
| M-17 | Break-even Revenue | Chi phí cố định / CM Ratio | Accrual | P1; chỉ khi CM Ratio > 0 |
| M-20 | Cash Inflow / Outflow | Σ Payment/FinancialTransaction Posted theo hướng | **Cash** (Payment Date) | Không tạo cash cho giao dịch chưa thanh toán |
| M-21 | **Net Cash Flow** | M-20 vào − M-20 ra | Cash | |
| M-22 | Ending Cash | Opening Cash + M-21 | Cash | |
| M-23 | Book Balance | Opening + Posted Inflows − Posted Outflows | Thời điểm | FR-ACC-03 |
| M-30 | AR Outstanding / AP Outstanding | Gốc − Phân bổ hợp lệ − Điều chỉnh | Thời điểm (as of) | doc 15 F-7 |
| M-31 | Collected / Paid in period | Σ phân bổ có Payment Date trong kỳ | Cash | |
| M-32 | Aging bucket | Theo Due Date và ngày "Tính đến" | Thời điểm | |

Quy tắc chung của mọi metric:
1. **Mapping qua Report Configuration**, không hard-code tên danh mục (FR-RPT-08, CAL-009); một giao dịch chỉ vào **một** dòng (CAL-001/002).
2. **Reversal đảo đúng ảnh hưởng** (CAL-004); Adjustment chỉ ảnh hưởng phần điều chỉnh (CAL-005).
3. **Tính tất định**: cùng dữ liệu + cấu hình + kỳ → cùng kết quả (CAL-008, TC-INVT-17).
4. **Làm tròn** chỉ ở lớp hiển thị; tổng tính từ số chưa làm tròn, quy tắc làm tròn theo cấu hình (FIN-012/013, EC-X-03). Nếu hiển thị làm tròn khiến tổng dòng lệch tổng cột, ghi chú "Có thể lệch do làm tròn" **chỉ khi** quy tắc cấu hình cho phép; mặc định số hiển thị đủ chữ số tiền tệ để không lệch.
5. **Null ≠ 0**: dòng thiếu dữ liệu → "Chưa theo dõi" (not tracked) hoặc "Không khả dụng" (unavailable) kèm tooltip lý do; **không** hiển thị 0 (07 SCR-RPT-004). Phân biệt: *Chưa theo dõi* = module/cấu hình chưa bật; *Không khả dụng* = đã bật nhưng không tính được trong kỳ (ví dụ thiếu tỷ giá).
6. Mẫu số = 0 → "N/A" (kèm chú thích), không NaN/∞ (EC-X-08, SRS §14.4); thống nhất dùng **N/A** thay vì 0.

### R-3. Bộ lọc, kỳ, độ chi tiết, so sánh

| Điều khiển | Giá trị | Quy tắc |
|---|---|---|
| **Kỳ** (`DateRangePicker`) | Hôm nay, 7 ngày, Tháng này, Tháng trước, Quý này, Năm nay, Tùy chọn; cùng preset `ux/05` §18.3 | Tuần Thứ 2–CN; theo **múi giờ Business** (EC-X-04); mặc định Tháng này |
| **Độ chi tiết** (Time Granularity) | Year, Quarter, Month, Week, Day, Custom | Ràng buộc hợp lệ: không cho độ chi tiết tạo >366 điểm/cột (Day cho kỳ ≤366 ngày); mặc định theo độ dài kỳ như doc 13 §8.1.3. Quarter/Year theo **lịch tài chính của Business** nếu có cấu hình, không thì lịch thường (D-08) |
| **So sánh** | Kỳ trước, Cùng kỳ năm trước, Tùy chọn (Custom Comparison), Không | Nhãn nêu ngày cụ thể; kỳ so sánh **cùng độ dài**; Custom cho chọn khoảng bất kỳ |
| **Phạm vi** | Context Selector toàn cục (Business/All Stores/Store/Branch) | Không lặp ở bộ lọc (doc 13 D-04); chip luôn hiển thị |
| **Chiều phân tích** | Category, Channel, Customer, Vendor, Cost Behavior, Department, Project, Business Unit, Branch | Tùy báo cáo; `Combobox multiple` |
| **Cơ sở** (Basis) | Accrual / Cash | R-4 |

Quy tắc:
1. Mọi lựa chọn phản ánh trên **URL** (`from,to,gran,cmp,cmpFrom,cmpTo,basis,dims…`) để chia sẻ/refresh/quay lại từ drill-down; tham số sai → về mặc định + thông báo nhẹ (doc 13 V-04).
2. Đổi bộ lọc → tải lại toàn báo cáo trong **một snapshot** (`as_of`) để KPI, chart, bảng **cùng số** (CAL-003).
3. Chip bộ lọc đang áp + "Xóa tất cả"; mobile → bottom sheet.
4. Ghi nhớ lựa chọn gần nhất theo người dùng (độ chi tiết, cột hiển thị) bằng localStorage có `try/catch`; kỳ **không** ghi nhớ giữa phiên (tránh nhìn nhầm kỳ cũ).
5. Kỳ chưa đóng → chip "Tạm tính (kỳ đang mở)"; kỳ đã đóng → "Đã đóng kỳ — số liệu cố định" (R-9).

### R-4. Cơ sở (Accrual / Cash)

`ux/07` yêu cầu "Basis Selection when applicable"; SRS **FR-RPT-10 (Accrual View và Cash View trên cùng dữ liệu) là P1**. Đề xuất cho P0 (D-02):

| Báo cáo | Cơ sở cố định ở P0 | Nhãn |
|---|---|---|
| Revenue, Expense, Profitability (P&L) | **Accrual** (theo Recognition Date) | "Theo kế toán dồn tích" |
| Cash Flow, Account reports | **Cash** (theo Payment Date) | "Theo tiền thực thu/chi" — không gọi là doanh thu/lợi nhuận |
| AR/AP | Số dư tại thời điểm (as of) | "Tính đến dd/mm" |

Công tắc Accrual/Cash trong cùng báo cáo là **P1**: khi bật, đổi cả nhãn, định nghĩa và tập dữ liệu (không chỉ đổi nhãn/màu — `ux/04` §12.3), **không cộng trùng** (FR-RPT-10); Cash View của P&L **không** được gắn nhãn "P&L/Profit" (doc 13 §11.3).

### R-5. Drill-down (FR-RPT-09, FIN-021, CAL-006)

Chuỗi bắt buộc: **Báo cáo → Financial Journal → Source Transaction → Supporting Document**.

```
KPI/Chart/ô bảng  ──▶  danh sách bút toán (Financial Journal)  ──▶  Giao dịch nguồn (REV/EXP/PAY/…)  ──▶  Chứng từ
   (lọc đúng kỳ, dòng, bộ lọc)         (Σ = số đã bấm)                   (Detail screens doc 14/15)        (Attachment)
```

1. Mọi **ô số** trong báo cáo (kể cả tổng) là điểm drill-down; ô tổng mở danh sách **mọi** bút toán cấu thành, không chỉ trang hiện tại.
2. **Tổng bút toán ở bước 2 = số đã bấm** (hiển thị đối chiếu "Tổng: x — khớp báo cáo"); lệch → báo lỗi nhất quán (không im lặng), log (TC-RPT-02, TC-INVT-16).
3. Drill-down **mang theo** kỳ, phạm vi, bộ lọc, cơ sở, `as_of`; có breadcrumb "Báo cáo › Dòng X › Bút toán › Giao dịch"; "Quay lại" khôi phục đúng báo cáo (URL).
4. **Không sửa số liệu trên báo cáo** (EC-X-10, FIN-020): báo cáo chỉ đọc; muốn sửa → đi tới giao dịch nguồn rồi sửa/đảo theo quy tắc của doc 14/15. Không có ô nhập, không có "chỉnh" trên bảng.
5. Số tích lũy qua kỳ: bước 2 hiển thị cả kỳ so sánh khi bấm ô so sánh.
6. Quyền: người dùng chỉ thấy bút toán trong phạm vi quyền; nếu tổng báo cáo gồm dữ liệu ngoài quyền thì báo cáo **đã được lọc theo quyền từ đầu** (không có ô "một phần bị ẩn" gây suy đoán) — xem R-12.

**Financial Journal drill-down** là màn hình/ngăn chứa danh sách bút toán (ngày, bút toán, tài khoản/dòng báo cáo, Nợ/Có hoặc số tiền, giao dịch nguồn, trạng thái); chưa có Screen ID trong `ux/07` → D-03 (đề xuất panel bên phải `Drawer` rộng, có "Mở toàn trang").

### R-6. Mẫu bảng báo cáo

| Nội dung | Quy tắc |
|---|---|
| Cấu trúc | **Phẳng** (danh sách theo chiều) hoặc **phân cấp** (P&L, nhóm Category→Subcategory, Customer→Khoản): mở/đóng theo hàng với `aria-expanded`; "Mở/Đóng tất cả" |
| Hàng tổng | Luôn có, ở cuối **và** (với bảng dài) dính đầu; in đậm; tính từ server, không cộng ở client |
| Cột kỳ so sánh | Giá trị kỳ so sánh, **Chênh lệch tuyệt đối**, **% thay đổi** (nêu kỳ, "Mới" nếu gốc = 0, "—" nếu null) |
| Màu biến động | Theo "chiều tốt" từng metric (doc 13 §7.1); **kèm mũi tên/dấu +/−**, không chỉ màu; metric trung tính (AR, AP) dùng `neutral` |
| Số âm | Dấu − + màu `danger`; trong P&L chi phí hiển thị số dương ở dòng "trừ" với nhãn rõ (quy ước trình bày chốt ở D-04) |
| Căn chỉnh | Số căn phải, `tabular-nums`; nhãn trái; cột nhãn đầu **dính** khi cuộn ngang |
| Tiêu đề cột | Nêu đơn vị/cơ sở khi mơ hồ; cột có tooltip định nghĩa metric (M-xx) |
| Sắp xếp | Bảng phẳng sort được ở server; bảng phân cấp sort trong cùng cấp |
| Phân trang | Bảng chi tiết (Transaction Register) phân trang server-side 50/100/200; bảng tổng hợp ≤ 500 dòng không phân trang, vượt → yêu cầu lọc thêm |
| Cột tùy chọn | Chọn hiện/ẩn, lưu theo người dùng; cột bắt buộc không ẩn được |
| Dòng không khả dụng | "Chưa theo dõi"/"Không khả dụng" in nghiêng, tooltip lý do, **không** tính vào tổng **và** tổng nêu "Chưa gồm các dòng chưa theo dõi" (EC-FIN-09: Partial Management View) |
| In | Bố cục in riêng (xem R-8) |
| A11y | `<table>` thật, `caption`, `scope`, phân cấp có `aria-level`; không dùng bảng làm bố cục |

### R-7. Chart trong báo cáo

Tuân theo doc 13 §8.1 (cùng định nghĩa với bảng/KPI; không phụ thuộc màu; bảng dữ liệu thay thế; không animation đếm số; màu chart đã sửa ở `ux/09`; ≤366 điểm; tooltip nêu kỳ/giá trị/so sánh). Bổ sung:
1. **Cùng nguồn với bảng**: tổng series trong kỳ = hàng tổng bảng (AC-RPT-F03).
2. **Waterfall (Profit Bridge)**: các bước = dòng P&L; bước giảm/tăng dùng mũi tên + nhãn + màu; bước "chưa theo dõi" **vắng mặt** có chú thích, không vẽ cột 0.
3. **Composition**: tối đa 7 phần + "Khác"; nhãn có giá trị và %; ưu tiên thanh ngang hơn donut khi >5 phần (doc 13 chart C).
4. **Aging**: dải xếp chồng 5 bucket (doc 15 F-7).
5. Click phần tử chart → drill-down (R-5) hoặc lọc bảng bên dưới (xác định rõ theo từng chart).
6. Có nút "Xem dạng bảng" và tải ảnh PNG của chart (P1).

### R-8. Export (FR-RPT-07, FR-IMP-03)

Ưu tiên nguồn: FR-RPT-07 "Excel và PDF" gắn **P0/P1**; FR-IMP-03 (Export Excel và PDF, kiểm soát quyền xuất) là **P1**. Đề xuất (D-05): **P0 = Excel (.xlsx) và CSV của bảng; P1 = PDF định dạng, kèm chart**.

| Quy tắc | Nội dung |
|---|---|
| Quyền | `report.export` riêng, kiểm ở server; người không có quyền không thấy nút (không chỉ disable); ghi **audit** (ai, báo cáo, tham số, thời điểm, số dòng) |
| Nội dung | **Đúng trạng thái đang xem**: kỳ, so sánh, phạm vi, bộ lọc, cơ sở; toàn bộ dòng của bộ lọc (không chỉ trang hiện tại) |
| Metadata trong file | Tên báo cáo, phạm vi (Business/Store), kỳ và kỳ so sánh, cơ sở, `as_of`, người xuất, `formula_version`, trạng thái kỳ (Tạm tính/Đã đóng), tiền tệ, nhãn "Số liệu quản trị — không phải báo cáo thuế/kê khai" (SRS §14.5; 07 SCR-RPT-008) |
| Định dạng số | **Giá trị số thật** (không chuỗi đã định dạng) với định dạng ô theo locale; Excel không làm mất độ chính xác (số lớn/thập phân; dùng kiểu số/chuỗi decimal theo kỹ thuật chọn) |
| Công thức | Giá trị tĩnh; không xuất công thức Excel tham chiếu hệ thống; cột %, chênh lệch là giá trị (hoặc công thức cục bộ ghi rõ) |
| Phân cấp | Giữ cấp (thụt lề/cột cấp) và dòng tổng |
| Dòng không khả dụng | Ghi "Chưa theo dõi"/"Không khả dụng" bằng chữ, không để 0 |
| Kích thước | ≤10.000 dòng: tải ngay; lớn hơn: **tạo nền** + thông báo khi xong (Notifications Center), liên kết tải có thời hạn (D-09) |
| Báo cáo kỳ đã đóng | Xuất từ **ReportSnapshot** (R-9) |
| Tên file | `{Business}_{Báo-cáo}_{from}_{to}_{basis}.xlsx` — chỉ chữ, số, `-`, `_`, `.` (khớp quy tắc đặt tên file chung) |
| Trạng thái | Nút "Xuất ▾" → loại file → toast "Đang chuẩn bị" → tải; lỗi có "Thử lại"; không chặn giao diện |
| Phím tắt/A11y | Nút có nhãn, trạng thái đọc qua `aria-live` |

### R-9. Kỳ, snapshot và cấu hình

1. **Kỳ đã đóng**: dùng `ReportSnapshot` (ReportType, PeriodId, Parameters, Data, ConfigVersions); **không tự đổi** khi cấu hình/mapping/công thức đổi sau đó (PER-006/008, CAL-010, EC-PER-05, TC-INVT-15). Chip "Đã đóng kỳ" + ngày đóng + người đóng.
2. **Kỳ đang mở**: tính trực tiếp, chip "Tạm tính"; có thể đổi khi có giao dịch mới; hiển thị `as_of`.
3. **Kỳ mở lại sau điều chỉnh**: hiển thị "Đã mở lại ngày …; số liệu có thể khác snapshot cũ" và cho xem **so sánh snapshot cũ vs hiện tại** (P1, D-08); sau điều chỉnh phải đóng lại (EC-PER-04).
4. **Khoảng kỳ phủ nhiều kỳ** (đóng + mở): hiển thị **hỗn hợp** với chú thích từng phần; không trình bày như số cố định.
5. Báo cáo ghi `config_versions` đã áp dụng (ReportMapping version) trong "Thông tin báo cáo" (nút `i`).
6. Giao dịch nhập sau ngày đóng, Adjustment: xuất hiện ở **kỳ mở** (EC-REV-11), báo cáo kỳ cũ không đổi; có thể hiển thị ghi chú "n điều chỉnh ghi ở kỳ sau liên quan kỳ này" (P1).

### R-10. Trạng thái UI

Dùng doc 13 §13 và doc 14 P-7; bổ sung cho báo cáo:

| Trạng thái | Hiển thị |
|---|---|
| Loading | Skeleton từng vùng (KPI/chart/bảng); giữ số cũ mờ khi đổi bộ lọc (**xóa số cũ khi đổi Context**) |
| Empty | "Chưa có dữ liệu cho kỳ/phạm vi này" + gợi ý (đổi kỳ / tạo giao dịch); KPI "—" |
| Partial data | Banner vàng nêu rõ phần thiếu (ví dụ "Chưa gồm khoản vay — chưa theo dõi", "Có n giao dịch Draft chưa tính", kỳ chưa đóng) |
| Partial error | Chỉ vùng lỗi báo lỗi + "Thử lại"; nếu KPI lệch tổng bảng → cờ lỗi nhất quán, **không** hiển thị cả hai con số như đúng |
| Too large | "Kết quả quá lớn (>X dòng) — thu hẹp bộ lọc hoặc xuất file" |
| Generating | Báo cáo nặng: trạng thái "Đang tính…" có thể rời trang; thông báo khi xong (P1) |
| Permission denied | 403 cả trang; vùng không có quyền → **ẩn** (không hiển thị số/placeholder) |
| Stale | `as_of` > ngưỡng (doc 13 D-11) → nhãn vàng + "Làm mới" |
| Offline | Giữ dữ liệu cũ + banner + vô hiệu Export |

### R-11. Responsive và Mobile Web

SRS §15.2: Mobile Web xem "báo cáo chính"; **báo cáo chuyên sâu ưu tiên màn hình lớn**.

| Thành phần | Desktop ≥1280 | Tablet | Mobile <768 |
|---|---|---|---|
| Filters | Inline | Inline gọn | Bottom sheet "Bộ lọc (n)" |
| KPI | 3–6 thẻ 1 hàng | 2–3 cột | 1–2 cột, vuốt ngang |
| Chart | Lưới 2 cột | 1 cột | 1 cột; chỉ chart chính, còn lại sau "Xem thêm" |
| Bảng | Đủ cột, cột nhãn dính | Cuộn ngang | **Card list** cho bảng phẳng; bảng phân cấp (P&L) → danh sách dòng có thể mở, hiển thị Nhãn + Kỳ này + % thay đổi |
| Export | Đủ | Đủ | Ẩn hoặc chỉ gửi qua email (D-09) |
| Báo cáo chuyên sâu (Break-even, Account Register lớn) | Đầy đủ | Đầy đủ | "Xem trên màn hình lớn hơn" + tóm tắt |
| Chạm | — | ≥44px | ≥44px |

### R-12. Quyền

| Vai trò | Truy cập báo cáo | Phạm vi dữ liệu | Export |
|---|---|---|---|
| Business Owner/Admin, Finance Manager | Tất cả P0 | Theo Context | ✔ |
| Accountant/Bookkeeper | Revenue, Expense, Cash Flow, AR/AP, Account (đề xuất); P&L theo cấu hình | Theo Context | Theo quyền |
| Department Manager | Revenue/Expense trong phòng ban | Phạm vi phòng ban | ✘ |
| Branch Manager | Báo cáo của chi nhánh | Chi nhánh | Theo quyền |
| Viewer | Theo cấp quyền | Theo cấp | ✘ |

Quy tắc: server lọc dữ liệu **trước khi tổng hợp** (không để người dùng suy ra số ngoài quyền bằng hiệu của hai tổng); quyền chi tiết theo permission key chờ D-12 (doc 15). Số tài khoản/dữ liệu nhạy cảm áp quy tắc che như doc 15. Truy cập URL trực tiếp = kiểm quyền như điều hướng.

### R-13. Dữ liệu, hiệu năng và nhất quán

1. API báo cáo trả **một snapshot** `{as_of, period, compare, basis, formula_version, config_versions, kpis, series, rows, totals, warnings[], errors[]}`; tiền là chuỗi decimal; `null` kèm `status/reason`.
2. Cache theo (business, scope, filters, basis) ≤60s cho kỳ mở; kỳ đóng đọc từ snapshot (không hết hạn).
3. Mục tiêu hiệu năng (đề xuất, chờ NFR): P95 <3s cho báo cáo tổng hợp một tháng của Business ≤1 triệu giao dịch; báo cáo nặng chạy nền.
4. **Đối chiếu bắt buộc**: Overview (doc 13) ↔ báo cáo ↔ danh sách (doc 14/15) cho cùng bộ lọc và `as_of` (AC-RPT-F04).
5. Báo cáo là **chỉ đọc**; không có endpoint ghi dữ liệu từ màn hình báo cáo (EC-X-10).
6. Tiền tệ: P0 đơn tiền tệ; **không cộng nhiều tiền tệ** (07 SCR-RPT-007): khi có nhiều tiền tệ → tách theo từng tiền tệ, không tổng gộp, cho tới khi có quy tắc quy đổi (P1).

### R-14. Acceptance criteria — Khung chung

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RPT-F01 | Mọi báo cáo P0 có đủ: Header, Kỳ, Độ chi tiết, So sánh, Phạm vi, Export, KPI, Chart, Bảng, Drill-down | 07 §18 |
| AC-RPT-F02 | Chuyển Year/Quarter/Month/Week/Day/Custom cho số liệu đúng; kỳ tuần Thứ 2–CN theo múi giờ Business; giao dịch 23:59 ngày cuối kỳ vào đúng kỳ | EC-X-04 |
| AC-RPT-F03 | Tổng chi tiết (series, bảng, drill-down) = tổng báo cáo (không lệch làm tròn) | CAL-003, TC-INVT-16 |
| AC-RPT-F04 | Cùng bộ lọc và `as_of`: Overview = báo cáo = danh sách | doc 13 AC-OV-03 |
| AC-RPT-F05 | Mọi ô số drill-down tới Financial Journal → Source → Document; Σ bút toán = số đã bấm | TC-RPT-02, FR-RPT-09 |
| AC-RPT-F06 | Không có thao tác sửa số liệu trên báo cáo | EC-X-10, FIN-020 |
| AC-RPT-F07 | Một giao dịch chỉ xuất hiện một lần trong cùng báo cáo; hai mapping trùng không cộng đôi | CAL-002, TC-INVT-12 |
| AC-RPT-F08 | Chạy lại cùng tham số cho cùng kết quả; báo cáo tái tạo được từ nguồn | TC-INVT-13, TC-INVT-17 |
| AC-RPT-F09 | Đổi cấu hình/mapping sau khi đóng kỳ: báo cáo kỳ đã đóng không đổi; kỳ mở đổi theo cấu hình mới | TC-INVT-15, EC-PER-05 |
| AC-RPT-F10 | Dòng thiếu dữ liệu hiển thị "Chưa theo dõi/Không khả dụng", không phải 0; tổng nêu rõ phần chưa gồm | 07 SCR-RPT-004, EC-FIN-09 |
| AC-RPT-F11 | Mẫu số 0 → N/A, không NaN/lỗi | EC-X-08 |
| AC-RPT-F12 | Reversal đảo đúng ảnh hưởng ở báo cáo; Adjustment chỉ ảnh hưởng phần điều chỉnh | CAL-004/005 |
| AC-RPT-F13 | Kỳ so sánh nêu ngày cụ thể; % với gốc 0 → "Mới/—"; màu theo chiều tốt kèm dấu/mũi tên | doc 13 AC-OV-07 |
| AC-RPT-F14 | Export đúng trạng thái đang xem, đủ dòng, có metadata, số là giá trị số; ghi audit; cần quyền | R-8 |
| AC-RPT-F15 | Kỳ đã đóng: xuất/hiển thị từ snapshot; chip trạng thái; kỳ mở "Tạm tính" | R-9 |
| AC-RPT-F16 | URL chứa đủ trạng thái; quay lại từ drill-down khôi phục đúng báo cáo | R-3 |
| AC-RPT-F17 | Người dùng chỉ thấy dữ liệu trong phạm vi quyền; không suy ra số ngoài quyền | R-12, EC-X |
| AC-RPT-F18 | Số ≥10^12 và phần thập phân không mất chính xác ở màn hình và trong file export | EC-X-11 |
| AC-RPT-F19 | Bàn phím + trình đọc màn hình: bảng có caption/scope; chart có bảng thay thế; phân cấp dùng `aria-expanded` | `ux/09` |
| AC-RPT-F20 | Mobile 375px không cuộn ngang trang; bảng phân cấp dùng danh sách mở được; báo cáo chuyên sâu có tóm tắt | R-11 |

---

## Phần II — Từng màn hình

> Mỗi màn hình kế thừa toàn bộ Phần I; chỉ nêu báo cáo con, KPI, chart, bảng, quy tắc riêng và AC. Mục 1–4 (mục đích, đối tượng, vào/ra) tóm tắt; các mục 13–20 của template được thay bằng Phần I (trạng thái R-10, quyền R-12, responsive R-11, dữ liệu R-13).

### SCR-RPT-001 — Reports Overview (P0, Dashboard)

**Mục đích.** Cổng vào mọi báo cáo; tìm nhanh báo cáo cần xem.

**Bố cục.** Header ("Báo cáo") + ô tìm kiếm báo cáo (`SearchInput`) → **Yêu thích** → **Xem gần đây** → các nhóm **Report Cards** theo 07: Financial Performance, Revenue & Expense, Profitability, Cash Flow, Receivables & Payables, Financial Accounts, Budget Performance (P1).

| Thành phần | Quy tắc |
|---|---|
| Report Card | Tên, mô tả 1 dòng, cơ sở (Dồn tích/Tiền/Thời điểm), icon (`ux/10`), nhãn P1 "Sắp có" nếu chưa bật; **không** hiển thị số liệu (tránh trùng Overview doc 13) — có thể có 1 chỉ số mini của kỳ hiện tại ở P1 |
| Yêu thích | Ghim/bỏ ghim theo người dùng; tối đa 12; lưu **server-side** theo user (để theo thiết bị) hoặc localStorage (D-10) |
| Xem gần đây | 8 mục gần nhất (tên báo cáo + bộ lọc chính); bấm mở lại với đúng tham số; xóa được |
| Quick links | Các báo cáo thường dùng: P&L tháng này, Dòng tiền tháng này, Công nợ quá hạn, Chi phí theo danh mục |
| Quyền | Chỉ hiện báo cáo người dùng có quyền; nhóm không có báo cáo nào → ẩn nhóm |
| Empty | Chưa có yêu thích/gần đây → ẩn khối, không hiện khung rỗng |

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RPT-O01 | Hiển thị đủ nhóm 07 theo quyền; báo cáo P1 đánh dấu "Sắp có" và không điều hướng lỗi | 07 §18 |
| AC-RPT-O02 | Ghim/bỏ ghim yêu thích hoạt động và giữ qua phiên; giới hạn 12 có thông báo | |
| AC-RPT-O03 | "Xem gần đây" mở lại báo cáo với đúng bộ lọc (URL) | R-3 |
| AC-RPT-O04 | Báo cáo ngoài quyền không hiển thị và không truy cập được bằng URL | R-12 |
| AC-RPT-O05 | Bàn phím: thẻ báo cáo là link; nút ghim có nhãn "Ghim {tên báo cáo}" | `ux/09` |

---

### SCR-RPT-002 — Revenue Reports (P0, Analytics)

**Báo cáo con (Tabs):** Revenue Summary; by Category; by Channel; by Branch; by Customer; Revenue Trend; Collection Analysis. (Mức P0 đề xuất: Summary, Category, Channel, Branch, Trend, Collection; **by Customer** phụ thuộc dữ liệu khách hàng — P0 nếu có Customer, D-07.)

**Cơ sở:** Accrual (Recognition Date) — nhãn rõ. **Tách Revenue Recognition khỏi Collection** (07): hai nhóm KPI/cột riêng.

**KPI:** Gross Revenue (M-01), Discounts (M-02), Returns (M-03), **Net Revenue** (M-05), Collected (M-31, *trong kỳ*), Outstanding (M-30, *tại cuối kỳ*). Mỗi KPI nêu rõ "trong kỳ" hay "tại thời điểm".

**Chart (07):** Revenue Trend (cột theo độ chi tiết + đường kỳ so sánh); Revenue Composition (theo Category, top 7 + Khác); Revenue by Channel; Revenue Comparison (kỳ này vs kỳ so sánh theo Category/Channel).

**Bảng (07):** Period | Gross | Discounts | Returns | Net | Collected | Outstanding (+ cột so sánh). Với tab by Category/Channel/Branch/Customer: cột đầu là chiều tương ứng, giữ các cột số, hàng tổng. Revenue Type (Financial Income/Other Income) **không** gộp vào doanh thu hoạt động (REV-010) — dòng/nhóm riêng hoặc lọc.

**Quy tắc riêng.**
1. Revenue theo Channel là **phân loại**, không suy ra đã thu (07 SCR-REV-005); cột Collected hiển thị từ Payment thật.
2. Customer = "Không gắn khách" là một dòng riêng, không bị bỏ.
3. Doanh thu qua sàn chưa đối soát (FR-REV-12) → ghi chú/cờ, **phí sàn ghi riêng, không giảm Gross** (BR-014).
4. Đặt cọc (Customer Advance) **không** có trong Revenue; hiển thị ở Collection Analysis như nghĩa vụ khách hàng (REV-009).

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RPT-R01 | Gross, Discounts, Returns, Net hiển thị riêng; Net = Gross − Discounts − Returns − Adjustments | TC-REV-04 |
| AC-RPT-R02 | Bán 10tr thu 6tr: Net 10tr, Collected 6tr, Outstanding 4tr; các lần thu sau không đổi Net | TC-REV-02/03, AC-REL-07 |
| AC-RPT-R03 | Doanh thu 3 kênh 20/10/30tr: Tổng 60tr; báo cáo tách theo Channel; không tạo Business riêng | TC-REV-09, EC-REV-09 |
| AC-RPT-R04 | Tổng theo Category = Tổng theo Channel = Tổng theo Branch = Net Revenue cùng kỳ | CAL-003 |
| AC-RPT-R05 | Reversal giao dịch đã Posted: Net giảm đúng; kỳ khác nhau tuân R-9 | TC-REV-10 |
| AC-RPT-R06 | Financial Income không gộp vào Net Revenue hoạt động | TC-REV-13 |
| AC-RPT-R07 | KPI "Collected" và "Outstanding" ghi rõ cơ sở thời gian; khớp doc 15 summary | doc 15 D-06 |
| AC-RPT-R08 | Drill-down từ ô Net của Category → bút toán → Revenue nguồn | TC-RPT-02 |

**Liên quan:** REV-001..010, FR-REV-12, FR-RPT-03/05/07/09, BR-014.

---

### SCR-RPT-003 — Expense Reports (P0, Analytics)

**Báo cáo con:** Expense Summary; by Category; by Vendor; by Branch; by Cost Behavior; Recurring Expense Analysis (P1 vì Schedule P1).

**Cơ sở:** Accrual (Recognition Date). **Phạm vi:** "Total Expense" dùng **cùng định nghĩa** với doc 13 K2 và doc 14 SCR-EXP-001 (doc 13 D-02: COGS + OpEx = M-06 + M-09; với P&L mẫu `docs/04` = 80tr + 45tr = 125tr) — chốt chung, **phải khớp cả ba nơi**; báo cáo cũng hiển thị riêng OpEx (M-09) để không nhầm với P&L.

**KPI:** Total Expense, Fixed, Variable, Semi-variable, **Khác/Chưa phân loại** (OneTime, Unclassified — doc 14 D-15), Cost-to-Revenue Ratio (P1; N/A khi Net Revenue = 0), Paid / Outstanding Payables (M-31, M-30).

**Chart (07):** Expense Trend; Expense Composition; **Fixed vs Variable** (cột chồng theo kỳ, 5 giá trị Cost Behavior với Khác gộp nhóm); Expense by Branch.

**Bảng (07):** Category | Fixed | Variable | Semi-variable | (Khác) | Total | Change vs Previous Period (tuyệt đối và %).

**Quy tắc riêng.**
1. **Cost Behavior lấy từ dữ liệu giao dịch**, không suy từ tên Category (EXP-007, CAL-009; TC-EXP-13).
2. Chi phí phân bổ nhiều đơn vị: **tổng phân bổ = tổng gốc**, không nhân đôi khi xem theo Branch (TC-EXP-10, EC-EXP-07); phần chưa phân bổ hiển thị "Chưa phân bổ" (TC-EXP-11).
3. Chi phí trả trước: hiển thị theo kỳ phân bổ, không theo ngày trả (EXP-009, P1).
4. Mua tài sản **không** nằm trong chi phí kỳ (FR-EXP-10).
5. Giao dịch **không chứng từ** (Document Missing): chỉ số phụ "Chi phí chưa có chứng từ" kèm link lọc; **không** kết luận hợp lệ về thuế.
6. Change vs Previous: biến động chi phí tăng → màu "không tốt" nhưng kèm tỷ lệ so với doanh thu để tránh hiểu sai (doc 13 §7.1).

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RPT-E01 | Bảng Category: Fixed + Variable + Semi + Khác = Total cho mỗi dòng và tổng | CAL-003 |
| AC-RPT-E02 | Danh mục tên "Rent" nhưng Cost Behavior = Variable → báo cáo xếp Variable | TC-EXP-13 |
| AC-RPT-E03 | Marketing 10tr phân bổ 60/40: A 6tr, B 4tr, tổng 10tr khi xem theo Branch | TC-EXP-10 |
| AC-RPT-E04 | Phân bổ 60% + 30%: 1tr hiển thị "Chưa phân bổ", không biến mất | TC-EXP-11 |
| AC-RPT-E05 | Điện (cố định 0,5tr + sử dụng 2tr): tổng 2,5tr, Semi-variable; chỉ tách khi người dùng nhập tách | TC-EXP-07, EC-EXP-13 |
| AC-RPT-E06 | Chi phí chưa thanh toán vẫn nằm trong Total Expense; thanh toán Payable không tăng Total | TC-EXP-02/03 |
| AC-RPT-E07 | Total Expense khớp Overview (K2) và danh sách SCR-EXP-001 cùng bộ lọc | doc 13/14 |
| AC-RPT-E08 | Hoàn chi phí hiển thị là Refund/Adjustment, không là doanh thu | TC-EXP-15 |
| AC-RPT-E09 | Chi phí mua thiết bị 60tr không nằm trong Total Expense kỳ | FR-EXP-10, TC-EXP-14 |

**Liên quan:** EXP-001..015, FR-EXP-02/07/08/10, CAL-001/009, FR-RPT-03.

---

### SCR-RPT-004 — Profitability Reports (P0, Analytics)

**Báo cáo con:** Profit & Loss (P0); Gross Profit (P0); Contribution Margin, Break-even Analysis (**P1** theo FR-RPT-04, dù màn hình P0 — D-06); Profit by Branch / Channel / Product-Service (P1, FR-DSH 14.3; Product cần dữ liệu RevenueItem).

**Cơ sở:** Accrual. Nhãn: "Lợi nhuận quản trị — không phải số liệu kê khai thuế".

**KPI:** Net Revenue, Gross Profit (+ Margin %), Operating Profit (+ Margin %), Net Profit (+ Margin %). Margin % = N/A khi Net Revenue = 0.

**P&L (13 dòng của 07, theo thứ tự cố định):**

| # | Dòng | Metric | Nguồn/Trạng thái dữ liệu |
|---|---|---|---|
| 1 | Gross Revenue | M-01 | Revenue |
| 2 | Discounts | M-02 | Revenue |
| 3 | Returns | M-03 | Revenue Adjustment |
| 4 | **Net Revenue** | M-05 | = 1 − 2 − 3 − Adjustments |
| 5 | COGS | M-06 | Inventory/Manual; "Chưa theo dõi" nếu chưa có |
| 6 | **Gross Profit** | M-07 | = 4 − 5 |
| 7 | Operating Expenses | M-09 | chi tiết theo nhóm (Personnel, Rent, Marketing, Other…) mở rộng được |
| 8 | **Operating Profit** | M-10 | = 6 − 7 |
| 9 | Financial Income/Expense | M-11 | Loan P1 → "Chưa theo dõi" nếu chưa bật |
| 10 | Other Income/Expense | M-12 | Theo mapping |
| 11 | **Profit Before Tax** | M-13 | |
| 12 | Income Tax Expense | M-14 | Tax P1 → "Chưa theo dõi"; ước tính hoặc đã ghi nhận theo cấu hình |
| 13 | **Net Profit** | M-15 | Nếu dòng 12 chưa theo dõi → hiển thị "Net Profit (chưa gồm thuế)" **hoặc** "Không khả dụng" — D-04 |

Quy tắc trình bày:
- Dòng tổng phụ (4, 6, 8, 11, 13) in đậm, có đường kẻ; dòng 7 mở rộng thành các nhóm OpEx theo Report Configuration.
- Quy ước dấu (D-04, đề xuất): chi phí và giảm trừ hiển thị **số dương trong ngoặc** hoặc có nhãn "(−)"; tổng phụ tính đúng; cùng một quy ước cho UI và export; số âm thật (lỗ) dùng dấu − và màu `danger`.
- Dòng chưa đủ dữ liệu: "Chưa theo dõi"/"Không khả dụng", **không là 0**; dòng tổng phụ phụ thuộc dòng đó hiển thị kèm chú thích "Chưa gồm …" (Partial Management View, EC-FIN-09).
- Cột: Kỳ này | Kỳ so sánh | Chênh lệch | % | **% trên Net Revenue** (tùy chọn).
- Mỗi dòng drill-down (R-5).

**Chart (07):** P&L Trend (Net Revenue, Gross Profit, Operating Profit, Net Profit theo thời gian); **Waterfall Profit Bridge** (Gross Revenue → … → Net Profit hoặc kỳ trước → kỳ này); Gross Margin Trend; Contribution Margin Trend (P1); Profit by Branch (P1).

**Break-even (P1):** chỉ hiển thị khi **Contribution Margin Ratio > 0**; ngược lại "Chưa có điểm hòa vốn khả thi" (SRS §14.4); công thức và giả định (chi phí cố định theo Cost Behavior) hiển thị kèm; không dự báo — là phép tính từ dữ liệu kỳ đã chọn.

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RPT-P01 | Dữ liệu mẫu `docs/04` §14.1: Net Revenue 195tr, GP 115tr, Operating Profit 70tr, PBT 69tr, Net Profit 59tr khớp từng dòng | TC-RPT-01 |
| AC-RPT-P02 | Operating Profit = 115 − (20+10+8+7) = 70tr; OpEx mở rộng thành bốn nhóm cộng đủ 45tr | TC-RPT-01 |
| AC-RPT-P03 | Dòng không đủ dữ liệu hiển thị Chưa theo dõi/Không khả dụng, không là 0; tổng phụ có chú thích | 07 SCR-RPT-004, EC-FIN-09 |
| AC-RPT-P04 | Net Revenue = 0 → mọi Margin % là N/A | SRS §14.4, EC-X-08 |
| AC-RPT-P05 | Break-even chỉ hiện khi CM Ratio > 0; = 0 hoặc âm → thông báo chưa khả thi | SRS §14.4 |
| AC-RPT-P06 | Nhận khoản vay: Cash tăng nhưng Revenue và Profit không đổi; trả gốc không là Expense, lãi là Financial Expense | EC-FIN-01/02 (P1) |
| AC-RPT-P07 | Mua tài sản không làm Operating Expenses tăng toàn bộ giá mua; góp/rút vốn không vào Revenue/OpEx | EC-FIN-04/05 (P1) |
| AC-RPT-P08 | Chạy P&L kỳ đã đóng sau khi đổi mapping: số không đổi | TC-INVT-15 |
| AC-RPT-P09 | Waterfall cộng khớp từ dòng đầu tới Net Profit; bước không có dữ liệu không vẽ cột 0 | R-7 |
| AC-RPT-P10 | Tổng các nhóm OpEx = dòng OpEx; một khoản chi chỉ nằm một nhóm | CAL-001/002 |
| AC-RPT-P11 | Drill-down Net Revenue → Journal → Source → Document | TC-RPT-02 |

**Liên quan:** CAL-001..010, FR-RPT-01/03/04/08, SRS §14.4–14.5, EC-FIN-09.

---

### SCR-RPT-005 — Cash Flow Reports (P0, Analytics)

**Báo cáo con:** Cash Flow Summary; Cash Inflow; Cash Outflow; Net Cash Flow; Cash Flow by Category; Cash Flow by Account; **Cash Forecast (P1)** (phân biệt Actual/Committed/Estimated, không trộn lịch sử).

**Cơ sở:** **Cash** (Payment Date). "Không tạo cash movement cho giao dịch chưa thanh toán" (07). Nhãn: "Theo tiền thực thu/chi".

**KPI:** Opening Cash, Cash Inflow, Cash Outflow, **Net Cash Flow**, Ending Cash (M-22); Operating Cash Flow (P0), Investing/Financing (khi có dữ liệu).

**Phân loại dòng tiền (FR-RPT-02):** Operating, Investing, Financing theo **CashFlowClass gán qua cấu hình theo TransactionType** (không theo tên). Operating có ở P0; Investing/Financing phụ thuộc Asset/Loan/Equity (P1) → "Chưa theo dõi" nếu chưa có (D-05).

**Chart (07):** Cash Inflow/Outflow Trend (cột vào/ra); Net Cash Flow Trend; Cash Movement by Account; Cash Balance Trend (đường Ending Cash).

**Bảng (07):** Date (theo độ chi tiết) | Opening Balance | Cash Inflow | Cash Outflow | Net Cash Flow | Closing Balance (+ nhóm mở rộng theo Category/Account).

**Quy tắc riêng.**
1. **Đẳng thức bắt buộc:** Closing = Opening + Net; Closing dòng n = Opening dòng n+1; Σ Net các dòng = Ending − Opening kỳ (hiển thị đối chiếu trong "Thông tin báo cáo").
2. **Chuyển tiền nội bộ**: không là dòng thu/chi hợp nhất (Transfer = 0 ở cấp Business, EC-CASH-01); ở "by Account" hiển thị riêng dòng Chuyển nội bộ; phí chuyển là chi phí thật (Outflow) (EC-CASH-02). Có công tắc "Hiện chuyển nội bộ" (mặc định tắt ở cấp hợp nhất; D-11).
3. **Chuyển giữa hai Store cùng Business**: báo cáo hợp nhất không cộng trùng (EC-CASH-09).
4. Giao dịch Draft/chưa Posted không vào dòng tiền; thu một phần chỉ tính phần đã thu (TC-REV-02).
5. Đặt cọc là **Cash Inflow** nhưng không phải Revenue (TC-REV-07) — hiển thị nhóm "Đặt cọc/ứng trước" để người xem không nhầm.
6. Thu thừa/Unapplied Credit: là Cash Inflow; không là Revenue.
7. Opening Balance của kỳ = Ending của kỳ trước; số dư đầu kỳ nhập ban đầu không phải Revenue (EC-CASH-05).
8. Tài khoản khác tiền tệ: tách, không cộng gộp (R-13.6).
9. Số dư âm: nhãn Thấu chi, `danger`.

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RPT-C01 | Closing = Opening + Inflow − Outflow mỗi dòng; Closing(n) = Opening(n+1); Σ Net = Ending − Opening | SRS §14.5 |
| AC-RPT-C02 | Revenue 10tr thu 6tr: Cash Inflow chỉ 6tr; Revenue không phụ thuộc | TC-REV-02, AC-REL-07 |
| AC-RPT-C03 | Chi phí chưa thanh toán không có Outflow | TC-EXP-02 |
| AC-RPT-C04 | Chuyển Bank → Cash 10tr: Cash Inflow/Outflow hợp nhất không đổi; by Account: Bank −10tr, Cash +10tr | TC-CASH-01, EC-CASH-01 |
| AC-RPT-C05 | Chuyển 10tr phí 10k: Outflow hợp nhất = 10k (phí) | TC-CASH-02 |
| AC-RPT-C06 | Đặt cọc 5tr: Inflow +5tr, nhóm "Đặt cọc", không vào Revenue | TC-REV-07 |
| AC-RPT-C07 | Hủy Payment đã phân bổ: dòng tiền đảo đúng; công nợ khôi phục | TC-CASH-10 |
| AC-RPT-C08 | Ending Cash khớp tổng Book balance của Account Reports và K4 Overview | doc 13 AC, docs/09 (143tr) |
| AC-RPT-C09 | Phân loại Operating/Investing/Financing theo CashFlowClass cấu hình, không theo tên | FR-RPT-02 |
| AC-RPT-C10 | Dataset docs/09: Operating Cash Flow +3tr, Cash cuối kỳ 143tr | docs/09 |
| AC-RPT-C11 | Forecast (P1) tách Actual/Committed/Estimated, không trộn vào số lịch sử | FR-BUD-05 |

**Liên quan:** CASH-S01..S05, PAY-010..013, FR-ACC-03, FR-RPT-02, TC-CASH-*.

---

### SCR-RPT-006 — Receivables & Payables Reports (P0, Analytics)

**Báo cáo con:** AR Summary; **AR Aging**; Collection Analysis; AP Summary; **AP Aging**; Payment Planning (P1, FR-AP-03). (Dùng lại định nghĩa aging và biên ngày của doc 15 F-2, F-7.)

**Cơ sở:** Thời điểm (as of) cho số dư/aging; "trong kỳ" cho Collected/Paid. Có điều khiển **"Tính đến"** (mặc định hôm nay) thay cho khoảng ngày ở tab aging; tab Collection/Payment Trend dùng khoảng ngày.

**KPI:** AR/AP Outstanding, Quá hạn (số tiền, %), Collected/Paid in period, **DSO/DPO (P1, chỉ khi có công thức xác nhận)**.

**Chart (07):** AR Aging, AP Aging (dải 5 bucket); Collection Trend, Payment Trend (theo kỳ).

**Bảng (bắt buộc theo 07):** Original Amount | Settled Amount | Outstanding | Due Date | Aging Bucket; thêm Customer/Vendor, Reference, Days Overdue, Revenue/Expense gốc. Chế độ **nhóm theo khách/NCC** mở rộng ra từng khoản (TC-AR-01, TC-AP-01).

**Quy tắc riêng.**
1. Σ bucket = Outstanding (doc 15 AC-AR-02). Biên ngày theo quy ước đã chốt ở doc 15 D-07.
2. Overdue **suy ra**, không lưu cứng (TC-AP-05); đổi "Tính đến" làm bucket thay đổi (TC-AR-04).
3. Unapplied Credit **tách riêng** khỏi Outstanding (không bù trừ âm thầm): hiển thị dòng "Tín dụng chưa áp dụng" cho khách/NCC (EC-PAY-02/04).
4. Khoản thuộc giao dịch đã Reversed không còn là công nợ mở (EC-PAY-08); xuất hiện ở Adjustments.
5. Write-off (P1) hiển thị riêng, không lẫn Settled.
6. Khách/NCC bị vô hiệu còn công nợ vẫn xuất hiện (EC-PAY-10).

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RPT-A01 | Aging chia đúng Not Due/1–30/31–60/61–90/>90 theo Due Date và "Tính đến"; đổi ngày đổi bucket | TC-AR-04, AC-REL |
| AC-RPT-A02 | Σ bucket = Outstanding; Original − Settled − Adjustments = Outstanding từng dòng | AR-003..005 |
| AC-RPT-A03 | Dataset docs/09: AR 4tr, AP 5tr | docs/09 |
| AC-RPT-A04 | Hai khoản một khách giữ nguồn riêng; nhóm theo khách tổng hợp đúng | TC-AR-01, TC-AP-01 |
| AC-RPT-A05 | Thu thừa 1tr: AR về 0, 1tr hiển thị là tín dụng chưa áp dụng, không âm trong Outstanding | TC-AR-03 |
| AC-RPT-A06 | AR/AP của báo cáo = Receivables/Payables (doc 15) = KPI Overview cùng "Tính đến" | doc 13/15 |
| AC-RPT-A07 | Overdue không lưu cứng; thanh toán đủ thì hết Overdue | TC-AP-05 |
| AC-RPT-A08 | Collected/Paid trong kỳ khớp tổng Payment phân bổ trong kỳ | doc 15 D-06 |

**Liên quan:** AR-001..009, AP-001..006, FR-AR-03, FR-AP-03, FR-RPT-05.

---

### SCR-RPT-007 — Financial Account Reports (P0, Analytics)

**Báo cáo con:** Account Summary; Account Transaction Register; Account Balance Trend; Account Reconciliation (**P1**, liên kết SCR-FIN-011; FR-ACC-08 P0 — doc 15 D-04).

**Cơ sở:** Cash/thời điểm.

**KPI:** Tổng Book balance (theo từng tiền tệ), Opening, Inflows, Outflows, Net; Số tài khoản thấu chi; **Reconciled vs Book** (hiển thị khi có đối soát).

**Chart (07):** Balance Trend (đường theo tài khoản được chọn, tối đa 5 đường + "Tổng"); Cash by Account (thanh ngang, cùng tiền tệ).

**Bảng:** Account Summary: Tài khoản | Loại | Tiền tệ | Opening | Inflows | Outflows | Closing (Book) | Reconciled | Available. **Transaction Register**: Ngày | Loại | Mô tả | Đối tượng | Vào | Ra | Số dư lũy kế (chỉ khi sắp xếp theo ngày và không lọc loại/hướng) | Trạng thái — phân trang server-side.

**Quy tắc riêng.**
1. **Không cộng nhiều currency** nếu chưa có quy tắc quy đổi: tổng theo từng tiền tệ; không có hàng "Tổng cộng" xuyên tiền tệ (07).
2. Số dư chỉ từ giao dịch Posted; số dư lũy kế cuối = Closing (AC-FA-20, doc 15).
3. Số tài khoản che theo quyền (doc 15).
4. Giao dịch bị Reversed hiển thị cùng dòng đảo.
5. Opening Balance sửa sau giao dịch: chỉ qua Adjustment; báo cáo hiển thị dòng Adjustment riêng.

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RPT-B01 | Closing = Opening + Inflows − Outflows (Posted); Register cuối = Closing | FR-ACC-03 |
| AC-RPT-B02 | Tài khoản khác tiền tệ không bị cộng vào cùng tổng | 07 SCR-RPT-007 |
| AC-RPT-B03 | Book, Reconciled, Available hiển thị riêng | TC-CASH-07 |
| AC-RPT-B04 | Mọi dòng Register truy được giao dịch nguồn | FR-ACC-04 |
| AC-RPT-B05 | Tổng Book balance khớp K4 Overview và Ending Cash của Cash Flow | doc 13 K4, AC-RPT-C08 |
| AC-RPT-B06 | Draft không ảnh hưởng số dư/Register | doc 15 AC-FA-22 |
| AC-RPT-B07 | Chi nhánh/tài khoản ngoài quyền không xuất hiện | R-12 |

**Liên quan:** FR-ACC-01..04/08, PAY-001/009, CASH-S03/S04.

---

## Phụ lục A — Màn hình P1/P2 (ghi chú)

- **SCR-RPT-008 Tax & Fee (P1):** *Phân biệt Tax và Fee*; số liệu là **management tracking**, mỗi trang và file xuất mang nhãn "không phải tờ khai/kê khai chính thức" (07; SRS §14.5). Phụ thuộc module Tax/Fee (Estimated/Confirmed/Paid; BR-014 phí sàn ghi riêng).
- **SCR-RPT-009 Inventory & COGS (P1):** không hiển thị giá trị tồn kho chính xác nếu phương pháp định giá chưa triển khai đầy đủ (07); nêu phương pháp (CostingMethod) và cảnh báo giá vốn 0 (ZeroCostWarning).
- **SCR-RPT-010 Custom Report Builder (P2):** chọn nguồn, metric, chiều, bộ lọc, độ chi tiết, hiển thị; lưu/xuất. **Không cho công thức thực thi tùy ý và không truy cập dữ liệu ngoài quyền** (07) → chỉ chọn từ danh mục metric M-xx có version; thiết kế riêng khi vào kế hoạch.
- **Budget Performance (P1, nhóm trong RPT-001):** dùng ngưỡng `budget.alert.thresholds` (80/100/>100%), Actual lấy từ dữ liệu đã ghi nhận (FR-BUD-02).

## Phụ lục B — Test case cần bổ sung

Hiện có TC-RPT-01/02 và TC-INVT-12/13/15/16/17 cho tầng báo cáo; **chưa có TC** cho: (a) Cash Flow Statement theo CashFlowClass (đối chiếu TC-CASH nhưng ở mức báo cáo); (b) đẳng thức Opening/Closing; (c) so sánh kỳ (% với gốc 0, kỳ cùng độ dài); (d) export (số là giá trị số, metadata, audit); (e) snapshot kỳ đóng vs mở lại; (f) drill-down nhiều bước và đối chiếu tổng; (g) bảng phân cấp/ẩn-hiện dòng "Chưa theo dõi"; (h) múi giờ/biên kỳ (EC-X-04 chưa có TC). Đề xuất nhóm `TC-RPTUI-01..` sau khi spec được duyệt; chưa thêm vào `docs/04`/`docs/07` để tránh lệch số đếm.

## Phụ lục C — Component sử dụng

`Tabs`, `SearchInput`, `DateRangePicker`, `SegmentedControl`, `Combobox (multiple)`, `FilterBar`, `KPICard`, `ChartContainer` (cột/đường/thanh/waterfall — **waterfall cần bổ sung** vào `ux/05` §27), `AgingBar` (doc 15 F-6), `DataTable` (phẳng) và **`HierarchicalTable`/TreeTable (mới, cho P&L và nhóm Category — cần đặc tả: `aria-expanded/level`, dính cột nhãn, hàng tổng)**, `Drawer` (Financial Journal), `Collapsible`, `Alert`, `Skeleton`, `EmptyState`, `Tooltip`, `Toast`, `DropdownMenu` (Export), `FinancialAmount`, `FinancialStatusBadge`. Hai component mới (waterfall, HierarchicalTable) nên thêm vào `ux/12` ở vòng cập nhật tiếp theo (chưa làm).

## Quyết định cần chốt

| ID | Vấn đề | Đề xuất |
|---|---|---|
| D-01 | **"Financial Reporting & Analytics Specification" chưa tồn tại** nhưng `ux/07` bắt buộc mọi report dùng metric definitions từ đó | Duyệt danh mục M-xx ở R-2 làm bản tạm; kế toán xác nhận; sau đó tách thành tài liệu riêng (có version, CAL-007) |
| D-02 | Basis switch: `ux/07` "khi áp dụng" vs FR-RPT-10 P1 (trùng doc 13 D-01) | P0: cơ sở cố định theo từng báo cáo + nhãn; switch P1 |
| D-03 | Financial Journal drill-down chưa có Screen ID | Panel/Drawer + trang đầy đủ; thêm vào Screen Inventory |
| D-04 | Net Profit khi Thuế/Financial dòng 9, 12 **chưa theo dõi**; quy ước dấu trình bày chi phí; **TC-RPT-01 (P0) có Estimated Income Tax 10tr nhưng module Thuế P1** | Hoặc nâng dòng "Chi phí thuế thu nhập ước tính" lên P0 (nhập tay theo cấu hình), hoặc hạ phần Net Profit của TC-RPT-01 về P1 và hiển thị "Net Profit (chưa gồm thuế)" ở P0 |
| D-05 | Export: FR-RPT-07 P0/P1 vs FR-IMP-03 P1; Cash Flow Operating/Investing/Financing P0 nhưng Investing/Financing phụ thuộc module P1 | P0: Excel/CSV; PDF P1. Cash Flow P0: Operating + phần có dữ liệu, còn lại "Chưa theo dõi" |
| D-06 | Contribution Margin/Break-even trong màn hình P0 nhưng FR-RPT-04 P1 | Tab hiển thị sau feature flag; P1 |
| D-07 | Báo cáo theo Customer/Product/Channel profitability: phụ thuộc dữ liệu (RevenueItem, Customer) và `14.3` đánh P1 | Revenue by Customer P0 nếu có Customer; Profit by Product/Channel/Branch P1 |
| D-08 | Lịch tài chính (Quarter/Year bắt đầu tháng khác 1) và so sánh với snapshot khi kỳ mở lại | Có cấu hình `fiscal_year_start`; mặc định lịch thường; so sánh snapshot P1 |
| D-09 | Ngưỡng export nền (10.000 dòng), Export trên mobile, thời hạn liên kết tải | Xác nhận cùng NFR |
| D-10 | Lưu "Yêu thích/Xem gần đây": server theo user hay localStorage | Server-side theo user (theo nhiều thiết bị); cần thêm thực thể (chưa có ở `docs/02`) |
| D-11 | Chuyển nội bộ trong Cash Flow hợp nhất: mặc định ẩn/hiện | Ẩn ở cấp hợp nhất (không phải thu/chi); hiện ở by Account |
| D-12 | Mã quyền (`report.view.*`, `report.export`) | Chốt trong tài liệu phân quyền (cùng doc 13 D-09, doc 14 D-20, doc 15 D-12) |
| D-13 | Ngưỡng hiệu năng báo cáo (P95 <3s) và giới hạn dòng bảng | Xác nhận cùng NFR (chưa có tài liệu NFR) |
