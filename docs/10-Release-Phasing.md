# Business Financial OS – Phân giai đoạn phát triển sản phẩm

> Ngày: 2026-12-22. Trạng thái: **Đã chốt theo định hướng của Steve** ("chọn như đề xuất" cho các điểm ở mục 5). Chưa áp dụng vào SRS, test, edge case (mục 7).
> Tài liệu này là **kế hoạch sản phẩm** (cái gì có ở giai đoạn nào). Kế hoạch **kỹ thuật** (phase 0–5, sprint) nằm ở `docs/06`. Hai tài liệu cùng theo lộ trình SRS §16.4, xem mục 6.

## 1. Định hướng đã chốt

Nguồn: tin nhắn của Steve ngày 2026-12-22 và ba câu trả lời cùng ngày.

| # | Nội dung | Nguồn |
| --- | --- | --- |
| 1 | Chia sản phẩm theo giai đoạn. **Giai đoạn 1 đảm bảo ghi nhận doanh thu, chi phí, tài chính và lợi nhuận để doanh nghiệp vận hành được.** Phần nâng cao để giai đoạn sau | Tin nhắn |
| 2 | Giai đoạn 1 **có công nợ ở mức cơ bản** (phải thu, phải trả) | Trả lời |
| 3 | ~~Giai đoạn 1 không có Transfers~~ **Đảo lại:** Transfers đơn tiền tệ **có ở Giai đoạn 1** (phương án C ở mục 5.3, Steve chọn "như đề xuất"); tỷ giá và khác tiền tệ để giai đoạn 2 | Trả lời 1, rồi đổi bởi "chọn như đề xuất" |
| 4 | Giai đoạn 1 có báo cáo **P&L, Cash Flow và Overview cơ bản** | Trả lời |

## 2. Ánh xạ sang Decision Register (`ux/17`)

"Suy ra" nghĩa là Steve chưa nêu số câu, tôi suy từ định hướng ở mục 1. Steve có thể đổi.

| Câu | Kết luận | Căn cứ | Mức chắc |
| --- | --- | --- | --- |
| Q01 MVP gồm gì | **A**: Giai đoạn 1 = đúng P0; các tiêu chí và test phụ thuộc P1 chuyển sang giai đoạn sau | Mục 1.1 | Suy ra, khá chắc |
| Q02 Accrual/Cash | **A**: mỗi báo cáo một cơ sở cố định có nhãn; công tắc chuyển đổi là giai đoạn 2 | Mục 1.1, 1.4 | Suy ra. **Cần xác nhận cơ sở của Overview** (xem 5.2) |
| Q03 Approval | **A**: chỉ Draft → Posted; Submit/Approve ẩn | Mục 1.1 | Suy ra |
| Q04 Transfers | **A**: Transfers đơn tiền tệ ở Giai đoạn 1; tỷ giá/khác tiền tệ giai đoạn 2. FR-ACC-05, TC-CASH-01/02, EC-CASH-01..03 giữ P0 | Mục 5.3 | **Đã chốt** (đảo câu trả lời ban đầu) |
| Q07 Thuế | A (đã áp dụng 2026-12-21) | `ux/18` Part C | Đã áp dụng |
| Q09 Phí, Q10 COGS thủ công | A (đã áp dụng 2026-12-21) | `ux/18` | Đã áp dụng |
| Q17 Trường form (Due Date, Customer/Vendor…) | **A** | Công nợ cơ bản (mục 1.2) cần các trường này | Suy ra, chắc |
| Q18 Thời điểm thu/chi tiền | **A**: chỉ khi Post; P0 không có Payment không gắn công nợ; đặt cọc là công tắc trong Create Revenue | "Chọn như đề xuất" | Đã chốt |
| Q11 Tổng chi phí | **A**: COGS + OpEx, không gồm thuế và chi phí tài chính; luôn hiển thị riêng OpEx | "Chọn như đề xuất" | Đã chốt tạm, **kế toán nên xác nhận** |
| Q20 Danh mục metric, quy ước dấu | **A**: duyệt M-01…M-32 làm chuẩn tạm; chi phí số dương trong ngoặc, lỗ dùng dấu − | "Chọn như đề xuất" | Đã chốt tạm, **kế toán nên xác nhận** |
| Q34 Permission Matrix | **A**: viết một tài liệu Permission Matrix làm nguồn duy nhất | "Chọn như đề xuất" | Đã chốt; **tài liệu chưa viết** |

## 3. Phạm vi Giai đoạn 1

### 3.1 Có trong Giai đoạn 1

