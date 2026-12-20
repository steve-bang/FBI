# Business Financial OS – Acceptance Criteria

> Tài liệu này gom tiêu chí nghiệm thu ở **ba tầng**: bản phát hành (MVP), epic/module, và các ràng buộc xuyên module. Acceptance Criteria ở mức từng story nằm trong `docs/03` và không lặp lại ở đây.
>
> Các phần đánh dấu **(đề xuất)** do người soạn bổ sung vì tài liệu gốc không quy định. Chúng chưa được chủ sản phẩm và chuyên gia kế toán xác nhận.

## 1. Phạm vi và quan hệ với tài liệu khác

| Tầng | Trả lời câu hỏi | Nằm ở đâu |
| --- | --- | --- |
| 1. Story | Một story đã xong chưa? | `docs/03` (cột AC của mỗi story) |
| 2. Epic/Module | Một module đủ điều kiện bàn giao chưa? | Mục 4 của tài liệu này |
| 3. Release (MVP) | Sản phẩm đạt nghiệm thu chưa? | Mục 2–3 của tài liệu này |
| Xuyên module | Dữ liệu tài chính có luôn đúng không? | Mục 5 của tài liệu này, `docs/04` nhóm TC-INVT |

Nguồn: Business Rules mục 29 (23 tiêu chí nghiệm thu nghiệp vụ), mục 30 (chiến lược kiểm thử, bộ dữ liệu chuẩn), SRS mục 16.3 (10 tiêu chí MVP), Definition of Done trong `docs/03` mục 1.4.

**Điều kiện áp dụng.** Mục 2 phụ thuộc vào việc chốt **định nghĩa MVP** (vấn đề V1 trong `docs/07`). 23 tiêu chí nghiệm thu đòi hỏi cả các module đang xếp P1 (thuế, tài sản/khoản vay, Budget, Period Closing, xuất báo cáo, nhiều Store/Branch). Nếu MVP chỉ gồm P0 thì các tiêu chí đó phải chuyển sang nghiệm thu của phase sau. Cột "Ưu tiên" cho biết dòng nào bị ảnh hưởng.

## 2. Tiêu chí nghiệm thu bản phát hành

Cột "Điều kiện đạt" là cách kiểm chứng cụ thể do người soạn diễn giải từ câu tiêu chí gốc (đề xuất). Cột "SRS 16.3" cho biết tiêu chí tương ứng trong SRS.

