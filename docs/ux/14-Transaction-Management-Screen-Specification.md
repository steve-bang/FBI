# 14 — Screen Specification: Transaction Management (Revenue & Expense)

> **Trạng thái: ĐỀ XUẤT — chờ duyệt.** Document C của Screen-level Design Specification (đợt 4). Không sửa file gốc; mọi lệch/thiếu nằm ở mục "Quyết định cần chốt".
> **Phạm vi:** SCR-REV-001/002/003 và SCR-EXP-001/002/003 (P0) + các **pattern dùng chung** cho danh sách, form tạo/sửa, chi tiết giao dịch. **Ngoài phạm vi:** SCR-REV-004/005 và SCR-EXP-004/005 (cấu hình danh mục, kênh, chi phí định kỳ — thuộc Configuration), Thu/Chi tiền và phân bổ (Document D).
> Nguồn: `ux/07` §13–14, `ux/04` §11.2–11.4 và §12, `ux/05` (FormField, CurrencyInput, DataTable, Pagination), `ux/09`–`ux/13`, SRS FR-REV-01..12, FR-EXP-01..12, `docs/02` §14, `docs/07`, `docs/08`.

---

## Phần I — Pattern dùng chung

### P-1. Mô hình trạng thái (tách bạch 3 khái niệm)

Mỗi giao dịch hiển thị **ba** trạng thái độc lập, không gộp thành một badge (`ux/04` §12.4):

| Trục | Giá trị (nguồn `docs/02` §14) | Ý nghĩa | Hiển thị |
|---|---|---|---|
| **Event Status** (Financial Status trong UI) | Draft, PendingApproval, Approved, Posted, Reversed, Cancelled | Vòng đời ghi sổ | Cột "Trạng thái" |
| **Payment Status** | Unpaid, PartiallyPaid, Paid, Unapplied, Reversed, NotApplicable | Tình trạng thu/chi tiền | Cột "Thanh toán"; **Overdue** là trạng thái *suy ra* từ Due Date (FR-EXP-11), hiển thị như cờ phụ |
| **Document Status** (Expense, FR-EXP-08) | Present, Missing | Có/không chứng từ | Biểu tượng cảnh báo khi Missing |

Chuyển trạng thái Event Status (UI chỉ **đề nghị**, domain quyết định):

```
Draft ──Submit──▶ PendingApproval ──Approve──▶ Approved ──Post──▶ Posted ──Reverse──▶ Reversed
  │                    │ Reject → Draft                                  
  └──Post (có quyền, không cần duyệt)────────────────────────▶ Posted
  └──Cancel──▶ Cancelled (chỉ Draft/PendingApproval)
```

Quy tắc:
1. Chỉ **Posted** mới ảnh hưởng báo cáo và số dư. Draft **không** tạo Cash movement, Receivable/Payable hay Journal (AC `07` REV-002).
2. **Không sửa trực tiếp Posted**; sửa = Reversal/Adjustment tham chiếu bản gốc (`FR-AUD-02`, FIN-016/018).
3. Approval workflow là **cấu hình** và nằm ở P1 (SCR-APR-001 P1). Khi chưa bật: ẩn "Submit for Approval"/"Approve", và "Post" là hành động chính (xem D-01).
4. Payment Status không đổi Event Status và ngược lại; ghi nhận thu/chi chỉ có nghĩa khi giao dịch đã Posted (xem D-06 về thu tiền ngay lúc tạo).

### P-2. Ma trận hành động theo trạng thái, quyền và kỳ

Dùng chung cho row actions của List và nút ở Detail. Mỗi ô là điều kiện **cần thỏa cả ba**: trạng thái, quyền, kỳ.

| Hành động | Điều kiện trạng thái | Điều kiện kỳ | Quyền (đề xuất) | Ghi chú |
|---|---|---|---|---|
| View | Mọi | — | `*.view` | |
| Edit Draft | Draft | Ngày thuộc kỳ Open | `*.edit` + là người tạo hoặc có `*.edit_all` | Kỳ Closed → khóa trường ngày |
| Submit for Approval | Draft, hợp lệ đầy đủ | Open | `*.submit` | Chỉ khi workflow bật |
| Approve / Reject | PendingApproval | Open | `approval.act` (P1) | Người tạo không tự duyệt (đề xuất, theo policy) |
| Post | Draft/Approved | Open | `*.post` | |
| Record Collection / Payment | Posted, còn dư | Ngày thu/chi thuộc kỳ Open | `payment.create` | Đi sang SCR-FIN-005 (Document D) với giao dịch đã chọn |
| Duplicate | Mọi (kể cả Posted) | — | `*.create` | Tạo Draft mới: bỏ Reference, ngày = hôm nay, **không** sao chép thanh toán/chứng từ nếu chưa chọn |
| Reverse | Posted | Kỳ Open: đảo trong kỳ; **kỳ Closed: tạo Adjustment ở kỳ đang mở** (EC-REV-11) | `*.reverse` | Bắt buộc lý do; hiển thị hệ quả (P-6) |
| Cancel | Draft, PendingApproval | — | `*.edit` | Không xóa cứng; lưu lịch sử |
| Download/Print | Mọi | — | `*.view` | |

Hành động **không đủ điều kiện**: ẩn nếu do quyền; **vô hiệu kèm lý do** (tooltip + `aria-describedby`) nếu do trạng thái/kỳ ("Kỳ 11/2026 đã đóng — dùng Điều chỉnh").

### P-3. List Page Pattern (áp cho SCR-REV-001, SCR-EXP-001)

Cấu trúc theo `ux/04` §11.2: Breadcrumb → Title → Description → Primary Action (+ Export) → Summary Metrics → Search & Filters → Data Table → Pagination.

1. **Summary dùng đúng bộ lọc đang áp** (`ux/07`: "cùng filter và reporting basis"). Nhãn summary ghi cơ sở: "Theo ngày ghi nhận" (Accrual). Cùng một request/`as_of` với bảng.
2. **Server-side** phân trang, sắp xếp, lọc. Mặc định sắp xếp: Ngày ↓, rồi thời điểm tạo ↓. Cột sort được: Ngày, Reference, Số tiền, Trạng thái; whitelist cột ở server.
3. Phân trang kiểu trang (không infinite scroll) để đối chiếu; kích cỡ 25/50/100; hiển thị **tổng số bản ghi** (`ux/05` §21).
4. Tìm kiếm: Reference, Description, tên Customer/Vendor (`SearchInput` `ux/12` A1), debounce 300ms, tối thiểu 2 ký tự.
5. Bộ lọc phản ánh trên URL; chip bộ lọc đang áp + "Xóa tất cả"; giữ bộ lọc khi vào Detail rồi quay lại.
6. Chọn nhiều dòng: **P1** (không thao tác hàng loạt trên tiền ở P0).
7. Export: CSV/XLSX theo **bộ lọc hiện tại** (không chỉ trang hiện tại), nêu bộ lọc/`as_of` trong file; export lớn chạy nền, thông báo khi xong (ngưỡng đề xuất >10.000 dòng, D-11). Cần quyền `report.export`; ghi audit.
8. Hàng có thể bấm (cả dòng → Detail), nhưng menu hành động `⋯` là phần tử riêng, không kích hoạt điều hướng.
9. Số tiền căn phải, `FinancialAmount`, cùng độ rộng chữ số (tabular-nums); tiêu đề cột nêu đơn vị khi cần; không cắt số.
10. Giao dịch Reversed/Cancelled: hiển thị mờ nhẹ + gạch ngang **không** dùng (khó đọc số); dùng badge + giữ màu chữ đủ tương phản. Giao dịch đảo (reversal) là dòng riêng, liên kết bản gốc.

### P-4. Detail Page Pattern (áp cho SCR-REV-003, SCR-EXP-003)

Theo `ux/04` §11.3: Breadcrumb → Title + Reference → Status → Primary Actions → Summary → Detail Sections → Related Records → Attachments → Activity Timeline.

