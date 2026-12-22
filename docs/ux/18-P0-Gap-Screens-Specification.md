# 18 — Screen Specification: Các màn hình P0 còn thiếu (Manual COGS, Fee Configuration, Income Tax Estimate)

> **Trạng thái: ĐỀ XUẤT — chờ duyệt.** Bổ sung cho `ux/13`–`ux/16`. Viết theo template 20 mục của `ux/07` §41; phần **kế thừa** từ `ux/14` (P-2 ma trận hành động, P-5 form, P-7 states), `ux/15` (F-5 cảnh báo), `ux/16` (P&L, metric M-xx) chỉ trỏ lại, không lặp.
> **Bối cảnh quyết định** (theo `ux/17`): Q10-A (màn hình P0 nhập COGS thủ công), Q09-A (Fee Management lên P0 → SCR-SET-007 lên P0), Q07-A (dòng thuế thu nhập ước tính ở P0, khóa cấu hình `report.income_tax_estimate`).
> **Đăng ký Screen ID** vào `ux/07` — xem Phần D.

| Screen ID | Tên | Loại | Ưu tiên | Module | Trạng thái ID |
|---|---|---|---|---|---|
| **SCR-INV-005** | Manual COGS (Giá vốn thủ công) | List + Create/Edit | **P0** | Inventory | **Mới** — đăng ký |
| **SCR-SET-007** | Fee Configuration | Configuration | **P0** (từ P1) | Settings | ID đã có, **đổi ưu tiên** |
| **SCR-SET-013** | Income Tax Estimate | Configuration | **P0** | Settings | **Mới** — đăng ký |

> **Lưu ý về giả định (cần xác nhận):** tên khóa `report.income_tax_estimate` do bạn cung cấp; **cấu trúc giá trị** (theo từng kỳ tài chính, số tiền cố định) và tên khóa `cogs.manual.granularity`, `fee.rule` là **đề xuất của mình**. Mọi tên quyền (`cogs.*`, `fee.config.*`, `tax_estimate.*`) là tạm, chờ Permission Matrix (`ux/17` Q34).

---

## Phần A — SCR-INV-005 Manual COGS

### A.1 Thông tin

| Trường | Giá trị |
|---|---|
| SCREEN ID / NAME | SCR-INV-005 — Manual COGS ("Giá vốn thủ công") |
| MODULE / PRIORITY / PAGE TYPE | Inventory / P0 / List + Create/Edit (Drawer) |
| PRIMARY USER | Accountant/Bookkeeper, Finance Manager |
| NGUỒN | FR-INV-03/04/05/08, US-06-03/04/07, BR-035, INV-007/008/010, TC-INV-02/05/06/09/10/12, EC-INV-11, V5 (`docs/07`) |

### A.2 Mục đích và phạm vi

Cho Business **không dùng quản lý tồn kho** (`Business.InventoryEnabled = false`, BR-035) ghi **giá vốn hàng bán (COGS) thủ công, đánh dấu ước tính**, để Gross Profit và P&L (`ux/16` dòng 5–6) có số. Không có số lượng, giá nhập, tồn kho — những thứ đó thuộc module Inventory (P1).

**Không làm:** nhập kho, xuất kho, định giá tồn, điều chỉnh tồn (P1, SCR-INV-001..004).

### A.3 Mục tiêu người dùng

| # | Mục tiêu |
|---|---|
| G1 | Ghi giá vốn cho một giao dịch doanh thu đã bán |
| G2 | (Nếu chọn cách ghi theo kỳ) ghi tổng giá vốn của một kỳ |
| G3 | Biết doanh thu nào/kỳ nào **chưa có giá vốn** (Gross Profit đang bị phóng đại) |
| G4 | Đảo giá vốn khi khách trả hàng |
| G5 | Xem tỷ suất lợi nhuận gộp sau khi nhập |

### A.4 Điểm vào / ra

**Vào:** Sidebar → Inventory → "Giá vốn"; Revenue Detail (nút **Ghi giá vốn**, `ux/14` SCR-REV-003); Revenue List (row action); P&L dòng COGS khi "Chưa theo dõi" (liên kết "Nhập giá vốn", `ux/16`); Settings Overview nếu cấu hình thiếu; cảnh báo AT-08 (A.12).
**Ra:** Revenue Detail (mở doanh thu liên quan), Profitability Reports (SCR-RPT-004), Create Expense (khi hàng trả bị hỏng — A.9).

> **Điều hướng khi nhóm Inventory còn P1:** ở P0, nhóm Inventory chỉ có một mục "Giá vốn". Đề xuất hiển thị là mục phẳng "Giá vốn" ngay dưới nhóm Revenue/Expenses hoặc nhóm Inventory thu gọn một mục; chốt ở D-A1.

### A.5 Bố cục

```
┌ Breadcrumb: Giá vốn ──────────────────────────────────────────────────┐
│ "Giá vốn (ước tính, nhập thủ công)"     [Cách ghi: Theo giao dịch ▾]   │
│ Banner: "Business chưa dùng quản lý tồn kho — giá vốn là số ước tính   │
│ do bạn nhập" (luôn hiển thị)                       [+ Ghi giá vốn]     │
├───────────────────────────────────────────────────────────────────────┤
│ Summary: Tổng giá vốn │ Doanh thu thuần │ Lợi nhuận gộp │ Biên LN gộp │
│          Độ phủ giá vốn: 82% doanh thu kỳ này đã có giá vốn  [Xem ▾]  │
├───────────────────────────────────────────────────────────────────────┤
│ Filters: [Kỳ][Doanh thu/Khách][Chi nhánh][Trạng thái][Cơ sở ước tính]  │
│ Tabs: [Đã ghi] [Chưa có giá vốn (n)]                                   │
│ Bảng                                                                   │
└───────────────────────────────────────────────────────────────────────┘
```
Tab **"Chưa có giá vốn"**: danh sách doanh thu Posted chưa có giá vốn (chế độ theo giao dịch) hoặc kỳ chưa có tổng giá vốn (chế độ theo kỳ) — là hàng đợi công việc chính.

### A.6 Cách ghi giá vốn (cấu hình, Business)

Một cấu hình `cogs.manual.granularity` (đề xuất; ConfigurationItem, ScopeType = Business, Kind = BusinessPolicy, **AffectsReporting = true** ⇒ có Version và EffectiveFrom, CFG-011):

| Giá trị | Ý nghĩa | Phù hợp |
|---|---|---|
| **Theo giao dịch** (mặc định) | Mỗi bản ghi giá vốn gắn với **một Revenue đã Posted** | Bán ít đơn, giá trị lớn, biết giá vốn từng đơn |
| **Theo kỳ** | Mỗi bản ghi là **tổng giá vốn của một kỳ tài chính** (tùy chọn theo Branch) | Bán nhiều đơn nhỏ, chốt giá vốn cuối kỳ |

Quy tắc loại trừ (INV-010: không ghi giá vốn hai lần cho cùng một lượng hàng):
1. Tại một thời điểm chỉ **một** cách có hiệu lực (theo EffectiveFrom); giao dịch/kỳ thuộc khoảng của cách nào chỉ nhập được theo cách đó.
2. Đổi cách ghi → tạo version mới có EffectiveFrom **≥ ngày đầu kỳ đang mở**; **không** đổi dữ liệu đã ghi và **không** viết lại kỳ đã Closed (CFG-013, PER-008). Hộp thoại xác nhận nêu: "Các kỳ trước ngày hiệu lực giữ cách ghi cũ."
3. Một kỳ đã có bản ghi theo cách A thì cách B **bị chặn** cho kỳ đó, kể cả khi đổi cấu hình, kèm liên kết tới bản ghi xung đột.
4. Quyền đổi: Owner/Admin/Finance Manager (`cogs.policy.manage`); ghi AuditLog kèm lý do (CFG-012).

