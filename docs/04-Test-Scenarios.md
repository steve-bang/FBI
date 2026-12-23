# Business Financial OS – Test Scenarios

Dec 19, 2026 · @Steve

## 1. Chiến lược kiểm thử

Bộ test bao phủ 8 nhóm kịch bản tài chính, cấu hình kế thừa, khóa kỳ, phân quyền và 15 financial invariants; mỗi test case có dữ liệu đầu vào, kết quả kỳ vọng về tiền, doanh thu, chi phí, công nợ và tác động báo cáo.

### 1.1 Nhóm kiểm thử

| Nhóm | Mục đích | Phạm vi |
| --- | --- | --- |
| Unit | Công thức và quy tắc đơn lẻ | Net Revenue, Gross Profit, Break-even, Variance, Aging |
| Domain | Hành vi nghiệp vụ | Payment allocation, Reversal, Prepaid, Allocation |
| Scenario | Toàn bộ tình huống tài chính | Các test case mục 3 đến 12 |
| Integration | Liên kết giữa domain | Revenue → AR → Payment → Journal → Report |
| Configuration | Kế thừa và override | Mục 11 |
| Regression | Thay đổi không làm sai nghiệp vụ cũ | Chạy lại toàn bộ scenario mỗi bản phát hành |
| Report | Đúng đắn báo cáo | P&L, Cash Flow, tổng chi tiết khớp tổng báo cáo |
| Permission | Quyền truy cập | Phạm vi Business, Branch, Department |
| Period Closing | Khóa kỳ và điều chỉnh | Mục 12 |
| Import | Nhập hàng loạt | Excel có dòng lỗi |

### 1.2 Quy ước test case

- ID: TC-\<nhóm>-nn, nhóm gồm REV, EXP, CASH, AR, AP, INV, TAX, FEE, FIN, BUD, CFG, PER, INVT.
- Ưu tiên: P0 (chặn phát hành), P1 (nên có).
- Mỗi case ghi: Mục tiêu, Tiền điều kiện, Bước thực hiện, Kết quả kỳ vọng, Ref (business rule hoặc scenario nguồn).
- Số tiền VND; kết quả kỳ vọng so khớp tuyệt đối, không làm tròn.
- Cùng dữ liệu, cùng cấu hình, cùng version quy tắc phải cho cùng kết quả (CAL-008); mỗi case chạy hai lần để kiểm tra tính tất định.

## 2. Bộ dữ liệu chuẩn

Bộ dữ liệu cố định gồm 1 Business, 2 Branch, 3 tài khoản, 5 danh mục doanh thu, 8 danh mục chi phí, 2 khách hàng, 2 nhà cung cấp, 5 sản phẩm; reset về trạng thái này trước mỗi lần chạy scenario. Số liệu dưới đây do tài liệu này đặt ra để test có kết quả xác định, nguồn không quy định giá trị cụ thể.

### 2.1 Thiết lập

| Thành phần | Dữ liệu chuẩn |
| --- | --- |
| Business | BIZ-A, VND, kỳ tài chính theo tháng, Recognition Basis = Accrual, làm tròn đến 1 đồng |
| Branch | A1 (Store A1), A2 (Store A2) |
| Financial Account | ACC-CASH (tiền mặt), ACC-BANK (ngân hàng), ACC-WALLET (ví điện tử), số dư đầu kỳ 20.000.000 / 80.000.000 / 0 |
| Revenue Category | Product Revenue, Service Revenue, Contract Revenue, Financial Income, Other Income |
| Revenue Channel | Direct, Facebook, Marketplace |
| Expense Category | COGS, Personnel, Rent, Utilities, Marketing, Logistics, Financial Expense, Tax Expense |
| Customer | CUS-1, CUS-2 |
| Supplier | SUP-1, SUP-2 |
| Product | P1 đến P5, đơn vị cái, P1 giá vốn 50.000 và giá bán 100.000 |
| Fee Category | Marketplace Fee, Payment Processing Fee, Bank Fee |

### 2.2 Giao dịch nền

| Mã | Nội dung | Số tiền (VND) |
| --- | --- | --- |
| D-01 | Revenue thu tiền ngay, CUS-1, Direct | 10.000.000 |
| D-02 | Revenue công nợ, CUS-2, đã thu 6.000.000 | 10.000.000 |
| D-03 | Expense thanh toán ngay (Rent) | 5.000.000 |
| D-04 | Expense chưa thanh toán, SUP-1 | 8.000.000 |
| D-05 | Payment một phần cho D-04 | 3.000.000 |
| D-06 | Internal Transfer ACC-BANK sang ACC-CASH | 10.000.000 |
| D-07 | Inventory Purchase P1, 100 cái, đơn giá 50.000 | 5.000.000 |
| D-08 | COGS bán 10 cái P1 | 500.000 |
| D-09 | Loan Receipt | 100.000.000 |
| D-10 | Asset Acquisition (thiết bị) | 60.000.000 |
| D-11 | Tax Obligation Estimated | 5.000.000 |
| D-12 | Budget Marketing tháng | 10.000.000 |

### 2.3 Tổng hợp phải kiểm tra sau khi nạp