1. Header: Reference, số tiền chính, **ba badge trạng thái** (P-1), Context (Business/Store), kỳ ghi nhận (+ chip "Đã đóng kỳ").
2. Hành động chính **một** nút nổi bật theo trạng thái (Draft → Post/Submit; Posted còn dư → Record Collection/Payment), còn lại trong `DropdownMenu`.
3. "Financial Breakdown" luôn là bảng cộng trừ rõ ràng (Gross − Discount − Returns/Adjustments = Net; Net − Collected = Outstanding) — người dùng cộng bằng tay phải ra đúng số.
4. Mỗi con số bấm được tới bút toán nguồn (FR-RPT-09/FIN-021): "Xem bút toán" mở Financial Journal của giao dịch.
5. Activity Timeline (đọc từ AuditLog, `AuditLogTable` `ux/12` A6 dạng rút gọn): ai, khi nào, hành động, lý do; sắp xếp mới nhất trước; không sửa/xóa.
6. Giao dịch đã Reversed: banner đầu trang "Đã đảo bởi {Reference} ngày …" + link; nút sửa biến mất.
7. Bản gốc của Reversal/Adjustment: hiển thị "Điều chỉnh cho {Reference}" + liên kết hai chiều.
8. URL ổn định `/revenues/{id}`, `/expenses/{id}`; kiểm tra quyền/phạm vi ở server (không rò rỉ sự tồn tại: trả 404 thay 403 cho giao dịch ngoài phạm vi, đề xuất).

### P-5. Create/Edit Form Pattern (áp cho SCR-REV-002, SCR-EXP-002)

Theo `ux/04` §11.4: Page Header → Form Sections → … → Financial Impact Preview → Sticky Action Footer.

**Bố cục**
```
Desktop ≥1280              Tablet                    Mobile
┌─────────────┬─────────┐  ┌───────────────────┐    ┌───────────────┐
│ Form (8/12) │ Impact  │  │ Form              │    │ Form (1 cột)  │
│ A Cơ bản    │ Preview │  │ ...               │    │ ...           │
│ B Chi tiết  │ (4/12,  │  │ Impact (collapsible│   │ Impact (thu   │
│ C ...       │ sticky) │  │  ngay trên footer)│    │ gọn trong     │
│ ...         │         │  ├───────────────────┤    │ footer, mở    │
│             │         │  │ Sticky footer     │    │ bottom sheet) │
├─────────────┴─────────┤  └───────────────────┘    ├───────────────┤
│ Sticky Footer: Cancel · Save Draft · [Submit/Post] │ Sticky footer │
└────────────────────────┘                           └───────────────┘
```

**Quy tắc form**
1. **Section tuần tự, có thể thu gọn** (`Collapsible` B5): A Cơ bản và B Chi tiết mở sẵn; C Ghi nhận, D Thanh toán, E Khác thu gọn khi có giá trị mặc định hợp lệ (xem P-5.4).
2. **Trường bắt buộc** đánh dấu `*` và có `aria-required`; thông báo bắt buộc bằng chữ. Không dùng placeholder thay label.
3. **Validate**: onBlur với từng trường; toàn form khi Submit/Post; lỗi đầu tiên được focus + cuộn tới; có **tóm tắt lỗi** đầu form (liên kết tới từng trường). Lỗi domain (ví dụ vượt công nợ) gắn đúng trường qua mã lỗi, không chỉ toast.
4. **Trường ẩn/tự điền theo policy** (07: Recognition Information): Recognition Date mặc định = Transaction Date; nếu policy cho khác, hiện trường và nhắc "ngày ghi nhận quyết định kỳ báo cáo". Trường ẩn theo policy vẫn được gửi giá trị mặc định rõ ràng (không để backend suy ngầm).
5. **CurrencyInput** (`ux/05` §14.3, `ux/04` §12.1): nhập số, hiển thị nhóm nghìn theo locale khi blur, nhãn tiền tệ cố định (₫), **không tự làm tròn** đầu vào; số lẻ chỉ cho tiền tệ có phần lẻ; dán chuỗi có dấu phân cách được chuẩn hóa, ký tự không hợp lệ bị báo lỗi chứ không lặng lẽ bỏ. Giá trị lưu/gửi là **chuỗi decimal**; mọi cộng trừ dùng thư viện decimal. Giới hạn đề xuất: 15 chữ số nguyên, theo số lẻ của tiền tệ.
6. **Financial Impact Preview** (`ux/04` §12.2): cập nhật theo dữ liệu nhập (debounce 150ms); mọi dòng là **số hiển thị tạm** tính bằng decimal từ form; ghi chú "Số chính thức do hệ thống xác nhận khi lưu". Với kết quả phụ thuộc quy tắc (thuế, làm tròn, phân bổ) dùng **API preview** (D-07). Preview **không** hiển thị số âm tượng trưng cho thất bại: nếu form chưa đủ dữ liệu → "—".
7. **Footer dính**: Cancel (trái), Save Draft, hành động chính (phải). Nút chính **đổi nhãn theo policy**: "Gửi duyệt" (workflow bật) / "Ghi sổ" (có quyền, không cần duyệt). Khi đang gửi: vô hiệu cả hai nút, spinner, giữ dữ liệu.
8. **Chống gửi trùng**: mỗi lần mở form sinh `idempotency_key`; nhấp đúp/retry sau mất mạng không tạo hai giao dịch (FIN integrity). Hiển thị "Đã lưu" và điều hướng, không để form ở trạng thái có thể bấm lại.
9. **Thay đổi chưa lưu**: nếu form "dirty", Cancel/đóng tab/điều hướng hiện `AlertDialog` "Bỏ thay đổi?" (Ở lại / Bỏ). **Không autosave ở P0** (tránh Draft rác; D-08); Save Draft là chủ động.
10. **Xung đột đồng thời** (sửa Draft): gửi kèm `version`; nếu đã đổi → dialog "Giao dịch đã được cập nhật bởi {người} lúc {giờ}" với 2 lựa chọn: tải lại (mất thay đổi) / xem khác biệt (P1). Không ghi đè im lặng.
11. **Sau khi lưu thành công**: Save Draft → ở lại form + toast "Đã lưu nháp" (hoặc về Detail, D-08); Submit/Post → Detail với banner kết quả + hành động tiếp theo ("Ghi nhận thu tiền", "Tạo tiếp"). Nút "Lưu & tạo tiếp" (P1).
12. **Đính kèm** (`FileUpload` B1): giới hạn 10MB/10 file PDF/JPG/PNG (đề xuất ở `ux/12`); tải lên khi chọn, trạng thái từng file, lỗi nêu rõ; file chưa lưu gắn vào Draft khi Save Draft.
13. **Phím tắt**: `Enter` trong ô đơn **không** gửi form (tránh ghi sổ nhầm); `Ctrl/Cmd+S` = Save Draft. Chỉ nút mới Post.
14. **Truy cập**: nhóm section dùng `fieldset/legend` hoặc heading có `aria-labelledby`; vùng Preview `aria-live="polite"`, chỉ đọc lại khi dừng nhập; thứ tự Tab theo thứ tự thị giác.
15. **Kỳ**: ngày thuộc kỳ Closed → lỗi tại trường ngày "Kỳ đã đóng — chọn ngày trong kỳ đang mở hoặc tạo điều chỉnh"; kỳ Closing → cảnh báo vàng + chặn Post, cho Save Draft (theo PER rule; xác nhận D-10).

### P-6. Hộp thoại Reverse (dùng chung)

`Dialog` (không phải Popover) gồm: tiêu đề "Đảo giao dịch {Reference}"; **hệ quả dự kiến** (liệt kê: đảo Revenue/Expense −x; Receivable/Payable −y; **thanh toán đã ghi X sẽ được đảo/hoàn** hoặc "giữ ở trạng thái chưa phân bổ" theo cấu hình — cần domain trả về, EC-REV-08); trường **Lý do** (bắt buộc, ≥10 ký tự, đề xuất); chọn **Ngày đảo** (mặc định hôm nay; nếu kỳ gốc Closed → cố định kỳ mở, giải thích EC-REV-11); xác nhận bằng nút nguy hiểm "Đảo giao dịch". Sau khi xong: điều hướng tới giao dịch đảo, bản gốc hiển thị banner Reversed. Không thể hoàn tác trực tiếp (phải tạo giao dịch mới).