Hiển thị cấu hình đang hiệu lực: chip "Cách ghi: Theo giao dịch — từ dd/mm/yyyy · v2" (tooltip lịch sử version).

**Chỉ hiển thị phương pháp được hỗ trợ** (`ux/07` SET-008): ở P0 chỉ có "Thủ công (ước tính)"; "Theo tồn kho" xuất hiện sau khi module Inventory bật.

### A.7 Danh sách

**Summary** (cùng bộ lọc, cùng `as_of`; metric M-05/M-06/M-07/M-08 của `ux/16`):

| Thẻ | Định nghĩa |
|---|---|
| Tổng giá vốn | Σ giá vốn **Posted** trong bộ lọc (M-06), trừ phần đã đảo |
| Doanh thu thuần | M-05 cùng kỳ/phạm vi (từ Revenue, không nhập tại đây) |
| Lợi nhuận gộp | M-07 = M-05 − M-06; nếu độ phủ < 100% → nhãn "Chưa đủ giá vốn" |
| Biên LN gộp | M-08; **N/A** khi M-05 = 0 |
| **Độ phủ giá vốn** | Chế độ theo giao dịch: Σ Net của doanh thu **đã** có giá vốn / Σ Net doanh thu Posted. Chế độ theo kỳ: số kỳ đã có giá vốn / số kỳ có doanh thu. Mục tiêu 100% |

**Cột (chế độ theo giao dịch):** Ngày ghi nhận · Doanh thu (Reference, Customer; link) · Chi nhánh · Cơ sở ước tính · Giá vốn · Doanh thu thuần liên quan · Biên % (N/A nếu Net = 0) · Trạng thái (Draft/Posted/Reversed) · Người nhập.
**Cột (chế độ theo kỳ):** Kỳ · Chi nhánh · Cơ sở ước tính · Giá vốn · Doanh thu thuần của kỳ · Biên % · Trạng thái · Người nhập.
Tổng ở cuối bảng; phân trang/sắp xếp server-side (`ux/14` P-3); mobile = card list.

**Bộ lọc:** Kỳ (`DateRangePicker`), Revenue/Customer (tìm), Chi nhánh (qua Context), Trạng thái, Cơ sở ước tính, Category doanh thu.

**Row actions** (theo `ux/14` P-2): View · Edit Draft · Post · Duplicate · **Reverse** · Mở doanh thu liên quan. Posted không sửa trực tiếp (FIN-016/017).

### A.8 Form Ghi giá vốn (Drawer; tuân `ux/14` P-5)

| Trường | Chế độ | Bắt buộc | Quy tắc |
|---|---|---|---|
| Doanh thu | Theo giao dịch | ✔ | Revenue **Posted**, chưa Reversed; hiển thị Net và giá vốn đã ghi; Revenue đã nằm trong kỳ chế độ "theo kỳ" → bị chặn |
| Kỳ tài chính | Theo kỳ | ✔ | Kỳ Open (Closing: chặn Post, cho Draft); mỗi (kỳ, chi nhánh) **một** bản ghi Posted hiệu lực (muốn đổi: Reverse + tạo mới) |
| Chi nhánh | Theo kỳ | ✘ | Trống = toàn Business; nếu đã có bản ghi toàn Business thì chặn bản ghi theo chi nhánh trùng kỳ (không cộng trùng, CAL-002) |
| Ngày ghi nhận | Cả hai | ✔ | **Mặc định = ngày ghi nhận của Revenue** (giá vốn ghi khi bán, FR-INV-03); theo kỳ: ngày cuối kỳ. Không thuộc kỳ Closed (EC-REV-11, PER-003) |
| Số tiền giá vốn | Cả hai | ✔ | `CurrencyInput` > 0 (ghi 0 không phải chức năng của màn hình này); decimal; không tự làm tròn |
| Cơ sở ước tính | Cả hai | ✔ | Select: *Giá nhập thực tế theo hóa đơn* · *Giá vốn trung bình ước tính* · *Tỷ lệ giá vốn/doanh thu* · *Khác*; cố định nhãn "Thủ công — ước tính" (FR-INV-04) |
| Ghi chú | Cả hai | ✘ | ≤ 500; khuyến nghị nêu cách tính |
| Đính kèm | Cả hai | ✘ | `FileUpload` (hóa đơn nhập, bảng tính) |
| Hàng trả/đảo | — | — | Không nhập ở đây; dùng Reverse hoặc Phần A.9 |

**Impact Preview (cập nhật khi nhập):**

| Dòng | Ví dụ |
|---|---|
| Doanh thu thuần | 1.000.000 |
| Giá vốn (bản ghi này) | 500.000 |
| Giá vốn đã ghi trước đó | 0 |
| **Lợi nhuận gộp sau khi ghi** | 500.000 |
| Biên lợi nhuận gộp | 50,0% |
| Tác động tiền/công nợ | "Không có — chỉ ảnh hưởng Giá vốn và Lợi nhuận gộp" |
| Ghi chú | "Giá vốn thủ công — ước tính" |

**Cảnh báo (không chặn, có xác nhận):** Giá vốn > Doanh thu thuần ("giá vốn lớn hơn doanh thu — bán lỗ hoặc nhập nhầm?"); giá vốn chiếm > 100% hoặc lệch mạnh so với biên trung bình của kỳ (ngưỡng do domain/cấu hình, D-A4).

**Footer:** Cancel · Lưu nháp · **Ghi sổ** (không có "Gửi duyệt" ở P0, theo `ux/17` Q03-A). Draft **không** vào báo cáo.

### A.9 Hàng trả lại và đảo giá vốn (FR-INV-05, BR-033, TC-INV-05/06)

Khi **Reverse** một Revenue, hoặc tạo **Sales Return/Refund** có liên quan, hộp thoại của `ux/14` P-6 hiển thị thêm mục **"Giá vốn liên quan"**:

| Tình huống | Hành vi UI |
|---|---|
| Đảo toàn bộ Revenue | Liệt kê giá vốn gắn kèm; mặc định **đảo toàn bộ** (COGS Reversal tham chiếu bản gốc, CAL-004) |
| Trả một phần | Gợi ý giá vốn đảo **theo tỷ lệ** (VD bán 10.000.000, giá vốn 6.000.000, hoàn 2.000.000 ⇒ gợi ý 1.200.000, TC-REV-05); người dùng sửa được; không vượt giá vốn đã ghi |
| Hàng **không bán lại được** (hỏng) | Không đảo giá vốn; chuyển sang **ghi tổn thất riêng** (Expense loại tổn thất/hư hỏng, mở `Create Expense` điền sẵn số tiền, TC-INV-06, INV-009) |
| Chế độ theo kỳ | Không có giá vốn gắn từng đơn → cảnh báo "Hãy điều chỉnh giá vốn kỳ {x} sau khi chốt" và hiển thị liên kết tạo bản ghi điều chỉnh |

