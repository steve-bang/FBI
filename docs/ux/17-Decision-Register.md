# 17 — Decision Register: gom các quyết định còn mở (docs 13–16 + `docs/07`)

> **Mục đích:** gom **58 quyết định** rải ở `ux/13`–`ux/16` (cùng các vấn đề V1–V8 của `docs/07` và mục mở của `ux/12`) thành **35 câu hỏi**, đã loại trùng, để bạn trả lời **một lượt**.
> **Cách trả lời nhanh:** viết "đồng ý đề xuất, trừ Q04 = B, Q10 = A…" — hoặc chỉ liệt kê Q bạn muốn đổi. Mỗi câu có **đề xuất mặc định (★)**; nếu bạn không nói gì, mình hiểu là chấp nhận ★.
> Sau khi bạn trả lời, mình sẽ cập nhật lại các tài liệu liên quan (docs 13–16, và đưa vào `04`/`05`/`docs/01–04` nếu bạn đồng ý), rồi mới tạo bản "đã chốt".
> **Cập nhật 2026-12-21:** theo yêu cầu bổ sung màn hình P0, **Q07-A, Q09-A, Q10-A được áp dụng** (đặc tả ở `ux/18`). Các câu còn lại chưa có trả lời.
> **Cập nhật 2026-12-22:** Steve định hướng chia giai đoạn (Giai đoạn 1 = ghi nhận doanh thu/chi phí/tài chính/lợi nhuận, kèm công nợ cơ bản, P&L + Cash Flow + Overview cơ bản; Transfers sang Giai đoạn 2). Sau đó Steve chọn "như đề xuất" cho các điểm còn lại. Kết quả: **Q01, Q02, Q03, Q04, Q11, Q17, Q18, Q20, Q34 = ★A** (Q04 đảo: Transfers đơn tiền tệ ở Giai đoạn 1), Q07 đã áp dụng trước đó. Q11 và Q20 là mặc định tạm, nên có kế toán xác nhận. Chi tiết: `docs/10-Release-Phasing.md`. Các câu 🟡/🟢 (Q05, Q06, Q08, Q09, Q10, Q12…) chưa trả lời.
> **Mức độ:** 🔴 chặn nhiều thứ (nên trả lời trước) · 🟡 ảnh hưởng một vài màn hình · 🟢 chi tiết, mặc định ★ thường ổn.

---

## Nhóm 1 — Phạm vi MVP và xung đột ưu tiên P0/P1

