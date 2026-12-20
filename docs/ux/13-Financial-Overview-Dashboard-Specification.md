# 13 — Screen Specification: Financial Overview Dashboard (SCR-OV-001)

> **Trạng thái: ĐỀ XUẤT — chờ duyệt.** Đây là Document B của Screen-level Design Specification (đợt 4), viết theo template 20 mục của `07-Screen-Inventory-and-Specification.txt` §41.
> Tài liệu này **không sửa** các file gốc; các điểm lệch/thiếu được ghi ở mục "Quyết định cần chốt" (cuối tài liệu).
> Nguồn: `ux/07` §12 (SCR-OV-001), `ux/05` (KPICard, ChartContainer, FilterBar, DateRangePicker), `ux/04` §11.1 (Dashboard Pattern), `ux/08` §8 (Context selector), `ux/09` (token), `ux/11` (motion), `ux/12` (component bổ sung), SRS FR-DSH-01..03, §14.4–14.5.

---

## Thông tin màn hình

| Trường | Giá trị |
|---|---|
| SCREEN ID | SCR-OV-001 |
| SCREEN NAME | Financial Overview |
| MODULE | Overview |
| PRIORITY | P0 |
| PAGE TYPE | Dashboard |
| PRIMARY USER | Business Owner, Finance Manager |
| SECONDARY USER | Business Admin, Accountant/Bookkeeper, Branch Manager (phạm vi hẹp), Viewer |
| LIÊN QUAN (P1) | SCR-OV-002 Financial Health, SCR-OV-003 Business Activity (xem phụ lục A) |

---

## 1. PURPOSE

Cho người dùng biết **trong vài giây**: kỳ này kinh doanh có lãi không, tiền mặt còn bao nhiêu, cái gì cần xử lý ngay — và dẫn tới màn hình chi tiết để kiểm chứng số liệu.

Màn hình **chỉ đọc** (không nhập liệu). Mọi con số lấy từ Financial Calculation Engine, không tính ở frontend (SRS: "số liệu tài chính do Financial Calculation Engine tính"; AI chỉ giải thích).

## 2. USER GOALS

| # | Mục tiêu | Người dùng | Đáp ứng bởi |
|---|---|---|---|
| G1 | Biết lợi nhuận và dòng tiền của kỳ hiện tại | Owner | KPI Grid |
| G2 | So sánh với kỳ trước / cùng kỳ năm trước | Owner, FM | Compare With |
| G3 | Hiểu xu hướng doanh thu–chi phí–lợi nhuận | Owner, FM | Chart A, B |
| G4 | Biết chi phí đang dồn vào đâu | FM | Chart C |
| G5 | Biết có việc nào cần xử lý hôm nay (công nợ quá hạn, thiếu tiền…) | FM, Accountant | Attention |
| G6 | Truy vết từ con số tới giao dịch gốc | FM, Accountant | Drill-down |
| G7 | Tạo nhanh giao dịch thường dùng | Accountant | Quick Actions |

## 3. ENTRY POINTS

- Đăng nhập thành công → màn hình mặc định của vai trò Owner/BusinessAdmin/FinanceManager.
- Sidebar: Overview → Financial Overview.
- Logo / "Home".
- Đổi Context (Business / All Stores / Store / Branch) khi đang ở màn hình này → tải lại tại chỗ.
- Deep link `/overview?period=…&compare=…&context=…` (từ email cảnh báo, từ báo cáo).
- Command Palette (`ux/12` A5).

Màn hình mặc định của vai trò khác (Accountant, Branch Manager, Viewer): đề xuất theo permission — xem mục 15; cần chốt ở D-09.

## 4. EXIT POINTS

Xem bảng Drill-down ở mục 12.3. Tóm tắt: KPI/Chart → SCR-RPT-002..006; Attention → SCR-FIN-006/008/001, SCR-APR-001 (P1), SCR-REV-001/EXP-001 (đã lọc); Recent Transactions → chi tiết giao dịch (SCR-REV-003/EXP-003); Quick Actions → form tạo (SCR-REV-002, SCR-EXP-002, SCR-FIN-005, SCR-FIN-010 P1).

## 5. PAGE LAYOUT

Theo Dashboard Pattern (`ux/04` §11.1): Page Header → Context & Date Filters → KPI Grid → Main Trend Charts → Secondary Analytics → Operational Insights → Recent Transactions.