COGS Reversal là bản ghi riêng (không xóa, không sửa bản gốc), hiển thị trong danh sách với badge "Đảo", liên kết hai chiều. Ngày đảo theo quy tắc kỳ: kỳ gốc Closed ⇒ ghi vào kỳ mở và tham chiếu bản gốc (PER-005, EC-REV-11).

### A.10 Quy tắc nghiệp vụ trên UI

1. **Không ghi hai lần** cho cùng một lượng hàng (INV-010, TC-INV-10): chặn theo A.6; thông báo nêu bản ghi xung đột.
2. **Business bật quản lý tồn kho** (P1): màn hình hiển thị banner "Giá vốn được ghi tự động theo tồn kho"; nút Ghi giá vốn bị vô hiệu kèm lý do; chi tiết xung đột Inventory ↔ Manual thuộc thiết kế Inventory (P1).
3. **Giá vốn thiếu** (FR-INV-08/INV-008 áp cho chế độ thủ công): Revenue Posted không có giá vốn ⇒ cờ "Chưa có giá vốn" ở danh sách Revenue, ở Detail, tab "Chưa có giá vốn" và cảnh báo AT-08; **không** tự gán giá vốn 0 (INV-006 tinh thần). *Đây là diễn giải: INV-008 gốc nói về sản phẩm có giá vốn 0.*
4. **P&L** (`ux/16` dòng 5): có giá vốn ⇒ dòng COGS có nhãn "Giá vốn thủ công — ước tính", drill-down về danh sách này; **không có bản ghi nào và có doanh thu** ⇒ "Chưa theo dõi" (không phải 0); độ phủ < 100% ⇒ Gross Profit gắn "Chưa đủ giá vốn".
5. **Kỳ đã Closed:** không nhập/sửa; muốn thay đổi ⇒ Adjustment ở kỳ mở có lý do và tham chiếu (PER-003..005).
6. **Idempotency, dirty-guard, xung đột phiên bản, bàn phím:** như `ux/14` P-5.8..14.

### A.11 UI States

Dùng `ux/14` P-7. Riêng:

| Trạng thái | Hiển thị |
|---|---|
| Empty (chưa có doanh thu) | "Chưa có doanh thu để ghi giá vốn" + liên kết Tạo doanh thu |
| Empty (có doanh thu, chưa có giá vốn) | Tab "Chưa có giá vốn" nổi bật + hướng dẫn 1 dòng "Ghi giá vốn để biết lợi nhuận gộp" |
| Policy chưa cấu hình | Dùng mặc định "Theo giao dịch" và hiển thị chip "Mặc định" |
| Kỳ Closed | Dòng bị khóa, tooltip lý do |
| Inventory bật | Banner A.10.2, vô hiệu hóa ghi mới |

### A.12 Tích hợp với tài liệu khác (cần cập nhật khi duyệt)

| Nơi | Thay đổi |
|---|---|
| `ux/14` SCR-REV-003 | Thêm section **"Giá vốn thủ công"** (số tiền, số bản ghi, "Chưa có giá vốn" + nút Ghi giá vốn) |
| `ux/14` SCR-REV-002 | (Tùy chọn, D-A2) Trường "Giá vốn ước tính" trong cùng form khi chế độ theo giao dịch; tạo bản ghi liên kết lúc Post |
| `ux/14` P-6 | Thêm mục "Giá vốn liên quan" (A.9) |
| `ux/13` Attention | Thêm **AT-08** "Doanh thu chưa có giá vốn" (điều kiện: Revenue Posted, Business không dùng tồn kho, giá vốn = null; đích SCR-INV-005 tab "Chưa có giá vốn"; quyền `cogs.view`) |
| `ux/16` SCR-RPT-004 | COGS "Chưa theo dõi" khi chưa có bản ghi; nhãn "ước tính" |
| Settings Overview (SET-001) | Mục cấu hình thiếu: "Cách ghi giá vốn" (mặc định có sẵn nên chỉ nhắc nhẹ) |

### A.13 Dữ liệu

`GET /cogs/manual?…` → `{items, total, summary{total_cogs, net_revenue, gross_profit, gross_margin, coverage}, as_of}`; `POST /cogs/manual` (`intent: draft|post`, `idempotency_key`, `granularity`, `revenue_id|period_id+branch_id`, `amount` chuỗi decimal, `basis`, `note`, `attachments`); `POST /cogs/manual/{id}/reverse` (`reason`, `amount?`, `link_loss_expense?`); `GET /cogs/manual/uncovered` (hàng đợi). Mỗi bản ghi: `source = "manual_estimate"`, `version`, `status`, `config_version` (granularity). Journal: Nợ COGS / có "đối ứng giá vốn" **không phải Inventory** (không có tồn kho) — **chốt bút toán đối ứng với domain** (D-A3).

### A.14 Quyền

| Vai trò | Xem | Ghi nháp | Ghi sổ | Reverse | Đổi cách ghi |
|---|---|---|---|---|---|
| Owner, Admin, Finance Manager | ✔ | ✔ | ✔ | ✔ | ✔ |
| Accountant | ✔ | ✔ | Theo cấu hình | ✘ (đề xuất) | ✘ |
| Branch Manager | Chi nhánh | ✘ | ✘ | ✘ | ✘ |
| Viewer | Theo cấp | ✘ | ✘ | ✘ | ✘ |

### A.15 Responsive

Desktop: bảng + Drawer 480px. Tablet: Drawer toàn chiều cao. Mobile: bảng thành card list, form là màn hình đầy đủ, Preview ở footer (bottom sheet), tab "Chưa có giá vốn" lên đầu.

### A.16 Tiêu chí nghiệm thu

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-CG-01 | Doanh thu 1.000.000, ghi giá vốn 500.000 ⇒ COGS +500.000, Gross Profit +500.000, không đổi Cash/AR/AP | TC-INV-02, US-06-03 |
| AC-CG-02 | Bản ghi hiển thị nhãn "Thủ công — ước tính" và có Cơ sở ước tính; báo cáo gắn nhãn tương ứng | TC-INV-12, BR-035, FR-INV-04 |
| AC-CG-03 | Business chưa chọn phương pháp tồn kho vẫn ghi được giá vốn thủ công; không chặn bởi thiếu Costing Method | TC-INV-12, EC-INV-11 |
| AC-CG-04 | Không thể ghi hai lần: bản ghi theo kỳ chặn bản ghi theo giao dịch cùng kỳ và ngược lại; báo bản ghi xung đột | TC-INV-10, INV-010 |
| AC-CG-05 | Draft không ảnh hưởng báo cáo; chỉ Posted | `ux/14` P-1 |
| AC-CG-06 | Doanh thu Posted chưa có giá vốn xuất hiện ở tab "Chưa có giá vốn" và cờ ở Revenue; không bị tính giá vốn 0 | INV-008 (diễn giải), V5 |
| AC-CG-07 | Trả hàng 2.000.000 của đơn 10.000.000 giá vốn 6.000.000 ⇒ gợi ý đảo 1.200.000; đảo xong COGS ròng 4.800.000, bản gốc giữ lịch sử | TC-REV-05, TC-INV-05 |
| AC-CG-08 | Hàng hỏng không đảo giá vốn mà mở Expense tổn thất điền sẵn | TC-INV-06 |
| AC-CG-09 | Đảo giá vốn tham chiếu bản gốc; không xóa/sửa bản gốc | CAL-004, FIN-018 |
| AC-CG-10 | Ngày thuộc kỳ Closed bị chặn; điều chỉnh ghi vào kỳ mở có tham chiếu | EC-REV-11, PER-003 |
| AC-CG-11 | Đổi cách ghi giá vốn có hiệu lực từ ngày chọn; dữ liệu/kỳ cũ không đổi; kỳ Closed không bị viết lại | CFG-011, CFG-013 |
| AC-CG-12 | Net Revenue = 0 ⇒ biên % hiển thị N/A | EC-X-08 |
| AC-CG-13 | Giá vốn > doanh thu thuần ⇒ cảnh báo có xác nhận, không chặn | A.8 |
| AC-CG-14 | P&L: có giá vốn thì COGS có nhãn ước tính và drill-down; chưa có bản ghi mà có doanh thu thì "Chưa theo dõi" | `ux/16` AC-RPT-F10 |
| AC-CG-15 | Tổng giá vốn danh sách = dòng COGS trong P&L cùng bộ lọc | CAL-003 |
| AC-CG-16 | Quyền: Branch Manager chỉ xem chi nhánh mình; Accountant không đảo; ngoài phạm vi bị chặn | EC-X |
| AC-CG-17 | Số lớn/thập phân không mất chính xác; bàn phím; idempotency | EC-X-11, EC-X-02 |