| ID | Tiêu chí gốc (BR mục 29) | Điều kiện đạt | Test chính | Ưu tiên theo BR | SRS 16.3 |
| --- | --- | --- | --- | --- | --- |
| AC-REL-01 | Tạo và quản lý nhiều Business | Given hai Business, When người dùng có quyền ở cả hai tạo giao dịch ở từng bên, Then dữ liệu, danh mục, tài khoản và báo cáo tách biệt hoàn toàn; người dùng chỉ thấy Business được cấp quyền | TC-CFG-16 | P0 | 1 |
| AC-REL-02 | Business quản lý nhiều Store/Branch | Given Business có Store A1, A2, When tạo giao dịch ở từng Store, Then xem được báo cáo từng Store và tổng hợp, tổng hợp bằng tổng các Store, không cộng trùng | TC-CFG-01, TC-PER-09 | P1 | 10 |
| AC-REL-03 | Cấu hình kế thừa theo cấp | Given System → Business → Store, When Store chưa override, Then dùng giá trị hiệu lực của Business; không có bản sao cấu hình độc lập | TC-CFG-02, TC-CFG-04, TC-CFG-05 | P0 | 1 |
| AC-REL-04 | Override trong phạm vi cho phép | Given loại cấu hình cho phép override, When Store override, Then chỉ Store đó đổi; cấp trên không đổi; loại cấu hình không cho phép thì bị chặn; bỏ override quay về kế thừa | TC-CFG-03, TC-CFG-08, TC-CFG-09, TC-INVT-14 | P0 | 1 |
| AC-REL-05 | Version và lịch sử cấu hình | Given cấu hình đã đổi nhiều lần, When xem lịch sử, Then thấy từng phiên bản, người đổi, thời điểm, lý do, Effective From/To; cấu hình có hiệu lực tương lai không ảnh hưởng giao dịch hiện tại | TC-CFG-06, TC-CFG-15 | P0 | 1 |
| AC-REL-06 | Ghi nhận doanh thu và chi phí | Given danh mục đã cấu hình, When tạo Revenue và Expense, Then ghi đúng loại, ngày, số tiền, danh mục; thiếu Category thì không Post được | TC-REV-01, TC-REV-11, TC-EXP-01 | P0 | 2 |
| AC-REL-07 | Phân biệt doanh thu và tiền thu | Given Revenue 10.000.000 thu 6.000.000, When xem báo cáo, Then Revenue = 10.000.000, Cash +6.000.000, AR = 4.000.000; các lần thu sau không đổi Revenue | TC-REV-02, TC-REV-03, TC-INVT-01 | P0 | 3 |
| AC-REL-08 | Phân biệt chi phí và tiền chi | Given Expense 8.000.000 chưa trả, When trả ba lần (3+2+3 triệu), Then Expense ghi một lần, AP giảm 5 → 3 → 0 triệu | TC-EXP-02, TC-EXP-03, TC-AP-04, TC-INVT-02 | P0 | 3 |
| AC-REL-09 | Công nợ phải thu và phải trả | Given nhiều khoản nợ của một khách hoặc NCC, When xem Customer/Supplier Overview, Then tổng hợp đúng, xem được Due Date và Aging | TC-AR-01, TC-AR-04, TC-AP-01 | P0 | 5 |
| AC-REL-10 | Thanh toán một phần và nhiều lần | Given một khoản nợ, When thanh toán nhiều lần hoặc một Payment cho nhiều khoản, Then số dư còn lại đúng sau từng lần; tổng Allocation không vượt Payment; thu thừa thành Unapplied Credit | TC-AR-02, TC-AR-03, TC-AP-02, TC-CASH-09 | P0 | 3 |
| AC-REL-11 | Nhiều tài khoản tài chính | Given tiền mặt, ngân hàng, ví, When ghi giao dịch và chuyển giữa các tài khoản, Then số dư từng tài khoản đúng; hiển thị đủ ba loại số dư | TC-CASH-01, TC-CASH-03, TC-CASH-07 | P0 | 7 |
| AC-REL-12 | Không ghi trùng doanh thu và chi phí | Given công nợ được thanh toán hoặc Payment bị hủy, When chạy báo cáo, Then Revenue và Expense không đổi do thanh toán; một Financial Event không xuất hiện hai lần trong cùng báo cáo | TC-INVT-01, TC-INVT-02, TC-INVT-12, TC-EXP-05, TC-INV-10, TC-FEE-03 | P0 | 6 |
| AC-REL-13 | Giá vốn cơ bản | Given nhập 100 × 50.000, bán 10, When xem kết quả, Then COGS = 500.000, tồn 90 (giá trị 4.500.000); nhập kho không tạo COGS; bán vượt tồn theo cấu hình, không dùng giá vốn 0 | TC-INV-01, TC-INV-02, TC-INV-03, TC-INV-09, TC-INVT-07 | P0 | 4 |
| AC-REL-14 | Chi phí cố định và biến đổi | Given chi phí gắn Cost Behavior, When xem báo cáo cơ cấu chi phí, Then phân loại theo thuộc tính đã cấu hình, không suy từ tên danh mục; chi phí định kỳ không tự Post | TC-EXP-04, TC-EXP-06, TC-EXP-07, TC-EXP-13 | P0 | 4 |
| AC-REL-15 | Theo dõi thuế và phí | Given thuế dự kiến 5.000.000 và doanh thu qua sàn có phí, When xác nhận và thanh toán một phần, Then phân biệt Estimated, Confirmed, Paid, Outstanding; phí ghi riêng, Tax và Fee tách biệt; thanh toán không tạo nghĩa vụ mới | TC-TAX-01 đến 04, TC-FEE-01, TC-FEE-02, TC-FEE-04 | Thuế P1; Phí BR P1, SRS P0 (V2) | — |
| AC-REL-16 | Tài sản và khoản vay cơ bản | Given vay 100.000.000, mua thiết bị 60.000.000, When xem báo cáo, Then vay không tăng lợi nhuận; trả gốc không là chi phí; trả lãi là chi phí tài chính; mua tài sản không là chi phí toàn bộ | TC-FIN-01 đến 06, TC-INVT-04, TC-INVT-05, TC-INVT-08 | P1 | 7 |
| AC-REL-17 | P&L và Cash Flow | Given bộ dữ liệu P&L chuẩn (`docs/04` mục 14.1), When chạy P&L, Then khớp từng dòng, Net Profit = 59.000.000; Cash Flow tách Operating, Investing, Financing; Profit ≠ Cash Flow được hiển thị đúng | TC-RPT-01, TC-INVT-16, TC-INVT-17 | P0 | 4, 5 |
| AC-REL-18 | Budget và Forecast cơ bản | Given Budget 10.000.000, thực tế 12.000.000, When xem, Then Variance +2.000.000 (+20%) và cảnh báo; Forecast tách khỏi Actual; Budget không vào P&L | TC-BUD-01 đến 03, TC-BUD-06, TC-BUD-07 | P1 | — |
| AC-REL-19 | Audit Trail | Given thay đổi số tiền, ngày, danh mục hoặc tài khoản, When xem AuditLog, Then có giá trị cũ, mới, người, thời điểm, lý do; giao dịch Posted không xóa cứng; Reversal tham chiếu giao dịch gốc | TC-PER-06, TC-PER-07, TC-PER-08, TC-CFG-15 | P0 | 8 |
| AC-REL-20 | Period Closing | Given kỳ Open, When đóng kỳ, Then qua Closing → Closed, lưu Report Snapshot; kỳ Closed không sửa trực tiếp; mở lại cần quyền và lý do; báo cáo kỳ Closed tái tạo được | TC-PER-01 đến 05, TC-INVT-15, TC-CFG-14 | P1 | — |
| AC-REL-21 | Truy xuất báo cáo đến giao dịch nguồn | Given một dòng báo cáo, When drill-down, Then đi được tới Financial Journal, Source Transaction, Supporting Document; tổng chi tiết khớp tổng báo cáo | TC-RPT-02, TC-INVT-13, TC-INVT-16 | P0 | 8 |
| AC-REL-22 | Xuất báo cáo | Given người dùng có quyền xuất, When xuất báo cáo cơ bản, Then số liệu trong file khớp màn hình; người không có quyền bị chặn; thao tác xuất được ghi log | TC-PER-10 | P1 | 9 |
| AC-REL-23 | Cấu hình ngành nghề không cần workflow riêng | Given hai Business khác ngành, When cấu hình danh mục, kênh, quy tắc, Then dùng chung một Financial Core; mọi khác biệt nằm ở cấu hình, không có nhánh code riêng theo ngành; Financial Integrity Rules không tắt được | TC-CFG-12, TC-CFG-13 | P0 | 10 |