### P-7. Trạng thái UI chung (07 §11)

| Trạng thái | List | Form | Detail |
|---|---|---|---|
| Loading | Skeleton hàng (ngưỡng `ux/11`) | Skeleton form khi sửa | Skeleton section |
| Empty | "Chưa có giao dịch" + nút tạo đầu tiên + 1 dòng hướng dẫn (phân biệt Revenue và Collection) | — | — |
| Filtered Empty | "Không có kết quả" + xóa bộ lọc | — | — |
| Error | Alert + Thử lại; giữ bộ lọc | Lỗi lưu: giữ nguyên dữ liệu đã nhập | Alert + Thử lại |
| Permission Denied | 403 cả trang; không rò số | 403 | 404 hoặc 403 (D-09) |
| Partial | Banner nếu summary lỗi nhưng bảng OK (và ngược lại) | Preview lỗi ≠ chặn nhập; nhưng chặn Post cho tới khi preview hợp lệ | Section lỗi riêng |
| Offline | Giữ dữ liệu cũ + banner; vô hiệu hành động ghi | **Chặn Post/Submit**; Save Draft cục bộ không hỗ trợ ở P0 | Tương tự list |
| Conflict | — | Dialog P-5.10 | Reload gợi ý khi trạng thái đã đổi |
| Period Closed | — | P-5.15 | Chip + hành động bị vô hiệu kèm lý do |

### P-8. Responsive (áp chung, chi tiết riêng trong từng màn hình)

| Thành phần | Desktop | Tablet | Mobile |
|---|---|---|---|
| Summary cards | 6 thẻ 1 hàng (hoặc 3×2) | 3×2 | Vuốt ngang hoặc 2×3 |
| Filter | Inline + "Bộ lọc khác" | Inline gọn | Bottom sheet "Bộ lọc (n)" |
| Table | Đủ cột | Ẩn cột phụ | Card list: Ngày, Reference, Đối tác, Số tiền, 2 badge |
| Form | 2 cột (form + preview) | 1 cột + preview thu gọn | 1 cột + preview bottom sheet |
| Detail | 2 cột (nội dung + panel) | 1 cột | 1 cột, sections gập được |
| Mục tiêu chạm | — | ≥44px | ≥44px |

---

## Phần II — SCR-REV-001 Revenue Transactions

| Trường | Giá trị |
|---|---|
| SCREEN ID / NAME | SCR-REV-001 — Revenue Transactions |
| MODULE / PRIORITY / PAGE TYPE | Revenue / P0 / List |
| PRIMARY USER | Accountant/Bookkeeper, Finance Manager |

**1. PURPOSE.** Xem, tìm, lọc và thao tác với các giao dịch doanh thu; phân biệt rõ Gross, Net và Collected (doanh thu ≠ thu tiền).

**2. USER GOALS.** Tìm giao dịch; biết còn bao nhiêu chưa thu; ghi nhận thu tiền nhanh; tạo/đảo doanh thu; xuất danh sách.

**3. ENTRY POINTS.** Sidebar Revenue; drill-down từ Overview (K1, Chart A), SCR-RPT-002, Attention (AT-05) và Receivables; Quick Create (sau khi lưu, quay lại).

**4. EXIT POINTS.** Detail (SCR-REV-003); Create (SCR-REV-002); Record Collection (SCR-FIN-005 có chọn sẵn giao dịch); Export.

**5. PAGE LAYOUT.** P-3 + Summary 6 thẻ.

**6. HEADER.** Title "Doanh thu"; mô tả "Ghi nhận theo ngày phát sinh, không phải ngày thu tiền"; nút **Tạo doanh thu** (primary), Export. Context hiển thị.

**7. KPI / SUMMARY.**

| Thẻ | Định nghĩa | Ghi chú |
|---|---|---|
| Doanh thu gộp | Σ Gross (Posted, trong bộ lọc) | |
| Giảm giá | Σ Discount | REV-008: hiển thị riêng |
| Hàng trả/điều chỉnh | Σ Returns + Adjustments | Hiển thị riêng, số âm có dấu − |
| Doanh thu thuần | Gross − Discount − Returns − Adjustments | Khớp công thức SRS §14.4 |
| Đã thu | Σ số đã thu **tính đến hiện tại** cho các giao dịch trong bộ lọc | Nhãn "Đã thu (lũy kế đến nay)" — khác với "tiền thu trong kỳ" (D-04) |
| Còn phải thu | Net − Đã thu của các giao dịch trong bộ lọc | Gồm cả phần đã quá hạn; tooltip tách Quá hạn |

Quy tắc: chỉ tính giao dịch **Posted** (Draft/Pending không vào summary; hiển thị chú thích "Chưa tính n bản nháp" khi có). Giao dịch Reversed được loại khỏi tổng nhưng bút toán đảo thể hiện qua cột Returns/Adjustments hoặc dòng riêng, đảm bảo tổng khớp báo cáo (INV nhất quán).

**8. CHART.** Không có.

**9. TABLE.**

| Cột | Mô tả | Mobile | Sort |
|---|---|---|---|
| Date | Ngày giao dịch (Business timezone); tooltip hiển thị Recognition Date nếu khác | ✔ | ✔ |
| Reference | Mã; link Detail | ✔ | ✔ |
| Description | Cắt 1 dòng | ✘ | ✘ |
| Customer | Tên hoặc "—" | ✔ | ✘ |
| Category | Revenue Category | ✘ | ✘ |
| Channel | Revenue Channel | ✘ | ✘ |
| Gross | `FinancialAmount` | ✘ | ✔ |
| Net | `FinancialAmount` | ✔ | ✔ |
| Collected | Đã thu lũy kế | ✘ | ✔ |
| Outstanding | Còn phải thu; quá hạn → icon + chữ "Quá hạn n ngày" | ✔ | ✔ |
| Status | Badge Event Status + badge Payment Status (xếp dọc/inline) | ✔ | ✔ |

Cột tùy chọn (chọn hiện/ẩn, ghi nhớ theo người dùng): Branch, Due Date, Revenue Type, Created by.

**10. FORM.** Không (trừ bộ lọc).

**11. FILTER.**

| Bộ lọc | Component | Ghi chú |
|---|---|---|
| Date Range | `DateRangePicker` | Mặc định Tháng này; **lọc theo ngày ghi nhận** (có tùy chọn "theo ngày giao dịch" chỉ khi policy cho phép hai ngày khác nhau) |
| Revenue Category | `Combobox multiple` | Gồm cả category đã deactivate nếu còn giao dịch |
| Channel | `Combobox multiple` | |
| Customer | `Combobox` tìm theo tên (async, phân trang) | |
| Branch | Qua **Context Selector** toàn cục | Không lặp ở bộ lọc (khớp D-04 doc 13) |
| Payment Status | `Select multiple` | Gồm "Quá hạn" (suy ra) |
| Financial Status | `Select multiple` | Mặc định: Posted + Draft + Pending (ẩn Cancelled; Reversed hiển thị) — D-12 |
| Amount Range | 2 `CurrencyInput` (từ–đến) | Validate từ ≤ đến |

**12. ACTIONS & INTERACTIONS.** Row actions theo ma trận P-2: View, Edit Draft, Submit for Approval, Record Collection, Duplicate, Reverse. Bấm dòng → Detail. Tạo doanh thu → SCR-REV-002.

**13. UI STATES.** P-7. Empty riêng: "Chưa có giao dịch doanh thu. Tạo giao dịch đầu tiên — doanh thu được ghi nhận khi phát sinh, kể cả chưa thu tiền" + nút Tạo doanh thu.

**14. VALIDATION.** Khoảng ngày hợp lệ; Amount Range từ ≤ đến; tham số URL sai → về mặc định (không lỗi trắng).

**15. PERMISSIONS.** `revenue.view` để vào trang; phạm vi dữ liệu = giao Context và quyền; Accountant: tạo/sửa Draft/Post tùy cấu hình; Branch Manager chỉ trong chi nhánh; Viewer chỉ xem; Reverse chỉ Finance Manager/Owner/Admin (đề xuất). Server kiểm tra từng hành động.