---

## Phần B — SCR-SET-007 Fee Configuration

### B.1 Thông tin

| Trường | Giá trị |
|---|---|
| SCREEN ID / NAME | SCR-SET-007 — Fee Configuration |
| MODULE / PRIORITY / PAGE TYPE | Settings / **P0** (đổi từ P1, `ux/17` Q09-A) / Configuration |
| PRIMARY USER | Finance Manager, Business Admin |
| NGUỒN | FR-FEE-01..04, US-07-08..10, FEE-001..005, BR-014, TC-FEE-01..04, EC-FEE-01..04, CFG-001..015, EC-CFG-02/06/07/10, `docs/02` §2 (ConfigurationItem), §10 (FeeCategory, FeeTransaction, Settlement) |

### B.2 Mục đích

Định nghĩa **quy tắc phí** (phí sàn, phí thanh toán, ngân hàng, vận chuyển, hoa hồng, dịch vụ, phạt, khác) theo kênh để: (1) gợi ý số phí khi ghi nhận doanh thu/đối soát, (2) **luôn ghi phí riêng, không làm giảm Gross Revenue** (FEE-002/004, BR-014), (3) phân biệt Fee với Tax (TC-FEE-04). Màn hình **cấu hình**, không ghi giao dịch phí.

### B.3 Vào/ra

**Vào:** Settings Overview → "Tax & Fee"; Create Revenue (liên kết "Quản lý quy tắc phí"); báo cáo/đối soát (khi thiếu quy tắc). **Ra:** SET-002 (xem cấu hình hiệu lực theo kế thừa), Revenue Channels (SCR-REV-005, P1), Payment Methods (SET-005, P1, "Fee Policy" sẽ tham chiếu quy tắc ở đây), Audit Log.

### B.4 Mô hình cấu hình (kế thừa, version, hiệu lực)

Mỗi quy tắc phí là một **ConfigurationItem** (`ConfigurationKey = fee.rule`, đề xuất) thuộc nhóm `Fee`; `Kind = BusinessPolicy`; **`AffectsReporting = true`** ⇒ bắt buộc Version + EffectiveFrom (CFG-011); `AllowedScopes = Business, Branch` (Store/Branch override nếu cho phép, CFG-005).

Kế thừa: System (không có quy tắc mặc định — chỉ **mẫu ngành** không kèm tỷ lệ) → Business → Store/Branch. Hiển thị bằng `ConfigurationSourceBadge` (`ux/12` A7): *Kế thừa từ Business* / *Override tại Store* / *Mặc định hệ thống*. Cấp trên đổi chỉ ảnh hưởng cấp dưới **chưa override** (CFG-008).

### B.5 Danh sách quy tắc

**Cột:** Tên · Loại phí (FeeCategory) · Phương pháp tính · Mức (% và/hoặc số cố định) · Cơ sở tính (Base) · Kênh · Xử lý ghi nhận · Phương thức đối trừ · Phạm vi + badge nguồn · Hiệu lực từ–đến · Version · Trạng thái (Active / Sắp hiệu lực / Hết hiệu lực / Ngừng).

**Bộ lọc:** Loại phí · Kênh · Trạng thái · Phạm vi · **"Hiệu lực tại ngày"** (mặc định hôm nay; xem quy tắc nào áp dụng cho một ngày bất kỳ).

**Hành động:** Tạo quy tắc · Tạo từ mẫu ngành · Sửa (tạo version mới) · Nhân bản · Ngừng áp dụng · Override tại Store · Khôi phục kế thừa · Xem lịch sử version · Tính thử.

**Mẫu ngành** (Industry Template, chỉ dùng khi chọn rõ, CFG order 2.3): điền sẵn **tên và loại phí** theo kênh phổ biến, **để trống tỷ lệ**; hệ thống **không** kèm mức phí cụ thể của bất kỳ sàn nào (mức phí đổi theo thời gian, người dùng tự nhập từ hợp đồng).

### B.6 Form Tạo/Sửa quy tắc (Drawer; `ux/14` P-5)

| Trường (`ux/07`) | Bắt buộc | Quy tắc |
|---|---|---|
| **Fee Name** | ✔ | ≤ 100; trùng tên cùng loại+kênh+phạm vi ⇒ cảnh báo |
| **Fee Type** | ✔ | 8 giá trị FeeCategory: MarketplaceFee, PaymentProcessingFee, BankFee, DeliveryFee, Commission, ServiceFee, Penalty, OtherFee. **Không suy từ tên** (CAL-009) |
| **Calculation Method** | ✔ | *Phần trăm* · *Số cố định mỗi giao dịch* · *Phần trăm + số cố định* · *Nhập tay mỗi lần* (không tự tính, dùng cho Penalty/phí phát sinh). Bậc thang/cap: P1 |
| **Rate / Fixed Amount** | Theo phương pháp | % ∈ (0, 100], tối đa 4 số lẻ; số cố định ≥ 0, đúng tiền tệ Business; *Nhập tay* thì ẩn. Ít nhất một thành phần > 0 |
| Cơ sở tính (Base) | ✔ khi có % | *Gross Revenue* · *Gross − Giảm giá* · *Net Revenue*. Mặc định đề xuất: *Gross − Giảm giá* (D-B2). Tính trên Net rồi bị trả hàng ⇒ cách điều chỉnh phí phải chốt (EC-EXP-12, D-B3) |
| **Channel** | ✔ | `Combobox multiple` hoặc "Tất cả kênh" (kênh cụ thể có ưu tiên cao hơn "Tất cả") |
| **Recognition Treatment** | ✔ | P0 chỉ một giá trị: **Ghi Fee Expense riêng theo ngày phát sinh** (FEE-001, FR-FEE-03). *Không* có tùy chọn "trừ vào doanh thu" (BR-014, FEE-004). Hiển thị cố định kèm giải thích |
| Phương thức đối trừ (Settlement Mode) | ✔ | *Khấu trừ trực tiếp từ tiền sàn chuyển* (`DeductedFromPayment = true`) · *Thanh toán/bị trừ riêng (Payable)*. Quyết định Cash giảm khi nào (FEE-S02, TC-FEE-02) |
| Dòng báo cáo | Chỉ đọc | Hiển thị nhóm P&L theo `ReportMapping` hiện hành (VD "Operating Expenses › Phí kênh bán"); sửa ở cấu hình báo cáo, **không hard-code** (FR-RPT-08) |
| **Effective From** | ✔ | Không thuộc kỳ Closed; tương lai được phép (EC-CFG-02) |
| Effective To | ✘ | ≥ From |
| Trạng thái | ✔ | Active / Deprecated / Disabled |
| Lý do thay đổi | ✔ khi sửa quy tắc đang Active | Ghi AuditLog (CFG-012) |
| Ghi chú | ✘ | Nơi nêu hợp đồng/nguồn mức phí |