**Quan sát:** 6 tiêu chí (AC-REL-02, 15, 16, 18, 20, 22) phụ thuộc module xếp P1 ở Business Rules mục 31–32. Đây chính là mâu thuẫn V1 trong `docs/07`.

## 3. Bộ dữ liệu chuẩn và kết quả kỳ vọng

Business Rules mục 30.1 yêu cầu bộ dữ liệu chuẩn; `docs/04` mục 2 đã định nghĩa D-01 đến D-12 nhưng chưa ghi số kỳ vọng ("so khớp tuyệt đối" mà không có số). Bảng dưới đây **tính** các số đó từ D-01..D-12. **Toàn bộ mục này là đề xuất**, dựa trên các giả định ở 3.1 và cần chuyên gia xác nhận.

### 3.1 Giả định cần xác nhận

| # | Giả định | Lý do cần giả định |
| --- | --- | --- |
| G1 | Recognition Basis = Accrual (theo `docs/04` mục 2.1) | Đã có trong dữ liệu chuẩn |
| G2 | D-04 (chi phí chưa trả, SUP-1) là chi phí hoạt động, không phải COGS | Tài liệu không nêu danh mục |
| G3 | D-07 (nhập kho 5.000.000) và D-10 (mua thiết bị 60.000.000) thanh toán đủ ngay bằng tiền | Tài liệu không nêu trạng thái thanh toán |
| G4 | D-11 là nghĩa vụ thuế dự kiến, **chưa** là chi phí và chưa trừ vào lợi nhuận | Phù hợp TAX-S01 (Estimated không phải Confirmed) |
| G5 | Không có khấu hao cho D-10 trong kỳ nạp | Chưa có lịch khấu hao trong D-01..D-12 |
| G6 | Không có phí chuyển khoản cho D-06 | D-06 không nêu phí |

### 3.2 Kết quả kỳ vọng

