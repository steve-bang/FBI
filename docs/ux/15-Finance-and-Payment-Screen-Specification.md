# 15 — Screen Specification: Finance & Payment (Accounts, Payments, Receivables, Payables, Transfers)

> **Trạng thái: ĐỀ XUẤT — chờ duyệt.** Document D của Screen-level Design Specification (đợt 4).
> **Kế thừa** từ `ux/14` (Document C): ma trận hành động P-2, List Pattern P-3, Detail Pattern P-4, Form Pattern P-5, Reverse Dialog P-6, UI states P-7, responsive P-8. Tài liệu này **chỉ nêu phần khác hoặc thêm**; ký hiệu "P-x" luôn trỏ về `ux/14`.
> **Phạm vi:** SCR-FIN-001..010 (P0, riêng SCR-FIN-010 Transfers: `ux/07` từng ghi P1, **đã nâng lên P0 ngày 2026-12-22** theo định hướng ở `docs/10` — xem D-02). SCR-FIN-011 Reconciliation và SCR-FIN-012 Assets & Liabilities (P1) chỉ ghi chú ở Phụ lục A.
> Nguồn: `ux/07` §15, `ux/12` B2 (PaymentAllocation) và C3 (AccountBalanceCard), `docs/01` FR-ACC/PAY/AR/AP, `docs/02` §14, `docs/04` TC-CASH/AR/AP, `docs/08` EC-CASH/EC-PAY.

---

## Phần I — Nguyên tắc và pattern dùng chung

### F-1. Khái niệm phải luôn tách bạch trên UI

| Khái niệm | Không được nhầm với | Cách thể hiện |
|---|---|---|
| **Payment** (sự kiện tiền) | Revenue/Expense | Màn hình riêng; mỗi dòng nêu **Hướng** (thu vào/chi ra) và giao dịch liên quan; không dùng chung bảng với Revenue/Expense (07) |
| **Collection / Payment cho công nợ** | Doanh thu mới / chi phí mới | Thu tiền **không** tạo Revenue (AR-006); trả tiền **không** tạo Expense (AP-004). Banner thông tin ở form |
| **Receivable / Payable** (số dư công nợ) | Payment | Số dư = Gốc − Phân bổ hợp lệ − Điều chỉnh; hiển thị công thức |
| **Transfer** | Revenue/Expense | Có nhãn "Chuyển nội bộ — không phải doanh thu/chi phí"; phí chuyển là Expense riêng (PAY-012/013) |
| **Unapplied Credit** (thu/chi thừa) | Doanh thu | Hiển thị là "Tín dụng chưa áp dụng"; không vào báo cáo doanh thu |
| **Book / Reconciled / Available balance** | Một số dư duy nhất | Ba số riêng (FR-ACC-03, `ux/12` C3) |

### F-2. Mô hình trạng thái của Payment và công nợ

`docs/02` §14 có `Payment Status` (Unpaid, PartiallyPaid, Paid, Unapplied, Reversed, NotApplicable) — bộ này mô tả **tình trạng thanh toán của giao dịch Revenue/Expense**, không mô tả vòng đời của chính bản ghi Payment. Với màn hình Payments ta cần:

| Đối tượng | Trục trạng thái trên UI | Nguồn / Giá trị |
|---|---|---|
| Payment | **Trạng thái ghi sổ**: Draft?, Posted, Reversed | Chưa có enum riêng trong `docs/02` (D-01). Đề xuất dùng Event Status (Posted, Reversed; Draft nếu cho lưu nháp) |
| Payment | **Phân bổ**: Đã phân bổ đủ / Phân bổ một phần / Chưa phân bổ (`UnappliedAmount`) | Suy từ `UnappliedAmount` |
| Receivable/Payable | **Status**: Open, PartiallySettled, Settled, Disputed, WrittenOff, Cancelled | `docs/02` §14 |
| Receivable/Payable | **Overdue** = cờ suy ra từ Due Date và ngày hệ thống, **không lưu cứng** (TC-AP-05) | Hiển thị song song với Status |
| Account | Active / Inactive (Config Status?) | Enum `FinancialAccount.Status` chưa định nghĩa (D-03) |

Quy ước ngày/biên (EC-PAY-09): đề xuất **ngày đến hạn = chưa quá hạn**; "Quá hạn 1 ngày" bắt đầu từ ngày sau Due Date; "ngày tham chiếu" = ngày của Business timezone; aging có thể xem **tại ngày chọn** (TC-AR-04). Chốt ở D-07.

### F-3. Ma trận hành động bổ sung (mở rộng P-2 của `ux/14`)

Cùng nguyên tắc: điều kiện phải thỏa **cả trạng thái, quyền, kỳ**; ẩn nếu do quyền, vô hiệu kèm lý do nếu do trạng thái/kỳ.

| Đối tượng | Hành động | Điều kiện trạng thái | Kỳ | Quyền (đề xuất) | Ghi chú |
|---|---|---|---|---|---|
| Payment | Create (Collection/Payment) | Đích: Receivable/Payable còn dư và **không thuộc giao dịch đã Reversed** (EC-PAY-08) | Ngày thu/chi thuộc kỳ Open | `payment.create` | Qua SCR-FIN-005 |
| Payment | View allocations | Mọi | — | `payment.view` | |
| Payment | **Reverse** | Posted | Kỳ Open; kỳ Closed → Adjustment ở kỳ mở | `payment.reverse` | **Chặn nếu đã đối soát** (PAY-009); chỉ qua quy trình điều chỉnh. Hệ quả (F-8) |
| Payment | Refund Unapplied Credit | Posted, `Unapplied > 0` | Open | `payment.refund` | Tạo Cash Outflow liên kết credit (EC-PAY-03) |
| Payment | Apply Unapplied Credit | `Unapplied > 0` | Open | `payment.create` | Phân bổ vào khoản mới (EC-PAY-03) |
| Receivable/Payable | Record Collection / Payment | Open, PartiallySettled; Overdue vẫn cho | Open | `payment.create` | Chuyển sang SCR-FIN-005 với đích đã chọn |
| Receivable/Payable | **Adjust** | Open, PartiallySettled | Open | `ar.adjust` / `ap.adjust` | Bắt buộc lý do; **P1** (FR-AR-04/AP-04) |
| Receivable | **Write Off** | Open/PartiallySettled, theo policy | Open | `ar.writeoff` + phê duyệt | Bắt buộc lý do + AuditLog; **P1** (TC-AR-05, EC-PAY-11 chưa có quyết định) |
| Payable | Dispute / Resolve | Open | — | `ap.dispute` | Trạng thái Disputed (P1) |
| Account | Create / Edit | — | — | `account.manage` | Sửa Opening Balance sau khi đã có giao dịch/đóng kỳ → chỉ qua Adjustment (EC-CASH-06) |
| Account | Deactivate | Số dư = 0 và không có giao dịch Draft/Pending (đề xuất) | — | `account.manage` | Không xóa cứng; tài khoản đã có giao dịch chỉ Deactivate |
| Account | Reconcile | Active | — | `account.reconcile` | **P1** theo `ux/07`; FR-ACC-08 là P0 — D-04 |
| Transfer | Create | Hai tài khoản Active, khác nhau | Open | `transfer.create` | |
| Transfer | Reverse | Posted | Như Payment | `transfer.reverse` | |