**Phí và thuế:** số phí ở đây **chưa gồm thuế**; thuế trên phí (nếu có) thuộc Tax (P1) — hai domain **không** dùng chung (TC-FEE-04, `docs/02` §10).

**Tính thử** (panel Preview, luôn hiển thị): nhập Gross và Giảm giá mẫu ⇒ hiển thị *Gross Revenue (không đổi)*, từng khoản phí, *Net Settlement dự kiến*. Ví dụ TC-FEE-01: Gross 1.000.000, phí sàn 5% = 50.000, phí thanh toán 1% = 10.000 ⇒ **Gross Revenue 1.000.000**, phí 60.000, **Net Settlement 940.000**; nhãn "Dự kiến — số thực nhận lấy từ đối soát".

### B.7 Quy tắc kiểm tra

| Mã | Quy tắc | Liên kết |
|---|---|---|
| FC-V01 | **Không chồng lấn hiệu lực** cùng (Loại phí, Kênh, Phạm vi): chặn và nêu khoảng chồng | EC-CFG-07, TC-CFG-06 |
| FC-V02 | Sửa quy tắc Active ⇒ **tạo version mới**; version cũ tự đặt `Effective To = From mới − 1`; dialog hiển thị cả hai trước khi lưu | CFG-011 |
| FC-V03 | Hiệu lực bắt đầu trong kỳ Closed bị chặn; báo cáo kỳ đã khóa không đổi | CFG-013, PER-008 |
| FC-V04 | Quy tắc đã được giao dịch tham chiếu **không xóa vật lý** — chỉ Ngừng/Deprecated | CFG-015, EC-CFG-10 |
| FC-V05 | Ngừng áp dụng ⇒ không dùng cho giao dịch mới sau `Effective To`; lịch sử vẫn đọc được | CFG-014 |
| FC-V06 | Hiệu lực đặt lùi: áp dụng theo **ngày phát sinh** của giao dịch (đề xuất), **không** tự tính lại phí đã ghi | EC-CFG-06, D-B4 |
| FC-V07 | Override tại Store chỉ khi `AllowedScopes` cho phép; cấp dưới không đổi cấp trên | CFG-005/006 |
| FC-V08 | Gỡ override ⇒ về kế thừa; giao dịch đã ghi giữ nguyên | CFG-007, EC-CFG-08 |
| FC-V09 | Hai tỷ lệ/phương pháp mâu thuẫn cho cùng kênh trong cùng thời điểm ⇒ chặn (không tự chọn) | EC-CFG-07 |

**Xem trước ảnh hưởng khi lưu** (`ux/04` §11.6 Configuration Pattern): "Áp dụng cho giao dịch phát sinh từ dd/mm/yyyy · n Store đang kế thừa sẽ nhận · giao dịch đã ghi nhận không đổi."

### B.8 Trạng thái, quyền, responsive

States như `ux/14` P-7; Empty: "Chưa có quy tắc phí. Bạn vẫn ghi phí thủ công được — thêm quy tắc để hệ thống gợi ý số phí." + [Tạo quy tắc][Tạo từ mẫu ngành].

| Vai trò | Xem | Tạo/Sửa/Ngừng | Override Store |
|---|---|---|---|
| Owner, Admin, Finance Manager | ✔ | ✔ | ✔ |
| Accountant | ✔ | ✘ | ✘ |
| Branch Manager | Phạm vi chi nhánh | ✘ (hoặc override nếu được cho phép) | Theo cấu hình |
| Viewer | ✘ | ✘ | ✘ |

Responsive: bảng → card list (Tên, Loại, Mức, Kênh, Hiệu lực, badge nguồn); Drawer toàn màn hình trên mobile; "Tính thử" nằm dưới form.

### B.9 Dữ liệu

`GET /config/fee-rules?scope&as_of&channel&type` (trả giá trị **hiệu lực đã resolve** + `inherited_from`, `version`, `effective_from/to`, `status`); `POST /config/fee-rules` (kèm `reason`, `idempotency_key`); `POST /config/fee-rules/{id}/versions`; `POST /config/fee-rules/preview` (tính thử, làm tròn theo `Business.RoundingPolicy`); `GET /config/fee-rules/{id}/history`. Số tiền/tỷ lệ là chuỗi decimal; **làm tròn theo chính sách Business** (FIN-012/013), hiển thị chỉ đọc "Làm tròn: theo cấu hình Business".

### B.10 Tiêu chí nghiệm thu

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-FC-01 | Tạo quy tắc đủ trường `ux/07` (Name, Type, Method, Rate/Fixed, Channel, Recognition Treatment, Effective Date) và lưu có Version | SET-007, CFG-011 |
| AC-FC-02 | Tính thử Gross 1.000.000, phí sàn 5%, phí thanh toán 1% ⇒ Gross Revenue 1.000.000, phí 60.000, Net Settlement 940.000; Gross không bị trừ | TC-FEE-01, EC-FEE-01 |
| AC-FC-03 | Không có tùy chọn ghi phí như giảm trừ doanh thu; Recognition Treatment cố định "Fee Expense riêng" | FEE-002/004, BR-014 |
| AC-FC-04 | Settlement Mode phân biệt "khấu trừ trực tiếp" và "Payable"; mô tả nêu khi nào Cash giảm | TC-FEE-02, FEE-003 |
| AC-FC-05 | Hai quy tắc chồng lấn hiệu lực cùng loại+kênh+phạm vi bị chặn, nêu khoảng chồng | EC-CFG-07 |
| AC-FC-06 | Sửa quy tắc Active tạo version mới, version cũ đóng đúng ngày; lịch sử xem được | CFG-011 |
| AC-FC-07 | Quy tắc hiệu lực tương lai không đổi giao dịch hiện tại; từ ngày hiệu lực mới được áp | EC-CFG-02, CFG-S06 |
| AC-FC-08 | Đổi quy tắc sau khi kỳ Closed: báo cáo kỳ đã khóa không đổi | CFG-013, TC-CFG-14 |
| AC-FC-09 | Quy tắc đã dùng không xóa vật lý; Ngừng áp dụng không ảnh hưởng lịch sử | CFG-015, EC-CFG-10 |
| AC-FC-10 | Override tại Store hiển thị badge nguồn; gỡ override về kế thừa; cấp trên không bị đổi | CFG-005..007 |
| AC-FC-11 | Cấp trên đổi giá trị chỉ ảnh hưởng Store chưa override; hiển thị số Store bị ảnh hưởng trước khi lưu | CFG-008 |
| AC-FC-12 | Mỗi thay đổi ghi AuditLog (trước/sau, lý do, người) | CFG-012, TC-CFG-15 |
| AC-FC-13 | Fee Type không suy từ tên; dòng báo cáo lấy từ ReportMapping, không hard-code | CAL-009, FR-RPT-08 |
| AC-FC-14 | Fee và Tax hiển thị độc lập; số phí chưa gồm thuế | TC-FEE-04 |
| AC-FC-15 | Người không có quyền không thấy nút Tạo/Sửa; URL trực tiếp bị chặn | EC-X, EC-PER-09 |
| AC-FC-16 | Mẫu ngành không chứa tỷ lệ phí cụ thể | B.5 |
| AC-FC-17 | Lưu idempotent (nhấp đúp không tạo hai version); số lớn/thập phân không mất chính xác | EC-X-02, EC-X-11 |