| Chỉ tiêu | Giá trị kỳ vọng (VND) | Cách tính |
| --- | --- | --- |
| Revenue (Gross = Net, không giảm giá) | 20.000.000 | D-01 10.000.000 + D-02 10.000.000 |
| COGS | 500.000 | D-08 |
| Gross Profit | 19.500.000 | 20.000.000 − 500.000 |
| Operating Expense | 13.000.000 | D-03 5.000.000 + D-04 8.000.000 (G2) |
| Operating Profit | 6.500.000 | 19.500.000 − 13.000.000 |
| Net Profit trước thuế (quản trị) | 6.500.000 | Không có chi phí tài chính hay thu nhập khác; G4, G5 |
| AR | 4.000.000 | D-02: 10.000.000 − 6.000.000 |
| AP | 5.000.000 | D-04: 8.000.000 − D-05 3.000.000 (G3: D-07 đã trả) |
| Inventory | 90 cái, giá trị 4.500.000 | D-07 100 × 50.000 trừ D-08 10 cái |
| Cash đầu kỳ | 100.000.000 | 20.000.000 + 80.000.000 + 0 |
| Operating Cash Flow | +3.000.000 | +10.000.000 + 6.000.000 − 5.000.000 − 3.000.000 − 5.000.000 (D-07, G3) |
| Investing Cash Flow | −60.000.000 | D-10 |
| Financing Cash Flow | +100.000.000 | D-09 |
| Net Cash Flow | +43.000.000 | 3.000.000 − 60.000.000 + 100.000.000 |
| Cash cuối kỳ | 143.000.000 | 100.000.000 + 43.000.000; D-06 không làm đổi tổng |
| Assets (quản trị) | 211.500.000 | Cash 143.000.000 + AR 4.000.000 + Inventory 4.500.000 + Thiết bị 60.000.000 |
| Liabilities (quản trị) | 105.000.000 | AP 5.000.000 + Vay 100.000.000, chưa gồm thuế dự kiến (G4) |
| Equity | Không kiểm tra | Dữ liệu chuẩn không có Owner Contribution; số dư đầu kỳ 100.000.000 chưa có nguồn vốn. Báo cáo phải đánh dấu **Partial Management View**, không tuyên bố cân đối (FR-INT-08, TC-FIN-10) |

Điều kiện đạt: mọi chỉ tiêu trên khớp **tuyệt đối** (không dung sai) và tính lại giống hệt khi chạy lần hai (TC-INVT-17). Nếu chuyên gia đổi giả định thì chạy lại các phép tính ở cột "Cách tính".

## 4. Tiêu chí nghiệm thu theo epic

Một epic được coi là **đủ điều kiện bàn giao** khi thỏa cả bốn điều kiện chung E1–E4 và điều kiện riêng ở bảng. Số story và test lấy từ `docs/03` và `docs/04`.

**Điều kiện chung**
- **E1.** Mọi story P0 của epic đạt AC (Definition of Done ở `docs/03` mục 1.4).
- **E2.** Mọi test case P0 của nhóm test tương ứng pass; test P1 pass hoặc có lỗi đã ghi nhận, được chủ sản phẩm chấp nhận.
- **E3.** Không vi phạm Financial Invariants (mục 5).
- **E4.** Mọi thay đổi dữ liệu tài chính và cấu hình của epic đều có AuditLog.