Revenue, Expense, Gross Profit, Operating Profit, Net Profit, Cash Flow, AR, AP, Inventory, Assets, Liabilities. Mỗi chỉ tiêu có số kỳ vọng ghi cố định trong bảng kết quả của đợt chạy test, so khớp tuyệt đối.

## 3. Test case Revenue (REV)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-REV-01 | P0 | Bán hàng thu tiền ngay | Gross 10.000.000, giảm giá 0, thu 10.000.000 | Revenue +10.000.000, Cash +10.000.000, AR = 0; Operating Inflow +10.000.000; không tạo AR; Revenue liên kết Payment | REV-S01 |
| TC-REV-02 | P0 | Bán hàng công nợ | Revenue 10.000.000, thu 6.000.000 | Revenue +10.000.000, Cash +6.000.000, AR +4.000.000; Revenue không ghi theo số tiền đã thu | REV-S02 |
| TC-REV-03 | P0 | Thu công nợ 3 lần | AR 4.000.000; thu 1.000.000, 2.000.000, 1.000.000 | AR còn 3.000.000, 1.000.000, 0; Revenue không đổi sau mỗi lần thu | REV-S03 |
| TC-REV-04 | P0 | Bán có giảm giá | Gross 10.000.000, giảm 1.000.000, thu 9.000.000 | Gross 10.000.000, Discount 1.000.000, Net Revenue 9.000.000, Cash +9.000.000; Discount hiển thị riêng | REV-S04 |
| TC-REV-05 | P0 | Trả hàng, hoàn tiền một phần | Bán 10.000.000 giá vốn 6.000.000; hoàn 2.000.000, giá vốn hàng trả 1.200.000 | Revenue Adjustment −2.000.000, Net Revenue 8.000.000, Cash Outflow 2.000.000, Inventory +1.200.000, COGS đảo 1.200.000 | REV-S05 |
| TC-REV-06 | P0 | Trả hàng nhưng hàng hỏng | Như TC-REV-05, hàng không bán lại được | Không nhập lại kho; phần giá trị không thu hồi vào loại tổn thất hàng hư hỏng | REV-S05, INV-009 |
| TC-REV-07 | P0 | Nhận tiền đặt cọc | Deposit 5.000.000, chưa giao hàng | Cash +5.000.000, Customer Advance Liability +5.000.000, Revenue = 0 | REV-S06 |
| TC-REV-08 | P1 | Giao hàng sau đặt cọc | Giao một phần theo giá trị 3.000.000 | Chuyển 3.000.000 từ Customer Advance sang Revenue; 2.000.000 còn là nghĩa vụ | REV-S06 |
| TC-REV-09 | P0 | Doanh thu nhiều kênh | Direct 20.000.000, Facebook 10.000.000, Marketplace 30.000.000 | Total Gross 60.000.000; báo cáo tách theo Revenue Channel; phí nền tảng ghi riêng | REV-S07 |
| TC-REV-10 | P0 | Hủy Revenue đã Posted có Payment | Revenue Posted và Payment đã ghi | Tạo Reversal tham chiếu bản gốc; công nợ phải thu về 0; Payment vẫn Posted, phân bổ được gỡ, số tiền thành Unapplied Credit của khách; số dư tài khoản không đổi; không xóa lịch sử | REV-S08 |
| TC-REV-11 | P0 | Revenue không có Category | Bỏ trống Revenue Category | Bị chặn khi lưu | REV-006 |
| TC-REV-12 | P0 | Một Payment cho nhiều Revenue | Thu 6.000.000 cho hai hóa đơn 3.000.000 và 5.000.000 | Phân bổ 3.000.000 và 3.000.000; hóa đơn thứ hai còn 2.000.000; Cash +6.000.000 | AR-S02 |
| TC-REV-13 | P1 | Doanh thu tài chính và thu nhập khác | Financial Income 1.000.000 | Không gộp vào doanh thu hoạt động; hiển thị ở Profit Before Tax | REV-010 |