### B.11 Khoảng trống Fee P0 nằm **ngoài** SCR-SET-007 (cần quyết định)

Nâng Fee Management lên P0 (FR-FEE-02..04, US-07-08..10) cần thêm những chỗ mà **chưa tài liệu UX nào có**. Màn hình cấu hình này **chưa đủ** để người dùng thực sự ghi và đối soát phí:

| # | Nhu cầu P0 | Hiện trạng | Đề xuất |
|---|---|---|---|
| F1 | **Ghi phí cùng doanh thu qua sàn** (US-07-08, TC-FEE-01): Gross 1.000.000, phí 50.000 + 10.000, Net Settlement 940.000 | `ux/14` SCR-REV-002 **không có** section phí; chỉ nhắc BR-014 | Thêm section **"Phí kênh bán"** vào Create Revenue (gợi ý từ SET-007, sửa được; mỗi dòng có Loại phí, số tiền, Settlement Mode); Impact Preview thêm "Phí", "Net Settlement dự kiến", "Phải thu từ sàn" |
| F2 | **Phí phát sinh chưa bị trừ khỏi tài khoản** (US-07-10, TC-FEE-02) | Chưa có UI | Khoản phải thu/phải trả "Settlement" hiển thị ở Receivables/Payables (`ux/15`), Cash chưa giảm |
| F3 | **Đối soát doanh thu – phí – tiền thực nhận theo kỳ thanh toán sàn** (US-07-09 P0, TC-FEE-03, EC-FEE-03/04; thực thể `Settlement`) | **Không có màn hình**: SCR-FIN-011 là đối soát *tài khoản ngân hàng* (P1), khác nghiệp vụ này | **Cần màn hình mới** (đề xuất `SCR-FIN-013 Settlement Reconciliation`, P0) — chưa đặc tả vì chưa được đăng ký/quyết định |
| F4 | Phí ngân hàng/phạt ghi như chi phí thông thường | Đã có Create Expense (`ux/14`) | Thêm lựa chọn "Loại phí" để Expense tạo `FeeTransaction` thay vì chi phí thường (hoặc dùng Expense Category = Fee), chốt D-B5 |

→ **Quyết định D-B1:** đăng ký thêm F3 (và sửa F1, F2) để hoàn tất Fee P0, **hoặc** hạ phạm vi Fee P0 xuống "ghi phí riêng (F1, F4), đối soát sàn để P1".

---

## Phần C — SCR-SET-013 Income Tax Estimate

### C.1 Thông tin

| Trường | Giá trị |
|---|---|
| SCREEN ID / NAME | SCR-SET-013 — Income Tax Estimate ("Thuế thu nhập ước tính") |
| MODULE / PRIORITY / PAGE TYPE | Settings / P0 / Configuration |
| PRIMARY USER | Finance Manager, Business Owner |
| KHÓA CẤU HÌNH | `report.income_tax_estimate` (Group = Reporting; Kind = BusinessPolicy; `AffectsReporting = true`; `AllowedScopes = Business`) |
| NGUỒN | `ux/17` Q07-A; `ux/16` P&L dòng 12–13, M-14/M-15, D-04; TC-RPT-01; TAX-007/009, CFG-011/012/013, PER-006/008, EC-PER-05 |

### C.2 Mục đích

Cho người dùng nhập **số thuế thu nhập doanh nghiệp ước tính theo từng kỳ tài chính** để P&L có dòng 12 *Income Tax Expense* và tính được *Net Profit* ở P0, khi module Thuế (P1) chưa có. Đây là **số quản trị ước tính**, **không** phải số phải nộp hay số kê khai (TAX-009, BR-041).

**Không làm:** tính thuế theo luật, nhập thuế suất, lập tờ khai, ghi nộp thuế, Tax Obligation (đều thuộc Tax P1, SET-006).

### C.3 Vào/ra

**Vào:** Settings → "Tax & Fee"; P&L dòng 12 ("Nhập/sửa" nếu có quyền); Settings Overview (cấu hình thiếu); Close-period checklist (khi có SET-009). **Ra:** SCR-RPT-004 (xem kết quả), Audit Log.

### C.4 Bố cục

```
┌ Settings › Thuế thu nhập ước tính ─────────────────────────────────────┐
│ Banner cố định: "Số ước tính để lập báo cáo quản trị — không phải số    │
│ thuế phải nộp hay số kê khai."                                         │
│ Năm tài chính: [2026 ▾]                                  [+ Nhập kỳ]    │
├────────────────────────────────────────────────────────────────────────┤
│ Kỳ │ Trạng thái kỳ │ LN trước thuế (tham chiếu) │ Thuế ước tính │ Tỷ lệ │ Trạng thái │
│ 12/2026 │ Đang mở │ 69.000.000 │ 10.000.000 │ 14,5% │ Đã nhập │ [Sửa]     │
│ 11/2026 │ Đã đóng │ 58.000.000 │ 9.000.000  │ 15,5% │ Khóa    │ [Điều chỉnh]│
│ 10/2026 │ Đã đóng │ 40.000.000 │ —          │ N/A   │ Chưa nhập│ [Điều chỉnh]│
└────────────────────────────────────────────────────────────────────────┘
```
*(Số trong wireframe là minh họa.)*

### C.5 Dữ liệu và cấu trúc cấu hình

Mỗi dòng = **một ConfigurationItem** `report.income_tax_estimate` với `ScopeType = Business`, `EffectiveFrom = ngày đầu kỳ`, `EffectiveTo = ngày cuối kỳ`, `Version` tăng mỗi lần sửa, `Status`. Giá trị JSON đề xuất:

```json
{ "period_id": "…", "amount": "10000000.00", "currency": "VND",
  "basis": "advisor|profit_percent|other", "note": "…",
  "kind": "estimate|adjustment", "adjusts_period_id": null }
```
Một kỳ chỉ có **một** giá trị hiệu lực (EC-CFG-07, không chồng lấn). Đúng nguyên tắc "một bảng cấu hình, resolve khi đọc" của `docs/02` §2.

### C.6 Bảng kỳ