| # | Câu hỏi | Lựa chọn | Mức |
|---|---|---|---|
| **Q01** | **MVP gồm gì?** (V1) Tiêu chí nghiệm thu 23 mục yêu cầu cả thuế/phí, tài sản/vay, Budget, đóng kỳ, export, nhiều Store — nhưng các mục này xếp P1 | **★B** P0 + chỉ nâng có chọn lọc những mục ở Q02–Q09 (không nâng cả P1) · A: MVP = đúng P0, hạ các tiêu chí/TC phụ thuộc P1 xuống P1 · C: MVP = P0 + toàn bộ P1 | 🔴 |
| **Q02** | **Công tắc Accrual/Cash** (FR-RPT-10 là P1; `ux/07` đặt vào dashboard P0) | **★A** P0: mỗi báo cáo một cơ sở cố định có nhãn rõ (P&L = Accrual, Cash Flow = Cash); công tắc chuyển đổi là P1 · B: công tắc có ngay ở P0 | 🔴 |
| **Q03** | **Approval workflow** (Submit/Approve/Pending Approval trong màn hình P0, nhưng Approval là P1) | **★A** P0 chỉ có Draft → Posted (người có quyền); Submit/Approve ẩn tới khi bật workflow (P1) · B: Approval vào P0 | 🔴 |
| **Q04** | **Transfers** (SCR-FIN-010 P1; FR-ACC-05, TC-CASH-01/02, EC-CASH-01..03 là P0) | **★A** Nâng Transfers (đơn tiền tệ) lên P0; tỷ giá/khác tiền tệ giữ P1 · B: giữ P1 và hạ FR/TC/EC tương ứng xuống P1 | 🔴 |
| **Q05** | **Reconciliation** (FR-ACC-08, TC-CASH-07/08 là P0; SCR-FIN-011 P1) | **★A** P0 bản tối thiểu: nhập số dư sao kê + đánh dấu giao dịch đã khớp (không import file); phần còn lại P1 · B: hạ FR-ACC-08/TC về P1, P0 hiển thị "Chưa đối soát" | 🟡 |
| **Q06** | **Phân bổ chi phí, chi phí trả trước, hoàn chi phí, mua tài sản** (FR-EXP-06/07/09 là P1 nhưng TC-EXP-08/10/11/15, EC-EXP-07/08 là P0; FR-EXP-10 P0 nhưng module tài sản P1) | **★A** P0: Phân bổ (Percentage/Fixed/Equal) + Hoàn chi phí; Trả trước → hạ TC-EXP-08 về P1; Mua tài sản → cảnh báo và chặn ghi toàn bộ vào chi phí kỳ · B: hạ mọi TC/EC liên quan về P1 · C: nâng tất cả lên P0 | 🟡 |
| **Q07** | **Thuế & Net Profit** (TC-RPT-01 P0 có Estimated Income Tax 10tr; module Thuế P1; KPI Net Profit/Tax Obligations/Budget Status ở Overview) | **★A** P0 thêm dòng "Chi phí thuế thu nhập ước tính" (nhập theo cấu hình, không là số kê khai); các KPI Tax/Budget trên Overview P1 sau feature flag · B: hạ phần Net Profit của TC-RPT-01 về P1, P0 hiển thị "Net Profit (chưa gồm thuế)" | 🔴 |
| **Q08** | **Báo cáo chuyên sâu**: Cash Flow Investing/Financing, Contribution Margin, Break-even, Profit by Product/Channel/Branch, Revenue by Customer | **★A** P0: Operating Cash Flow + phần có dữ liệu (còn lại "Chưa theo dõi"); CM/Break-even/Profit by X là P1; Revenue by Customer P0 nếu có Customer · B: nâng tất cả lên P0 | 🟡 |
| **Q09** | **Fee Management** (V2: SRS/Epic 7 P0, BR §32 và SCR-SET-007 P1) | **★A** P0 (phí sàn gắn với doanh thu qua sàn; ít nhất ghi phí riêng, không giảm Gross) · B: P1 | 🟡 |
| **Q10** | **COGS thủ công & xem Audit Log** (V5, V6): story COGS P0 nhưng mọi màn hình Inventory P1; Audit Trail ghi P0 nhưng màn hình xem log P1 | **★A** Thêm màn hình P0 tối giản nhập COGS thủ công; ghi log P0 bắt buộc, xem log P1 · B: hạ story COGS về P1 | 🟡 |

## Nhóm 2 — Định nghĩa nghiệp vụ và chỉ số