**16. RESPONSIVE.** P-8.

**17. NAVIGATION.** Breadcrumb `Doanh thu`; quay lại từ Detail giữ nguyên bộ lọc, trang, sắp xếp, vị trí cuộn.

**18. DATA REQUIREMENTS.** `GET /revenues?…&page&size&sort` trả `{items, total, summary, as_of}`; `summary` và `items` cùng snapshot; tiền = chuỗi decimal; `permitted_actions[]` theo từng dòng (domain quyết định, UI không tự suy ra); `collected`, `outstanding`, `due_date`, `is_overdue`.

**19. ACCEPTANCE CRITERIA.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RV-01 | Summary và bảng cùng bộ lọc; đổi bộ lọc → cả hai đổi; tổng cột Net của toàn bộ kết quả lọc = thẻ Doanh thu thuần | 07 §13 |
| AC-RV-02 | Gross, Discount, Returns, Net hiển thị riêng; Net = Gross − Discount − Returns − Adjustments | TC-REV-04, REV-008 |
| AC-RV-03 | Bán 10tr thu 6tr: Net 10tr, Đã thu 6tr, Còn phải thu 4tr; Revenue không phụ thuộc số đã thu | TC-REV-02, EC-REV-01 |
| AC-RV-04 | Thu công nợ nhiều lần: Net không đổi, Đã thu tăng, Outstanding về 0 | TC-REV-03, EC-REV-02 |
| AC-RV-05 | Status hiển thị đủ Draft, Pending Approval, Posted, Reversed; Payment Status tách riêng | 07 §13, FR-EXP-11 |
| AC-RV-06 | Draft không có trong summary và có chú thích số bản nháp | P-1 |
| AC-RV-07 | Sort, pagination server-side; tổng bản ghi đúng; đổi trang giữ bộ lọc | 07 §13 |
| AC-RV-08 | Row actions chỉ hiện/enable đúng theo ma trận P-2; Posted không có "Edit" | FR-AUD-02 |
| AC-RV-09 | Reverse giao dịch đã Posted có thanh toán → dialog nêu hệ quả; sau đó bản gốc Reversed + dòng đảo liên kết | TC-REV-10, EC-REV-08 |
| AC-RV-10 | Empty State hướng dẫn tạo giao dịch đầu tiên; Filtered Empty có "Xóa bộ lọc" | 07 §13 |
| AC-RV-11 | Branch Manager chỉ thấy giao dịch chi nhánh mình; ID ngoài phạm vi không truy cập được | EC-X |
| AC-RV-12 | Export theo bộ lọc hiện tại (không chỉ trang), có metadata và audit | P-3.7 |
| AC-RV-13 | Bàn phím: bộ lọc, sắp xếp, mở Detail, menu hành động thao tác được; nhãn `aria` cho nút `⋯` nêu Reference | `ux/09` |

**20. RELATED BUSINESS RULES.** REV-001, REV-002, REV-004, REV-005, REV-006, REV-007, REV-008, FR-REV-04, FR-REV-12, FIN-016/018 (reversal), FIN-014/015 (không âm), PER (kỳ đóng).

---

## Phần III — SCR-REV-002 Create Revenue

| Trường | Giá trị |
|---|---|
| SCREEN ID / NAME | SCR-REV-002 — Create Revenue (và Edit Draft) |
| PRIORITY / PAGE TYPE | P0 / Create/Edit |
| PRIMARY USER | Accountant/Bookkeeper, Business Owner |

**1. PURPOSE.** Ghi nhận một sự kiện doanh thu; doanh thu và thu tiền là hai sự kiện độc lập nhưng có thể nhập cùng lúc.

**2. USER GOALS.** Ghi nhanh bán hàng thu đủ; ghi bán chịu và tạo công nợ; có giảm giá; có đặt cọc; lưu nháp để hoàn tất sau.

**3. ENTRY.** Nút Tạo doanh thu (List, Quick Create), Duplicate, Edit Draft, deep link từ Customer.

**4. EXIT.** Sau Post/Submit → Detail; Save Draft → ở lại (D-08); Cancel → quay lại trang trước.

**5. LAYOUT.** P-5 (form + Impact Preview).

**6. HEADER.** "Tạo doanh thu" / "Sửa nháp {Reference}"; chip Context (Business/Store sẽ ghi nhận); chip trạng thái "Nháp" khi sửa.

**10. FORM — các section và trường**

**A. Thông tin cơ bản**

| Trường | Loại | Bắt buộc | Quy tắc |
|---|---|---|---|
| Ngày giao dịch | DatePicker | ✔ | Mặc định hôm nay; không tương lai xa hơn N ngày (cấu hình, D-10); kỳ Closed → lỗi |
| Loại doanh thu (Revenue Type) | Select | ✔ (mặc định "Doanh thu hoạt động") | Phân biệt Financial Income/Other Income khỏi doanh thu hoạt động (REV-010, FR-REV-08); **thiếu ở `ux/07`** — bổ sung |
| Khách hàng | Combobox async | ✘ (✔ nếu có công nợ — D-05) | Cho tạo nhanh khách hàng (P1) |
| Danh mục doanh thu | Combobox | ✔ | Chỉ Active tại ngày ghi nhận (REV-006); TC-REV-11 |
| Kênh doanh thu | Select | ✘/policy | Chỉ phân loại, độc lập Category (REV-007); không suy ra đã thu tiền |
| Phạm vi (Business Scope) | Hiển thị Context; Branch chọn được nếu quyền | ✔ | Branch Active; EC-CFG |
| Mô tả | Textarea | ✘ | ≤500 ký tự, đếm |
| Số tham chiếu | Text | ✘ | Duy nhất theo Business? (D-13); trùng → cảnh báo, không chặn |

**B. Chi tiết doanh thu**

Bảng **dòng hàng** (RevenueItem, FR-REV-05) hoặc **nhập tổng giá trị** (FR-REV-01 cho phép cả hai): chuyển bằng `SegmentedControl` "Theo dòng hàng / Theo tổng".

| Cột / Trường | Quy tắc |
|---|---|
| Mô tả hàng/dịch vụ | ✔ khi nhập theo dòng |
| Số lượng | > 0; tối đa 4 số lẻ (đề xuất) |
| Đơn giá | ≥ 0, `CurrencyInput` |
| Thành tiền dòng | Chỉ đọc = SL × Đơn giá (decimal); không cho sửa tay |
| Loại giảm giá | Không / Phần trăm / Số tiền |
| Giá trị giảm giá | % ∈ [0,100]; số tiền ≤ Gross |
| Thuế (nếu bật hồ sơ thuế, FR-REV-10 P1) | Ẩn ở P0 |
| **Gross / Giảm giá / Net** | **Chỉ đọc**, tính từ dòng; Net ≥ 0 — nếu giảm giá > Gross → lỗi (EC-REV-10); số âm chỉ qua Adjustment/Refund/Reversal |

- Thêm/xóa dòng; tối đa 100 dòng/giao dịch (đề xuất; D-11); xóa dòng cuối bị chặn.
- "Net Amount" ở `ux/07` được liệt kê như trường — làm **trường tính toán, không nhập**, để tránh Net lệch Gross − Discount.
- Làm tròn: cộng dồn theo dòng rồi làm tròn theo quy tắc cấu hình (FIN-012/013); UI hiển thị theo domain.

**C. Ghi nhận (Recognition)**

| Trường | Quy tắc |
|---|---|
| Ngày ghi nhận | Mặc định = Ngày giao dịch; khác → ghi chú giải thích ảnh hưởng kỳ (REV-001) |
| Cơ sở ghi nhận | Accrual (mặc định, chỉ đọc) trừ khi policy cho đổi (Recognition Basis enum) |
| Kỳ liên quan | Chỉ đọc, suy ra từ Ngày ghi nhận; hiển thị trạng thái kỳ |

Ẩn theo policy nhưng vẫn gửi giá trị mặc định (P-5.4).

**D. Thanh toán / Thu tiền**