| Cột | Mô tả |
|---|---|
| Kỳ tài chính | Theo cấu hình Financial Period; mặc định cột "Năm tài chính" lọc |
| Trạng thái kỳ | Open / Closing / Closed (`docs/02` §14) |
| Lợi nhuận trước thuế (tham chiếu) | M-13 của kỳ (**chỉ đọc**, tính từ báo cáo; "Không khả dụng" nếu thiếu dữ liệu) |
| Thuế ước tính | Số nhập; `—` nếu **chưa nhập** (**null ≠ 0**) |
| Tỷ lệ hiệu dụng | Thuế ước tính / LN trước thuế; **N/A** khi LN trước thuế ≤ 0 hoặc chưa nhập (chỉ để người dùng đối chiếu, không dùng tính toán) |
| Cơ sở / Ghi chú | basis + note |
| Trạng thái | Chưa nhập · Đã nhập · Khóa (kỳ Closed) · Có điều chỉnh |
| Cập nhật | Người, thời điểm, version |

Hành động theo hàng: **Nhập/Sửa** (kỳ Open/Closing), **Điều chỉnh** (kỳ Closed), **Xem lịch sử**, **Sao chép từ kỳ trước** (điền số, người dùng xác nhận), **Xóa giá trị** (đặt về "chưa nhập" bằng version mới, giữ lịch sử).

### C.7 Form Nhập/Sửa (Drawer; `ux/14` P-5)

| Trường | Bắt buộc | Quy tắc |
|---|---|---|
| Kỳ tài chính | ✔ (cố định khi sửa) | Kỳ Open/Closing; kỳ Closed → chỉ qua "Điều chỉnh" |
| Thuế thu nhập ước tính | ✔ | `CurrencyInput` ≥ 0; **0 là giá trị hợp lệ** ("không phát sinh thuế ước tính"), khác với chưa nhập; decimal; không tự làm tròn; hoàn thuế/giá trị âm không hỗ trợ ở P0 (EC-TAX-06 thuộc P1) |
| Cơ sở ước tính | ✘ | *Theo tư vấn/kế toán thuế* · *Theo % lợi nhuận* · *Khác* — chỉ ghi chú, **không** dùng để tính |
| Ghi chú | ✘ | ≤ 500 |
| Lý do thay đổi | ✔ khi sửa giá trị đã có | AuditLog |

**Preview tác động:** LN trước thuế kỳ (tham chiếu) → thuế nhập → **Net Profit dự kiến** (M-15 = M-13 − M-14) và tỷ lệ hiệu dụng; nhãn "Dự kiến — hiển thị chính thức ở Profitability Reports".

**Điều chỉnh kỳ đã đóng:** bản ghi `kind = adjustment`, `adjusts_period_id = kỳ gốc`, **ngày hiệu lực thuộc kỳ đang mở**; lý do bắt buộc; quyền riêng; hiển thị ở P&L kỳ mở dưới dòng 12 với chú thích "gồm điều chỉnh thuế ước tính kỳ {x}" (PER-005, CFG-013, EC-PER-05). **Không** sửa snapshot kỳ đã khóa.

### C.8 Quy tắc hiển thị trong báo cáo (tích hợp `ux/16`)

| Tình huống trong khoảng báo cáo | Dòng 12 – Income Tax Expense | Dòng 13 – Net Profit |
|---|---|---|
| Mọi kỳ trong khoảng **đã nhập** | Σ thuế ước tính (+ điều chỉnh), chip "Ước tính", link nguồn | = PBT − dòng 12 |
| **Chưa nhập kỳ nào** | "Chưa theo dõi" | Hiển thị **"Net Profit (chưa gồm thuế)"** = PBT; không gọi là Net Profit đầy đủ |
| **Nhập một phần** | Σ các kỳ đã nhập + banner "Thiếu ước tính cho: 10/2026, 11/2026" | "Net Profit (chưa đủ thuế ước tính)" |
| Khoảng ngày **không khớp ranh giới kỳ** (VD 5–20/12) | "Không khả dụng" + tooltip "Khoảng ngày không khớp kỳ tài chính" | "Net Profit (chưa gồm thuế)" |
| Context là **Store/Branch** | "Chỉ có ở cấp Business" (không phân bổ, D-C2) | "(chưa gồm thuế)" |
| Module Thuế P1 đã bật và có `TaxObligation` Estimated | Dùng **TaxObligation**, bỏ qua giá trị ở đây để **không cộng trùng**; màn hình này chuyển **chỉ đọc** kèm banner | Theo Tax module |

Áp cho cả Overview (KPI Net Profit trên `ux/13` ở P1) — dùng **cùng** quy tắc. Dòng 12 **không bao giờ** hiển thị 0 khi chưa nhập (F10 `ux/16`).

### C.9 Quy tắc nghiệp vụ

1. **Không chồng lấn**, một kỳ một giá trị (EC-CFG-07); sửa tạo version mới (CFG-011).
2. Kỳ **Closed** không sửa trực tiếp; thay đổi chỉ qua Điều chỉnh ở kỳ mở; báo cáo kỳ đã khóa **không đổi** (CFG-013, PER-006/008, TC-INVT-15).
3. Kỳ **Open/Closing**: sửa được; Closing — cảnh báo "Kỳ đang đóng".
4. Mọi thay đổi ghi AuditLog (giá trị trước/sau, lý do, người) (CFG-012).
5. Số ước tính **phân biệt với thuế đã xác nhận** (TAX-007): luôn gắn nhãn "Ước tính", không có trạng thái "Confirmed".
6. Không có tính thuế tự động, không thuế suất, không dự đoán; công thức duy nhất là Net Profit = PBT − thuế ước tính (M-15).
7. Nhắc nhập: kỳ sắp đóng thiếu giá trị ⇒ mục cảnh báo trong Settings Overview và (khi có SET-009) trong checklist đóng kỳ.

### C.10 UI States, quyền, responsive

States như `ux/14` P-7; Empty: "Chưa nhập thuế ước tính. Net Profit sẽ hiển thị 'chưa gồm thuế' cho tới khi bạn nhập." + [Nhập kỳ đầu tiên].

| Vai trò | Xem | Nhập/Sửa | Điều chỉnh kỳ đóng |
|---|---|---|---|
| Owner | ✔ | ✔ | ✔ |
| Admin, Finance Manager | ✔ | ✔ | ✔ (đề xuất) |
| Accountant | ✔ (đề xuất) | ✘ | ✘ |
| Branch/Department Manager, Viewer | ✘ | ✘ | ✘ |

(Lợi nhuận và thuế là dữ liệu nhạy cảm cấp Business; quyền tạm — chờ Permission Matrix.)

Responsive: bảng → card list (Kỳ, Thuế ước tính, Trạng thái); Drawer → màn hình đầy đủ; cột LN trước thuế/tỷ lệ gập vào chi tiết.