### F-4. Pattern "Ghi nhận thu/chi" (Collection / Payment) — dùng từ nhiều nơi

Điểm vào (đều dẫn tới SCR-FIN-005 với **context đã chọn sẵn**, giữ `returnUrl`):

| Từ | Context truyền sang |
|---|---|
| SCR-REV-001/003 "Record Collection" | Hướng = Thu, đích = Receivable của Revenue đó |
| SCR-EXP-001/003 "Record Payment" | Hướng = Chi, đích = Payable của Expense đó |
| SCR-FIN-006/007 "Record Collection" | Hướng = Thu; đích = Receivable đã chọn (hoặc khách hàng) |
| SCR-FIN-008/009 "Record Payment" | Hướng = Chi; đích = Payable đã chọn (hoặc nhà cung cấp) |
| Overview Quick Create | Hướng chọn trong form; chưa có đích |
| Account Detail | Tài khoản chọn sẵn |

Quy tắc: hướng (Thu/Chi) **khóa** khi đi từ một đích cụ thể; Số tiền mặc định = Còn lại của đích (sửa được); không tự cắt khi người dùng nhập quá.

### F-5. Chính sách Negative Balance và nghi trùng (FR-ACC-07, FR-ACC-09)

1. **Số dư âm** (TC-CASH-04/05): khi một khoản chi/chuyển làm Book balance < 0 và `AllowNegative = false` → hộp thoại cảnh báo nêu số dư hiện tại, số sau giao dịch, tài khoản; theo cấu hình: **Chặn** hoặc **Cho xác nhận** (checkbox "Tôi hiểu số dư sẽ âm" + lý do). `AllowNegative = true` → vẫn ghi nhưng gắn cờ thấu chi trên tài khoản. UI **không tự sửa** số dư.
2. **Nghi trùng** (TC-CASH-06, EC-CASH-08): khi trùng ngày + số tiền + tài khoản + (nguồn/mô tả) → `Alert` vàng trước khi Post liệt kê giao dịch nghi trùng (liên kết xem). Hai nút: "Đây là giao dịch khác — vẫn ghi" (ghi audit xác nhận) / "Hủy". Không tự từ chối, không tự xóa.
3. Cả hai kiểm tra do **domain trả về** (mã cảnh báo + chi tiết); UI chỉ hiển thị và gửi xác nhận kèm theo yêu cầu.

### F-6. Component dùng chung

`PaymentAllocation` (`ux/12` B2) cho phân bổ; `AccountBalanceCard` (`ux/12` C3) cho số dư; `FinancialStatusBadge` ba trục; `AgingChart/AgingBar` (**mới**: thanh xếp chồng 5 bucket kèm số tiền và % — xem F-7); các component còn lại như `ux/14` Phụ lục.

### F-7. Aging (áp cho SCR-FIN-006/008)

- **Bucket mặc định** (FR-AR-03): Chưa đến hạn (Not Due/Current), 1–30, 31–60, 61–90, >90 ngày; khoảng ngày **cấu hình được** — nhãn đọc từ cấu hình, không hard-code.
- Hiển thị: dải thanh ngang xếp chồng 5 đoạn (+ nhãn số tiền, số khoản, %), bấm đoạn → lọc bảng theo bucket. Màu theo thang `neutral` → `warning` → `danger` (tăng dần) **kèm nhãn/mẫu**, không chỉ màu (`ux/09`).
- Có **ngày tham chiếu "Tính đến"** (mặc định hôm nay; chọn ngày khác để xem lịch sử, TC-AR-04). Thay đổi ngày làm thay đổi bucket; giao diện nêu rõ "Tính đến dd/mm/yyyy".
- Tổng các bucket = Total Outstanding (đối chiếu bắt buộc, AC-AR-02).
- Khác tiền tệ: **không cộng gộp** (07 SCR-FIN-001); hiển thị theo từng tiền tệ (P1 — ở P0 đơn tiền tệ nên một dải).

### F-8. Hộp thoại Reverse Payment (đặc thù của P-6)

Kế thừa P-6; hệ quả hiển thị phải nêu **cụ thể** (từ domain, TC-CASH-10, EC-PAY-07):
- Số dư tài khoản giảm/tăng bao nhiêu (Book);
- Danh sách khoản công nợ được **khôi phục** và số tiền từng khoản (ví dụ "AR-0012: Outstanding 0 → 3.000.000");
- Nếu Payment đã đối soát (PAY-009) → hộp thoại **không cho Reverse trực tiếp**: "Giao dịch đã đối soát — cần quy trình điều chỉnh" + liên kết;
- Nếu có Unapplied còn lại đã dùng cho khoản khác → báo phải xử lý trước.
- Allocation cũ **không bị xóa**, được đánh dấu Reversed (lịch sử giữ nguyên).

### F-9. Trạng thái UI

Dùng P-7 của `ux/14`; bổ sung:

| Trạng thái | Áp dụng |
|---|---|
| Account Inactive | Banner "Tài khoản đã ngừng sử dụng"; vô hiệu tạo giao dịch mới, vẫn xem lịch sử |
| Customer/Vendor bị vô hiệu còn công nợ | Vẫn thu/trả được; không tạo giao dịch mới (EC-PAY-10) |
| Account âm | Nhãn "Thấu chi" (`warning`) + tooltip chính sách |
| Chưa đối soát | Nhãn trên số dư Reconciled "Chưa đối soát đến …" |
| Kỳ Closed | Chip; Reverse → Adjustment |

---

## Phần II — SCR-FIN-001 Financial Accounts & SCR-FIN-002 Account Detail