### 5.1 Desktop (≥1280px) — grid 12 cột

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Header: "Tổng quan tài chính"   [Context: Acme / Tất cả cửa hàng]          │
│ mô tả ngắn                       [Quick Create ▾] [Export ▾]               │
├────────────────────────────────────────────────────────────────────────────┤
│ FilterBar: [Kỳ: Tháng 12/2026 ▾] [So sánh: Kỳ trước ▾] [Góc nhìn: Accrual|Cash]│
│            [Bộ lọc khác ▾]                    Dữ liệu cập nhật: 10:42       │
├────────────────────────────────────────────────────────────────────────────┤
│ KPI (4 thẻ chính, hàng 1)                                                  │
│ [Doanh thu thuần][Tổng chi phí][Lợi nhuận hoạt động][Số dư tiền]           │
│ KPI phụ (hàng 2, tùy chọn, thu gọn được)                                   │
│ [Doanh thu gộp][Lợi nhuận gộp][Phải thu][Phải trả]                         │
├──────────────────────────────────────────┬─────────────────────────────────┤
│ Chart A: Doanh thu & Chi phí  (8 cột)    │ Cần chú ý (4 cột)               │
│ Day/Week/Month                           │ 6 loại cảnh báo                 │
├──────────────────────────────────────────┤                                 │
│ Chart B: Xu hướng lợi nhuận (8 cột)      │                                 │
├────────────────────────────┬─────────────┴─────────────────────────────────┤
│ Chart C: Cơ cấu chi phí    │ Chart D: Dòng tiền (vào/ra/ròng)              │
│ (6 cột)                    │ (6 cột)                                       │
├────────────────────────────┴───────────────────────────────────────────────┤
│ Giao dịch gần đây (bảng, 10 dòng)                       [Xem tất cả →]     │
└────────────────────────────────────────────────────────────────────────────┘
```

Quick Actions đặt ở **Quick Create** (dropdown ở header, dùng `DropdownMenu` `ux/12` A2) cho cả 5 hành động tạo + "Xem báo cáo" là link riêng. Lý do: không chiếm chỗ KPI, thống nhất với app shell.

### 5.2 Tablet (768–1279px)
- KPI: 2×2, KPI phụ gập trong `Collapsible`.
- Chart A, B full width; "Cần chú ý" chuyển lên **trên** Chart A (vì mang tính hành động).
- Chart C và D xếp dọc.
- Bảng giao dịch: bỏ cột Description, Financial Status (xem mục 16).

### 5.3 Mobile (<768px)
- Thứ tự: Header → Filter (thu gọn thành 1 nút "Bộ lọc (n)") → KPI (1 cột, vuốt ngang nếu >4) → Cần chú ý → Chart A → Chart C → Chart D → Recent Transactions (dạng card list).
- Chart B ẩn mặc định trên mobile, mở qua "Xem thêm biểu đồ".
- Quick Create thành FAB/nút trong header; Export ẩn trên mobile (xem D-10).

## 6. HEADER REQUIREMENTS

| Thành phần | Yêu cầu |
|---|---|
| Title | "Tổng quan tài chính" (H1) |
| Description | 1 dòng: nêu **góc nhìn đang chọn**, ví dụ "Kết quả kinh doanh theo kế toán dồn tích — chưa phải dòng tiền". Đổi theo Accrual/Cash |
| Context | Hiển thị đủ phạm vi + kỳ: `Acme Business / Tất cả cửa hàng / Tháng 12/2026` (`ux/08` §8) |
| Quick Create | Tạo doanh thu, Tạo chi phí, Ghi nhận thu tiền, Ghi nhận chi tiền, Chuyển quỹ (P1). Ẩn mục không có quyền |
| Export | PDF/CSV của **trạng thái hiện tại** (kỳ, phạm vi, góc nhìn); kèm metadata thời điểm xuất. Cần quyền `report.export` |
| Freshness | "Dữ liệu tính đến hh:mm" lấy từ `as_of` của API; nếu >15 phút (đề xuất, D-11) hiển thị cảnh báo vàng |

Khi đổi Context: header đổi ngay sang trạng thái Loading, **không hiển thị số của phạm vi cũ** (`ux/08` §8).

## 7. KPI

### 7.1 Danh sách KPI

| ID | KPI | Mặc định | Góc nhìn | Công thức (SRS §14.4–14.5) | Chiều tốt | Drill-down |
|---|---|---|---|---|---|---|
| K1 | Doanh thu thuần (Net Revenue) | Hiện | Accrual | Gross − Discount − Returns − Adjustments | ↑ tốt | SCR-RPT-002 |
| K2 | Tổng chi phí | Hiện | Accrual | **Chưa định nghĩa** — xem D-02; đề xuất: COGS + OpEx (không gồm thuế, chi phí tài chính) | ↓ tốt | SCR-RPT-003 |
| K3 | Lợi nhuận hoạt động | Hiện | Accrual | Gross Profit − OpEx | ↑ tốt | SCR-RPT-004 |
| K4 | Số dư tiền (Cash Balance) | Hiện | Luôn là tiền | Σ **Book balance** các tài khoản tiền/ngân hàng trong phạm vi (FR-ACC-03) | ↑ tốt | SCR-FIN-001 |
| K5 | Doanh thu gộp | Tùy chọn | Accrual | Σ doanh thu trước giảm trừ | ↑ tốt | SCR-RPT-002 |
| K6 | Lợi nhuận gộp | Tùy chọn | Accrual | Net Revenue − COGS | ↑ tốt | SCR-RPT-004 |
| K7 | Phải thu (AR) | Tùy chọn | Thời điểm | Σ dư AR chưa thu | Trung tính | SCR-FIN-006 |
| K8 | Phải trả (AP) | Tùy chọn | Thời điểm | Σ dư AP chưa trả | Trung tính | SCR-FIN-008 |

> "Chiều tốt" quyết định màu của biến động (xanh/đỏ). **Trung tính** = hiển thị mũi tên màu `neutral`, không xanh/đỏ (`ux/05` §19.2: tăng không mặc định là tốt). Biến động của K2 tăng → đỏ (không tốt), nhưng nếu doanh thu tăng cùng lúc, tooltip nêu "chi phí/doanh thu = x%" để tránh hiểu sai (đề xuất, tùy chọn).

### 7.2 Cấu trúc một KPI card (component `KPICard`)

| Phần | Nội dung |
|---|---|
| Label | Tên KPI + icon `info` mở tooltip định nghĩa/công thức |
| Giá trị | `FinancialAmount` (số tiền dạng chuỗi decimal, định dạng theo locale, đơn vị ₫). Số lớn dùng dạng đầy đủ trên desktop; dạng gọn (`195 Tr ₫`) khi card hẹp, **luôn** có tooltip/`title` số đầy đủ |
| Biến động | `+12,4% so với Tháng 11/2026` — **phải nêu kỳ so sánh** (`ux/05` §19.2). Kèm số tuyệt đối trong tooltip |
| Sparkline | Tùy chọn (P1), cùng định nghĩa metric với chart |
| Nhãn góc nhìn | Chip nhỏ "Dồn tích" / "Tiền mặt" khi liên quan |
| Trạng thái | Loading (skeleton), Null ("—" + lý do), Error (thử lại ở card) |

### 7.3 Quy tắc dữ liệu

1. `null` ≠ `0`: không có dữ liệu → hiển thị "—" và tooltip lý do ("Chưa có giao dịch trong kỳ" / "Chưa cấu hình"). Không bao giờ hiển thị 0 thay cho null (07 §12).
2. Kỳ so sánh có giá trị gốc = 0 → % biến động hiển thị "Mới" hoặc "—", không chia cho 0 (liên quan CAL: margin N/A khi Net Revenue = 0).
3. Số âm hiển thị dấu trừ + màu `danger` **và** dấu `−` (không chỉ dựa màu).
4. K3 và các biên lợi nhuận: nếu Net Revenue = 0 → "N/A".
5. K4 không phụ thuộc Accrual/Cash; hiển thị rõ "Số dư sổ sách (Book)" và, nếu có chênh với Reconciled/Available, tooltip nêu số còn lại (C3 của `ux/12`).
6. K7/K8 là số **tại thời điểm cuối kỳ đang chọn**, không phải phát sinh trong kỳ — tooltip ghi rõ.
7. Mọi KPI cùng một request, cùng `as_of`, để tổng nhất quán (INV tính toán nhất quán).

### 7.4 Bộ KPI P1 (không trong P0, theo FR-DSH-01)
Net Profit, Tax Obligations, Budget Status. Phụ thuộc module Tax/Budget (P1). Thiết kế slot sẵn trong KPI phụ; chưa hiển thị cho đến khi module bật (feature flag).

## 8. CHART

Tất cả dùng `ChartContainer` (`ux/05` §27). Mỗi chart: tiêu đề, **định nghĩa metric dùng chung với KPI** (cùng endpoint tính), chú thích, tooltip, bảng dữ liệu thay thế (nút "Xem dạng bảng").

| ID | Chart | Loại | Trục/Series | Tương tác |
|---|---|---|---|---|
| A | Doanh thu & Chi phí | Cột nhóm hoặc đường (đề xuất: cột nhóm, 2 series) | X: Ngày/Tuần/Tháng (SegmentedControl); Y: VND. Series: Net Revenue, Tổng chi phí | Hover tooltip; click cột → SCR-RPT-002/003 lọc theo khoảng |
| B | Xu hướng lợi nhuận | Đường (+ đường kỳ so sánh nét đứt) | Lợi nhuận hoạt động theo thời gian; kỳ so sánh căn theo "ngày thứ n của kỳ" | Hover, click điểm → SCR-RPT-004 |
| C | Cơ cấu chi phí | Thanh ngang top 5 + "Khác" (ưu tiên hơn donut vì dễ đọc số và nhiều danh mục) | Danh mục chi phí, giá trị, % | Click → SCR-EXP-001 lọc theo danh mục; "Khác" mở rộng danh sách |
| D | Dòng tiền | Cột (vào/ra) + đường (ròng) | Cash inflow, outflow, net cash flow | Click → SCR-RPT-005. **Luôn theo tiền mặt**, không đổi theo switch |

### 8.1 Quy tắc
1. **Cùng định nghĩa với KPI**: tổng các điểm Chart A (Net Revenue) trong kỳ = K1; tổng chi phí = K2. Kiểm thử đối chiếu bắt buộc (AC-OV-03).
2. Chart A/B/C đổi theo Accrual/Cash (nếu switch có, xem D-01); chart D luôn Cash, tiêu đề ghi "Dòng tiền".
3. Độ chi tiết mặc định theo độ dài kỳ: ≤31 ngày → Ngày; ≤13 tuần → Tuần; còn lại → Tháng. Người dùng ghi đè được; lựa chọn ghi nhớ theo người dùng (localStorage, có try/catch).
4. Màu series dùng token chart đã sửa ở `ux/09` (chart-4 → `#B7791F`); không dùng **chỉ màu** để phân biệt: thêm pattern/nhãn/đường nét đứt cho kỳ so sánh.
5. Giá trị âm trong Chart B hiển thị dưới trục 0, màu `danger` + dấu `−` trong tooltip.
6. Không animation đếm số/tween (`ux/11`); chỉ fade-in nhẹ khi dữ liệu về; giữ dữ liệu cũ mờ khi đang tải lại.
7. Tooltip nêu: kỳ, giá trị đầy đủ, % so với kỳ so sánh (nếu có).
8. Dữ liệu thưa/ít (≤1 điểm): hiển thị empty-state nhỏ thay cho chart rỗng.
9. Có ≥300 điểm: tổng hợp lên mức cao hơn; không vẽ quá 366 điểm.
10. A11y: mỗi chart có `aria-label` tóm tắt (ví dụ "Doanh thu 195 triệu, chi phí 125 triệu, tháng 12/2026") và bảng dữ liệu thay thế; không phụ thuộc hover để lấy giá trị.