| Trường | Quy tắc |
|---|---|
| Trạng thái thanh toán | Chọn: **Chưa thu / Thu một phần / Đã thu đủ**; thực chất là hệ quả của số tiền nhập: hiển thị tự động, không cho chỉnh mâu thuẫn |
| Số tiền đã thu | `CurrencyInput`; 0 ≤ x ≤ Net (nếu chưa có cơ chế thu thừa/overpayment — 07); x > Net → lỗi, **không tự cắt** |
| Phương thức | Select (Cash/Bank/E-wallet…) |
| Tài khoản tài chính | Combobox; **bắt buộc khi Số tiền đã thu > 0** |
| Ngày thu | Mặc định = ngày giao dịch; ≥ không giới hạn dưới nhưng kỳ Open |
| Hạn thanh toán (Due Date) | **Bắt buộc khi còn phải thu > 0** — *thiếu ở `ux/07`; cần để suy Overdue và Aging (D-05)* |
| Đặt cọc / tạm ứng | Công tắc "Đây là khoản đặt cọc/tạm ứng, chưa giao hàng": **không** ghi doanh thu, tạo Customer Advance (FR-REV-07, REV-009, TC-REV-07) — mở luồng riêng (D-14) |

- Thu tiền khi tạo là **thu một lần**; các lần thu tiếp theo dùng Record Collection (SCR-FIN-005, Document D, hỗ trợ phân bổ nhiều khoản — B2 `ux/12`). Mô tả điều này bằng `Alert` thông tin dưới section.
- Còn phải thu > 0 → thông báo "Hệ thống sẽ tạo khoản phải thu {x}" (REV-004).
- Save Draft **không** tạo thu tiền: các trường thu tiền được lưu như "dự kiến" và chỉ thực hiện khi Post (P-1.1; D-06).

**E. Thông tin khác:** Ghi chú (≤2000), Tham chiếu nội bộ, Đính kèm (`FileUpload`, FR-REV-11).

**Context Panel — Financial Impact Preview** (cập nhật theo nhập liệu; mọi số tạm tính):

| Dòng | Nội dung |
|---|---|
| Doanh thu gộp | Σ Gross |
| Giảm giá | −Discount |
| Hàng trả/điều chỉnh | (nếu có; ở form tạo thường 0) |
| **Doanh thu thuần** | Net |
| Đã thu | Số tiền thu |
| **Phải thu phát sinh** | Net − Đã thu |
| Tác động tiền | +Đã thu vào tài khoản đã chọn; ghi "Không có tác động tiền" nếu 0 |
| Kỳ báo cáo | Kỳ của Ngày ghi nhận + trạng thái kỳ |

Khi là Customer Advance: Doanh thu = 0, "Nghĩa vụ khách hàng ứng +x".

**11. FILTER.** Không có.

**12. ACTIONS & INTERACTIONS.** Footer: Cancel · Lưu nháp · **Gửi duyệt** hoặc **Ghi sổ** (P-5.7). Thêm/xóa dòng, chuyển chế độ dòng/tổng (chuyển từ dòng→tổng khi đã có dữ liệu: hỏi xác nhận mất chi tiết).

**13. UI STATES.** P-7. Thêm: *Category inactive* khi sửa Draft cũ → lỗi tại trường và hướng dẫn chọn category khác; *Customer bị vô hiệu* → cảnh báo.

**14. VALIDATION.** (đồng bộ 07 và bổ sung)

| Mã | Quy tắc | Thời điểm | Liên kết |
|---|---|---|---|
| RV-V01 | Ngày giao dịch hợp lệ; kỳ không Closed | Blur/Submit | PER |
| RV-V02 | Ngày ghi nhận hợp lệ theo policy | Blur/Submit | REV-001 |
| RV-V03 | Category bắt buộc và Active tại ngày ghi nhận | Submit | REV-006, TC-REV-11 |
| RV-V04 | Số lượng > 0, đơn giá ≥ 0, ≥1 dòng (hoặc tổng > 0) | Blur/Submit | |
| RV-V05 | Giảm giá ≤ Gross; Net ≥ 0 | Realtime | EC-REV-10, FIN-014/015 |
| RV-V06 | Số tiền đã thu ≤ Net (khi không có thu thừa) | Realtime | 07 |
| RV-V07 | Tài khoản bắt buộc khi thu > 0; tài khoản Active, cùng tiền tệ | Submit | |
| RV-V08 | Due Date bắt buộc khi còn phải thu > 0; Due Date ≥ Ngày giao dịch | Submit | D-05 |
| RV-V09 | Tiền tệ khớp Business; ngoại tệ cần tỷ giá (P1) | Submit | EC-REV-12 |
| RV-V10 | Không submit khi thiếu dữ liệu bắt buộc; hiển thị tóm tắt lỗi | Submit | 07 |
| RV-V11 | Số tham chiếu trùng → cảnh báo | Blur | D-13 |

Lỗi từ domain trả mã + trường; UI ánh xạ vào đúng trường; lỗi không xác định → alert đầu form kèm mã tham chiếu.

**15. PERMISSIONS.** `revenue.create`; Post cần `revenue.post` hoặc không cần duyệt theo policy; Branch ngoài phạm vi không chọn được; người chỉ có quyền tạo → chỉ Lưu nháp/Gửi duyệt. Server là nguồn quyền.

**16. RESPONSIVE.** P-8. Bảng dòng hàng trên mobile → thẻ từng dòng (SL, Đơn giá, Giảm giá, Thành tiền); Preview trong footer/bottom sheet.

**17. NAVIGATION.** Breadcrumb `Doanh thu / Tạo mới`; sau lưu về Detail; Duplicate mở form với dữ liệu sao chép và banner "Sao chép từ {Reference}".

**18. DATA REQUIREMENTS.** `POST /revenues` (kèm `idempotency_key`, `intent`: `draft|submit|post`); `PUT /revenues/{id}` + `version`; `POST /revenues/preview` (tính Gross/Net/Receivable/tác động kỳ theo quy tắc cấu hình); danh sách tham chiếu (Category, Channel, Customer, Account, Branch) có phân trang/tìm kiếm; trả `config_snapshot` (Recognition policy, approval policy) để UI biết trường nào hiện/ẩn.

**19. ACCEPTANCE CRITERIA.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RV-20 | Preview cập nhật theo dữ liệu nhập và khớp số domain trả sau khi lưu | 07 §13 |
| AC-RV-21 | Save Draft không tạo Cash movement, Receivable hay Journal | 07 §13 |
| AC-RV-22 | Bán 10tr, thu 6tr: tạo Revenue 10tr, Cash +6tr, AR +4tr; Revenue không tính theo số đã thu | TC-REV-02, EC-REV-01 |
| AC-RV-23 | Giảm giá 1tr trên Gross 10tr: hiển thị Gross 10tr, Discount 1tr, Net 9tr | TC-REV-04 |
| AC-RV-24 | Giảm giá > Gross bị chặn, Net không âm | EC-REV-10 |
| AC-RV-25 | Thiếu Category → không lưu/submit được, lỗi gắn đúng trường | TC-REV-11 |
| AC-RV-26 | Số đã thu > Net → lỗi, không tự cắt; thiếu tài khoản khi có thu → lỗi | 07, PAY |
| AC-RV-27 | Còn phải thu > 0 yêu cầu Due Date và hiển thị thông báo sẽ tạo Receivable | REV-004 |
| AC-RV-28 | Chọn đặt cọc → Doanh thu = 0 trong Preview, tạo nghĩa vụ khách hàng | TC-REV-07, EC-REV-06 |
| AC-RV-29 | Ngày thuộc kỳ Closed bị chặn kèm hướng dẫn Điều chỉnh | EC-REV-11 |
| AC-RV-30 | Nhấp đúp "Ghi sổ"/mất mạng rồi thử lại không tạo hai giao dịch | P-5.8 |
| AC-RV-31 | Nút chính phản ánh approval policy ("Gửi duyệt" vs "Ghi sổ") | 07 §13 |
| AC-RV-32 | Thoát khi có thay đổi chưa lưu hiển thị xác nhận | P-5.9 |
| AC-RV-33 | Hai người sửa cùng Draft: người lưu sau nhận cảnh báo xung đột, không ghi đè | P-5.10 |
| AC-RV-34 | Số tiền ≥ 10^12 và số lẻ nhập/hiển thị không mất độ chính xác | decimal |
| AC-RV-35 | Chỉ bằng bàn phím tạo được doanh thu; lỗi được focus; Enter trong ô không gửi form | P-5 |