| # | Câu hỏi | Lựa chọn | Mức |
|---|---|---|---|
| **Q11** | **"Tổng chi phí" gồm gì?** (chưa định nghĩa; ảnh hưởng Overview K2, Expense List, Expense Report) | **★A** Tổng chi phí = COGS + Operating Expenses, **không** gồm thuế và chi phí tài chính; báo cáo luôn hiển thị riêng OpEx (với P&L mẫu: 80 + 45 = 125tr) · B: chỉ OpEx (45tr) | 🔴 |
| **Q12** | **Số dư tiền hiển thị mặc định** (Cash Balance) | **★A** Book balance, tooltip nêu Reconciled/Available · B: Available | 🟡 |
| **Q13** | **"Đã thu/Đã chi"**: lũy kế đến nay hay trong kỳ? | **★A** Cột/thẻ trên danh sách = lũy kế; thẻ "trong kỳ" ở công nợ/báo cáo = tiền thực thu/chi trong kỳ; mỗi thẻ ghi nhãn rõ · B: thống nhất một nghĩa | 🟡 |
| **Q14** | **Mô hình trạng thái**: Overdue suy ra từ Due Date (không lưu); Payment có trạng thái ghi sổ riêng (Posted/Reversed) thay vì dùng enum `Payment Status` của Revenue/Expense; `FinancialAccount.Status` (Active/Inactive) | **★A** như mô tả, bổ sung vào `docs/02` · B: lưu Overdue | 🟡 |
| **Q15** | **Biên Aging** (EC-PAY-09) | **★A** Ngày đến hạn = chưa quá hạn; "1–30" bắt đầu từ ngày sau Due Date; ngày tính theo múi giờ Business · B: ngày đến hạn = quá hạn 0 ngày | 🟡 |
| **Q16** | **Đồng bộ enum với data model**: Cost Behavior 5 giá trị (thêm OneTime, Unclassified) và loại tài khoản 5 giá trị (thêm PaymentGateway, Other) | **★A** Dùng đủ 5+5; summary thêm nhóm "Khác" để các thẻ cộng đủ tổng · B: giữ 3+3 như `ux/07` | 🟢 |
| **Q17** | **Trường còn thiếu trong form**: Due Date (bắt buộc khi còn công nợ), Customer/Vendor (bắt buộc khi có công nợ), Revenue Type (Financial/Other Income), Document Status | **★A** Bổ sung như đề xuất (`docs/02` đã có `DueDate`, `DocumentStatus`; chỉ UI thiếu) · B: không bổ sung ở P0 | 🔴 |
| **Q18** | **Thu/chi tiền khi tạo Revenue/Expense**: thực hiện lúc Save Draft hay lúc Post? Cho Payment không gắn công nợ không? Đặt cọc xử lý ở đâu? | **★A** Chỉ thực hiện khi Post (Draft lưu như dự kiến); P0 không cho Payment không gắn công nợ (thu/chi ngay đi qua form Revenue/Expense); đặt cọc là công tắc trong Create Revenue, "chuyển cọc thành doanh thu" là P1 · B: cho tạo cash ngay khi Save Draft | 🔴 |
| **Q19** | **Tín dụng chưa áp dụng (Unapplied Credit) & xóa nợ** (EC-PAY-02/03/11) | **★A** Cho dùng credit cho khoản mới và hoàn tiền (cấu hình `keep_as_credit`/`disallow`); Xóa nợ/Adjust hỗ trợ ở P1 qua Adjustment có phê duyệt, lý do, AuditLog · B: không hỗ trợ xóa nợ | 🟡 |
| **Q20** | **Danh mục metric tạm (M-01…M-32) và quy ước dấu P&L**: tài liệu "Financial Reporting & Analytics Specification" chưa tồn tại | **★A** Duyệt danh mục tạm làm chuẩn tạm thời; kế toán xác nhận; sau đó tách thành tài liệu riêng có version; chi phí/giảm trừ hiển thị số dương trong ngoặc, lỗ dùng dấu − · B: chờ viết tài liệu metric riêng trước | 🔴 |
| **Q21** | **Lịch tài chính & kỳ mở lại**: Quarter/Year có theo năm tài chính khác 1/1 không; so sánh snapshot cũ vs hiện tại khi kỳ mở lại | **★A** Cấu hình `fiscal_year_start`, mặc định lịch thường; so sánh snapshot P1 · B: lịch thường cố định | 🟢 |

## Nhóm 3 — Hiển thị và hành vi chung

| # | Câu hỏi | Lựa chọn | Mức |
|---|---|---|---|
| **Q22** | **Draft và bộ lọc mặc định**: Draft có tính vào summary không; bộ lọc Financial Status mặc định | **★A** Draft **không** tính, hiển thị chú thích "Chưa tính n bản nháp"; mặc định hiện Posted + Draft + Pending, hiện Reversed, ẩn Cancelled · B: gộp Draft vào số | 🟢 |
| **Q23** | **Compare With & chiều tốt/xấu** | **★A** Kỳ trước / Cùng kỳ năm trước / Tùy chọn / Không; chi phí tăng = không tốt, AR/AP trung tính (xám) · B: mọi tăng = tốt | 🟢 |
| **Q24** | **Bộ lọc Overview/báo cáo**: ngoài Context Selector, các chiều Department/Project/Channel/Business Unit | **★A** Branch ở Context Selector; 4 chiều còn lại trong "Bộ lọc khác"; K4/Chart D (tiền) **không** áp Department/Project | 🟢 |
| **Q25** | **Giao dịch gần đây (Overview)**: phạm vi | **★A** 10 dòng mới nhất theo Context, không theo kỳ; gồm cả giao dịch đảo · B: theo kỳ đang chọn | 🟢 |
| **Q26** | **Chuyển nội bộ trong Cash Flow hợp nhất** | **★A** Ẩn ở cấp hợp nhất (không phải thu/chi), hiện ở "by Account" · B: luôn hiện | 🟢 |
| **Q27** | **Drill-down Financial Journal** chưa có Screen ID | **★A** Thêm Drawer (mở toàn trang được) và đăng ký vào Screen Inventory · B: màn hình toàn trang riêng | 🟡 |
| **Q28** | **Yêu thích / Xem gần đây (RPT-001)**: nơi lưu | **★A** Server-side theo người dùng (thêm thực thể vào `docs/02`) · B: localStorage | 🟢 |