### SCR-FIN-001 — Financial Accounts (P0, List)

**1–2. Mục đích / mục tiêu.** Xem tiền đang ở đâu: tài khoản tiền mặt, ngân hàng, ví điện tử, cổng thanh toán; biết số dư từng tài khoản và tổng; quản lý tài khoản.

**3–4. Vào/ra.** Vào: Sidebar Finance, K4 Overview, Attention AT-03, Payment form. Ra: Account Detail, Create/Edit Account, Reconcile (P1), Record Collection/Payment/Transfer.

**5–6. Layout/Header.** Title "Tài khoản tiền"; mô tả "Số dư sổ sách dựa trên giao dịch đã ghi sổ"; nút **Tạo tài khoản**; Export.

**7. SUMMARY.**

| Thẻ | Định nghĩa |
|---|---|
| Tổng số dư tiền mặt | Σ Book balance tài khoản AccountType = Cash (cùng tiền tệ) |
| Tổng số dư ngân hàng | Σ Book balance AccountType = Bank |
| Ví điện tử / Cổng thanh toán / Khác | Thẻ riêng hoặc nhóm "Khác" (data model có EWallet, PaymentGateway, Other; `ux/07` chỉ nêu 3 nhóm — D-05) |
| **Tổng số dư** | Σ Book balance **cùng tiền tệ**; khác tiền tệ → hiển thị từng tiền tệ, **không cộng gộp** |

Ghi chú: Tổng số dư khớp K4 của Overview (doc 13) khi cùng phạm vi.

**9. TABLE.**

| Cột | Mô tả |
|---|---|
| Tên tài khoản | + icon loại (`ux/10`); badge Inactive nếu có |
| Loại | AccountType |
| Số tài khoản | **Che** (•••• 1234) trừ người có quyền `account.view_sensitive`; có nút sao chép |
| Tiền tệ | |
| Số dư hiện tại | **Book balance**; tooltip/phụ: Reconciled, Available (C3 `ux/12`); âm → `danger` + dấu − + nhãn Thấu chi |
| Trạng thái | Active/Inactive |
| Hoạt động gần nhất | Ngày giao dịch Posted gần nhất |
| Chi nhánh | Nếu tài khoản thuộc Branch |

Mobile: thẻ tài khoản (`AccountBalanceCard` dạng gọn): Tên, loại, số dư, nhãn trạng thái.

**11. FILTER.** Loại tài khoản, Tiền tệ, Trạng thái, Chi nhánh (Context), tìm theo tên/số cuối. Mặc định ẩn Inactive (công tắc "Hiện đã ngừng").

**12. ACTIONS.** Create Account, View, Edit, Deactivate, Reconcile (P1; F-3). Menu hành động `⋯` theo P-2.

**Form Create/Edit Account** (Drawer hoặc trang, theo P-5, bố cục rút gọn):

| Trường | Quy tắc |
|---|---|
| Tên | ✔ ≤100; trùng tên trong Business → cảnh báo |
| Loại | ✔ (từ cấu hình AccountType) |
| Tiền tệ | ✔; **không đổi được sau khi đã có giao dịch** |
| Số tài khoản/mô tả | ✘; lưu dạng nhạy cảm (che) |
| Số dư đầu kỳ | ≥ 0 (hoặc âm nếu AllowNegative); **không tạo doanh thu** (FR-ACC-02, EC-CASH-05); hiển thị chú thích |
| Ngày bắt đầu quản lý | ✔ nếu có số dư đầu kỳ; không sau giao dịch sớm nhất |
| Cho phép thấu chi (AllowNegative) | Công tắc; mặc định theo policy |
| Chi nhánh | Combobox (nếu phạm vi Branch) |
| Trạng thái | Active/Inactive |

**Sửa Opening Balance/ngày bắt đầu sau khi đã có giao dịch hoặc đã đóng kỳ** → trường khóa; hiển thị "Chỉ điều chỉnh qua nghiệp vụ Điều chỉnh số dư đầu kỳ" (EC-CASH-06, TC-CASH-03).

**13–18.** UI states: F-9, P-7. Permissions: `account.view` (xem), `account.view_sensitive` (số TK đầy đủ), `account.manage`; Branch Manager chỉ tài khoản của chi nhánh. Data: `GET /accounts` trả `book_balance`, `reconciled_balance`, `available_balance`, `last_activity`, `status`, `as_of`.

**19. ACCEPTANCE CRITERIA.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-FA-01 | Opening Cash 20tr + Bank 80tr → tổng 100tr; Revenue = 0; có ngày bắt đầu | TC-CASH-03, EC-CASH-05 |
| AC-FA-02 | Book = Opening + Inflows − Outflows (Posted); Draft không ảnh hưởng | FR-ACC-03, TC-CASH-07 |
| AC-FA-03 | Book, Reconciled, Available hiển thị riêng; không mặc định bằng nhau | TC-CASH-07, `ux/12` C3 |
| AC-FA-04 | Tài khoản khác tiền tệ không bị cộng vào cùng tổng | 07 SCR-FIN-001 |
| AC-FA-05 | Số tài khoản được che theo quyền | `ux/07` |
| AC-FA-06 | Không đổi tiền tệ khi đã có giao dịch; sửa Opening sau giao dịch chỉ qua Điều chỉnh | EC-CASH-06 |
| AC-FA-07 | Chi vượt số dư khi AllowNegative = false → cảnh báo và chặn/xác nhận; số dư không bị tự sửa | TC-CASH-04, EC-CASH-07 |
| AC-FA-08 | Deactivate không xóa; tài khoản còn giao dịch vẫn xem được | PAY-009 |
| AC-FA-09 | Tổng số dư khớp K4 Overview cùng phạm vi | doc 13 |

### SCR-FIN-002 — Account Detail (P0, Detail)

**Sections (theo 07, thứ tự):** (1) Account Overview (loại, tiền tệ, trạng thái, chi nhánh, số TK che); (2) **Số dư** gồm Book/Reconciled/Available (`AccountBalanceCard`); (3) Opening Balance + ngày bắt đầu; (4) Transaction History; (5) Cash Inflows; (6) Cash Outflows; (7) Transfers; (8) Reconciliation Status (P1: "Đối soát đến …"); (9) Audit History.