| Nhóm | Nội dung | Màn hình |
| --- | --- | --- |
| Nền tảng | Business, danh mục, cấu hình có version, tài khoản tài chính, hồ sơ người dùng, các trang hệ thống | SCR-ORG-001, SET-001…004, GLB-003, 005, 006, 007 |
| Doanh thu | Danh sách, tạo, chi tiết, danh mục; đảo bút toán (Reverse) | SCR-REV-001…004 |
| Chi phí | Danh sách, tạo, chi tiết, danh mục; đảo bút toán | SCR-EXP-001…004 |
| Tiền và công nợ cơ bản | Tài khoản và số dư, Payment (thu/chi theo khoản nợ, nhiều lần, một phần), Receivable, Payable, **Transfers đơn tiền tệ** | SCR-FIN-001…010 |
| Giá vốn | COGS nhập thủ công | SCR-INV-005 |
| Phí và thuế | Cấu hình phí (một chiều, không ghi giảm doanh thu), dòng thuế thu nhập ước tính nhập tay | SCR-SET-007, SET-013 |
| Báo cáo | Reports Overview, Revenue, Expense, Profitability (P&L), Cash Flow, Receivables & Payables, Financial Account | SCR-RPT-001…007 |
| Tổng quan | Overview cơ bản (KPI và biểu đồ chính; KPI Tax/Budget ẩn) | SCR-OV-001 |

Tổng **38** màn hình P0 (37 trước đây cộng SCR-FIN-010 nâng từ P1 ngày 2026-12-22, đã cập nhật `ux/07` và `docs/07`). Nguyên tắc dữ liệu giữ nguyên: Revenue ≠ Collection, Expense ≠ Payment, đảo thay vì xóa, kỳ báo cáo theo cơ sở ghi nhận.

### 3.2 Để Giai đoạn 2 trở đi

| Nhóm | Nội dung | Ghi chú |
| --- | --- | --- |
| Chuyển tiền | Transfers khác tiền tệ, tỷ giá | Q04 = A (đơn tiền tệ đã ở Giai đoạn 1) |
| Duyệt | Approval Center, Rules, Pending Approval | Q03 |
| Kỳ | Đóng kỳ, mở lại, snapshot | AC-REL-20 |
| Cơ sở ghi nhận | Công tắc Accrual/Cash trên báo cáo | Q02 |
| Thuế | Module thuế đầy đủ, KPI Tax, Tax & Fee Reports | |
| Kho | Tồn kho theo giá nhập, Inventory screens | COGS thủ công vẫn ở Giai đoạn 1 |
| Kế hoạch | Budget, Forecast | AC-REL-18 |
| Tài sản và nợ | Assets & Liabilities, khoản vay | AC-REL-16 |
| Tổ chức | Màn hình quản lý Store/Branch, Departments, Members & Roles UI | Schema hỗ trợ Branch từ Giai đoạn 1 (5.1) |
| Đối soát | Reconciliation, Settlement Reconciliation | |
| Tiện ích | Import/Export, Audit Log UI, Global Search, Notifications, Recurring Expenses | |
| Phân tích | Financial Health, Business Activity, Custom Report Builder | |

## 4. Tiêu chí nghiệm thu `AC-REL-xx` theo giai đoạn

Nguồn: `docs/09`. Chỉ là đề xuất; các dòng "cần xác nhận" chờ Steve.

| Tiêu chí | Giai đoạn 1 | Ghi chú |
| --- | --- | --- |
| 01 Nhiều Business | Có | Cách ly dữ liệu theo Business là nền tảng, nên giữ |
| 02 Nhiều Store/Branch | Một phần | Schema và phân quyền hỗ trợ Branch; Giai đoạn 1 vận hành một Store mặc định; màn hình ORG-002/003 ở Giai đoạn 2 |
| 03, 04, 05 Cấu hình kế thừa, override, version | Có | Phạm vi: cấp System và Business; override Store theo quyết định ở 5.1 |
| 06 Ghi nhận doanh thu và chi phí | Có | |
| 07, 08 Revenue ≠ Collection, Expense ≠ Payment | Có | |
| 09 Công nợ phải thu/phải trả | Có, cơ bản | Due Date và tổng hợp theo khách/NCC. Aging theo `ux/15` F-7 |
| 10 Thanh toán một phần và nhiều lần | Có | Một Payment cho nhiều khoản (PaymentAllocation) **cần xác nhận**: nếu đây là "nâng cao" thì chỉ giữ thanh toán nhiều lần cho một khoản |
| 11 Nhiều tài khoản | Có | Nhiều tài khoản, ba loại số dư, Transfers đơn tiền tệ (chuyển khác tiền tệ: Giai đoạn 2) |
| 12 Không ghi trùng | Có | |
| 13 Giá vốn cơ bản | Một phần | COGS thủ công (`ux/18` Part A). Tồn kho theo giá nhập: Giai đoạn 2 |
| 14 Chi phí cố định/biến đổi | **Cần xác nhận** | Chưa rõ mức ưu tiên |
| 15 Thuế và phí | Một phần | Phí cấu hình và dòng thuế ước tính nhập tay; Estimated/Confirmed/Paid đầy đủ: Giai đoạn 2 |
| 16 Tài sản và khoản vay | Giai đoạn 2 | |
| 17 P&L và Cash Flow | Có | Dùng bộ dữ liệu `docs/04` §14.1 |
| 18 Budget và Forecast | Giai đoạn 2 | |
| 19 Audit Trail | Ghi dữ liệu: có. Màn hình xem: Giai đoạn 2 | Phải ghi từ đầu, không thể bổ sung ngược |
| 20 Period Closing | Giai đoạn 2 | |
| 21 Drill-down tới nguồn | Có | Financial Journal Drawer (Design System G-6) |
| 22 Xuất báo cáo | Giai đoạn 2 | |
| 23 Cấu hình ngành nghề | Có | |