## Nhóm 4 — Quy tắc form và vận hành (kỹ thuật/UX)

| # | Câu hỏi | Lựa chọn | Mức |
|---|---|---|---|
| **Q29** | **Form**: autosave; Reference trùng; giới hạn ngày tương lai/kỳ Closing; chứng từ sau khi Post; số tiền tối đa; giới hạn dòng hàng | **★A** Không autosave (Save Draft chủ động); Reference trùng chỉ cảnh báo; kỳ Closing chặn Post, cho Save Draft; cho đính kèm bổ sung sau Post (ghi audit, không đổi số); tối đa 100 dòng/giao dịch; Mô tả bắt buộc cho Expense | 🟢 |
| **Q30** | **Preview tác động & lỗi domain**: Preview có API riêng không; nghi trùng/âm số dư do domain quyết định | **★A** Client hiển thị tạm bằng decimal + **API preview** cho thuế/làm tròn/phân bổ/kỳ; cảnh báo nghi trùng và âm số dư do domain trả, UI chỉ hiển thị/xác nhận · B: chỉ client | 🟡 |
| **Q31** | **403 hay 404** với giao dịch ngoài phạm vi; che thông tin đối tác/số tài khoản | **★A** 404 (không lộ sự tồn tại); che số tài khoản trừ quyền `account.view_sensitive`; quyền xem đối tác theo ma trận quyền · B: 403 | 🟢 |
| **Q32** | **Export**: định dạng, mobile, ngưỡng chạy nền | **★A** P0: Excel (.xlsx) + CSV; PDF là P1; ≤10.000 dòng tải ngay, lớn hơn chạy nền + thông báo; ẩn Export trên mobile P0; có `report.export` và audit | 🟡 |
| **Q33** | **Các ngưỡng/NFR**: dữ liệu cũ >15 phút; cache 60s; P95 báo cáo <3s; "Due soon" = 7 ngày | **★A** Chấp nhận làm **giá trị mặc định tạm**, chốt chính thức trong tài liệu NFR; `dashboard.alert.ap_due_days` đổi tên thành `finance.payable.due_soon_days` dùng chung Overview và Payables; thêm `low_cash_threshold` (tắt tới khi cấu hình), `recent_transactions.limit` | 🟢 |

## Nhóm 5 — Phân quyền và dữ liệu nền (quyết định chung, 1 chỗ)

| # | Câu hỏi | Lựa chọn | Mức |
|---|---|---|---|
| **Q34** | **Mã quyền và màn hình mặc định theo vai trò** (đang dùng tên tạm `revenue.*`, `expense.*`, `payment.*`, `approval.*`, `account.*`, `report.*`) | **★A** Viết **một tài liệu Permission Matrix** (vai trò × quyền × phạm vi Business/Store/Branch/Department) làm nguồn duy nhất; 4 tài liệu UX trỏ về đó · B: chốt trực tiếp trong từng tài liệu | 🔴 |
| **Q35** | **Enum/thực thể còn thiếu trong `docs/02`**: `ApprovalRequest.Status`, danh sách kiểm tra đóng kỳ, FileUpload (PDF/JPG/PNG, 10MB, 10 file), mã ID trùng `INV-001..010` (V3/V4) | **★A** Bổ sung enum/thực thể như đề xuất; đổi quy tắc tồn kho thành `ICG-001..010` (hoặc tiền tố `INV-R`/`INV-I`) · B: chỉ ghi nhận, không đổi | 🟡 |