## 9. TABLE — Giao dịch gần đây

| Cột | Nội dung | Ghi chú |
|---|---|---|
| Date | Ngày giao dịch (Business timezone) | Sắp xếp mặc định giảm dần |
| Reference | Mã tham chiếu | Link tới chi tiết |
| Type | Loại (Revenue, Expense, Collection, Payment, Transfer…) | Icon + text (`ux/10`) |
| Description | Mô tả (cắt 1 dòng, tooltip đầy đủ) | Ẩn ở tablet |
| Category | Danh mục | |
| Amount | `FinancialAmount` căn phải, có `direction` (C5 `ux/12`) | Thu +, chi − chỉ khi ngữ cảnh rõ |
| Payment Status | Chưa thanh toán / Một phần / Đã thanh toán | `FinancialStatusBadge` |
| Financial Status | Draft / Posted / Reversed… | `FinancialStatusBadge`; ẩn ở tablet |

Quy tắc:
- 10 dòng mới nhất theo **ngày giao dịch rồi thời điểm tạo** (đề xuất, D-07). Không phân trang; nút "Xem tất cả" → danh sách tổng hợp (SCR-TXN? chưa tồn tại; tạm dẫn tới SCR-REV-001/SCR-EXP-001 theo tab).
- Hiển thị cả giao dịch đã đảo (reversed) với badge, không ẩn (nguyên tắc reversal, không xóa).
- Chỉ liệt kê giao dịch trong phạm vi Context **và** quyền xem của người dùng.
- Bảng **không** bị ảnh hưởng bởi bộ lọc kỳ? → Đề xuất: **có** theo phạm vi Context nhưng **không** theo kỳ (luôn "mới nhất"), ghi chú rõ trên tiêu đề. Cần chốt (D-07).
- Click dòng (cả dòng là vùng bấm) → chi tiết giao dịch; bàn phím: Enter.