## 4. Test case Expense (EXP)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-EXP-01 | P0 | Chi phí thanh toán ngay | Rent 5.000.000, thanh toán 5.000.000 | Expense +5.000.000, Cash −5.000.000, AP = 0; Operating Outflow 5.000.000 | EXP-S01 |
| TC-EXP-02 | P0 | Chi phí chưa thanh toán | Chi phí NCC 8.000.000, thanh toán 0 | Expense +8.000.000, AP +8.000.000, Cash không đổi; không có Outflow | EXP-S02 |
| TC-EXP-03 | P0 | Thanh toán 3 lần | AP 8.000.000; trả 3.000.000, 2.000.000, 3.000.000 | AP còn 5.000.000, 3.000.000, 0; Expense chỉ ghi một lần | EXP-S03, EXP-004 |
| TC-EXP-04 | P0 | Chi phí cố định định kỳ | Thuê 10.000.000 mỗi tháng, Fixed, Monthly | Tạo Schedule; đến kỳ tạo Draft hoặc nhắc xác nhận; chỉ khi xác nhận mới ghi Expense; lịch dự kiến chưa vào chi phí thực tế | EXP-S04, EXP-011 |
| TC-EXP-05 | P0 | Schedule không tạo trùng | Chạy sinh lịch hai lần cùng kỳ | Không có hai Expense trùng từ cùng Schedule | EXP-015 |
| TC-EXP-06 | P0 | Chi phí biến đổi theo hoa hồng | Hoa hồng 5% theo Net Revenue đủ điều kiện | Tính theo cơ sở cấu hình; không tính từ Gross nếu quy tắc dùng Net | EXP-S05 |
| TC-EXP-07 | P0 | Bán biến đổi | Điện: phí cố định 500.000, phí sử dụng 2.000.000 | Tổng 2.500.000, Cost Behavior Semi-variable, phân tích được phần cố định và biến đổi nếu nhập tách | EXP-S06 |
| TC-EXP-08 | P0 | Chi phí trả trước | Bảo hiểm 12.000.000, 12 tháng, trả 12.000.000 | Cash −12.000.000, Prepaid +12.000.000, Expense chưa ghi đủ; mỗi tháng Prepaid −1.000.000 và Expense +1.000.000; tổng 12 tháng 12.000.000 | EXP-S07 |
| TC-EXP-09 | P0 | Định kỳ đổi số tiền | Tháng 1: 2.000.000; tháng 2: 2.500.000; tháng 3: 1.800.000 | Mỗi kỳ xác nhận số thực tế; không dùng 2.000.000 cho mọi tháng | EXP-S08 |
| TC-EXP-10 | P0 | Phân bổ chi phí dùng chung | Marketing 10.000.000, A 60%, B 40% | A 6.000.000, B 4.000.000, tổng 10.000.000; không tạo thêm 10.000.000 cho mỗi chi nhánh | EXP-S09 |
| TC-EXP-11 | P0 | Phân bổ chưa đủ 100% | A 60%, B 30% | Giữ 1.000.000 chưa phân bổ và cảnh báo | EXP 6.4 |
| TC-EXP-12 | P0 | Chi phí không chứng từ | Chi không có hóa đơn | Cho ghi nếu đủ quyền, Document Status = Missing, cảnh báo; lọc báo cáo theo tình trạng chứng từ | EXP-S10 |
| TC-EXP-13 | P0 | Cost Behavior không suy từ tên | Danh mục tên chứa chữ Rent nhưng Cost Behavior = Variable | Báo cáo dùng Variable theo cấu hình, không tự đổi thành Fixed | EXP-007, CAL-009 |
| TC-EXP-14 | P1 | Mua thiết bị | Mua thiết bị 60.000.000 | Không ghi Expense toàn bộ; ghi Asset (xem nhóm FIN) | FIN-S06, AST-001 |
| TC-EXP-15 | P0 | Hoàn chi phí | NCC hoàn tiền | Ghi Refund hoặc Payable Adjustment, không tạo doanh thu bán hàng | AP-S03 |

## 5. Test case Cash & Account (CASH)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-CASH-01 | P0 | Chuyển tiền nội bộ | Bank → Cash 10.000.000 | Bank −10.000.000, Cash +10.000.000, tổng tiền không đổi, Revenue = 0, Expense = 0 | CASH-S01 |
| TC-CASH-02 | P0 | Chuyển tiền có phí | Chuyển 10.000.000, phí 10.000 | Nguồn giảm 10.010.000, đích tăng 10.000.000, Expense +10.000; không ghi 10.000.000 là Expense | CASH-S02 |
| TC-CASH-03 | P0 | Số dư đầu kỳ | Cash 20.000.000, Bank 80.000.000 | Opening Cash 100.000.000, Revenue = 0, có ngày bắt đầu quản lý | CASH-S03 |
| TC-CASH-04 | P0 | Tài khoản âm, không cho phép | Chi vượt số dư khi Negative Balance = Disabled | Cảnh báo, yêu cầu xác nhận hoặc chặn; số dư không bị tự sửa | CASH-S04 |
| TC-CASH-05 | P1 | Tài khoản âm, cho phép thấu chi | Cấu hình cho phép | Giao dịch được ghi, số dư âm được theo dõi và gắn cờ | CASH-S04 |
| TC-CASH-06 | P0 | Giao dịch nghi trùng | Hai giao dịch cùng ngày, số tiền, tài khoản, mô tả | Cảnh báo; không tự xóa hay từ chối; người dùng xác nhận được | CASH-S05 |
| TC-CASH-07 | P0 | Ba loại số dư | Có giao dịch chưa đối soát | Book, Reconciled, Available hiển thị riêng, Book = Opening + Inflows − Outflows | mục 7.3 |
| TC-CASH-08 | P0 | Hủy Payment đã đối soát | Thử xóa Payment đã đối soát | Bị chặn; chỉ qua quy trình điều chỉnh | PAY-009 |
| TC-CASH-09 | P0 | Tổng phân bổ vượt Payment | Payment 6.000.000, phân bổ 6.500.000 | Bị từ chối | PAY-006 |
| TC-CASH-10 | P0 | Hủy Payment đã phân bổ | Payment phân bổ cho 2 khoản | Đảo biến động tài khoản, xử lý lại Allocation, công nợ quay về đúng số dư | PAY-008 |
| TC-CASH-11 | P1 | Chuyển khác tiền tệ | Có tỷ giá và ngày áp dụng | Lưu giá trị gốc và quy đổi; chênh lệch xử lý theo cấu hình | PAY-014, FIN-010 |