| Epic | Story (P0/P1) | Nhóm test | Điều kiện riêng của epic |
| --- | --- | --- | --- |
| 1. Configuration, Organization | 11 (9/2) | TC-CFG | Kế thừa, override, version, Effective Date hoạt động đúng; cấu hình không ghi đè kỳ Closed (TC-CFG-14); Store ngừng hoạt động đúng quy tắc |
| 2. Financial Accounts | 9 (8/1) | TC-CASH | Chuyển nội bộ không đổi lợi nhuận; ba loại số dư; nghi trùng cảnh báo, không tự xóa |
| 3. Revenue | 12 (11/1) | TC-REV | Revenue ≠ Collection; trả hàng, đặt cọc, hủy Posted xử lý đúng; discount hiển thị riêng |
| 4. Expense | 12 (6/6) | TC-EXP | Expense ≠ Payment; prepaid, phân bổ (đủ 100%), không chứng từ, Cost Behavior theo cấu hình |
| 5. Payments, AR, AP | 12 (9/3) | TC-AR, TC-AP, TC-CASH-08..10 | Allocation không vượt Payment; thu thừa thành Unapplied Credit; hủy Payment đã phân bổ khôi phục công nợ |
| 6. Inventory & COGS | 10 (8/2) | TC-INV | COGS đúng phương pháp đã cấu hình; không giá vốn 0; không ghi giá vốn hai lần |
| 7. Tax & Fee | 11 (3/8) | TC-TAX, TC-FEE | Estimated/Confirmed/Paid tách bạch; phí sàn ghi riêng, không ghi hai lần khi đối soát |
| 8. Assets, Liabilities, Equity | 11 (0/11) | TC-FIN | Vay, góp vốn, rút vốn không đụng lợi nhuận hoạt động; khấu hao gắn nhãn quản trị; Partial Management View khi thiếu dữ liệu |
| 9. Dashboard, Reports | 11 (6/5) | TC-RPT, TC-INVT-12, 13, 16 | P&L khớp bộ số liệu chuẩn; drill-down tới nguồn; tổng chi tiết khớp tổng báo cáo |
| 10. Budget & Forecast | 8 (0/8) | TC-BUD | Budget không vào P&L; Forecast không trộn Actual; Actual lấy đúng nguồn |
| 11. Audit, Approval, Period | 10 (5/5) | TC-PER-01..08, 12..14 | Posted không xóa cứng; Reversal tham chiếu gốc; kỳ Closed chỉ sửa qua Adjustment hoặc mở lại |
| 12. Import/Export, Permissions, Mobile | 8 (2/6) | TC-PER-09..11, 15 | Quyền theo Branch; quyền xuất; thu hồi quyền có hiệu lực khi lưu; import báo lỗi theo dòng |

**Lưu ý ưu tiên:** Epic 8 và Epic 10 không có story P0. Nếu MVP = chỉ P0 thì hai epic này nằm ngoài phạm vi nghiệm thu MVP, mâu thuẫn với AC-REL-16 và AC-REL-18.

## 5. Tiêu chí xuyên module: Financial Invariants

Mọi invariant dưới đây phải **pass 100%**, không dung sai. Chúng là điều kiện cần cho mọi epic (E3) và cho bản phát hành. Mỗi bản build được kiểm bằng toàn bộ nhóm TC-INVT.

| Test | Invariant phải đúng |
| --- | --- |
| TC-INVT-01 | Thu công nợ không tăng doanh thu lần hai |
| TC-INVT-02 | Thanh toán công nợ không tăng chi phí lần hai |
| TC-INVT-03 | Chuyển tiền nội bộ không đổi tổng tiền (trừ phí hoặc chênh lệch ngoại tệ) |
| TC-INVT-04 | Vay vốn không tăng lợi nhuận |
| TC-INVT-05 | Trả nợ gốc không giảm lợi nhuận |
| TC-INVT-06 | Góp vốn, rút vốn không vào doanh thu hay chi phí hoạt động |
| TC-INVT-07 | Mua hàng tồn kho không tăng COGS |
| TC-INVT-08 | Mua tài sản không tăng toàn bộ Expense |
| TC-INVT-09 | Reversal đảo đúng ảnh hưởng của giao dịch gốc |
| TC-INVT-10 | Tổng Payment Allocation ≤ Payment Amount |
| TC-INVT-11 | Tổng Expense Allocation bằng tổng chi phí được phân bổ |
| TC-INVT-12 | Một Financial Event không ghi trùng trong cùng báo cáo |
| TC-INVT-13 | Báo cáo tái tạo được từ giao dịch nguồn và cấu hình hiệu lực |
| TC-INVT-14 | Cấu hình cấp dưới không thay đổi cấp trên |
| TC-INVT-15 | Thay đổi cấu hình không viết lại kỳ Closed |
| TC-INVT-16 | Tổng chi tiết khớp tổng báo cáo |
| TC-INVT-17 | Tính tất định (cùng dữ liệu cho cùng kết quả) |
| TC-INVT-18 | Assets = Liabilities + Equity khi đủ dữ liệu (P1) |

## 6. Tiêu chí phi chức năng (NFR)

Tài liệu gốc **không có** ngưỡng hiệu năng, tải, sao lưu, bảo mật hay khả năng sẵn sàng, nên không thể viết tiêu chí nghiệm thu có số liệu. Bảng dưới là khung cần điền sau khi có tài liệu NFR và Security (xem danh sách tài liệu còn thiếu trong README).