## 10. FORM
Không có form nhập liệu. Chỉ có điều khiển lọc (mục 11).

## 11. FILTER

### 11.1 Điều khiển

| Điều khiển | Component | Giá trị | Mặc định | Ghi chú |
|---|---|---|---|---|
| Kỳ | `DateRangePicker` | Hôm nay, 7 ngày, Tháng này, Tháng trước, Quý này, Năm nay, Tùy chọn | Tháng này | Tuần Thứ 2–CN, theo timezone Business (`ux/05` §18.3). Kỳ tương lai không cho chọn; kỳ đang mở ghi nhãn "(chưa đóng kỳ)" |
| So sánh | `Select` | Kỳ trước (cùng độ dài), Cùng kỳ năm trước, Không so sánh | Kỳ trước | Nhãn kỳ so sánh hiển thị rõ ngày |
| Góc nhìn | `SegmentedControl` (`ux/12` B4) | Dồn tích (Accrual) / Tiền mặt (Cash) | Dồn tích | **Quyết định D-01**: P0 hay P1 |
| Bộ lọc khác | `Popover` + `Combobox multiple` | Department, Project, Revenue Channel, Business Unit | Tất cả | FR-DSH-02. Branch/Store nằm ở **Context Selector** toàn cục, không lặp ở đây |

### 11.2 Quy tắc
1. Trạng thái lọc phản ánh trên URL (`period`, `compare`, `view`, `dept`, `project`, `channel`, `bu`) để chia sẻ/refresh.
2. Mỗi thay đổi lọc → một lần tải; gộp (debounce 300ms) nếu đổi nhiều thứ liên tiếp.
3. Hiển thị chip các bộ lọc đang áp dụng kèm "Xóa tất cả"; số lượng trên nút ở mobile.
4. Lọc chỉ ảnh hưởng số liệu; K4 (số dư tiền) **luôn là số dư hiện tại tại cuối kỳ của Context**, không bị lọc theo Department/Project (vì tiền không thuộc phòng ban). Khi người dùng áp các bộ lọc này, thẻ K4 hiển thị ghi chú "Không áp dụng bộ lọc Department/Project". Tương tự chart D.
5. Kỳ so sánh bị chặn nếu vượt dữ liệu có sẵn (trước ngày bắt đầu sử dụng hệ thống) → "—" kèm lý do.

### 11.3 Accrual/Cash (nếu bật)
- Accrual: K1, K2, K3, K5, K6 và Chart A/B/C theo kế toán dồn tích.
- Cash: hiển thị **Thu tiền / Chi tiền / Dòng tiền ròng**, **không** gọi là doanh thu/lợi nhuận. Nhãn KPI đổi: "Tiền thu vào", "Tiền chi ra", "Dòng tiền ròng". Tuyệt đối không dán nhãn "P&L" (07 §12).
- K4, K7, K8, Chart D không đổi khi chuyển.
- Khi chuyển, giữ nguyên kỳ và bộ lọc; thẻ đổi nhãn + chip góc nhìn.

## 12. ACTIONS & INTERACTIONS

### 12.1 Hành động

| Hành động | Điều kiện | Kết quả |
|---|---|---|
| Đổi kỳ/so sánh/góc nhìn/bộ lọc | Mọi người dùng | Tải lại; URL cập nhật |
| Làm mới (icon ⟳) | Mọi người dùng | Tải lại, giữ bộ lọc; disabled khi đang tải |
| Quick Create → từng mục | Có quyền tạo tương ứng | Điều hướng tới form tạo; sau khi lưu quay lại Overview (returnUrl) và dữ liệu làm mới |
| Export | `report.export` | Tải file; toast kết quả |
| Mở/thu gọn KPI phụ | — | Ghi nhớ theo người dùng |
| Chuyển độ chi tiết Chart A | — | Chỉ tải lại Chart A |

### 12.2 Tương tác chung
- Mọi card/chart/dòng có drill-down là phần tử có thể focus (nút/link), có `aria-label` nói rõ đích ("Xem báo cáo doanh thu").
- Drill-down **mang theo bộ lọc hiện tại** (kỳ, phạm vi, góc nhìn, bộ lọc) và `returnUrl` để nút "Quay lại" khôi phục Overview đúng trạng thái.
- Phím tắt: không đặt riêng cho màn hình này ở P0.

### 12.3 Bảng Drill-down

| Từ | Đến | Tham số truyền |
|---|---|---|
| K1/K5 | SCR-RPT-002 Revenue Reports | period, context, view, filters |
| K2 | SCR-RPT-003 Expense Reports | như trên |
| K3/K6 | SCR-RPT-004 Profitability | như trên |
| K4 | SCR-FIN-001 Financial Accounts | context, as_of |
| K7 | SCR-FIN-006 Receivables | context, as_of |
| K8 | SCR-FIN-008 Payables | context, as_of |
| Chart A | SCR-RPT-002 / SCR-RPT-003 | period = điểm được click |
| Chart B | SCR-RPT-004 | period = điểm được click |
| Chart C | SCR-EXP-001 | category, period |
| Chart D | SCR-RPT-005 Cash Flow | period |
| Attention | xem mục 12.4 | điều kiện lọc đã áp |
| Dòng giao dịch | SCR-REV-003 / SCR-EXP-003 / chi tiết payment | id |

Chuỗi truy vết đầy đủ: KPI → Báo cáo → Financial Journal → Source Transaction → Supporting Document (FR-RPT-09). Overview chỉ chịu trách nhiệm bước đầu tiên.

### 12.4 Khu "Cần chú ý" (Attention)