## 6. Test case Receivable & Payable (AR/AP)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-AR-01 | P0 | Nhiều khoản phải thu một khách | Hai Receivable của CUS-1 | Mỗi khoản giữ nguồn doanh thu riêng; Customer Overview tổng hợp; xem theo Due Date và Aging | AR-S01 |
| TC-AR-02 | P0 | Thu một lần cho nhiều khoản | A 3.000.000, B 5.000.000, thu 6.000.000 | A = 0, B còn 2.000.000, Cash +6.000.000 | AR-S02 |
| TC-AR-03 | P0 | Thu thừa | AR 5.000.000, thu 6.000.000 | AR trả tối đa 5.000.000; 1.000.000 là Unapplied Customer Credit; không thành Revenue | AR-S03 |
| TC-AR-04 | P0 | Aging phải thu | Due Date khác nhau, ngày báo cáo cố định | Phân đúng Not Due, 1–30, 31–60, 61–90, trên 90 ngày; đổi ngày báo cáo thì Overdue đổi theo | AR-009, mục 8.3 |
| TC-AR-05 | P1 | Xóa nợ | Receivable quá hạn dài | Cần quyền phê duyệt, trạng thái Written Off, có lý do và AuditLog | AR-007 |
| TC-AP-01 | P0 | Nhiều khoản phải trả một NCC | Hai Payable của SUP-1 | Theo dõi riêng, tổng hợp theo Supplier, có Aging và Due Date | AP-S01 |
| TC-AP-02 | P0 | Một Payment trả nhiều AP | Payment 12.000.000 cho AP 8.000.000 và 6.000.000 | Tổng Allocation ≤ Payment; AP còn lại đúng sau phân bổ | AP-S02 |
| TC-AP-03 | P0 | NCC hoàn tiền | Hoàn 1.000.000 | Refund hoặc Payable Adjustment; không tạo Revenue; không tự giảm Expense nếu không liên quan | AP-S03 |
| TC-AP-04 | P0 | Thanh toán AP không tạo Expense | Trả 3.000.000 cho AP 8.000.000 | Expense không đổi, AP còn 5.000.000 | AP-004 |
| TC-AP-05 | P0 | Hai trạng thái độc lập | Receivable Open, đã quá Due Date | Overdue suy ra từ Due Date và ngày hệ thống, không lưu cứng | mục 28.3 |

## 7. Test case Inventory & COGS (INV)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-INV-01 | P0 | Nhập hàng tồn kho | 100 cái, đơn giá 50.000, tổng 5.000.000 | Quantity +100, Value +5.000.000, COGS không đổi; Cash hoặc AP đổi theo thanh toán | INV-S01 |
| TC-INV-02 | P0 | Bán hàng có giá vốn | Bán 10 cái, giá vốn 50.000, Revenue 1.000.000 | Revenue +1.000.000, COGS +500.000, Quantity −10, Gross Profit +500.000 | INV-S02 |
| TC-INV-03 | P0 | Bán vượt tồn, chặn | Negative Stock = Disabled, tồn 10, bán 15 | Chặn hoặc yêu cầu xử lý tồn; không dùng giá vốn 0 | INV-S03 |
| TC-INV-04 | P1 | Bán vượt tồn, cho phép | Negative Stock = Enabled | Ghi theo chính sách và cảnh báo | INV-S03 |
| TC-INV-05 | P0 | Hàng trả lại nhập lại kho | Trả hàng đủ điều kiện | Revenue Adjustment, Refund nếu hoàn, Inventory Movement, COGS Reversal | INV-S04 |
| TC-INV-06 | P0 | Hàng trả lại bị hỏng | Hàng không bán lại được | Không nhập kho; ghi tổn thất riêng | INV-S04, INV-009 |
| TC-INV-07 | P0 | Hàng thất thoát | Mất 5 cái, giá vốn 50.000 | Quantity −5, Value −250.000, ghi Inventory Loss hoặc Expense theo cấu hình, không ghi Revenue | INV-S05 |
| TC-INV-08 | P1 | Điều chỉnh giá nhập | Đổi giá nhập sau khi đã bán một phần | Giá trị tồn đổi theo chính sách; phần ảnh hưởng COGS xử lý rõ; lịch sử nhập kho không sửa | INV-S06 |
| TC-INV-09 | P0 | Giá vốn bằng 0 | Sản phẩm giá vốn 0 | Cảnh báo khi bán | INV-008 |
| TC-INV-10 | P0 | Không ghi giá vốn hai lần | Cùng lượng hàng vừa nhập COGS thủ công vừa tồn kho tự ghi | Hệ thống chặn hoặc không tự ghi lần hai | INV-010 |
| TC-INV-11 | P0 | Điều chỉnh tồn kho | Điều chỉnh không lý do | Bị từ chối; phải có lý do | INV-005 |
| TC-INV-12 | P0 | COGS ghi theo phương pháp | Chưa chọn Costing Method | Bị chặn ghi giá vốn tồn kho; Manual COGS đánh dấu ước tính | INV-007, BR-035 |