| Nhóm | Câu hỏi cần trả lời trước khi viết AC | Trạng thái |
| --- | --- | --- |
| Hiệu năng | Thời gian phản hồi tối đa của Dashboard, P&L, drill-down với lượng dữ liệu nào? | Chưa có |
| Quy mô | Số giao dịch, số Business, số người dùng đồng thời cần hỗ trợ ở MVP? | Chưa có |
| Sẵn sàng và sao lưu | RPO, RTO, tần suất backup, khôi phục thử? | Chưa có |
| Bảo mật | Xác thực, phân quyền theo Business/Branch, mã hóa, log truy cập? Ranh giới với `docs/04` TC-PER-09..11 | Chưa có |
| Khả dụng | Trình duyệt, thiết bị, Mobile Web tối thiểu (SRS mục 15) | Chưa có |
| Ngôn ngữ, múi giờ, định dạng tiền | Ngôn ngữ giao diện, múi giờ mặc định của Business (xem EC-X-04) | Một phần |

## 7. Quy trình nghiệm thu (đề xuất)

### 7.1 Điều kiện vào (Entry)
- Bộ dữ liệu chuẩn (mục 3) đã nạp và số kỳ vọng đã được xác nhận.
- Các câu hỏi mở "Cần chốt" trong `docs/08` mục 3 liên quan epic đang nghiệm thu đã có quyết định.
- Môi trường kiểm thử có thể reset về trạng thái dữ liệu chuẩn.

### 7.2 Điều kiện ra (Exit) cho bản phát hành
1. Tất cả test case P0 trong phạm vi MVP pass (hiện có 104 test P0 trên toàn bộ tài liệu; con số trong phạm vi thực tế phụ thuộc định nghĩa MVP).
2. Toàn bộ TC-INVT pass.
3. 23 tiêu chí ở mục 2 (hoặc phần thuộc phạm vi MVP đã chốt) được chủ sản phẩm đánh dấu Đạt.
4. Kết quả bộ dữ liệu chuẩn (mục 3.2) khớp tuyệt đối.
5. Không còn lỗi mở mức nghiêm trọng 1 hoặc 2 (định nghĩa ở 7.3).

### 7.3 Mức độ lỗi (đề xuất)

| Mức | Định nghĩa | Ví dụ | Chấp nhận khi phát hành |
| --- | --- | --- | --- |
| 1 – Nghiêm trọng | Sai số tiền, vi phạm invariant, mất hoặc lộ dữ liệu, không audit được | Thu công nợ làm tăng Revenue | Không |
| 2 – Cao | Chức năng P0 không dùng được, không có cách làm tạm | Không ghi được Payment một phần | Không |
| 3 – Trung bình | Có cách làm tạm hoặc chức năng P1 hỏng | Aging sai biên ngày | Có, kèm kế hoạch sửa |
| 4 – Thấp | Giao diện, câu chữ | Sai nhãn cột | Có |

### 7.4 Ký nhận (đề xuất)

| Vai trò | Xác nhận điều gì | Ghi chú |
| --- | --- | --- |
| Chủ sản phẩm | Phạm vi MVP và 23 tiêu chí | |
| Chuyên gia kế toán | Quy tắc nghiệp vụ, giả định G1–G6, số kỳ vọng ở mục 3.2 | Chưa có người được chỉ định trong tài liệu |
| Trưởng nhóm kỹ thuật | Toàn bộ P0 và TC-INVT pass, không lỗi mức 1–2 | |
| Khách hàng thí điểm | Chạy dữ liệu thật trên nhiều kỳ | Phụ thuộc kế hoạch pilot |

## 8. Việc còn mở

| # | Việc | Phụ thuộc |
| --- | --- | --- |
| 1 | Chốt định nghĩa MVP (P0 hay P0+P1) để xác định tiêu chí nào áp dụng cho bản phát hành đầu | V1 trong `docs/07` |
| 2 | Chuyên gia kế toán xác nhận giả định G1–G6 và số kỳ vọng mục 3.2 | Chuyên gia nghiệp vụ |
| 3 | Chốt mức ưu tiên Fee Management (AC-REL-15) | V2 trong `docs/07` |
| 4 | Viết NFR và Security spec để điền mục 6 | Tài liệu còn thiếu |
| 5 | Chuyển các edge case đã chốt trong `docs/08` thành AC trong `docs/03` và test trong `docs/04` | Quyết định ở `docs/08` mục 3 |
| 6 | Bổ sung test cho các tiêu chí chưa có test riêng: AC-REL-02 (phần tổng hợp nhiều Store), AC-REL-09 (Supplier Overview), AC-REL-22 (nội dung file xuất) | Bổ sung `docs/04` |