Nguyên tắc: **mỗi cảnh báo dựa trên quy tắc kiểm chứng được**, hiển thị **quy tắc + số liệu kích hoạt** (US-09-01/02/06/11); không do UI/AI phán đoán. Mỗi mục: icon + mức độ (Cảnh báo/Thông tin), tiêu đề, **số lượng/số tiền**, câu nêu điều kiện, link xử lý. Nếu không mục nào kích hoạt → "Không có việc cần chú ý" (trạng thái tích cực nhẹ, không ăn mừng — `ux/11`).

| ID | Cảnh báo | Điều kiện kích hoạt | Cấu hình (đề xuất) | Mặc định | Đích | Quyền |
|---|---|---|---|---|---|---|
| AT-01 | Phải thu quá hạn | ∃ AR có `due_date < hôm nay` và còn dư > 0 | — | — | SCR-FIN-006 lọc Overdue | `ar.view` |
| AT-02 | Phải trả sắp đến hạn | ∃ AP còn dư > 0 và `due_date` trong N ngày tới (kể cả đã quá hạn, tách riêng) | `dashboard.alert.ap_due_days` | 7 | SCR-FIN-008 lọc Due soon | `ap.view` |
| AT-03 | Số dư tiền thấp | Tổng Book balance (hoặc từng tài khoản) < ngưỡng | `dashboard.alert.low_cash_threshold` | **Chưa có** (tắt đến khi cấu hình) | SCR-FIN-001 | `account.view` |
| AT-04 | Chờ duyệt | Số yêu cầu duyệt ở trạng thái Pending thuộc người dùng | — (P1: phụ thuộc Approval) | — | SCR-APR-001 | `approval.act` |
| AT-05 | Giao dịch thiếu thông tin | Giao dịch Draft/Posted thiếu trường bắt buộc theo cấu hình (danh mục, tài khoản, chứng từ nếu bắt buộc) | theo rule của Business | — | SCR-REV-001/EXP-001 lọc "Thiếu thông tin" | `transaction.view` |
| AT-06 | Tồn kho âm | ∃ tồn kho < 0 (INV-R, BR) | — | — | Danh sách tồn kho (P1) | `inventory.view` |
| AT-07 | Ngân sách vượt ngưỡng (P1) | Chi tiêu/ngân sách ≥ 80% / 100% / >100% | `budget.alert.thresholds` (có sẵn) | 80/100/>100 | Budget report | `budget.view` |

Quy tắc hiển thị:
1. Tối đa 6 mục hiển thị; sắp xếp: mức độ → số tiền giảm dần; "Xem tất cả cảnh báo" nếu nhiều hơn.
2. Cảnh báo **chỉ hiển thị khi người dùng có quyền xem dữ liệu nguồn**; không lộ số liệu của phạm vi (Branch/Store) ngoài quyền.
3. AT-03 và AT-02 cần ConfigurationItem mới (xem D-05); trước khi cấu hình: AT-03 không hiển thị, AT-02 dùng mặc định.
4. Mỗi cảnh báo hiển thị thời điểm tính (`as_of`) và có thể "Ẩn đến mai" theo cá nhân (P1, không ảnh hưởng dữ liệu).
5. AT-01/02 tính theo ngày của Business timezone.

## 13. UI STATES

Theo 07 §11. Mỗi **vùng** (KPI Grid, từng chart, Attention, Recent Transactions) có trạng thái riêng; lỗi một vùng không làm sập cả trang.

| Trạng thái | Hiển thị | Ghi chú |
|---|---|---|
| Initial | Khung trang + filter mặc định; vùng dữ liệu skeleton | Skeleton chỉ hiện nếu tải >300ms, tối thiểu 400ms (`ux/11`) |
| Loading (đổi Context/filter) | Giữ layout; số cũ mờ + `aria-busy`; **đổi Context thì xóa số cũ** | Không hiển thị dữ liệu phạm vi cũ |
| Success | Dữ liệu đầy đủ | |
| Empty (Business mới, chưa có giao dịch) | Onboarding: "Chưa có dữ liệu" + nút Tạo doanh thu/chi phí/kết nối tài khoản | KPI hiển thị "—", không phải 0 |
| Filtered Empty | "Không có dữ liệu cho bộ lọc này" + "Xóa bộ lọc" | |
| Partial Data | Banner vàng: "Một số dữ liệu chưa đầy đủ" (ví dụ kỳ chưa đóng, giao dịch Draft chưa tính, cảnh báo AT-05) | Nêu rõ cái gì chưa tính |
| Error toàn trang | Alert đỏ + Thử lại + mã tham chiếu lỗi | |
| Partial Error | Chỉ vùng lỗi hiển thị lỗi + "Thử lại" (card/chart), các vùng khác bình thường | |
| Permission Denied (cả trang) | Trang 403: "Bạn không có quyền xem Tổng quan" + về trang được phép | Không rò rỉ số liệu |
| Permission Partial | Ẩn KPI/chart/alert không có quyền (không hiển thị placeholder "bị khóa" gây tò mò) — ngoại trừ nếu cần giải thích, hiển thị "Không có quyền xem" | Xem D-09 |
| Read-only | Mặc định của màn hình này | |
| Stale | Dữ liệu >15 phút: nhãn vàng + nút Làm mới | D-11 |
| Offline | Banner "Mất kết nối"; giữ dữ liệu cũ kèm `as_of`, vô hiệu Quick Create/Export | |
| Period Closed | Chip "Đã đóng kỳ" cạnh nhãn kỳ khi chọn kỳ đã đóng | Số liệu không đổi; điều chỉnh thấy ở kỳ mở |
| Conflict | Không áp dụng (không có chỉnh sửa) | |

## 14. VALIDATION RULES