## 5. Các điểm đã chốt ("chọn như đề xuất", 2026-12-22)

### 5.1 Nhiều Store/Branch
Schema và phân quyền hỗ trợ Branch từ Giai đoạn 1 (khóa tenant, phạm vi quyền), nhưng Giai đoạn 1 vận hành **một Store mặc định**; màn hình quản lý Store/Branch ở Giai đoạn 2. Lý do: thêm Branch sau khi đã có dữ liệu buộc phải di dời.

### 5.2 Cơ sở ghi nhận của Overview và Cash Flow
Không có công tắc Accrual/Cash: P&L theo Accrual, Cash Flow theo Cash; **mỗi thẻ KPI và biểu đồ của Overview ghi nhãn cơ sở** ngay tại chỗ. Cần rà `ux/13` để bảo đảm mọi KPI có nhãn (việc chưa làm, mục 7). Steve chưa trả lời câu "người dùng mục tiêu quen nhìn theo thu chi tiền thật hay doanh thu ghi nhận"; mặc định trên có thể đổi sau khi biết.

### 5.3 Transfers
Chọn phương án C: **đưa Transfers đơn tiền tệ vào Giai đoạn 1**. Lý do: nếu không có, nộp/rút tiền mặt làm lệch số dư giữa các tài khoản và Cash Flow không có cách ghi dịch chuyển. Đây là đảo câu trả lời trước đó của Steve (Transfers để giai đoạn 2); lý do đảo là hậu quả vừa nêu. Nếu muốn giữ Giai đoạn 1 tối giản hơn, có thể lùi lại và chọn phương án A hoặc B (một tài khoản chính, hoặc điều chỉnh số dư thủ công có audit).

### 5.4 Q11, Q18, Q20, Q34
Chọn ★ như ở `ux/17`. Q11 (Tổng chi phí) và Q20 (metric, dấu P&L) là định nghĩa số liệu, **nên có kế toán xem trước khi code báo cáo**; đây vẫn là mặc định tạm.

## 6. Liên hệ với các kế hoạch khác

| Lộ trình sản phẩm (SRS §16.4) | Giai đoạn ở tài liệu này | Phase kỹ thuật (`docs/06`) |
| --- | --- | --- |
| Phase 1 Financial Foundation | **Giai đoạn 1** | Phase 0–3 (mốc MVP P0) |
| Phase 2 Financial Control | **Giai đoạn 2** | Phase 4–5 |
| Phase 3–4 | Giai đoạn 3 trở đi | Ngoài phạm vi `docs/06` |

Điều chỉnh cần làm ở `docs/06`: giữ Transfers trong Phase 2 kỹ thuật (lõi tài chính), nêu rõ Phase 3 chỉ gồm báo cáo P&L, Cash Flow, COGS thủ công và phí cấu hình; chuyển phần "audit/lifecycle" xem lại theo bảng mục 4 (ghi audit có ở Giai đoạn 1, màn hình xem ở Giai đoạn 2).

## 7. Việc áp dụng vào tài liệu khác (chưa làm)

| Tài liệu | Thay đổi |
| --- | --- |
| `docs/01` SRS | Ghi giai đoạn cho từng FR (FR-ACC-05 giữ P0) |
| `docs/04`, `docs/08` | Không đổi: TC-CASH-01/02, EC-CASH-01..03 giữ P0. Thêm test cho Overview có nhãn cơ sở |
| `docs/09` | AC-REL theo bảng mục 4; ghi chú V1 đã giải quyết |
| `docs/07` | Chạy lại `tools/gen_traceability.py` sau khi đổi mức ưu tiên |
| `ux/07` | SCR-FIN-010 → P0 (**đã làm**); `docs/07` đã sinh lại (P0 = 38). Còn lại: ghi cột "Giai đoạn" |
| `ux/13`–`ux/16`, `ux/18` | Ẩn các thành phần Giai đoạn 2 khỏi Overview và báo cáo (đã có feature flag cho KPI Tax/Budget) |
| `ux/17` | Đã ghi (mục "Cập nhật 2026-12-22") |
| `ux/13` | Thêm nhãn cơ sở (Accrual/Cash) cho từng KPI và biểu đồ |
| Mới | Permission Matrix (Q34), ADR, OpenAPI lõi |