**Bộ lọc lịch sử:** Date Range, Transaction Type (TransactionType: IncomeReceipt, ExpensePayment, ReceivableCollection, PayableSettlement, AccountTransfer…), Direction (Vào/Ra), Status. Cột: Ngày, Loại, Mô tả, Đối tượng liên quan, Vào, Ra, **Số dư lũy kế** (chỉ khi sắp xếp theo ngày, không lọc theo Type/Direction — nếu có lọc thì ẩn cột này và chú thích), Trạng thái. Mỗi dòng → giao dịch nguồn (FR-ACC-04).

**Quy tắc:** Số dư chỉ tính từ giao dịch Posted hợp lệ (07). Số dư lũy kế phải khớp số dư hiện tại ở dòng cuối. Phân trang server-side; hàng Reversed hiển thị cùng dòng đảo.

**Actions:** Edit, Deactivate, Record Collection/Payment/Transfer (chọn sẵn tài khoản), Reconcile (P1), Export lịch sử.

**ACCEPTANCE CRITERIA.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-FA-20 | Cộng cột Vào − Ra từ ngày bắt đầu + Opening = Book balance | FR-ACC-03 |
| AC-FA-21 | Mỗi dòng lịch sử truy được tới giao dịch nguồn | FR-ACC-04 |
| AC-FA-22 | Draft không xuất hiện trong lịch sử số dư | 07 |
| AC-FA-23 | Hủy Payment: dòng gốc và dòng đảo cùng hiển thị; số dư đúng | TC-CASH-10 |
| AC-FA-24 | Lọc Type/Direction/Date đổi danh sách nhưng không đổi số dư hiện tại; cột lũy kế ẩn khi lọc | |
| AC-FA-25 | Quyền xem chi nhánh khác bị chặn | EC-X |

**Quy tắc liên quan:** BR-023, PAY-001, FR-ACC-01..04, 07..09, CASH-S03/S04.

---

## Phần III — SCR-FIN-003 Payments, SCR-FIN-004 Payment Detail, SCR-FIN-005 Create Payment

### SCR-FIN-003 — Payments (P0, List)

Kế thừa P-3. **Khác biệt:**

- **Mục đích:** Sổ các sự kiện tiền thực tế vào/ra; **không đồng nhất** với Revenue/Expense Register (07).
- **Summary (đề xuất — `ux/07` chưa có):** Tổng thu vào, Tổng chi ra, **Dòng tiền ròng**, Chưa phân bổ (Σ Unapplied). Cùng bộ lọc; ghi chú "Theo ngày thanh toán".
- **Bộ lọc:** Date (theo **Payment Date**), Direction (Thu vào/Chi ra), Payment Method, Financial Account, Related Entity (Customer/Vendor/Revenue/Expense — tìm theo tên/Reference), Status (Posted/Reversed), Allocation (Đã phân bổ/Một phần/Chưa phân bổ), Amount Range.
- **Cột:** Payment Date, Reference, **Direction** (icon mũi tên + chữ "Thu"/"Chi"), Description, Related Revenue/Expense (có thể nhiều → "n khoản" + popover), Account, Amount (`direction`: thu +, chi −, `FinancialAmount` C5), Method, Status, **Chưa phân bổ** (hiện khi > 0).
- **Row actions (F-3):** View, View allocations, Reverse (nếu được phép), Refund/Apply credit (nếu còn Unapplied), Duplicate (tạo Payment mới điền sẵn, không sao chép phân bổ).
- **Primary action:** "Ghi nhận thu/chi" → SCR-FIN-005 (menu: Ghi nhận thu / Ghi nhận chi / Chuyển tiền (P1)).
- **Empty:** "Chưa có giao dịch tiền. Tiền thu/chi được ghi ở đây, tách khỏi doanh thu và chi phí."

**Acceptance criteria.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-PM-01 | Danh sách phân biệt hướng thu/chi bằng icon + chữ (không chỉ màu/dấu) | `ux/09` |
| AC-PM-02 | Summary cùng bộ lọc; Dòng tiền ròng = Thu − Chi; khớp Cash Flow report cùng kỳ/tài khoản | doc 13 Chart D |
| AC-PM-03 | Payment phân bổ nhiều khoản hiển thị "n khoản" và xem được chi tiết | TC-REV-12, TC-AR-02 |
| AC-PM-04 | Lọc "Chưa phân bổ" trả đúng danh sách; cột Chưa phân bổ khớp `UnappliedAmount` | PAY-007 |
| AC-PM-05 | Payment Reversed hiển thị cùng dòng đảo, liên kết hai chiều | FIN-018 |
| AC-PM-06 | Payment Register không trộn Revenue/Expense; mọi dòng là Payment | 07 |
| AC-PM-07 | Row actions đúng F-3; Payment đã đối soát không có "Reverse" trực tiếp | TC-CASH-08 |
| AC-PM-08 | Các tiêu chí chung AC-RV-07, 11..13 (sort/phân trang, phạm vi, export, bàn phím) áp dụng | P-3 |

### SCR-FIN-004 — Payment Detail (P0, Detail)

Kế thừa P-4. Sections (07): (1) Header (Reference, **Hướng**, Amount, badge ghi sổ, badge phân bổ); (2) Amount; (3) Payment Date; (4) Account (liên kết Account Detail); (5) Payment Method; (6) Related Receivable/Payable; (7) **Allocation Details** (bảng: Đối tượng, Reference, Gốc, Phân bổ, Còn lại sau phân bổ, Trạng thái); (8) **Unapplied Amount** (số + trạng thái "Tín dụng chưa áp dụng", hành động dùng/hoàn); (9) Activity Timeline; (10) Audit History.

Actions: View Related Transaction, View Allocations, Reverse (F-8), Refund credit, Apply credit, Download/Print.
Quy tắc: Tổng phân bổ + Unapplied = Amount hiển thị rõ (AC); Payment đã đối soát hiển thị khóa "Đã đối soát" và Reverse bị thay bằng liên kết quy trình điều chỉnh; không có nút sửa số tiền/ngày (sửa = Reverse + tạo mới).

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-PM-20 | Tổng Allocation + Unapplied = Amount | PAY-006/007 |
| AC-PM-21 | Payment 6tr cho A 3tr + B 5tr → A = 0, B còn 2tr, Cash +6tr (nếu phân bổ đủ) hiển thị đúng | TC-AR-02 |
| AC-PM-22 | Reverse Payment đã phân bổ: hộp thoại nêu công nợ được khôi phục; sau đó công nợ về đúng; allocation cũ giữ lịch sử | TC-CASH-10, EC-PAY-07 |
| AC-PM-23 | Reverse Payment đã đối soát bị chặn | TC-CASH-08, PAY-009 |
| AC-PM-24 | Phần thu thừa hiển thị là Unapplied Credit, không là Revenue; có thể dùng/hoàn | TC-AR-03, EC-PAY-03 |
| AC-PM-25 | Mọi liên kết Related đúng và có quyền; ngoài phạm vi → ẩn đối tượng | EC-X |