### C.11 Tiêu chí nghiệm thu

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-IT-01 | Nhập 10.000.000 cho kỳ có PBT 69.000.000 ⇒ P&L dòng 12 = 10.000.000, Net Profit = 59.000.000 | TC-RPT-01 |
| AC-IT-02 | Chưa nhập kỳ nào ⇒ dòng 12 "Chưa theo dõi", Net Profit ghi "(chưa gồm thuế)"; **không** hiển thị 0 | AC-RPT-F10, `ux/16` D-04 |
| AC-IT-03 | Nhập 0 ⇒ dòng 12 = 0 (hợp lệ) khác với chưa nhập | FIN-014 |
| AC-IT-04 | Khoảng báo cáo nhiều kỳ: tổng đúng; thiếu kỳ nào thì banner nêu rõ kỳ thiếu và Net Profit "(chưa đủ thuế ước tính)" | R-2 |
| AC-IT-05 | Khoảng ngày lệch ranh giới kỳ ⇒ dòng 12 "Không khả dụng" kèm lý do | |
| AC-IT-06 | Sửa số ở kỳ Open tạo version mới, lịch sử xem được, AuditLog có lý do | CFG-011/012 |
| AC-IT-07 | Kỳ Closed: không sửa trực tiếp; điều chỉnh ghi vào kỳ mở, tham chiếu kỳ gốc; báo cáo kỳ đóng và snapshot không đổi | CFG-013, PER-008, EC-PER-05 |
| AC-IT-08 | Mỗi kỳ chỉ một giá trị hiệu lực; trùng kỳ bị chặn | EC-CFG-07 |
| AC-IT-09 | Nhãn "Ước tính" và tuyên bố "không phải số kê khai" luôn hiển thị ở màn hình, báo cáo và file export | TAX-007/009, BR-041 |
| AC-IT-10 | Context Store/Branch: dòng 12 "Chỉ có ở cấp Business"; không tự phân bổ | D-C2 |
| AC-IT-11 | Module Thuế bật: không cộng trùng với TaxObligation; màn hình chuyển chỉ đọc | R-2 `ux/16` |
| AC-IT-12 | Giá trị âm bị chặn; số lớn/thập phân không mất chính xác; idempotent | EC-X-11, EC-X-02 |
| AC-IT-13 | Vai trò không có quyền không thấy màn hình và không đọc được giá trị qua URL/API | EC-X, EC-PER-09 |
| AC-IT-14 | Tỷ lệ hiệu dụng N/A khi PBT ≤ 0; không NaN | EC-X-08 |
| AC-IT-15 | Cảnh báo thiếu giá trị xuất hiện ở Settings Overview cho kỳ đang mở/sắp đóng | SET-001 |

---

## Phần D — Đăng ký vào `ux/07` và độ phủ màn hình P0

### D.1 Thay đổi đã áp vào `ux/07`

| Mục | Thay đổi |
|---|---|
| §6 Inventory Overview | Inventory 4 → **5**; Settings 12 → **13** màn hình |
| §7.5 Inventory | Thêm `SCR-INV-005 Manual COGS — List/Create — P0` |
| §7.10 Settings | `SCR-SET-007` **P1 → P0**; thêm `SCR-SET-013 Income Tax Estimate — Configuration — P0` |
| §16 / §21 (khối màn hình) | Thêm khối ngắn `SCR-INV-005`, `SCR-SET-013`; `SCR-SET-007` thêm dòng ưu tiên P0 và trỏ tới doc 18 |
| §43 P0 Core MVP Screens | Thêm "Manual COGS", "Fee Configuration", "Income Tax Estimate" |
| §44 P1 | "Tax & Fee" ghi chú Fee Configuration đã chuyển lên P0 |

Tổng số màn hình **71 → 73**; số màn hình P0 **34 → 37**.

> **Cập nhật 2026-12-22:** SCR-FIN-010 Transfers được nâng lên P0 (`docs/10`). Tổng P0 là **38**; số màn có đặc tả 20 mục là **27** (Transfers đã có đặc tả ở `ux/15` Phần VI); số màn chỉ có phác thảo vẫn là 11. Bảng dưới là số liệu trước cập nhật này.

### D.2 Độ phủ đặc tả của 37 màn hình P0 (sau tài liệu này)

| Mức đặc tả | Số | Màn hình |
|---|---|---|
| **Đặc tả 20 mục** (`ux/13`–`18`) | **26** | OV-001; REV-001..003; EXP-001..003; FIN-001..009; RPT-001..007; **INV-005; SET-007; SET-013** |
| **Chỉ có phác thảo trong `ux/07`** (danh sách trường/mục, chưa theo template, chưa có AC/state/responsive) | **11** | REV-004, EXP-004 (Categories); ORG-001 (Business Profile); SET-001 (Settings Overview), SET-002 (Financial Configuration), SET-003 (Financial Categories), SET-004 (Financial Accounts Settings); GLB-003 (User Profile), GLB-005/006/007 (Access Denied, Not Found, System Error) |

> Vì vậy câu "sau bước này mọi màn hình P0 đều có đặc tả" **đúng ở nghĩa mỗi màn hình P0 có ít nhất phác thảo**, nhưng **chưa đúng ở nghĩa đặc tả đầy đủ**: còn **11 màn hình P0** ở mức phác thảo, cộng với **khoảng trống chức năng Fee** (B.11, đặc biệt F3 đối soát với sàn chưa có màn hình nào). Nhóm 11 màn hình đó phần lớn là cấu hình/hệ thống nên có thể viết gọn dựa trên mẫu Configuration (SET-007) và System Pages.

---

## Quyết định cần chốt

| ID | Vấn đề | Đề xuất |
|---|---|---|
| D-A1 | Điều hướng cho SCR-INV-005 khi nhóm Inventory còn P1 | Mục "Giá vốn" một mục trong nhóm Inventory (hiển thị khi Business chưa bật tồn kho) |
| D-A2 | Có thêm trường "Giá vốn ước tính" ngay trong Create Revenue (chế độ theo giao dịch) | Có, tùy chọn; tạo bản ghi giá vốn liên kết lúc Post |
| D-A3 | Bút toán đối ứng giá vốn thủ công khi không có Inventory | Nợ COGS / có tài khoản đối ứng "giá vốn thủ công" chỉ để cân sổ — domain chốt; không tạo tồn kho/tiền |
| D-A4 | Ngưỡng cảnh báo giá vốn bất thường (so với biên trung bình) | Do cấu hình; mặc định chỉ cảnh báo khi giá vốn > doanh thu thuần |
| D-A5 | Khi Business bật tồn kho (P1): cho phép giá vốn thủ công song song không | Chặn toàn bộ ở bản đầu; quy tắc chi tiết khi thiết kế Inventory |
| D-B1 | **Fee P0**: bổ sung F1–F3 (section phí trong Create Revenue, Settlement, màn hình Settlement Reconciliation) hay hạ Fee P0 | Đăng ký SCR-FIN-013 P0 hoặc hạ đối soát sàn về P1 (và sửa US-07-09/TC-FEE-03) |
| D-B2 | Base mặc định của phí theo % | Gross − Giảm giá |
| D-B3 | Phí tính trên Net và sau đó trả hàng: hoàn/giảm phí hay giữ nguyên (EC-FEE-03, EC-EXP-12) | Theo đối soát thực tế, không tự đảo phí |
| D-B4 | Quy tắc hiệu lực đặt lùi | Áp theo ngày phát sinh; không tính lại phí đã ghi |
| D-B5 | Phí ngân hàng/phạt ghi qua Expense hay `FeeTransaction` | Dùng `FeeTransaction` (Expense Category = Fee) để báo cáo Fee độc lập |
| D-C1 | Cấu trúc `report.income_tax_estimate`: số tiền theo kỳ (đề xuất) hay thêm mode "% trên LN trước thuế" | P0 chỉ số tiền theo kỳ; mode % là P1 |
| D-C2 | Thuế ước tính ở cấp Store/Branch | Chỉ cấp Business; Store/Branch hiển thị "chưa gồm thuế" |
| D-C3 | Quyền Accountant với màn hình thuế | Chỉ xem |
| D-C4 | Có đưa nhắc nhập thuế vào checklist đóng kỳ ngay ở P0 | Có (SET-009 vẫn P1 nên chỉ nhắc trong Settings Overview) |