---

## Phụ lục A — Ánh xạ quyết định gốc → câu hỏi gom (để tra cứu)

| Câu | Doc 13 (Overview) | Doc 14 (Transaction) | Doc 15 (Finance) | Doc 16 (Reports) | Khác |
|---|---|---|---|---|---|
| Q01 | — | — | — | — | V1 |
| Q02 | D-01 | — | — | D-02 | |
| Q03 | — | D-01 | D-09 | — | V6 |
| Q04 | — | — | D-02 | — | |
| Q05 | — | — | D-04 | (SCR-RPT-007) | |
| Q06 | — | D-16, D-17, D-19 | — | — | |
| Q07 | D-08 | — | — | D-04 | |
| Q08 | — | — | — | D-05 (Cash Flow), D-06, D-07 | |
| Q09 | — | — | — | — | V2 |
| Q10 | — | — | — | — | V5, V6 |
| Q11 | D-02 | (D-15 liên quan) | — | (R-2 M-09) | |
| Q12 | D-03 | — | — | — | |
| Q13 | — | D-04 | D-06 | — | |
| Q14 | — | D-02 | D-01, D-03 | — | |
| Q15 | — | — | D-07 | — | |
| Q16 | — | D-15 | D-05 | — | |
| Q17 | — | D-05 | — | — | |
| Q18 | — | D-06, D-14 | D-08 | — | |
| Q19 | — | — | D-10, D-11 | — | |
| Q20 | — | — | — | D-01, D-04 (dấu) | |
| Q21 | — | — | — | D-08 | |
| Q22 | — | D-03, D-12 | — | — | |
| Q23 | D-06 | — | — | — | |
| Q24 | D-04 | — | — | — | |
| Q25 | D-07 | — | — | — | |
| Q26 | — | — | — | D-11 | |
| Q27 | — | — | — | D-03 | |
| Q28 | — | — | — | D-10 | |
| Q29 | — | D-08, D-10, D-11, D-13, D-18 | — | — | |
| Q30 | — | D-07 | D-13 | — | |
| Q31 | — | D-09 | (che số TK) | — | |
| Q32 | D-10 | — | — | D-05 (export), D-09 | |
| Q33 | D-05, D-11 | D-11 | D-14 | D-09, D-13 | |
| Q34 | D-09 | D-20 | D-12 | D-12 | |
| Q35 | — | — | D-03 (Status) | D-10 (thực thể) | V3, V4, `ux/12` mục mở |

## Phụ lục B — Các mục không cần quyết định (chỉ để biết)

- **V7** (Notifications, Global Search, Business Activity có UX nhưng chưa có FR/Story) và **V8** (FR chưa liên kết tường minh tới Story): việc biên soạn, không cần chọn phương án — sẽ xử lý khi cập nhật SRS/Stories.
- **Dataset mẫu**: dùng **một** bộ cho mỗi test tích hợp (P&L mẫu `docs/04` §14.1 *hoặc* bộ dữ liệu chuẩn `docs/09`), không trộn (đã ghi ở doc 13).
- **Việc chưa làm** sau khi chốt: áp errata `ux/09`–`12` vào `04`/`05`; thêm TC mới vào `docs/04`/`docs/07` (nhóm TC-OVW, TC-FIN-UI, TC-RPTUI); đặc tả 7 màn hình SCR-GLB; tài liệu Permission Matrix, NFR, Financial Reporting & Analytics Specification (nếu bạn chọn Q20-B).

## Gợi ý thứ tự trả lời

1. **🔴 trước (10 câu):** Q01, Q02, Q03, Q04, Q07, Q11, Q17, Q18, Q20, Q34 — các câu này quyết định phạm vi P0 và định nghĩa số liệu.
2. **🟡 (13 câu):** Q05, Q06, Q08, Q09, Q10, Q12, Q13, Q14, Q19, Q27, Q30, Q32, Q35.
3. **🟢:** chấp nhận ★ nếu không có ý kiến khác.