**20. RELATED BUSINESS RULES.** REV-001..010, FR-REV-01..09, FIN-012..015, BR-014 (phí sàn ghi riêng, không giảm Gross — FR-REV-09), PER, INV-I.

---

## Phần IV — SCR-REV-003 Revenue Detail

| Trường | Giá trị |
|---|---|
| SCREEN ID / PRIORITY / TYPE | SCR-REV-003 / P0 / Detail |

**1–4.** Mục đích: xem toàn bộ thông tin, hệ quả tài chính, thu tiền, công nợ và lịch sử của một giao dịch. Vào từ List, Overview, báo cáo drill-down, Customer. Ra tới: Edit (Draft), Record Collection, Reverse, tài liệu đính kèm, báo cáo.

**5. LAYOUT.** P-4; 10 section theo 07 (thứ tự cố định):

| # | Section | Nội dung chính |
|---|---|---|
| 1 | Header | Reference, Net, 3 badge, Context, kỳ ghi nhận |
| 2 | Revenue Information | Ngày giao dịch/ghi nhận, Customer, Category, Channel, Revenue Type, Mô tả, Reference nội bộ |
| 3 | Line Items | Bảng dòng hàng; ghi "Nhập theo tổng" nếu không có dòng |
| 4 | Financial Breakdown | Gross − Discount − Returns − Adjustments = Net; Net − Collected = Outstanding |
| 5 | Collection Summary | Số đã thu, số lần thu, lần thu gần nhất, tiến độ (thanh tiến độ + chữ) |
| 6 | Receivable Information | Số dư, Due Date, Aging bucket, quá hạn n ngày, trạng thái Receivable |
| 7 | Related Payments | Bảng các Payment đã phân bổ: Ngày, Reference, Tài khoản, Số tiền phân bổ, Trạng thái (kể cả Reversed) |
| 8 | Attachments | `AttachmentList` |
| 9 | Activity Timeline | Tạo/Sửa/Gửi/Duyệt/Post/Thu/Đảo; mỗi dòng có người, giờ, lý do |
| 10 | Audit Information | Created/Updated by & at, version, config version đã áp dụng (đối chiếu kỳ), liên kết Financial Journal |

Thêm: **Related Adjustments** (Return, Refund, Reversal liên quan, FR-REV-06) giữa 4 và 5 nếu có.

**12. ACTIONS.** Theo P-2: Edit Draft, Submit, Approve, Record Collection, Reverse, Download/Print; thêm Duplicate. In/PDF: có Reference, trạng thái, `as_of`, người in; không chứa số liệu cấu hình nhạy cảm.

**13. STATES.** P-7. Thêm: *Posted có Payment Reversed* → banner thông tin; *kỳ Closed* → chip, ẩn/vô hiệu Reverse trực tiếp, đổi thành "Điều chỉnh".

**15. PERMISSIONS.** Xem theo `revenue.view` + phạm vi; mỗi nút theo `permitted_actions` từ server; thông tin Customer có thể bị che nếu không có quyền xem đối tác (D-09).

**16. RESPONSIVE.** 1 cột; header dính rút gọn (Reference + Net + badge); nút chính ở footer dính; bảng Line Items/Payments thành card.

**18. DATA.** `GET /revenues/{id}` gồm `lines`, `breakdown`, `collections`, `receivable`, `adjustments`, `timeline`, `permitted_actions`, `version`, `journal_link`.

**19. ACCEPTANCE CRITERIA.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-RV-40 | Breakdown cộng trừ khớp tay; Net − Collected = Outstanding | 07 §13 |
| AC-RV-41 | Thu nhiều lần: mỗi Payment hiển thị riêng, Net không đổi | TC-REV-03 |
| AC-RV-42 | Một Payment thu cho nhiều hóa đơn: phần phân bổ cho giao dịch này hiển thị đúng | TC-REV-12 |
| AC-RV-43 | Reverse hiển thị hệ quả; sau đảo: banner + liên kết hai chiều; không xóa | TC-REV-10, EC-REV-08 |
| AC-RV-44 | Kỳ Closed: nút Reverse đổi thành Điều chỉnh ở kỳ mở, có lý do rõ | EC-REV-11 |
| AC-RV-45 | Timeline đầy đủ, không sửa/xóa được; hiển thị lý do khi Reverse | FR-AUD-02 |
| AC-RV-46 | Mỗi số tiền → "Xem bút toán" tới Financial Journal; tổng bút toán = số hiển thị | FR-RPT-09, FIN-021 |
| AC-RV-47 | Hành động hiển thị đúng theo trạng thái/quyền/kỳ; truy cập URL ngoài phạm vi bị chặn | P-2, EC-X |
| AC-RV-48 | Doanh thu đặt cọc hiển thị là nghĩa vụ khách hàng, không phải doanh thu | TC-REV-07 |

**20. RELATED RULES.** REV-001..010, FR-REV-04/06/07, FIN-016/018/021, PER.

---

## Phần V — SCR-EXP-001 Expense Transactions

| Trường | Giá trị |
|---|---|
| SCREEN ID / PRIORITY / TYPE | SCR-EXP-001 / P0 / List |

Kế thừa **toàn bộ P-3** (List Pattern); chỉ nêu phần khác Revenue.

**7. SUMMARY.**

| Thẻ | Định nghĩa |
|---|---|
| Tổng chi phí | Σ Expense (Posted, trong bộ lọc, theo Recognition Date). **Dùng cùng định nghĩa với "Tổng chi phí" ở Overview (doc 13 D-02)** — lưu ý: nếu định nghĩa gồm COGS thì danh sách này phải gồm danh mục COGS |
| Chi phí cố định | Σ Cost Behavior = Fixed |
| Chi phí biến đổi | Σ Variable |
| Chi phí bán biến đổi | Σ SemiVariable |
| Khác / Chưa phân loại | Σ OneTime + Unclassified (**thêm so với `ux/07`**, để ba thẻ cộng đủ Tổng — D-15) |
| Đã chi | Σ đã thanh toán lũy kế |
| Còn phải trả | Σ Payable còn dư; quá hạn tách trong tooltip |

**9. TABLE.** Date, Reference, Description, Vendor, Category, Cost Behavior, Amount, Paid, Outstanding, Status (Event + Payment) + biểu tượng **thiếu chứng từ** (Document Status = Missing, FR-EXP-08, tooltip "Chưa có chứng từ"). Mobile: Ngày, Reference, Vendor, Amount, badge.

**11. FILTER.** Date (theo ngày ghi nhận — `ux/07`: phân tích theo Recognition Date), Category, Vendor, Branch (Context), Department, Cost Behavior (đủ 5 giá trị), Payment Status (+ Quá hạn), Financial Status, **Document Status (Missing)** — lọc theo FR-EXP-08, Project (P1), Amount Range.

**12. ROW ACTIONS.** View, Edit Draft, Submit, Record Payment, Duplicate, Reverse (P-2).

**Nghiệp vụ bổ sung**
- Chi phí chưa thanh toán vẫn hiển thị với Outstanding và tạo Payable (EXP-003); thanh toán không tạo Expense mới (EXP-004).
- Expense sinh từ Schedule ở trạng thái Draft hiển thị nhãn "Từ lịch định kỳ" (P1; EXP-011).
- Chi phí tài sản (FR-EXP-10) không hiển thị như chi phí kỳ; được lọc/ghi chú nếu có.