| Mã | Quy tắc | Phản hồi |
|---|---|---|
| V-01 | `from ≤ to`; không quá 5 năm (đề xuất) | Chặn chọn, thông báo tại picker |
| V-02 | Không chọn kỳ tương lai hoàn toàn | Vô hiệu ngày |
| V-03 | Kỳ so sánh phải nằm trong vùng dữ liệu | "—" + lý do |
| V-04 | Tham số URL không hợp lệ (`period`, `view`) | Về mặc định + toast nhẹ, không lỗi trắng trang |
| V-05 | Context không còn truy cập được (bị thu hồi) | Chuyển Context hợp lệ gần nhất + thông báo |
| V-06 | Giá trị tiền nhận từ API là chuỗi decimal; không ép `Number` khi tính | Dùng thư viện decimal; chỉ hiển thị |
| V-07 | Tổng K ≠ tổng chart (chênh) | **Không** hiển thị chênh lệch im lặng: log lỗi nhất quán + hiển thị Partial Error vùng chart (lỗi tích hợp, phải bị test chặn) |

## 15. PERMISSIONS

| Vai trò | Truy cập trang | K1–K3, K5–K6 | K4 | K7/K8 | Attention | Recent Tx | Quick Create | Export |
|---|---|---|---|---|---|---|---|---|
| Business Owner | ✔ | ✔ | ✔ | ✔ | Tất cả | ✔ | Tất cả | ✔ |
| Business Admin | ✔ | ✔ | ✔ | ✔ | Tất cả | ✔ | Tất cả | ✔ |
| Finance Manager | ✔ | ✔ | ✔ | ✔ | Tất cả | ✔ | Tất cả | ✔ |
| Accountant/Bookkeeper | ✔ | Theo quyền báo cáo | ✔ | ✔ | AT-01/02/05 | ✔ | Revenue, Expense, Collection, Payment | Theo quyền |
| Department Manager | ✔ (phạm vi phòng ban) | Phạm vi phòng ban | ✘ (tiền không thuộc phòng ban) | ✘ | AT-05, AT-07 | Phạm vi | Expense | ✘ |
| Branch Manager | ✔ (phạm vi chi nhánh) | Phạm vi chi nhánh | Tài khoản của chi nhánh | Phạm vi | AT-01/02/05/06 | Phạm vi | Revenue, Expense | Theo quyền |
| Viewer | ✔ | Theo cấp quyền | Theo cấp quyền | Theo cấp quyền | Chỉ xem | ✔ | ✘ | ✘ |

> Ma trận này là **đề xuất** căn cứ danh sách vai trò trong tài liệu; ma trận quyền chi tiết (permission keys) chưa được định nghĩa trong docs 01–02 → D-09.

Quy tắc:
1. Quyền kiểm tra **ở server** theo từng vùng dữ liệu; UI chỉ phản ánh.
2. Phạm vi dữ liệu = giao của Context đang chọn và phạm vi quyền (không cộng gộp).
3. Truy cập URL trực tiếp bị kiểm tra quyền như điều hướng.
4. Ghi audit khi Export.

## 16. RESPONSIVE BEHAVIOR

| Thành phần | Desktop ≥1280 | Tablet 768–1279 | Mobile <768 |
|---|---|---|---|
| Header | 1 hàng | 1 hàng, nút icon | 2 hàng; Quick Create là nút chính |
| FilterBar | Inline | Inline, "Bộ lọc khác" popover | Nút "Bộ lọc (n)" → bottom sheet |
| KPI | 4 cột (+4 phụ) | 2 cột | 1 cột (hoặc vuốt ngang 4 chính) |
| Attention | Cột phải 4/12 | Trên Chart A, full width | Sau KPI, thu gọn còn 3 mục + "Xem thêm" |
| Chart A/B | 8/12 | Full | A full; B ẩn sau "Xem thêm" |
| Chart C/D | 6/12 + 6/12 | Xếp dọc | Xếp dọc; chart thanh ngang rút gọn nhãn |
| Recent Tx | Bảng 8 cột | Bảng 6 cột | Card list (Ngày, Reference, Amount, Status) |
| Touch target | — | ≥44px | ≥44px |

Chart không dùng hover là cách duy nhất: trên cảm ứng, chạm hiển thị tooltip cố định; có bảng dữ liệu thay thế.

## 17. NAVIGATION

- Sidebar: Overview (active) → Financial Overview.
- Breadcrumb: `Tổng quan / Tổng quan tài chính` (ẩn ở mobile).
- Drill-down luôn mở **cùng tab**; "Quay lại" khôi phục Overview với đúng bộ lọc (returnUrl hoặc lịch sử trình duyệt, URL mang trạng thái).
- Cuộn: khi quay lại giữ vị trí cuộn (đề xuất).
- Context selector ở app shell, không thuộc trang này.

## 18. DATA REQUIREMENTS

### 18.1 Nguồn và hợp đồng dữ liệu (đề xuất cho API)

Một endpoint tổng hợp **để đảm bảo cùng `as_of`** nhưng cho phép lỗi từng phần:

`GET /overview/financial?from&to&compare=prev|yoy|none&view=accrual|cash&context=…&dept=&project=&channel=&bu=`

```jsonc
{
  "as_of": "2026-12-19T03:42:00Z",
  "context": { "business_id": "…", "scope": "ALL_STORES|STORE|BRANCH", "scope_id": null },
  "period": { "from": "2026-12-01", "to": "2026-12-19", "closed": false },
  "compare": { "from": "2026-11-01", "to": "2026-11-19", "type": "prev" },
  "view": "accrual",
  "kpis": {
    "net_revenue":      { "value": "195000000.00", "compare": "170000000.00", "status": "ok" },
    "total_expense":    { "value": null, "status": "no_data", "reason": "…" },
    "operating_profit": { "value": "70000000.00", "compare": null, "status": "ok" },
    "cash_balance":     { "value": "143000000.00", "basis": "book", "reconciled": "…", "available": "…" }
  },
  "series": { "revenue_expense": [], "profit": [], "expense_composition": [], "cash_flow": [] },
  "attention": [ { "id": "AT-01", "count": 4, "amount": "12000000.00", "rule": "…", "target": "…" } ],
  "recent_transactions": [],
  "errors": [ { "section": "series.cash_flow", "code": "…" } ]
}
```