## 8. Test case Tax & Fee (TAX/FEE)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-TAX-01 | P1 | Nghĩa vụ thuế dự kiến | Estimated Tax 5.000.000, có Due Date | Trạng thái Estimated; hiện trong Tax Dashboard; không là số đã xác nhận; vào Forecast nếu đưa vào kế hoạch | TAX-S01 |
| TC-TAX-02 | P1 | Xác nhận nghĩa vụ | Estimated → Confirmed | Lưu nguồn và ngày xác nhận; không tạo nghĩa vụ trùng | TAX-S02 |
| TC-TAX-03 | P1 | Thanh toán thuế một phần | Nghĩa vụ 5.000.000, trả 2.000.000 | Tax Paid 2.000.000, Outstanding 3.000.000, Cash −2.000.000; không tạo thêm nghĩa vụ hay Tax Expense | TAX-S03 |
| TC-TAX-04 | P1 | Đổi Tax Rule | Rule mới hiệu lực kỳ sau | Giao dịch trước ngày hiệu lực giữ rule cũ; nghĩa vụ cũ không tự đổi | TAX-S04 |
| TC-TAX-05 | P1 | Điều chỉnh thuế | Điều chỉnh kỳ trước | Có lý do, AuditLog, trạng thái Adjusted | TAX-008 |
| TC-TAX-06 | P1 | Thuế gián thu | Doanh thu có thuế gián thu thu hộ | Thành phần thuế lưu riêng, ghi nhận như nghĩa vụ phải trả theo phương pháp cấu hình | TAX-005 |
| TC-FEE-01 | P0 | Doanh thu qua sàn | Gross 1.000.000, phí sàn 50.000, phí thanh toán 10.000, Settlement 940.000 | Gross Revenue 1.000.000, hai phí ghi riêng, Net Settlement 940.000; không ghi Revenue 940.000 | FEE-S01 |
| TC-FEE-02 | P0 | Phí chưa bị trừ khỏi tài khoản | Phí phát sinh, tiền chưa trừ | Fee Expense ghi theo ngày phát sinh; theo dõi Payable hoặc Settlement Receivable; Cash không giảm sớm | FEE-S02 |
| TC-FEE-03 | P0 | Không ghi phí hai lần khi đối soát | Đối soát kỳ đã có phí | Một Fee chỉ một lần | FEE-005 |
| TC-FEE-04 | P0 | Tách Tax và Fee | Cùng kỳ có thuế và phí | Hai domain hiển thị và báo cáo độc lập | PRD mục 16 |

## 9. Test case Loan, Asset, Equity (FIN)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-FIN-01 | P0 | Nhận khoản vay | 100.000.000 | Cash +100.000.000, Loan Liability +100.000.000, Revenue = 0, Profit không đổi; Financing Inflow | FIN-S01 |
| TC-FIN-02 | P0 | Trả nợ gốc | 10.000.000 | Cash −10.000.000, Loan Liability −10.000.000, Expense không đổi; Financing Outflow | FIN-S02 |
| TC-FIN-03 | P0 | Trả lãi vay | 1.000.000 | Cash −1.000.000, Financial Expense +1.000.000, Principal không đổi | FIN-S03 |
| TC-FIN-04 | P0 | Góp vốn | 50.000.000 | Cash +50.000.000, Equity +50.000.000, Revenue = 0 | FIN-S04 |
| TC-FIN-05 | P0 | Chủ rút tiền | 5.000.000 | Cash −5.000.000, Equity −5.000.000, Operating Expense không đổi | FIN-S05 |
| TC-FIN-06 | P0 | Mua tài sản | Thiết bị 60.000.000 trả đủ | Cash −60.000.000, Asset +60.000.000, Expense không tăng; Investing Outflow | FIN-S06 |
| TC-FIN-07 | P1 | Khấu hao | 60.000.000, 60 tháng, giá trị còn lại 0 | Mỗi tháng Expense +1.000.000; Book Value giảm 1.000.000; nhãn Management Depreciation; sau 60 tháng Book Value = 0 | FIN-S07 |
| TC-FIN-08 | P1 | Thanh lý tài sản | Bán thiết bị | Ghi tiền thu, giá trị còn lại, lãi/lỗ quản trị | AST-005 |
| TC-FIN-09 | P1 | Cân đối đầy đủ | Dữ liệu đủ tài sản, nợ, vốn | Assets = Liabilities + Equity | mục 26.1 |
| TC-FIN-10 | P1 | Cân đối không đủ dữ liệu | Thiếu nhóm vốn | Báo cáo gắn Partial Management View | mục 26.1 |
| TC-FIN-11 | P0 | Ba khoản nợ không ghi trùng | Payroll, Tax, Supplier Payable | Tổng Liabilities không cộng trùng | LIA-004 |