### SCR-FIN-005 — Create Payment (P0, Create)

Kế thừa **toàn bộ P-5** (idempotency, dirty guard, xung đột, footer, a11y) và F-4, F-5.

**Bố cục:** Form 2 cột: trái = Thông tin Payment + **PaymentAllocation** (`ux/12` B2); phải = **Impact Preview** (sticky).

**A. Thông tin Payment**

| Trường | Quy tắc |
|---|---|
| Hướng | `SegmentedControl` Thu vào / Chi ra; khóa khi đi từ đích cụ thể (F-4) |
| Ngày thanh toán | ✔ (PAY-002); kỳ Open; mặc định hôm nay |
| Tài khoản tài chính | ✔ (PAY-001); Active; hiển thị Book balance hiện tại bên cạnh; Chi: kiểm tra Negative Balance (F-5) |
| Phương thức | Select (Cash, Bank Transfer, E-wallet, Card…; cấu hình) |
| Số tiền | ✔ > 0 (`CurrencyInput`); tiền tệ = tiền tệ tài khoản |
| Reference | ✘ (số chứng từ ngân hàng…) |
| Ghi chú | ✘ |
| Đính kèm | ✘ (`FileUpload`: biên nhận chuyển khoản) |

**B. Đối tượng thanh toán** (Counterparty): chọn Khách hàng (Thu) / Nhà cung cấp (Chi) → tải danh sách công nợ mở. Bỏ trống đối tượng = **Thu/chi không gắn công nợ** (ví dụ thu bán lẻ không qua AR)? → mặc định **không cho** ở P0; ngoại lệ do `Revenue` tạo trực tiếp (thu ngay trong form Revenue, `ux/14`). Quyết định D-08.

**C. Phân bổ (`PaymentAllocation`):**
- Hiển thị khoản công nợ mở của đối tượng (mặc định sắp xếp Due Date tăng dần; khoản quá hạn nhấn mạnh).
- Nút "Phân bổ theo hạn cũ nhất", "Xóa phân bổ", "Phân bổ đủ" từng dòng.
- Quy tắc **như B2**: từng khoản ≤ Còn lại (báo lỗi, không tự cắt); tổng ≤ Số tiền (PAY-006); phần chưa phân bổ **luôn hiển thị**, kể cả 0 (PAY-007); thu thừa → "Tín dụng chưa áp dụng" nếu `keep_as_credit`, lỗi nếu `disallow`.
- **Đã chọn đích từ trước** (F-4): chỉ các khoản đó + có thể thêm khoản khác của cùng đối tượng.
- Khoản thuộc giao dịch **đã Reversed** → hiển thị vô hiệu kèm lý do (EC-PAY-08); không phân bổ được.
- Có **Unapplied Credit sẵn có** của đối tượng → panel "Tín dụng khả dụng: x" + nút "Dùng tín dụng" (sub-flow, EC-PAY-03). Dùng credit không tạo cash movement mới (nêu rõ).

**Impact Preview:**

| Dòng | Nội dung |
|---|---|
| Hướng + Số tiền | "Thu vào 6.000.000 ₫" |
| Tài khoản: số dư trước → sau | Book 100.000.000 → 106.000.000 (cảnh báo nếu âm) |
| Đã phân bổ | Σ |
| **Chưa phân bổ** | x (nhãn tín dụng nếu > 0) |
| Từng khoản: Còn lại trước → sau | AR-0012: 8.000.000 → 2.000.000 |
| Tác động doanh thu/chi phí | "Không thay đổi doanh thu" / "Không ghi chi phí mới" (AR-006/AP-004) — dòng cố định, giúp người dùng không nhầm |
| Kỳ | Kỳ ghi + trạng thái |

**Validation.**

| Mã | Quy tắc | Liên kết |
|---|---|---|
| PM-V01 | Số tiền > 0 | 07 |
| PM-V02 | Tài khoản bắt buộc, Active, tiền tệ khớp | PAY-001 |
| PM-V03 | Ngày bắt buộc; kỳ Open | PAY-002, PER |
| PM-V04 | Phân bổ từng khoản ≤ Còn lại (trừ khi cơ chế overpayment) | 07, EC-PAY-02 |
| PM-V05 | Tổng phân bổ ≤ Số tiền | PAY-006, TC-CASH-09 |
| PM-V06 | Unapplied > 0 chỉ hợp lệ khi `keep_as_credit`; ngược lại chặn | EC-PAY-02/04 |
| PM-V07 | Không phân bổ vào giao dịch Reversed/Cancelled | EC-PAY-08 |
| PM-V08 | Negative Balance (Chi): chặn/xác nhận theo chính sách | TC-CASH-04 |
| PM-V09 | Nghi trùng: cảnh báo xác nhận | TC-CASH-06 |
| PM-V10 | Không thay đổi lịch sử Payment cũ khi tạo Payment mới | 07 |
| PM-V11 | Đối tượng bị vô hiệu: vẫn cho thu/trả nhưng không tạo giao dịch mới | EC-PAY-10 |

**Footer:** Cancel · **Ghi nhận** (không có "Gửi duyệt" ở P0; nếu policy yêu cầu duyệt Payment thì nút đổi như P-5.7 — D-09). Lưu nháp **không** có ở P0 (Payment là sự kiện tiền đã xảy ra; tránh nháp rác — D-01).

**Sau khi lưu:** về Payment Detail với banner kết quả (ví dụ "Đã thu 6.000.000 ₫ — AR-0012 còn 2.000.000 ₫"); `returnUrl` ưu tiên nếu có.