Quy ước:
- Mọi số tiền = **chuỗi decimal**; `null` + `status`/`reason` khi thiếu; không dùng 0 thay null.
- `errors[]` cho lỗi từng vùng (Partial Error). Có thể tách endpoint theo vùng nếu hiệu năng đòi hỏi, nhưng phải truyền chung `as_of` (snapshot).
- Cache: ≤60 giây phía server cho cùng (business, scope, filters); khi có giao dịch mới của chính người dùng → làm mới ngay.
- Tính toán chỉ ở Financial Calculation Engine; frontend không tổng hợp.
- Mục tiêu hiệu năng (đề xuất, NFR chưa có): P95 < 2s với Business 1 triệu giao dịch — cần xác nhận ở tài liệu NFR.

### 18.2 Thực thể liên quan
`FinancialEvent`/Journal (doanh thu, chi phí), `FinancialAccount` (+ balances), `Receivable`, `Payable`, `Payment`, `Collection`, `BudgetPlan` (P1), `InventoryBalance`, `ConfigurationItem`, `Branch`, `Department`, `Project`, `BusinessUnit`, `RevenueChannel`, `Period`.

### 18.3 Cấu hình mới đề xuất (ConfigurationItem)

| Key | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `dashboard.alert.ap_due_days` | int | 7 | AT-02 |
| `dashboard.alert.low_cash_threshold` | money | (trống = tắt) | AT-03 |
| `dashboard.recent_transactions.limit` | int | 10 | Tối đa 20 |
| `dashboard.default_view` | enum | accrual | Nếu switch có ở P0 |

Hiện docs chỉ có `budget.alert.thresholds`; bốn key trên **chưa tồn tại** → cần thêm vào docs/02 (D-05).

## 19. ACCEPTANCE CRITERIA

Dạng Given/When/Then, có thể kiểm thử. Có hai bộ số liệu mẫu, **không trộn với nhau**: (1) P&L mẫu ở `docs/04` §14.1 (Net Revenue 195tr, COGS 80tr, Gross Profit 115tr, OpEx 45tr = 20+10+8+7, Operating Profit 70tr, Net Profit 59tr — dùng cho K1–K3, Chart A/B/C, TC-RPT-01); (2) bộ dữ liệu chuẩn của `docs/09` (Cash cuối kỳ 143tr, AR 4tr, AP 5tr, theo giả định G1–G6 — dùng cho K4, K7, K8). Test tích hợp nên nạp **một** bộ và đối chiếu số tương ứng.

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-OV-01 | **Given** dữ liệu mẫu, **when** mở Overview kỳ tháng, **then** KPI K1–K4 khớp báo cáo SCR-RPT-002/003/004 và số dư tài khoản | TC-RPT-01, docs/04 §14.1 (K1–K3); docs/09 (K4, K7, K8) |
| AC-OV-02 | **Given** đổi kỳ/Context, **when** dữ liệu đang tải, **then** không hiển thị số của kỳ/phạm vi cũ như số hiện tại (Context đổi → xóa số cũ) | 08 §8 |
| AC-OV-03 | **Given** Chart A, **when** cộng các điểm trong kỳ, **then** bằng K1 và K2 (cùng định nghĩa) | 07 §12 |
| AC-OV-04 | **Given** KPI không có dữ liệu, **then** hiển thị "—" kèm lý do, không phải 0 | 07 §12 |
| AC-OV-05 | **Given** Net Revenue = 0, **then** biên lợi nhuận "N/A" và % biến động không chia cho 0 | CAL |
| AC-OV-06 | **Given** góc nhìn Cash (nếu bật), **then** nhãn là "Tiền thu vào/Tiền chi ra/Dòng tiền ròng", không có chữ "Doanh thu/Lợi nhuận/P&L"; K4, K7, K8, Chart D không đổi | 07 §12 |
| AC-OV-07 | **Given** so sánh bật, **then** mỗi biến động nêu rõ kỳ so sánh bằng ngày cụ thể; chiều màu theo bảng "Chiều tốt" | 05 §19.2 |
| AC-OV-08 | **Given** click KPI/Chart/Attention, **then** điều hướng tới màn hình đích với đúng bộ lọc và có thể quay lại giữ nguyên trạng thái | FR-DSH-03 |
| AC-OV-09 | **Given** người dùng Branch Manager, **then** chỉ thấy số liệu và cảnh báo thuộc chi nhánh của mình; truy cập URL ngoài phạm vi bị chặn | EC-X |
| AC-OV-10 | **Given** người dùng không có quyền xem AR, **then** AT-01 và K7 không hiển thị và không có trong payload | 15 |
| AC-OV-11 | **Given** mỗi cảnh báo, **then** hiển thị quy tắc kích hoạt và số liệu kích hoạt; số lượng khớp danh sách đích sau khi lọc | US-09 |
| AC-OV-12 | **Given** một chart lỗi, **then** chỉ vùng đó lỗi và có "Thử lại"; các vùng khác dùng được | 13 |
| AC-OV-13 | **Given** Business mới, **then** Empty state onboarding; không hiển thị 0 | 13 |
| AC-OV-14 | **Given** giao dịch bị đảo (reversal), **then** KPI phản ánh bút toán đảo, Recent Transactions hiển thị cả hai dòng có badge | BR reversal |
| AC-OV-15 | **Given** kỳ đã đóng, **then** hiển thị chip "Đã đóng kỳ" và số liệu không đổi khi mở lại trang | BR period |
| AC-OV-16 | **Given** bàn phím, **then** toàn bộ KPI, chart (qua bảng thay thế), dòng giao dịch, bộ lọc thao tác được; focus ring rõ; WCAG 2.2 AA | `ux/09` |
| AC-OV-17 | **Given** màn hình mobile 375px, **then** không cuộn ngang trang; mục tiêu chạm ≥44px | 16 |
| AC-OV-18 | **Given** `prefers-reduced-motion`, **then** không còn animation ngoài thay đổi tức thời | `ux/11` |
| AC-OV-19 | **Given** số tiền lớn (≥ 10^12), **then** hiển thị đúng không mất độ chính xác (decimal) | NFR |
| AC-OV-20 | **Given** Export, **then** file nêu kỳ, phạm vi, góc nhìn, `as_of` và ghi audit | 15 |