## 10. Test case Budget & Forecast (BUD)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-BUD-01 | P1 | Ngân sách chi phí | Budget Marketing 10.000.000, Actual 8.000.000 | Remaining 2.000.000, Utilization 80%; cảnh báo ngưỡng 80% | BUD-S01 |
| TC-BUD-02 | P1 | Vượt ngân sách | Budget 10.000.000, Actual 12.000.000 | Variance +2.000.000, +20%; cảnh báo vượt ngân sách | BUD-S02 |
| TC-BUD-03 | P1 | Dự báo dòng tiền | Opening 50.000.000, phải thu dự kiến 20.000.000, phải trả 15.000.000, chi định kỳ 5.000.000 | Projected Cash 50.000.000; khoản chưa chắc chắn đánh dấu Forecast | BUD-S03 |
| TC-BUD-04 | P1 | Budget bằng 0 | Budget = 0, Actual > 0 | Không chia cho 0; hiển thị trạng thái phù hợp | mục 14.7 |
| TC-BUD-05 | P1 | Actual lấy đúng nguồn | Có giao dịch dự kiến chưa xác nhận | Actual chỉ từ dữ liệu đã ghi nhận, không từ dự kiến | BUD-003 |
| TC-BUD-06 | P1 | Budget không vào P&L | Có Budget | P&L không bị cộng Budget | BUD-004 |
| TC-BUD-07 | P1 | Forecast không trộn Actual | Báo cáo lịch sử | Số Actual, Committed, Estimated phân biệt, Forecast không lẫn báo cáo lịch sử | BUD-007, BUD-008 |
| TC-BUD-08 | P1 | Đổi Forecast không đổi giao dịch | Sửa Forecast | Giao dịch nguồn không đổi | BUD-009 |
| TC-BUD-09 | P1 | Ngưỡng cấu hình | Đổi ngưỡng 80/100% thành 70/90% | Cảnh báo theo ngưỡng mới ở phạm vi cấu hình | BUD-006 |
| TC-BUD-10 | P1 | Cùng phạm vi | Actual Branch A, Budget Branch B | Variance chỉ tính cùng phạm vi | BUD-005 |

## 11. Test case Configuration & Inheritance (CFG)

Dữ liệu nền: Business BIZ-A với Expense Categories Rent, Marketing, Utilities; Store A1, A2, A3.

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-CFG-01 | P0 | Nhiều cửa hàng | Business A có A1, A2, A3 | Mỗi Store có tài khoản, doanh thu, chi phí riêng; Owner xem từng Store và tổng hợp không cộng trùng | CFG-S01 |
| TC-CFG-02 | P0 | Store kế thừa | A1 chưa override | A1 dùng cả 3 danh mục; không có bản sao cấu hình độc lập | CFG-S02 |
| TC-CFG-03 | P0 | Store thêm danh mục riêng | A1 thêm Store Maintenance | Chỉ A1 có; A2 không thấy; Owner xem dữ liệu A1 theo danh mục này | CFG-S03 |
| TC-CFG-04 | P0 | Business đổi tên | Marketing → Marketing & Advertising | Store kế thừa nhận tên mới; Store đã override giữ riêng; lịch sử truy xuất được; giá trị tài chính không đổi | CFG-S04 |
| TC-CFG-05 | P0 | System thêm danh mục | System thêm danh mục | Business chưa override nhận theo chính sách; báo cáo cũ không đổi | CFG-S05 |
| TC-CFG-06 | P0 | Hiệu lực tương lai | Cost Classification mới hiệu lực tháng sau | Giao dịch tháng này dùng cũ, tháng sau dùng mới, lịch sử không viết lại | CFG-S06 |
| TC-CFG-07 | P1 | Store ngừng hoạt động | Đóng A3 | Chặn giao dịch mới; xem được lịch sử; công nợ và nghĩa vụ chưa xong vẫn quản lý; không xóa dữ liệu | CFG-S07 |
| TC-CFG-08 | P0 | Bỏ override | A2 override, rồi bỏ | A2 dùng giá trị kế thừa hiện tại | CFG-007 |
| TC-CFG-09 | P0 | Cấp dưới không sửa cấp trên | A1 sửa danh mục của Business | Bị chặn; chỉ tạo được override ở A1 | CFG-006 |
| TC-CFG-10 | P0 | Cấu hình có tham chiếu | Xóa danh mục đã có giao dịch | Không xóa vật lý; chỉ Deprecated; lịch sử đọc được | CFG-014, CFG-015 |
| TC-CFG-11 | P0 | Deprecated | Danh mục Deprecated sau ngày hiệu lực | Không tạo giao dịch mới bằng danh mục đó | CFG-S05 |
| TC-CFG-12 | P0 | Cấu hình bắt buộc | Xóa cấu hình IsMandatory | Bị chặn | CFG-010 |
| TC-CFG-13 | P0 | Financial Integrity không tắt được | Business thử tắt quy tắc thu công nợ không tạo doanh thu | Bị chặn | mục 3.6 |
| TC-CFG-14 | P0 | Cấu hình không viết lại kỳ Closed | Đổi cấu hình ảnh hưởng báo cáo khi kỳ đã Closed | Báo cáo kỳ Closed không đổi | CFG-013 |
| TC-CFG-15 | P0 | AuditLog cấu hình | Đổi một cấu hình | Có AuditLog với giá trị trước, sau, người đổi | CFG-012 |
| TC-CFG-16 | P0 | Danh mục Business khác | Business B truy cập danh mục riêng của Business A | Không thấy | mục 3.4 |