**Acceptance criteria.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-PM-40 | Thu 6tr cho AR 3tr + 5tr: phân bổ 3tr + 3tr, A = 0, B còn 2tr | TC-AR-02, TC-REV-12 |
| AC-PM-41 | Tổng phân bổ 6,5tr > Payment 6tr → bị chặn tại form và tại domain | TC-CASH-09 |
| AC-PM-42 | Thu thừa 6tr cho AR 5tr: AR về 0, 1tr Unapplied Credit, không tạo Revenue | TC-AR-03, EC-PAY-02 |
| AC-PM-43 | Trả 3tr cho AP 8tr: AP còn 5tr; Expense không đổi (Preview nêu rõ) | TC-AP-04 |
| AC-PM-44 | Trả 12tr cho AP 8tr + 6tr → phân bổ không vượt 12tr; phần thừa/thiếu hiển thị | TC-AP-02, EC-PAY-04 |
| AC-PM-45 | Chọn khoản của giao dịch đã Reversed bị vô hiệu | EC-PAY-08 |
| AC-PM-46 | Chi làm âm số dư khi không cho phép → cảnh báo, chặn/xác nhận; không tự sửa | TC-CASH-04 |
| AC-PM-47 | Nghi trùng → cảnh báo; người dùng xác nhận vẫn ghi; audit ghi xác nhận | TC-CASH-06 |
| AC-PM-48 | Đi từ Receivable: hướng khóa là Thu; số tiền mặc định = Còn lại; sau lưu quay lại đúng trang | F-4 |
| AC-PM-49 | Preview "Còn lại trước → sau" khớp số domain sau lưu | `ux/04` §12.2 |
| AC-PM-50 | Không gửi trùng khi nhấp đúp/retry | P-5.8 |
| AC-PM-51 | Số tiền lớn/thập phân không mất độ chính xác khi cộng phân bổ | decimal |
| AC-PM-52 | Bàn phím: nhập số tiền, đi qua ô phân bổ bằng Tab; Enter không gửi form; tổng đọc qua `aria-live` | B2 |

**Quy tắc liên quan:** PAY-001..009, AR-005/006, AP-004, FR-PAY-01..04, CASH-S04/S05, FIN-016/018.

---

## Phần IV — SCR-FIN-006 Receivables & SCR-FIN-007 Receivable Detail

### SCR-FIN-006 — Receivables (P0, List)

Kế thừa P-3 và F-7.

**Mục đích.** Theo dõi ai còn nợ bao nhiêu, khi nào đến hạn; thu tiền nhanh.

**Summary (07):** Total Outstanding; Chưa đến hạn; **Quá hạn**; Thu một phần (số khoản/số tiền); **Đã thu trong kỳ** (Σ Collection có Payment Date trong kỳ — *tiền thu trong kỳ*, khác với "Collected" lũy kế ở `ux/14` D-04; nhãn phải nêu rõ).

**Aging:** dải F-7 phía trên bảng.

**Cột (07):** Reference, Customer, Original, Collected, Outstanding, Due Date, **Days Overdue** ("—" nếu chưa quá hạn; số ngày theo F-2), Status (Status + cờ Quá hạn). Thêm: Revenue gốc (link), Tuổi nợ bucket.

**Bộ lọc:** Customer, Due Date range, Aging bucket, Status, Overdue only, Amount Range, Branch (Context), "Tính đến" (ngày tham chiếu aging).

**Nhóm theo khách hàng (Customer Overview, FR-AR-05 P0/P1):** công tắc "Nhóm theo khách hàng" — mỗi khách một dòng tổng hợp (Tổng gốc, Đã thu, Còn lại, Quá hạn, khoản sớm nhất đến hạn) mở rộng ra các khoản (TC-AR-01, EC-PAY-06). Nhắc hạn thanh toán là P1.

**Actions:** View Detail, Record Collection (F-4), View Related Revenue, Export.

**Acceptance criteria.**

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-AR-01 | Dataset (docs/09): AR 4.000.000; Not Yet Due/Overdue tách đúng theo Due Date | docs/09 |
| AC-AR-02 | Tổng 5 bucket = Total Outstanding; đổi "Tính đến" đổi bucket; biên ngày theo quy ước | TC-AR-04, EC-PAY-09 |
| AC-AR-03 | Overdue suy từ Due Date và ngày hệ thống, không lưu cứng (khoản Open quá hạn hiện Overdue; trả đủ thì hết) | TC-AP-05 |
| AC-AR-04 | Nhiều khoản một khách giữ nguồn riêng; chế độ nhóm tổng hợp đúng | TC-AR-01 |
| AC-AR-05 | Thu nhiều lần: Collected tăng, Outstanding giảm; Revenue không đổi | TC-REV-03 |
| AC-AR-06 | "Đã thu trong kỳ" ghi rõ là tiền thu trong kỳ và khớp Payments cùng kỳ | |
| AC-AR-07 | Khách bị vô hiệu còn công nợ: vẫn thu được | EC-PAY-10 |
| AC-AR-08 | Các tiêu chí chung P-3 (summary cùng filter, phân trang, phạm vi, export, bàn phím) | |

### SCR-FIN-007 — Receivable Detail (P0, Detail)

Kế thừa P-4. Sections (07): (1) Overview (Reference, Customer, trạng thái + cờ quá hạn, Branch); (2) Original Amount; (3) **Outstanding Balance** (công thức: Gốc − Phân bổ hợp lệ − Điều chỉnh hợp lệ); (4) Due Date + Điều khoản thanh toán + ngày quá hạn + aging bucket; (5) Related Revenue (link, Net); (6) **Collection History** (từng Payment, ngày, tài khoản, số phân bổ, trạng thái kể cả Reversed); (7) Allocation Details; (8) Adjustments (P1: Adjustment/Write-off với lý do, người duyệt); (9) Activity Timeline.

**Actions:** Record Collection (chính), View Original Revenue, **Adjust** và **Write Off** (P1, F-3: bắt buộc lý do, quyền, phê duyệt; AuditLog; chưa chốt chính sách — EC-PAY-11 → D-10).

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-AR-20 | Outstanding = Gốc − Σ phân bổ hợp lệ − Σ điều chỉnh; hiển thị phép tính | AR-003..005 |
| AC-AR-21 | Collection History đủ các lần thu; một Payment cho nhiều khoản chỉ hiện phần phân bổ của khoản này | TC-AR-02 |
| AC-AR-22 | Payment bị Reversed: dòng giữ lịch sử, Outstanding khôi phục | EC-PAY-07 |
| AC-AR-23 | Write Off cần quyền, lý do, phê duyệt; trạng thái WrittenOff; AuditLog (P1) | TC-AR-05, AR-007 |
| AC-AR-24 | Khoản thuộc Revenue đã Reversed: hiển thị cảnh báo; chặn thu; tiền thu mới thành Unapplied | EC-PAY-08 |
| AC-AR-25 | "Xem Revenue gốc" mở đúng giao dịch có quyền | |