**19. ACCEPTANCE CRITERIA.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-EX-01 | Summary và bảng cùng bộ lọc; ba thẻ Cost Behavior + "Khác" cộng bằng Tổng chi phí | D-15 |
| AC-EX-02 | Chi phí 8tr chưa trả: Expense 8tr, Outstanding 8tr, không có Cash outflow | TC-EXP-02, EC-EXP-01 |
| AC-EX-03 | Trả 3 lần: Expense chỉ một dòng, Paid tăng, Outstanding về 0 | TC-EXP-03, EC-EXP-02 |
| AC-EX-04 | Lọc "Thiếu chứng từ" trả đúng danh sách; biểu tượng cảnh báo hiển thị | TC-EXP-12, EC-EXP-11 |
| AC-EX-05 | Cost Behavior hiển thị theo dữ liệu nhập, không suy từ tên danh mục | TC-EXP-13 |
| AC-EX-06 | Date lọc theo Recognition Date; Overview (doc 13) và danh sách cùng tổng khi cùng bộ lọc | 07 §14 |
| AC-EX-07 | Các tiêu chí chung AC-RV-05..13 áp dụng tương tự cho Expense (trạng thái, sort/phân trang, row actions, phạm vi, export, bàn phím) | P-3 |

**20. RELATED RULES.** EXP-001..008, FR-EXP-02/03/04/08/10/11, PER.

---

## Phần VI — SCR-EXP-002 Create Expense

Kế thừa **P-5** hoàn toàn. Khác Revenue ở các section:

**A. Thông tin cơ bản:** Ngày chi phí (✔), Mô tả (✔ đề xuất; 07 không nêu bắt buộc — D-13), Vendor (Combobox, ✔ nếu còn phải trả), Reference, Branch (Context/Chọn), Department/Project (Combobox; Project P1).

**B. Phân loại:**

| Trường | Quy tắc |
|---|---|
| Danh mục chi phí | ✔; Active; EXP-005 |
| Cost Behavior | ✔; **5 giá trị** của data model (Fixed, Variable, SemiVariable, OneTime, Unclassified) — `ux/07` chỉ nêu 3 (D-15); **mặc định lấy từ danh mục** (Cost Behavior Default, SCR-EXP-004) nhưng người dùng đổi được; **không suy từ tên danh mục** (EXP-007) |
| Expense Type | Select; gồm cả "Mua tài sản" → cảnh báo: "Khoản mua tài sản không ghi toàn bộ vào chi phí kỳ" và chuyển luồng ghi Asset/hoặc chặn ở P0 (FR-EXP-10 P0, AST P1 — D-16) |
| Recurrence | Tùy chọn (P1); **độc lập** với Cost Behavior; chọn lặp lại **không tự tạo chi phí thực tế** (EXP-010/011) — hiển thị chú thích |
| Tax Treatment | Ẩn đến khi bật hồ sơ thuế |

**C. Thông tin tài chính:** Số tiền (✔ >0, `CurrencyInput`), Tiền tệ (mặc định Business, chỉ đọc nếu đơn tiền tệ), **Ngày ghi nhận** (mặc định = Ngày chi phí; EXP-001, không mặc định = ngày thanh toán, EXP-002), **Kỳ chi phí** (chỉ đọc), Ghi chú. **Chi phí trả trước nhiều kỳ** (FR-EXP-06 P1): công tắc "Phân bổ nhiều kỳ" mở Số kỳ/ngày bắt đầu; P0 ẩn (TC-EXP-08 P0 vs FR P1 — D-17).

**D. Thanh toán:** Trạng thái (suy ra từ số tiền nhập), Phương thức, Tài khoản (✔ khi Đã trả > 0), **Số tiền đã trả** (0 ≤ x ≤ Tổng phải trả), Ngày trả, **Hạn thanh toán** (✔ khi còn phải trả > 0 — thiếu ở `ux/07`, D-05).

**E. Chứng từ:** Biên lai, Số hóa đơn tham chiếu, Chứng từ hỗ trợ (`FileUpload`). Không có chứng từ → hiển thị `Alert` vàng "Chi phí chưa có chứng từ" và yêu cầu **quyền** ghi chi phí không chứng từ (FR-EXP-08); lưu với Document Status = Missing, cảnh báo, lọc được; **không kết luận khoản chi hợp lệ về thuế** (nhãn trung lập, không dùng "hợp lệ/không hợp lệ").

**Phân bổ chi phí dùng chung** (EC-EXP-07/08/09; FR-EXP-07 P1 nhưng TC-EXP-10/11 P0 — D-17): section "Phân bổ" (collapsible) cho chia theo chi nhánh/phòng ban: phương thức (Percentage, FixedAmount, Equal; các loại khác P1), tổng phân bổ phải = Tổng chi phí; thiếu/thừa → hiển thị phần chênh, **chặn Post**, giữ phần chưa phân bổ nếu policy (EC-EXP-08, TC-EXP-11); số dư lẻ do làm tròn gán theo quy tắc cấu hình (EC-EXP-09); chi nhánh đã đóng không chọn được (EC-EXP-10). Không nhân đôi chi phí theo số chi nhánh.

**Context Panel — Impact Preview:** Chi phí (Expense Amount), Thuế (nếu có), **Tổng phải trả**, Đã trả, **Phải trả còn lại**, Tác động tiền (−Đã trả vào tài khoản), Kỳ ghi nhận + trạng thái, (nếu có phân bổ) bảng phân bổ theo đơn vị; (nếu trả trước) tổng và lịch phân bổ.

**14. VALIDATION.**

| Mã | Quy tắc | Liên kết |
|---|---|---|
| EX-V01 | Ngày hợp lệ; kỳ không Closed | PER |
| EX-V02 | Category bắt buộc, Active | EXP-005 |
| EX-V03 | Cost Behavior ∈ danh sách cấu hình; mặc định không cưỡng bức | EXP-007 |
| EX-V04 | Số tiền > 0 | |
| EX-V05 | Số tiền đã trả ≤ Tổng phải trả (không âm) | |
| EX-V06 | Tài khoản bắt buộc khi trả > 0; Active; cùng tiền tệ | |
| EX-V07 | Hạn thanh toán bắt buộc khi còn phải trả > 0 | D-05 |
| EX-V08 | Vendor bắt buộc khi còn phải trả > 0 | D-05 |
| EX-V09 | Tổng phân bổ = Tổng chi phí; không âm; chi nhánh Active | EC-EXP-08/10 |
| EX-V10 | Không chứng từ cần quyền riêng | FR-EXP-08 |
| EX-V11 | Recurrence không tạo Expense thực tế ngay | EXP-010/011 |
| EX-V12 | Trả trước: số kỳ ≥ 2, tổng phân bổ = số đã trả | EXP-009 (P1) |

**19. ACCEPTANCE CRITERIA.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-EX-20 | Chi phí 5tr trả 2tr: Preview Expense 5tr, Đã trả 2tr, Payable 3tr, tác động tiền −2tr | `ux/04` §12.2 |
| AC-EX-21 | Chi phí chưa trả vẫn ghi nhận và tạo Payable; Save Draft không tạo Cash outflow | TC-EXP-02 |
| AC-EX-22 | Thanh toán và ghi nhận là hai sự kiện: Ngày ghi nhận không mặc định = Ngày trả | EXP-002 |
| AC-EX-23 | Cost Behavior lấy mặc định theo danh mục nhưng đổi được; báo cáo dùng giá trị đã chọn | TC-EXP-13 |
| AC-EX-24 | Không chứng từ: lưu được khi có quyền; Document Status = Missing; cảnh báo; không có kết luận về thuế | TC-EXP-12 |
| AC-EX-25 | Phân bổ 60/40 cho 10tr → 6tr/4tr, tổng 10tr; không tạo thêm chi phí | TC-EXP-10, EC-EXP-07 |
| AC-EX-26 | Phân bổ 60%+30%: chặn Post, hiển thị phần thiếu 1tr | TC-EXP-11, EC-EXP-08 |
| AC-EX-27 | Phân bổ 3 nơi sinh số lẻ: tổng khớp, phần dư theo quy tắc cấu hình | EC-EXP-09 |
| AC-EX-28 | Chọn "Mua tài sản" → cảnh báo/không ghi toàn bộ vào chi phí kỳ | FR-EXP-10 |
| AC-EX-29 | Recurrence chỉ tạo lịch/nháp, không tạo chi phí thực tế | TC-EXP-04, EXP-011 |
| AC-EX-30 | Các tiêu chí chung AC-RV-20..35 (Preview, Draft, kỳ đóng, idempotency, dirty guard, xung đột, độ chính xác, bàn phím) áp dụng cho Expense | P-5 |