## 12. Test case Period Closing, Audit, Permission (PER)

| ID | Ưu tiên | Tình huống | Dữ liệu vào | Kết quả kỳ vọng | Ref |
| --- | --- | --- | --- | --- | --- |
| TC-PER-01 | P1 | Đóng kỳ | Kỳ Open, người có quyền Close Period | Open → Closing → kiểm tra → xác nhận → Closed; lưu Report Snapshot và thông tin đóng kỳ | PER-S01 |
| TC-PER-02 | P1 | Sửa giao dịch kỳ Closed | Sửa trực tiếp | Bị chặn; cần quyền đặc biệt; tạo Adjustment hoặc mở lại kỳ; có AuditLog | PER-S02 |
| TC-PER-03 | P1 | Mở lại kỳ | Người có quyền, có lý do | Lưu thời gian, người thực hiện, lý do; sau điều chỉnh phải đóng lại | PER-S03 |
| TC-PER-04 | P1 | Mở lại kỳ không quyền | Người không có Reopen | Bị từ chối | PER-004 |
| TC-PER-05 | P1 | Báo cáo kỳ Closed tái tạo | Chạy lại báo cáo sau nhiều tháng | Cùng kết quả với Report Snapshot | PER-006, CAL-008 |
| TC-PER-06 | P0 | AuditLog thay đổi số tiền | Đổi Amount giao dịch Posted | Có AuditLog giá trị trước và sau, người, thời điểm, lý do | FIN-017, FIN-019 |
| TC-PER-07 | P0 | Không xóa cứng Posted | Gọi xóa giao dịch Posted | Bị chặn; chỉ Reversal hoặc Adjustment | FIN-016 |
| TC-PER-08 | P0 | Reversal tham chiếu gốc | Đảo giao dịch | Bản đảo có ReversalOfId trỏ bản gốc; ảnh hưởng đảo đúng | FIN-018, CAL-004 |
| TC-PER-09 | P1 | Quyền theo Branch | Branch Manager A1 xem dữ liệu A2 | Không thấy | FIN-008 |
| TC-PER-10 | P1 | Quyền xuất báo cáo | Viewer không có Export Reports | Không xuất được | mục 10.2 |
| TC-PER-11 | P1 | Thu hồi quyền khi đang nhập | Thu quyền giữa lúc nhập | Lưu tiếp theo bị từ chối, nháp không mất | PRD 9.6 |
| TC-PER-12 | P0 | Hai người cùng sửa | Hai phiên sửa một giao dịch | Người lưu sau nhận xung đột phiên bản | PRD 9.6 |
| TC-PER-13 | P0 | Payment bị hủy sau phân bổ | Hủy Payment đã phân bổ | Allocation xử lý lại, không số dư âm bất thường | PRD 9.6 |
| TC-PER-14 | P0 | Nguồn bị đảo, giao dịch liên quan chưa xử lý | Đảo Revenue còn Payment | Hệ thống nhắc hoặc xử lý giao dịch liên quan nhất quán | PRD 9.6 |
| TC-PER-15 | P1 | Import có dòng lỗi | File Excel 10 dòng, 2 dòng lỗi | 8 dòng hợp lệ nhập; báo lỗi theo từng dòng; dữ liệu lỗi không làm sai báo cáo | PRD 11.5 |

## 13. Financial Invariants

Mỗi invariant chạy như kiểm tra bất biến sau mọi test case của mục 3 đến 12, và có thêm một test riêng cố ý cố vi phạm. Nếu invariant bị vi phạm ở bất kỳ test nào, build thất bại.