**Quy tắc liên quan:** AR-001..009, FR-AR-01..05, EC-PAY-01..03/06/08/09.

---

## Phần V — SCR-FIN-008 Payables & SCR-FIN-009 Payable Detail

### SCR-FIN-008 — Payables (P0, List)

Đối xứng SCR-FIN-006, khác ở:

- **Summary (07):** Total Outstanding, **Due Soon** (trong N ngày tới = `dashboard.alert.ap_due_days`, mặc định 7 — doc 13 D-05; dùng **cùng cấu hình** với AT-02), Overdue, **Đã chi trong kỳ**.
- **Aging:** Not Yet Due, 1–30, 31–60, 61–90, >90 (F-7).
- **Cột:** Reference, Vendor, Original, Paid, Outstanding, Due Date, Status (+ Quá hạn / Sắp đến hạn); thêm Expense gốc (link), Days Overdue.
- **Lọc:** Vendor, Due Date range, Aging bucket, Status, Due soon, Overdue, Amount Range.
- **Kế hoạch thanh toán** (FR-AP-03 "kế hoạch thanh toán"): P1; P0 chỉ lọc Due soon/Overdue và sắp xếp theo Due Date.
- **Actions:** View Detail, Record Payment (F-4), View Related Expense, Export.

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-AP-01 | Dataset (docs/09): AP 5.000.000; tách Due Soon/Overdue đúng theo cấu hình | docs/09 |
| AC-AP-02 | Tổng bucket = Total Outstanding | TC-AP-01 |
| AC-AP-03 | Nhiều khoản một NCC theo dõi riêng, tổng hợp theo Supplier có Aging và Due Date | TC-AP-01 |
| AC-AP-04 | Trả nhiều lần: Paid tăng; Expense không đổi | TC-EXP-03, TC-AP-04 |
| AC-AP-05 | Overdue suy ra từ Due Date, không lưu cứng | TC-AP-05 |
| AC-AP-06 | "Due Soon" dùng cùng ngưỡng với cảnh báo AT-02 của Overview | doc 13 |
| AC-AP-07 | Tiêu chí chung P-3 | |

### SCR-FIN-009 — Payable Detail (P0, Detail)

Sections (07): Payable Overview; Original Amount; Outstanding; Due Date; Related Expense; Payment History; Adjustments; Activity Timeline. Actions: **Record Payment**, Adjust (P1), **Dispute** (P1: lý do, trạng thái Disputed, không chặn trả), Write Off (nếu policy; P1). Hiển thị Unapplied Credit của NCC nếu có (EC-PAY-04) kèm nút Dùng credit; **Refund từ NCC** (EC-PAY-05, TC-AP-03) hiển thị trong Adjustments là Refund/Payable Adjustment, **không** là doanh thu, **không** tự giảm Expense nếu không gắn nguồn.

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-AP-20 | Outstanding = Gốc − Σ phân bổ − Σ điều chỉnh; công thức hiển thị | AP-003..005 |
| AC-AP-21 | NCC hoàn 1tr: hiển thị Refund/Adjustment, không tạo Revenue, Expense không tự giảm | TC-AP-03, EC-PAY-05 |
| AC-AP-22 | Thanh toán vượt số nợ: phần thừa thành Unapplied Credit của NCC | EC-PAY-04 |
| AC-AP-23 | Dispute không chặn thanh toán; trạng thái hiển thị; có lịch sử | P1 |
| AC-AP-24 | Payment đã Reversed: công nợ khôi phục, giữ lịch sử | EC-PAY-07 |

**Quy tắc liên quan:** AP-001..006, FR-AP-01..04, EC-PAY-04/05.

---

## Phần VI — SCR-FIN-010 Transfers

**Ưu tiên:** `ux/07` ghi **P1**, nhưng FR-ACC-05 (P0), TC-CASH-01/02 (P0), EC-CASH-01..03 (P0) yêu cầu chuyển tiền nội bộ ở P0 → D-02. Thiết kế dưới đây là **bản P0** (đơn tiền tệ); khác tiền tệ (tỷ giá) là P1.

**Page type:** List + Create (Drawer hoặc trang theo P-5).

**List.** Cột: Ngày, Reference, Tài khoản nguồn → đích (mũi tên), Số chuyển, Phí, Trạng thái, Người tạo. Lọc: Date, Tài khoản (nguồn hoặc đích), Trạng thái. Summary tùy chọn: Tổng chuyển, Tổng phí. Nhãn cố định: "Chuyển nội bộ — không tính là doanh thu hay chi phí". Row actions: View, Reverse (F-3), Duplicate.

**Form (P-5):**

| Trường | Quy tắc |
|---|---|
| Tài khoản nguồn | ✔ Active; hiển thị Book balance |
| Tài khoản đích | ✔ Active; **≠ nguồn** (EC-CASH-03); cùng Business (PAY-011); Combobox loại trừ nguồn |
| Ngày chuyển | ✔; kỳ Open |
| Số tiền chuyển | ✔ > 0 |
| Tiền tệ | Hiển thị theo tài khoản; **khác tiền tệ → cần tỷ giá + ngày áp dụng + (P1)**; ở P0 chặn chuyển khác tiền tệ |
| Phí chuyển | ≥ 0; nếu > 0 → tạo **Expense riêng** (PAY-013); chọn danh mục chi phí cho phí (mặc định "Phí ngân hàng", Fee Category BankFee) |
| Reference, Ghi chú | ✘ |

**Hiển thị bắt buộc (07):** *Số rời nguồn* (= Số chuyển + Phí), *Số vào đích* (= Số chuyển), *Phí chuyển* (riêng). Preview:

| Dòng | Ví dụ (TC-CASH-02) |
|---|---|
| Rời tài khoản nguồn | 10.010.000 (Bank: 100.000.000 → 89.990.000) |
| Vào tài khoản đích | 10.000.000 (Cash: 20.000.000 → 30.000.000) |
| Phí chuyển | 10.000 → ghi thành Chi phí riêng |
| Doanh thu / Chi phí do chuyển | "Doanh thu 0; Chi phí chỉ gồm phí 10.000" |
| Tổng tiền toàn hệ thống | Giảm đúng bằng phí |

Chặn/ cảnh báo Negative Balance áp cho tài khoản nguồn (F-5). Chuyển giữa hai Store trong cùng Business: không tạo Revenue/Expense và báo cáo tổng hợp **không cộng trùng** (EC-CASH-09, P1).