**20. RELATED RULES.** EXP-001..015, FR-EXP-01..12, FIN-012..015, BR-020, AST-001, PER.

---

## Phần VII — SCR-EXP-003 Expense Detail

Kế thừa **P-4**. Sections theo 07 (thứ tự cố định):

1. Header & Status (Reference, Tổng, 3 badge gồm Document Status).
2. Basic Information.
3. Expense Classification (Category, Cost Behavior kèm nguồn: "Mặc định từ danh mục"/"Chọn thủ công", Expense Type, Recurrence).
4. Financial Breakdown (Chi phí + Thuế = Tổng phải trả; − Đã trả = Còn phải trả).
5. Payment Summary.
6. Payable Details (số dư, Due Date, Aging, quá hạn, trạng thái).
7. Attachments (nêu rõ khi **Missing**: banner "Chưa có chứng từ" + nút Đính kèm nếu có quyền; đính kèm bổ sung sau khi Post **được phép** và ghi audit, không làm đổi số liệu — D-18).
8. Related Transactions (Payments đã phân bổ, Adjustments/Refund — FR-EXP-09, Reversal, Schedule nguồn nếu có, các dòng phân bổ).
9. Activity Timeline.
10. Audit History (kèm config version).

**Allocation** (nếu có): bảng phân bổ theo đơn vị, tổng = Tổng chi phí; liên kết báo cáo từng đơn vị.
**Actions:** Edit Draft, Submit, Approve, Record Payment, Reverse, Download/Print (P-2). Hoàn chi phí từ NCC (TC-EXP-15) → tạo Refund/Payable Adjustment **liên kết giao dịch gốc**, không tạo doanh thu bán hàng (D-19: P1 theo FR-EXP-09 nhưng TC-EXP-15 P0).

**19. ACCEPTANCE CRITERIA.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-EX-40 | Breakdown cộng trừ khớp; Tổng phải trả − Đã trả = Còn phải trả | 07 §14 |
| AC-EX-41 | Trả nhiều lần hiển thị từng Payment; Expense chỉ một bản ghi | TC-EXP-03 |
| AC-EX-42 | Document Missing hiển thị banner và chip; đính kèm sau không đổi số liệu | FR-EXP-08 |
| AC-EX-43 | Reverse hiển thị hệ quả công nợ/tiền; sau đó liên kết hai chiều, không xóa | FIN-016/018 |
| AC-EX-44 | Hoàn chi phí không hiển thị như doanh thu | TC-EXP-15 |
| AC-EX-45 | Chi phí có phân bổ hiển thị bảng phân bổ; tổng khớp | TC-EXP-10 |
| AC-EX-46 | Mỗi số liên kết tới bút toán nguồn | FIN-021 |
| AC-EX-47 | Hành động theo trạng thái/quyền/kỳ; ngoài phạm vi bị chặn | P-2 |

---

## Phụ lục — Thành phần sử dụng

`DataTable`, `Pagination`, `SearchInput`, `FilterBar`, `DateRangePicker`, `Combobox (multiple)`, `Select`, `CurrencyInput`, `FormField`, `Textarea`, `SegmentedControl`, `Collapsible`, `FileUpload/AttachmentList`, `FinancialAmount`, `FinancialStatusBadge`, `KPICard`/summary card, `Alert`, `AlertDialog`, `Dialog`, `DropdownMenu`, `Toast`, `Skeleton`, `EmptyState`, `AuditLogTable` (rút gọn), `ApprovalStatus` (P1), `PaymentAllocation` (Document D). Không có component mới; **cần mở rộng**: `CurrencyInput` (chuẩn hóa dán, giới hạn chữ số — P-5.5) và `FinancialStatusBadge` thể hiện 3 trục (xem `ux/12` C1).

## Quyết định cần chốt

| ID | Vấn đề | Đề xuất |
|---|---|---|
| D-01 | Approval là P1 nhưng `ux/07` đưa trạng thái Pending Approval và "Submit for Approval" vào List/Create P0 | P0 chỉ Draft → Posted (có quyền); Submit/Approve ẩn khi workflow chưa bật; vẫn thiết kế sẵn. Cần đồng bộ với V6 ở `docs/07` |
| D-02 | Hai bộ trạng thái (Event Status, Payment Status) và Overdue | Overdue suy từ Due Date, không phải enum lưu; "Unapplied/NotApplicable" chỉ hiện khi có ý nghĩa |
| D-03 | Quy tắc hiển thị Draft trong summary | Không tính; hiển thị chú thích số nháp |
| D-04 | "Collected" của summary: lũy kế hay trong kỳ? | Lũy kế đến nay cho giao dịch trong bộ lọc; "thu trong kỳ" thuộc báo cáo Cash Flow |
| D-05 | **Thiếu Due Date, Vendor/Customer bắt buộc khi còn công nợ** trong form `ux/07` | Bổ sung Due Date bắt buộc khi còn phải thu/trả; đối tác bắt buộc khi có công nợ (`docs/02` đã có `DueDate` ở Revenue, Expense, Receivable, Payable — chỉ UI `ux/07` thiếu) |
| D-06 | Thu/chi tiền ngay khi tạo: tạo cùng lúc hay chỉ khi Post? | Chỉ thực hiện khi Post; Draft lưu như dự kiến; các lần tiếp theo qua Record Collection/Payment |
| D-07 | Preview chỉ ở client hay có API preview | Client tính hiển thị tạm bằng decimal; **API preview** cho thuế/làm tròn/phân bổ/kỳ. Cần thêm vào thiết kế API |
| D-08 | Autosave và điều hướng sau Save Draft | Không autosave P0; Save Draft ở lại form |
| D-09 | 403 hay 404 với giao dịch ngoài phạm vi; che thông tin đối tác | 404 (không lộ sự tồn tại); quyền xem đối tác cần chốt trong ma trận quyền |
| D-10 | Giới hạn ngày tương lai, kỳ Closing (cho Save Draft, chặn Post), kỳ đã đóng | Cấu hình; mặc định như P-5.15 |
| D-11 | Ngưỡng: tối đa dòng hàng (100), export nền (10.000), độ dài text | Xác nhận cùng NFR |
| D-12 | Bộ lọc Financial Status mặc định | Posted + Draft + Pending; Reversed hiển thị; Cancelled ẩn |
| D-13 | Tính duy nhất của Reference; Mô tả có bắt buộc cho Expense | Trùng → cảnh báo, không chặn; Mô tả ✔ cho Expense |
| D-14 | Đặt cọc/Customer Advance nằm trong Create Revenue hay luồng riêng (FR-REV-07 P0, TC-REV-07 P0) | Công tắc trong Create Revenue ở P0; luồng "chuyển cọc thành doanh thu" (TC-REV-08) P1 |
| D-15 | Cost Behavior: `ux/07` 3 giá trị vs data model 5 (OneTime, Unclassified) | Dùng 5 giá trị; summary thêm "Khác/Chưa phân loại" |
| D-16 | Mua tài sản (FR-EXP-10 P0) vs module Asset P1 | P0: cảnh báo và chặn ghi toàn bộ vào chi phí kỳ, hướng dẫn qua luồng tài sản khi có |
| D-17 | **Xung đột ưu tiên**: Allocation (FR-EXP-07 P1) và Prepaid (FR-EXP-06 P1) so với TC-EXP-10/11/08 P0 và EC-EXP-07/08 P0 | Đề nghị hạ TC về P1 **hoặc** nâng FR lên P0; hiện UI thiết kế sẵn section ẩn theo feature flag |
| D-18 | Đính kèm chứng từ sau khi Post | Cho phép bổ sung, ghi audit, không đổi số liệu |
| D-19 | Hoàn chi phí: FR-EXP-09 P1 nhưng TC-EXP-15 P0 | Đồng bộ ưu tiên; UI dùng Payable Adjustment/Refund liên kết gốc |
| D-20 | Tên mã quyền (`revenue.*`, `expense.*`, `payment.*`, `approval.*`, `report.export`) | Chốt trong tài liệu phân quyền (liên quan D-09 doc 13) |