| ID | Ưu tiên | Invariant | Cách kiểm thử | Ref |
| --- | --- | --- | --- | --- |
| TC-INVT-01 | P0 | Thu công nợ không tăng doanh thu lần hai | Thu toàn bộ AR; so Revenue trước và sau | INV-001 |
| TC-INVT-02 | P0 | Thanh toán công nợ không tăng chi phí lần hai | Trả toàn bộ AP; so Expense trước và sau | INV-002 |
| TC-INVT-03 | P0 | Chuyển tiền nội bộ không đổi tổng tiền (trừ phí hoặc chênh lệch ngoại tệ) | So tổng Cash và Bank trước và sau | INV-003 |
| TC-INVT-04 | P0 | Vay vốn không tăng lợi nhuận | So Net Profit trước và sau khi nhận vay | INV-004 |
| TC-INVT-05 | P0 | Trả nợ gốc không giảm lợi nhuận | So Net Profit trước và sau khi trả gốc | INV-005 |
| TC-INVT-06 | P0 | Góp vốn, rút vốn không vào doanh thu hay chi phí hoạt động | So Revenue và Operating Expense | INV-006 |
| TC-INVT-07 | P0 | Mua hàng tồn kho không tăng COGS | So COGS trước và sau nhập kho | INV-007 |
| TC-INVT-08 | P0 | Mua tài sản không tăng toàn bộ Expense | So Expense trước và sau mua tài sản | INV-008 |
| TC-INVT-09 | P0 | Reversal đảo đúng ảnh hưởng của giao dịch gốc | Giao dịch rồi đảo; báo cáo trở về trạng thái trước | INV-009 |
| TC-INVT-10 | P0 | Tổng Payment Allocation ≤ Payment Amount | Thử phân bổ vượt | INV-010 |
| TC-INVT-11 | P0 | Tổng Expense Allocation bằng tổng chi phí được phân bổ | Phân bổ 60% + 40%, kiểm tổng | INV-011 |
| TC-INVT-12 | P0 | Một Financial Event không ghi trùng trong cùng báo cáo | Hai mapping trùng cho cùng một danh mục; kiểm không cộng hai lần | INV-012, CAL-002 |
| TC-INVT-13 | P0 | Báo cáo tái tạo được từ giao dịch nguồn và cấu hình hiệu lực | Chạy lại báo cáo cùng tham số | INV-013 |
| TC-INVT-14 | P0 | Cấu hình cấp dưới không thay đổi cấp trên | Store override rồi đọc cấu hình Business | INV-014 |
| TC-INVT-15 | P0 | Thay đổi cấu hình không viết lại kỳ Closed | Đổi cấu hình sau khi đóng kỳ, chạy lại báo cáo kỳ cũ | INV-015 |
| TC-INVT-16 | P0 | Tổng chi tiết khớp tổng báo cáo | Cộng các dòng chi tiết so với tổng P&L | CAL-003 |
| TC-INVT-17 | P0 | Tính tất định | Chạy cùng dữ liệu hai lần | CAL-008 |
| TC-INVT-18 | P1 | Assets = Liabilities + Equity khi đủ dữ liệu | Dữ liệu đủ ba nhóm | mục 26.1 |

## 14. Ma trận truy vết

Mỗi module SRS có ít nhất một nhóm test; nhóm test nào ở mục 3 đến 12 đều trỏ về business rule hoặc scenario gốc trong cột Ref.

| Module SRS | User story (Epic) | Nhóm test | Số test case |
| --- | --- | --- | --- |
| 3. Configuration & Inheritance, 4. Organization | Epic 1 | TC-CFG | 16 |
| 5. Financial Accounts | Epic 2 | TC-CASH | 11 |
| 6. Revenue | Epic 3 | TC-REV | 13 |
| 7. Expense & Cost | Epic 4 | TC-EXP | 15 |
| 8. Payments, AR, AP | Epic 5 | TC-AR, TC-AP, TC-CASH-08 đến 10 | 10 và 3 |
| 9. Inventory & COGS | Epic 6 | TC-INV | 12 |
| 10. Tax & Fee | Epic 7 | TC-TAX, TC-FEE | 10 |
| 11. Assets, Liabilities, Equity | Epic 8 | TC-FIN | 11 |
| 12. Budget & Forecast | Epic 10 | TC-BUD | 10 |
| 13. Period Closing, Audit, Workflow | Epic 11 | TC-PER | 15 |
| 14. Dashboard, Reports | Epic 9 | Kiểm tra tổng hợp bộ dữ liệu chuẩn (mục 2), TC-INVT-12, 13, 16 | 3 và bộ số liệu P&L mục 14.1 |
| 15. Import/Export, Mobile, NFR | Epic 12 | TC-PER-09 đến 11, TC-PER-15 | 4 |
| 2. Financial Integrity Rules | Mọi epic | TC-INVT | 18 |

### Bộ số liệu P&L để kiểm thử báo cáo (từ PRD mục 13)

| Chỉ tiêu | Giá trị kỳ vọng (VND) |
| --- | --- |
| Gross Revenue | 200.000.000 |
| Discounts & Returns | 5.000.000 |
| Net Revenue | 195.000.000 |
| COGS | 80.000.000 |
| Gross Profit | 115.000.000 |
| Personnel, Rent, Marketing, Other Operating | 20.000.000, 10.000.000, 8.000.000, 7.000.000 |
| Operating Profit | 70.000.000 |
| Financial Net Expense, Other Net Income | 3.000.000, 2.000.000 |
| Profit Before Tax | 69.000.000 |
| Estimated Income Tax Expense | 10.000.000 |
| Net Profit | 59.000.000 |

Test case TC-RPT-01 (P0): nạp đúng số liệu trên, chạy P&L, so khớp từng dòng; Operating Profit = 115.000.000 − (20.000.000 + 10.000.000 + 8.000.000 + 7.000.000) = 70.000.000; Profit Before Tax = 70.000.000 − 3.000.000 + 2.000.000 = 69.000.000; Net Profit = 69.000.000 − 10.000.000 = 59.000.000.

Test case TC-RPT-02 (P0): drill-down từ Net Revenue đến Financial Journal, Source Transaction, Supporting Document; tổng chi tiết khớp tổng báo cáo.