| ID | Tiêu chí | Liên kết |
|---|---|---|
| AC-TF-01 | Chuyển Bank → Cash 10tr: Bank −10tr, Cash +10tr, tổng tiền không đổi, Revenue = Expense = 0 | TC-CASH-01, EC-CASH-01 |
| AC-TF-02 | Chuyển 10tr phí 10k: nguồn −10.010.000, đích +10.000.000, Expense +10.000; không ghi 10tr là chi phí | TC-CASH-02, EC-CASH-02 |
| AC-TF-03 | Nguồn trùng đích bị chặn (loại khỏi danh sách đích và validate lại ở server) | EC-CASH-03 |
| AC-TF-04 | Hiển thị riêng số rời nguồn, số vào đích, phí | 07 SCR-FIN-010 |
| AC-TF-05 | Chuyển làm nguồn âm khi không cho phép → cảnh báo/chặn | TC-CASH-04 |
| AC-TF-06 | Chuyển khác tiền tệ ở P0 bị chặn có giải thích; P1 yêu cầu tỷ giá | EC-CASH-04, TC-CASH-11 |
| AC-TF-07 | Reverse Transfer đảo cả hai tài khoản và phí; giữ lịch sử | FIN-016/018 |
| AC-TF-08 | Transfer không xuất hiện trong báo cáo doanh thu/chi phí (trừ phí) | PAY-012 |
| AC-TF-09 | Tiêu chí chung P-5 (idempotency, dirty guard, bàn phím, độ chính xác) | |

**Quy tắc liên quan:** PAY-010..014, FR-ACC-05/06, CASH-S01/S02, FIN-012.

---

## Phụ lục A — Màn hình P1 liên quan (ghi chú, chưa đặc tả đầy đủ)

- **SCR-FIN-011 Reconciliation (P1):** Quy trình: chọn tài khoản + kỳ sao kê → nhập số dư sao kê → hiển thị Số dư hệ thống, Chênh lệch → ghép (Match/Unmatch) → giao dịch chưa khớp → ứng viên điều chỉnh → Mark Reconciled. Không tự điều chỉnh số dư nếu không có xác nhận và AuditLog (07). Mâu thuẫn ưu tiên: FR-ACC-08 (P0) vs màn hình P1 — D-04. Reconciled balance ở Account (AC-FA-03) phụ thuộc màn hình này; P0 hiển thị "Chưa đối soát" (số bằng Opening cho tới khi có đối soát — cần chốt định nghĩa).
- **SCR-FIN-012 Assets & Liabilities (P1):** management tracking, không tự nhận là bảng cân đối đầy đủ (07). Phụ thuộc Asset/Loan module P1.

## Phụ lục B — Test case cần bổ sung

Các tiêu chí AC-FA/PM/AR/AP/TF đã gắn TC hiện có. Chưa có TC cho: (a) hộp thoại cảnh báo âm số dư/nghi trùng ở tầng UI; (b) dùng Unapplied Credit (TC-AR-03 chỉ kiểm tra tạo credit); (c) Reverse Payment khi đã dùng credit; (d) Customer Overview group-by; (e) "Tính đến" lịch sử aging cho AP (TC-AR-04 chỉ nêu AR). Đề xuất `TC-FIN-UI-xx` sau khi spec được duyệt (chưa thêm vào `docs/04`/`docs/07` để không lệch số đếm).

## Quyết định cần chốt

| ID | Vấn đề | Đề xuất |
|---|---|---|
| D-01 | Payment chưa có enum trạng thái ghi sổ riêng (`Payment Status` trong `docs/02` là của Revenue/Expense); có cho Payment Draft không | Dùng Event Status (Posted, Reversed); P0 không có Draft cho Payment |
| D-02 | Transfers: màn hình P1 (`ux/07`) vs FR-ACC-05/TC-CASH-01/02/EC-CASH-01..03 P0 | Nâng SCR-FIN-010 (bản đơn tiền tệ) lên P0; tỷ giá/khác tiền tệ giữ P1 |
| D-03 | `FinancialAccount.Status` chưa định nghĩa; quy tắc Deactivate | Active/Inactive; chỉ Deactivate khi số dư 0 và không có giao dịch treo |
| D-04 | Reconciliation: FR-ACC-08 P0 vs SCR-FIN-011 P1; định nghĩa Reconciled balance khi chưa có đối soát | Nâng bản tối thiểu lên P0 hoặc hạ FR về P1; tạm hiển thị "Chưa đối soát" |
| D-05 | Loại tài khoản: `ux/07` 3 nhóm vs data model 5 (thêm PaymentGateway, Other) | Dùng 5 loại; summary nhóm "Cổng thanh toán/Ví/Khác" |
| D-06 | "Đã thu/chi trong kỳ" (tiền) vs "Collected lũy kế" (`ux/14` D-04) | Giữ cả hai, nhãn rõ; summary công nợ dùng "trong kỳ" |
| D-07 | Quy ước biên Aging: ngày đến hạn tính là chưa quá hạn (EC-PAY-09) | Ngày đến hạn = chưa quá hạn; 1–30 bắt đầu từ ngày sau Due Date |
| D-08 | Có cho Payment không gắn công nợ ở màn hình tạo Payment không | Không ở P0; thu ngay đi qua form Revenue/Expense |
| D-09 | Payment có cần phê duyệt không | Mặc định không; nếu policy yêu cầu dùng cùng cơ chế P-5.7 (P1) |
| D-10 | Xóa nợ/Adjust (EC-PAY-11 chưa quyết định): có hỗ trợ không | Hỗ trợ ở P1 qua Adjustment có phê duyệt, lý do, AuditLog; trạng thái WrittenOff |
| D-11 | Quy tắc Unapplied Credit: dùng cho khoản mới/hoàn tiền (EC-PAY-03) | Cho cả hai; hoàn tiền tạo Cash Outflow liên kết credit; cấu hình `keep_as_credit`/`disallow` |
| D-12 | Quyền xem số tài khoản đầy đủ (`account.view_sensitive`) và mã quyền | Chốt trong tài liệu phân quyền (cùng doc 13 D-09, doc 14 D-20) |
| D-13 | Ngưỡng nghi trùng và tiêu chí khớp ("mô tả" so khớp thế nào) | Do domain quyết định; cấu hình; UI chỉ hiển thị |
| D-14 | Ngưỡng "Due Soon" dùng chung với cảnh báo AT-02 | Dùng chung `dashboard.alert.ap_due_days` (đổi tên thành `finance.payable.due_soon_days`) |