> ID `AC-OV-xx` là ID đề xuất mới; chưa có test case tương ứng trong `docs/04`. Cần bổ sung TC (xem Phụ lục B).

## 20. RELATED BUSINESS RULES

| Quy tắc | Nội dung liên quan tới màn hình |
|---|---|
| CAL-001..010 | Công thức Net Revenue, Gross Profit, Operating Profit, Net Cash Flow, margin N/A khi Net Revenue = 0 |
| FIN-021, BR-008 | Số liệu tổng hợp phải tái tạo được và truy ngược về giao dịch nguồn (drill-down) |
| FIN-020 | Không sửa dữ liệu nguồn qua màn hình báo cáo/dashboard (màn hình chỉ đọc) |
| REV-002 | Ngày thu tiền không thay thế ngày ghi nhận doanh thu trong Accrual View |
| BUD-006 | Ngưỡng cảnh báo ngân sách cấu hình được (P1) |
| INV-I (invariants) | Tính nhất quán giữa báo cáo và sổ; số dư = tổng bút toán |
| Reversal | Không xóa giao dịch; điều chỉnh bằng bút toán đảo |
| Period closing | Kỳ đã đóng không đổi số |
| Revenue ≠ Collection; Expense ≠ Payment | Doanh thu/chi phí tính theo sự kiện (dồn tích), thu/chi theo tiền |

> Mã quy tắc đã đối chiếu với `docs/07` (FIN-020/021, BR-008, REV-002, BUD-006). Quy tắc Accrual/Cash View chưa có mã riêng ngoài REV-002 và FR-RPT-10.

---

## Quyết định cần chốt

| ID | Vấn đề | Đề xuất | Ảnh hưởng |
|---|---|---|---|
| D-01 | Switch Accrual/Cash: `ux/07` đặt trong dashboard P0, nhưng SRS FR-RPT-10 gán P1 | P0: chỉ Accrual cho KPI lợi nhuận + các chỉ số luôn là tiền (K4, Chart D) có nhãn rõ; switch ở P1 | Phạm vi MVP, mục 7, 11 |
| D-02 | "Tổng chi phí" chưa được định nghĩa | COGS + OpEx, không gồm thuế/chi phí tài chính; tooltip breakdown. Với P&L mẫu `docs/04` §14.1: 80tr + 45tr = 125tr | K2, Chart A/C, AC-OV-03 |
| D-03 | Cash Balance dùng loại số dư nào | Book balance mặc định, tooltip nêu Reconciled/Available | K4 |
| D-04 | Bộ lọc: FR-DSH-02 liệt kê Department/Project/Channel/BU, `ux/07` chỉ nêu Date/Compare | Branch ở Context Selector; 4 chiều còn lại ở "Bộ lọc khác" | Mục 11 |
| D-05 | Ngưỡng cảnh báo (low cash, AP due) chưa có cấu hình | Thêm 4 ConfigurationItem (mục 18.3) vào docs/02 | AT-02/03 |
| D-06 | Compare With: tùy chọn và chiều tốt/xấu theo KPI | Kỳ trước / Cùng kỳ năm trước / Không; bảng "Chiều tốt" (mục 7.1) | KPI |
| D-07 | Phạm vi "Giao dịch gần đây" | 10 dòng mới nhất, theo Context, không theo kỳ; gồm cả giao dịch đảo | Mục 9 |
| D-08 | KPI Net Profit, Tax Obligations, Budget Status (FR-DSH-01) phụ thuộc module P1 | Slot sẵn, bật theo feature flag | Mục 7.4 |
| D-09 | Màn hình mặc định & ma trận quyền theo vai trò chưa có permission keys | Chốt danh sách permission trong tài liệu bảo mật/phân quyền | Mục 3, 15 |
| D-10 | Export trên mobile | Ẩn ở mobile P0 | Mục 5.3 |
| D-11 | Ngưỡng "dữ liệu cũ" (15 phút) và cache 60s | Xác nhận cùng NFR | Mục 6, 13, 18 |

---

## Phụ lục A — SCR-OV-002 và SCR-OV-003 (P1, tóm tắt)

Chưa viết 20 mục đầy đủ vì ở P1 và phụ thuộc quyết định D-01/D-02 (định nghĩa chỉ số). Đề xuất viết sau khi chốt D-01..D-08, tái sử dụng khung header/filter/UI states/permission của tài liệu này.

- **SCR-OV-002 Financial Health**: các chỉ số sức khỏe (biên lợi nhuận, vòng quay công nợ, runway tiền…) — mỗi chỉ số phải có công thức trong CAL; nếu chưa có công thức thì không hiển thị.
- **SCR-OV-003 Business Activity**: khối lượng hoạt động (số giao dịch, theo kênh/chi nhánh); không hiển thị số tiền kết quả để tránh trùng với Financial Overview.

## Phụ lục B — Test case cần bổ sung (đề xuất)

Thêm nhóm `TC-OVW-01..20` vào `docs/04`, ánh xạ 1-1 với AC-OV-01..20; ưu tiên P0 cho AC-OV-01..05, 07..15. Chưa thêm vào `docs/04`/`docs/07` để tránh lệch số đếm cho đến khi spec được duyệt.

## Phụ lục C — Component sử dụng

`KPICard`, `ChartContainer`, `FilterBar`, `DateRangePicker`, `SegmentedControl`, `DropdownMenu`, `Popover`, `Combobox (multiple)`, `Collapsible`, `DataTable` (dạng rút gọn), `FinancialAmount`, `FinancialStatusBadge`, `Alert`, `Skeleton`, `EmptyState`, `Tooltip`, `Toast`, `ConfigurationSourceBadge` (không dùng ở màn hình này). Component nằm ở `ux/05` hoặc `ux/12`; không có component mới cho màn hình này.
