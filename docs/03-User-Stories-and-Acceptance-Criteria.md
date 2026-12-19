# Business Financial OS – User Stories & Acceptance Criteria

Dec 19, 2026 · @Steve

## 1. Quy ước

Backlog gồm 12 epic, mỗi story có acceptance criteria (AC) dạng Given/When/Then, truy về business rule gốc. Story P0 phải xong để MVP đạt tiêu chí nghiệm thu; P1 thuộc MVP mở rộng.

### 1.1 Persona

| Persona | Vai trò hệ thống | Mối quan tâm chính |
| --- | --- | --- |
| Chủ doanh nghiệp | Business Owner | Lãi/lỗ thực, tiền hiện có, công nợ, dự báo |
| Quản trị viên | Business Admin | Cấu hình, người dùng, danh mục |
| Quản lý tài chính | Finance Manager | Báo cáo, duyệt, khóa kỳ, ngân sách |
| Kế toán/Nhập liệu | Accountant/Bookkeeper | Nhập liệu, đối soát, kiểm tra chứng từ |
| Quản lý chi nhánh | Branch/Department Manager | Số liệu thuộc phạm vi của mình |
| Người xem | Viewer | Chỉ xem báo cáo được cấp quyền |
| Quản trị nền tảng | System Admin | Cấu hình mặc định cấp System |

### 1.2 Định dạng story

- Mã: US-\<epic>-nn. Câu: Là \<persona>, tôi muốn \<khả năng> để \<giá trị>.
- AC: Given \<bối cảnh>, When \<hành động>, Then \<kết quả>; kèm số liệu VND minh họa khi có công thức.
- Cột Ref trỏ tới business rule hoặc scenario trong tài liệu Business Rules.

### 1.3 Definition of Ready

- Có persona, giá trị, AC kiểm chứng được và ref business rule.
- Cấu hình liên quan (danh mục, ngưỡng, scope kế thừa) đã xác định.
- Phụ thuộc epic khác đã rõ.

### 1.4 Definition of Done

- AC đạt, kèm test case tương ứng trong tài liệu Test Scenarios.
- Có AuditLog cho mọi thay đổi dữ liệu tài chính và cấu hình.
- Số liệu báo cáo truy ngược được về giao dịch nguồn.
- Không vi phạm Financial Invariants; không hardcode giá trị có thể cấu hình.
- Phân quyền theo Business, Branch, Department được kiểm tra.

## Epic 1: Configuration, Business Setup, Organization

Mục tiêu: nền tảng kế thừa cấu hình và cấu trúc tổ chức mà mọi epic khác dựa vào. Ưu tiên P0 trừ khi ghi khác.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-01-01 | Là Business Owner, tôi muốn tạo Business với tiền tệ, kỳ tài chính, hồ sơ thuế, dùng kho hay không, để bắt đầu quản trị tài chính | Given đã đăng nhập, When tôi nhập tên, loại hình, ngành, tiền tệ, kỳ tài chính, Then Business được tạo, tiền tệ mặc định lưu ở cấp Business và kỳ đầu tiên ở trạng thái Open | FIN-009, PER-001 | P0 |
| US-01-02 | Là Business Admin, tôi muốn chọn Industry Template (Retail, F&B, Service, Trading) khi khởi tạo, để có danh mục mặc định rồi chỉnh sửa | Given chọn template Retail, When tạo Business, Then danh mục doanh thu và chi phí mặc định được sao vào cấu hình Business; sửa chúng không làm đổi template gốc và không tạo workflow riêng theo ngành | CFG-012 | P0 |
| US-01-03 | Là Business Admin, tôi muốn Store/Branch kế thừa danh mục từ Business mà không phải tạo bản sao, để cấu hình tập trung | Given Business có Rent, Marketing, Utilities và Store A1 chưa override, When mở Store A1, Then thấy đủ 3 danh mục nguồn Business và không có bản sao độc lập | CFG-S02 | P0 |
| US-01-04 | Là Business Admin, tôi muốn Store thêm danh mục riêng hoặc override mục được phép, để xử lý đặc thù cửa hàng | Given Store A1 thêm Store Maintenance, When xem Store A2, Then không thấy danh mục này; Business Owner vẫn xem được dữ liệu A1 theo danh mục đó | CFG-S03, CFG-005 | P0 |
| US-01-05 | Là Business Admin, tôi muốn đổi tên danh mục ở cấp Business và Store kế thừa nhận tên mới, để đồng bộ | Given đổi Marketing thành Marketing & Advertising, When Store chưa override, Then nhận tên mới; Store đã override giữ riêng; giao dịch lịch sử vẫn truy xuất được và giá trị tài chính không đổi | CFG-S04, CFG-008 | P0 |
| US-01-06 | Là Business Admin, tôi muốn bỏ override để Store quay lại giá trị kế thừa, để thống nhất lại cấu hình | Given Store có override, When bỏ override, Then Store dùng giá trị kế thừa hiện tại của cấp trên | CFG-007 | P0 |
| US-01-07 | Là Business Admin, tôi muốn thấy mỗi cấu hình đến từ cấp nào (System default, Business override, Custom) và cấu hình nào bị khóa, để hiểu cấu hình đang dùng | Given mở danh sách Expense Categories, When xem, Then mỗi dòng hiển thị nguồn gốc, xem được giá trị gốc cấp trên, nút Override và Khôi phục kế thừa, và biểu tượng khóa cho cấu hình không được đổi | PRD mục 5 | P0 |
| US-01-08 | Là Business Admin, tôi muốn đặt cấu hình có hiệu lực từ kỳ sau, để đổi cách phân loại mà không viết lại lịch sử | Given Cost Classification mới hiệu lực từ tháng sau, When ghi giao dịch tháng này, Then dùng cấu hình cũ; từ tháng sau dùng cấu hình mới; kỳ Closed không đổi | CFG-S06, CFG-013 | P0 |
| US-01-09 | Là System Admin, tôi muốn thêm hoặc deprecated danh mục mặc định, để cập nhật toàn nền tảng | Given System thêm danh mục, When Business chưa override, Then nhận danh mục mới theo chính sách áp dụng; báo cáo cũ không đổi; danh mục deprecated không dùng cho giao dịch mới sau ngày hiệu lực | CFG-S05, CFG-014 | P1 |
| US-01-10 | Là Business Admin, tôi muốn xem lịch sử version của một cấu hình, để biết ai đổi gì và khi nào | Given cấu hình có nhiều version, When mở lịch sử, Then thấy giá trị trước và sau, người đổi, thời điểm, lý do | CFG-012 | P0 |
| US-01-11 | Là Business Admin, tôi muốn tạo Branch, Department, Project, Business Unit và đóng Store ngừng hoạt động, để theo dõi theo chiều tổ chức | Given Store đã đóng, When tạo giao dịch mới tại Store đó, Then bị chặn; giao dịch lịch sử xem được; công nợ chưa hoàn tất vẫn quản lý | CFG-S07 | P1 |

## Epic 2: Financial Accounts & Internal Transfer

Mục tiêu: biết tiền thực tế ở đâu và tách chuyển tiền nội bộ khỏi doanh thu, chi phí.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-02-01 | Là Accountant, tôi muốn tạo tài khoản tiền mặt, ngân hàng, ví điện tử, cổng thanh toán, để theo dõi tiền theo nơi chứa | Given chọn AccountType, When lưu, Then tài khoản thuộc Business, có tiền tệ; AccountType lấy từ cấu hình | PAY-001 | P0 |
| US-02-02 | Là Accountant, tôi muốn nhập số dư đầu kỳ, để bắt đầu quản lý tiền mà không tạo doanh thu | Given nhập tiền mặt 20.000.000 và ngân hàng 80.000.000, When lưu, Then Opening Cash = 100.000.000, Revenue = 0, có nguồn dữ liệu và ngày bắt đầu quản lý | CASH-S03 | P0 |
| US-02-03 | Là Accountant, tôi muốn xem Book Balance, Reconciled Balance, Available Balance riêng, để không nhầm ba loại số dư | Given tài khoản có giao dịch chưa đối soát, When xem số dư, Then ba số dư hiển thị riêng và Book Balance = Opening + Posted Inflows − Posted Outflows | mục 7.3 | P0 |
| US-02-04 | Là Accountant, tôi muốn chuyển tiền nội bộ giữa hai tài khoản, để cân đối quỹ | Given chuyển 10.000.000 từ Bank sang Cash, When xác nhận, Then Bank −10.000.000, Cash +10.000.000, tổng tiền không đổi, Revenue và Expense không đổi | PAY-010 đến PAY-012, CASH-S01 | P0 |
| US-02-05 | Là Accountant, tôi muốn ghi phí chuyển khoản kèm giao dịch chuyển, để phí được tính là chi phí riêng | Given chuyển 10.000.000, phí 10.000, When lưu, Then tài khoản nguồn giảm 10.010.000, đích tăng 10.000.000, Expense +10.000 | PAY-013, CASH-S02 | P0 |
| US-02-06 | Là Finance Manager, tôi muốn cảnh báo khi số dư tài khoản âm theo chính sách, để không bị sai số dư âm thầm | Given Negative Balance không cho phép, When giao dịch làm số dư âm, Then cảnh báo và yêu cầu xác nhận hoặc chặn theo cấu hình; hệ thống không tự sửa số dư | CASH-S04 | P0 |
| US-02-07 | Là Accountant, tôi muốn đối soát số dư tài khoản theo kỳ, để khớp với sao kê thực tế | Given đối soát kỳ, When đánh dấu giao dịch đã đối soát, Then Reconciled Balance cập nhật; giao dịch đã đối soát không xóa nếu không qua quy trình điều chỉnh | PAY-009 | P0 |
| US-02-08 | Là Accountant, tôi muốn được cảnh báo giao dịch nghi trùng, để tránh nhập hai lần mà vẫn cho xác nhận hợp lệ | Given hai giao dịch cùng ngày, số tiền, tài khoản, mô tả, When lưu giao dịch thứ hai, Then cảnh báo nghi trùng, không tự xóa hay từ chối, người dùng xác nhận được | CASH-S05 | P0 |
| US-02-09 | Là Accountant, tôi muốn ghi nhận tiền nhận chưa rõ nguồn là giao dịch chờ phân loại, để không mất tiền | Given nhận tiền chưa xác định nguồn, When lưu, Then giao dịch ở trạng thái chờ phân loại, không tính doanh thu cho đến khi phân loại | PRD 9.1 | P1 |

## Epic 3: Revenue & Revenue Adjustments

Mục tiêu: ghi nhận doanh thu theo ngày phát sinh kinh tế, tách khỏi tiền thu và công nợ.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-03-01 | Là Accountant, tôi muốn tạo doanh thu với ngày, khách hàng, danh mục, kênh, các dòng hàng hoặc tổng giá trị, để ghi nhận doanh thu | Given nhập đủ thông tin, When lưu, Then Revenue có Revenue Category (bắt buộc) và Revenue Channel là chiều độc lập; Gross = tổng Quantity × Unit Price | REV-006, REV-007 | P0 |
| US-03-02 | Là Accountant, tôi muốn bán hàng thu đủ tiền, để không tạo công nợ | Given Gross 10.000.000 và thu 10.000.000, When lưu, Then Revenue +10.000.000, Cash +10.000.000, không tạo Receivable, Payment liên kết Revenue | REV-S01 | P0 |
| US-03-03 | Là Accountant, tôi muốn bán công nợ, để theo dõi khách còn nợ | Given Revenue 10.000.000 thu 6.000.000, When lưu, Then Revenue ghi 10.000.000 (không phải 6.000.000), Payment 6.000.000, Receivable 4.000.000 | REV-004, REV-S02 | P0 |
| US-03-04 | Là Accountant, tôi muốn thể hiện giảm giá, hàng trả lại, điều chỉnh riêng, để Net Revenue đúng | Given Gross 10.000.000 giảm giá 1.000.000, When lưu, Then Net Revenue = Gross − Discounts − Returns − Adjustments = 9.000.000; Discount hiện riêng trong báo cáo | REV-008, REV-S04 | P0 |
| US-03-05 | Là Accountant, tôi muốn xử lý khách trả hàng, để điều chỉnh doanh thu, tiền và giá vốn | Given bán 10.000.000 giá vốn 6.000.000, trả hàng hoàn 2.000.000, giá vốn 1.200.000, When lưu, Then Net Revenue 8.000.000, Cash Outflow 2.000.000, Inventory +1.200.000, COGS đảo 1.200.000; hàng không bán lại được thì ghi tổn thất riêng | REV-S05 | P0 |
| US-03-06 | Là Accountant, tôi muốn ghi nhận tiền đặt cọc không phải doanh thu, để doanh thu chỉ ghi khi giao hàng | Given nhận cọc 5.000.000, When lưu, Then Cash +5.000.000, Customer Advance Liability +5.000.000, Revenue 0; khi giao hàng chuyển phần tương ứng sang Revenue, phần còn lại vẫn là nghĩa vụ | REV-009, REV-S06 | P0 |
| US-03-07 | Là Accountant, tôi muốn phân biệt doanh thu hoạt động với doanh thu tài chính và thu nhập khác, để Profit Before Tax đúng | Given ghi Financial Income, When xem P&L, Then khoản này nằm ngoài Net Revenue hoạt động | REV-010 | P0 |
| US-03-08 | Là Finance Manager, tôi muốn xem doanh thu theo kênh, để biết kênh nào đóng góp | Given Direct 20.000.000, Facebook 10.000.000, Marketplace 30.000.000, When xem báo cáo, Then Gross 60.000.000 phân tách theo kênh; phí nền tảng ghi riêng; không tạo Business riêng cho từng kênh | REV-S07 | P0 |
| US-03-09 | Là Accountant, tôi muốn hủy hoặc đảo doanh thu đã Posted, để sửa sai mà vẫn giữ lịch sử | Given Revenue Posted có Payment, When đảo, Then tạo Reversal tham chiếu bản gốc, đảo công nợ và biến động tiền liên quan, không xóa lịch sử | REV-S08, FIN-016 | P0 |
| US-03-10 | Là Accountant, tôi muốn ghi doanh thu có thuế gián thu tách riêng, để không cộng khoản thu hộ vào doanh thu kinh tế | Given doanh thu có thuế gián thu, When lưu, Then thành phần thuế lưu riêng và cách trình bày theo cấu hình hồ sơ thuế | REV 5.2 | P1 |
| US-03-11 | Là Accountant, tôi muốn theo dõi doanh thu qua sàn chưa đối soát, để biết khoản chờ thu | Given đơn qua sàn chưa nhận tiền, When xem, Then hiển thị khoản chờ đối soát và thu tiền | PRD 9.1 | P0 |
| US-03-12 | Là Accountant, tôi muốn trạng thái nghiệp vụ độc lập với trạng thái thanh toán, để Posted vẫn có thể Partially Paid | Given Revenue Posted, When thu một phần, Then Status = Posted và Payment Status = Partially Paid | REV 5.3 | P0 |

## Epic 4: Expense, Cost Behavior, Recurring, Prepaid, Allocation

Mục tiêu: ghi chi phí đúng thời điểm phát sinh, phân loại hai chiều Category và Cost Behavior, kiểm soát chi phí định kỳ, trả trước, phân bổ.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-04-01 | Là Accountant, tôi muốn tạo chi phí với danh mục, Cost Behavior, nhà cung cấp, ngày phát sinh, để ghi nhận chi phí | Given nhập Rent 5.000.000 trả ngay, When lưu, Then Expense +5.000.000, Cash −5.000.000, AP = 0; có Expense Category bắt buộc | EXP-005, EXP-S01 | P0 |
| US-04-02 | Là Accountant, tôi muốn ghi chi phí chưa thanh toán, để có công nợ phải trả | Given chi phí NCC 8.000.000 chưa trả, When lưu, Then Expense +8.000.000, AP +8.000.000, không có Cash Outflow | EXP-003, EXP-S02 | P0 |
| US-04-03 | Là Finance Manager, tôi muốn gán Cost Behavior theo giao dịch và không bị suy từ tên danh mục, để phân tích fixed/variable đúng | Given danh mục Điện, When gán Semi-variable cho giao dịch, Then báo cáo dùng giá trị cấu hình, không đoán từ tên | EXP-007, CAL-009 | P0 |
| US-04-04 | Là Accountant, tôi muốn nhập chi phí bán biến đổi tách phần cố định và biến đổi, để phân tích tách được | Given Điện: cố định 500.000, sử dụng 2.000.000, When lưu, Then Expense 2.500.000, Semi-variable, xem được hai phần | EXP-S06 | P0 |
| US-04-05 | Là Finance Manager, tôi muốn tạo mẫu chi phí định kỳ (tuần, tháng, quý, năm), để được nhắc đến hạn | Given thuê 10.000.000 mỗi tháng, When đến hạn, Then tạo Draft hoặc nhắc xác nhận, chỉ ghi Expense khi xác nhận; không tạo hai Expense trùng cùng kỳ; có thể tạm dừng hoặc kết thúc | EXP-011, EXP-014, EXP-015 | P1 |
| US-04-06 | Là Accountant, tôi muốn xác nhận số tiền thực tế khác dự kiến mỗi kỳ, để chi phí đổi số vẫn đúng | Given 2.000.000, 2.500.000, 1.800.000, When xác nhận từng kỳ, Then mỗi kỳ ghi số thực tế; đổi lịch từ kỳ sau không sửa lịch sử | EXP-012, EXP-013, EXP-S08 | P1 |
| US-04-07 | Là Accountant, tôi muốn ghi chi phí trả trước nhiều kỳ, để phân bổ theo tháng | Given bảo hiểm 12.000.000 cho 12 tháng, When trả tiền, Then Cash −12.000.000, Prepaid +12.000.000; mỗi tháng Prepaid −1.000.000, Expense +1.000.000; tổng 12.000.000 | EXP-009, EXP-S07 | P1 |
| US-04-08 | Là Finance Manager, tôi muốn phân bổ chi phí dùng chung cho nhiều chi nhánh, để biết chi phí từng nơi | Given Marketing 10.000.000, A 60%, B 40%, When lưu, Then A 6.000.000, B 4.000.000, tổng 10.000.000, không nhân đôi; phân bổ chưa đủ 100% thì giữ phần chưa phân bổ và cảnh báo | EXP-S09, EXP 6.4 | P1 |
| US-04-09 | Là Accountant, tôi muốn ghi chi phí không có chứng từ kèm cảnh báo, để lọc báo cáo sau | Given chi không có hóa đơn, When lưu (đủ quyền), Then Document Status = Missing, hiển thị cảnh báo, báo cáo lọc được theo tình trạng chứng từ | EXP-S10 | P0 |
| US-04-10 | Là Accountant, tôi muốn ghi chi phí bất thường là One-time, để không lẫn vào chi phí thường xuyên | Given chi phí hiếm gặp, When gắn One-time, Then phân tích chi phí tách riêng | PRD 9.2 | P1 |
| US-04-11 | Là Accountant, tôi muốn trạng thái duyệt độc lập với trạng thái thanh toán, để theo dõi đúng | Given Expense Approved, When trả một phần, Then Status Approved/Posted và Payment Status Partially Paid | PRD 7.3 | P0 |
| US-04-12 | Là Finance Manager, tôi muốn xem tỷ trọng chi phí và chi phí trên doanh thu, để biết chi phí nào lớn | Given kỳ có dữ liệu, When xem Cost Structure, Then thấy tỷ trọng theo danh mục, Fixed/Variable Cost Ratio | PRD 7.4 | P1 |

## Epic 5: Payments, Receivables, Payables

Mục tiêu: quản lý công nợ xuyên suốt vòng đời từ phát sinh đến thanh toán, không ghi trùng doanh thu hay chi phí.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-05-01 | Là Accountant, tôi muốn ghi nhận Payment vào một tài khoản với ngày thanh toán, để tiền thu chi được theo dõi | Given thu hoặc chi tiền, When lưu, Then Payment bắt buộc có Financial Account và Payment Date | PAY-001, PAY-002 | P0 |
| US-05-02 | Là Accountant, tôi muốn thu công nợ nhiều lần, để theo dõi số còn nợ | Given AR 4.000.000, When thu 1.000.000, 2.000.000, 1.000.000, Then AR còn 3.000.000, 1.000.000, 0; Revenue không đổi | AR-003 đến AR-006, REV-S03 | P0 |
| US-05-03 | Là Accountant, tôi muốn trả nhà cung cấp một phần nhiều lần, để biết còn nợ bao nhiêu | Given AP 20.000.000, When trả 5.000.000, 10.000.000, 5.000.000, Then AP còn 15.000.000, 5.000.000, 0; Expense chỉ ghi một lần | AP-003, AP-004, EXP-S03 | P0 |
| US-05-04 | Là Accountant, tôi muốn một Payment phân bổ cho nhiều khoản, để thu hoặc chi gộp | Given thu 6.000.000, hóa đơn A 3.000.000 và B 5.000.000, When phân bổ A 3.000.000 và B 3.000.000, Then A = 0, B còn 2.000.000 | PAY-004, AR-S02 | P0 |
| US-05-05 | Là Accountant, tôi muốn hệ thống chặn tổng phân bổ vượt số tiền Payment, để không sai lệch | Given Payment 6.000.000, When phân bổ 6.500.000, Then bị từ chối; phần chưa phân bổ hiển thị rõ | PAY-006, PAY-007 | P0 |
| US-05-06 | Là Accountant, tôi muốn xử lý thu thừa, để phần thừa không thành doanh thu | Given AR 5.000.000, thu 6.000.000, When lưu, Then AR được trả tối đa 5.000.000, 1.000.000 còn là Unapplied Customer Credit | AR-S03 | P0 |
| US-05-07 | Là Finance Manager, tôi muốn xem Aging phải thu và phải trả theo nhóm Not Due, 1–30, 31–60, 61–90, trên 90 ngày, để ưu tiên thu và trả | Given ngày báo cáo và Due Date, When xem Aging, Then phân nhóm đúng; khoảng ngày cấu hình được; Overdue tính từ Due Date, không lưu cứng | AR-009, AP-006, mục 8.3 | P0 |
| US-05-08 | Là Accountant, tôi muốn hủy Payment đã phân bổ, để đảo biến động tiền và xử lý lại phân bổ | Given Payment đã phân bổ, When hủy, Then biến động tài khoản đảo, Allocation liên quan được xử lý lại, AR/AP quay về đúng số dư; Payment đã đối soát phải qua quy trình điều chỉnh | PAY-008, PAY-009 | P0 |
| US-05-09 | Là Finance Manager, tôi muốn xóa nợ hoặc điều chỉnh công nợ qua quy trình riêng có phê duyệt, để kiểm soát | Given xóa nợ, When thực hiện, Then cần quyền phê duyệt, trạng thái Written Off, có lý do và AuditLog | AR-007, AP-005 | P1 |
| US-05-10 | Là Accountant, tôi muốn xem tổng hợp công nợ theo khách hàng hoặc nhà cung cấp, để thấy bức tranh từng đối tác | Given khách có nhiều khoản phải thu, When mở Customer Overview, Then mỗi khoản giữ nguồn doanh thu riêng, tổng hợp theo Due Date và Aging | AR-S01, AP-S01 | P0 |
| US-05-11 | Là Accountant, tôi muốn ghi NCC hoàn tiền không thành doanh thu, để không sai báo cáo | Given NCC hoàn tiền, When ghi, Then là Refund hoặc Payable Adjustment, xác định nguồn nghiệp vụ trước khi giảm Expense | AP-S03 | P1 |
| US-05-12 | Là Business Owner, tôi muốn nhắc hạn thanh toán, để không quá hạn | Given khoản đến hạn, When tới ngày nhắc, Then gửi cảnh báo theo Reminder Rules cấu hình | PRD 7.6 | P1 |

## Epic 6: Inventory & COGS cơ bản

Mục tiêu: ghi nhận giá vốn khi bán, không đồng nhất mua hàng tồn kho với giá vốn. MVP gồm Manual COGS, số lượng tồn cơ bản, đơn giá cấu hình, điều chỉnh tồn kho cơ bản; FIFO và Weighted Average để sau.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-06-01 | Là Accountant, tôi muốn quản lý danh mục sản phẩm với SKU, đơn vị, giá nhập, giá vốn, để có dữ liệu giá vốn | Given tạo sản phẩm, When lưu, Then có SKU, Name, Unit; không bắt buộc doanh nghiệp dùng module tồn kho | INV 7.8 | P0 |
| US-06-02 | Là Accountant, tôi muốn nhập kho, để tăng số lượng và giá trị tồn mà chưa phát sinh COGS | Given nhập 100 cái đơn giá 50.000, When lưu, Then Inventory Quantity +100, Value +5.000.000, COGS không đổi; Cash hoặc AP đổi theo thanh toán | INV-001, INV-S01 | P0 |
| US-06-03 | Là Accountant, tôi muốn ghi giá vốn khi bán, để tính lợi nhuận gộp | Given bán 10 cái giá vốn 50.000 doanh thu 1.000.000, When lưu, Then Revenue +1.000.000, COGS +500.000, Inventory −10, Gross Profit +500.000 | INV-002, INV-S02 | P0 |
| US-06-04 | Là Accountant, tôi muốn nhập giá vốn thủ công khi không dùng tồn kho, được đánh dấu ước tính, để vẫn tính được lãi gộp | Given không dùng Inventory, When nhập COGS tay, Then đánh dấu phương pháp Manual; hệ thống không đồng thời tự ghi giá vốn tồn kho cho cùng lượng hàng | BR-035, INV-010 | P0 |
| US-06-05 | Là Accountant, tôi muốn kiểm soát bán vượt tồn theo chính sách, để tránh giá vốn sai | Given Negative Stock = Disabled, When bán vượt tồn, Then chặn hoặc yêu cầu xử lý; nếu Enabled thì ghi theo chính sách và cảnh báo; không tự dùng giá vốn 0 | INV-006, INV-S03 | P0 |
| US-06-06 | Là Accountant, tôi muốn cảnh báo khi giá vốn bằng 0, để không bỏ sót | Given sản phẩm giá vốn 0, When bán, Then cảnh báo | INV-008 | P0 |
| US-06-07 | Là Accountant, tôi muốn xử lý hàng trả lại với nhập kho và đảo giá vốn tương ứng, để số liệu khớp | Given hàng trả đủ điều kiện nhập lại, When ghi, Then Revenue Adjustment, Refund nếu hoàn tiền, Inventory Movement và COGS Reversal; hàng hỏng ghi tổn thất riêng | INV-004, INV-S04 | P0 |
| US-06-08 | Là Accountant, tôi muốn ghi hàng thất thoát hoặc hư hỏng có lý do, để phân biệt với giá vốn bán hàng | Given mất 5 cái giá vốn 50.000, When lưu, Then Inventory −5, Value −250.000, ghi Inventory Loss hoặc Expense theo cấu hình, không ghi Revenue | INV-005, INV-009, INV-S05 | P0 |
| US-06-09 | Là Accountant, tôi muốn điều chỉnh giá nhập mà không sửa lịch sử nhập kho, để tồn kho và COGS đúng | Given đổi giá nhập, When điều chỉnh, Then giá trị tồn đổi theo chính sách; phần hàng đã bán ảnh hưởng COGS được xử lý rõ; giao dịch nhập kho cũ giữ nguyên | INV-S06 | P1 |
| US-06-10 | Là Business Admin, tôi muốn cấu hình Costing Method và Stock Policies, để áp dụng theo doanh nghiệp | Given mở cấu hình Inventory, When chọn phương pháp, Then áp dụng theo cấp kế thừa; phương pháp phải được xác định trước khi ghi giá vốn | INV-007 | P1 |

## Epic 7: Tax Tracking & Fee Management

Mục tiêu: theo dõi nghĩa vụ thuế (không phải kê khai pháp định) và phí tách biệt hoàn toàn.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-07-01 | Là Finance Manager, tôi muốn thiết lập hồ sơ thuế của Business với phương pháp, loại thuế, kỳ thuế, để quản lý nghĩa vụ | Given tạo Tax Profile, When lưu, Then gắn Business; Tax Rule có Effective From và Effective To | TAX-001, TAX-002 | P1 |
| US-07-02 | Là Finance Manager, tôi muốn ghi nghĩa vụ thuế dự kiến, để thấy trong Tax Dashboard | Given Estimated Tax 5.000.000, When lưu, Then trạng thái Estimated, không mặc định là thuế đã xác nhận, ảnh hưởng Forecast nếu đưa vào kế hoạch | TAX-S01, TAX-007 | P1 |
| US-07-03 | Là Finance Manager, tôi muốn xác nhận nghĩa vụ thuế, để phân biệt ước tính và xác nhận | Given Estimated Tax, When xác nhận, Then thành Confirmed hoặc tạo phiên bản xác nhận; lưu nguồn và ngày; không tạo nghĩa vụ trùng | TAX-S02 | P1 |
| US-07-04 | Là Accountant, tôi muốn thanh toán thuế một phần, để biết thuế còn phải nộp | Given nghĩa vụ 5.000.000, When trả 2.000.000, Then Tax Paid 2.000.000, Outstanding 3.000.000, Cash −2.000.000, không tạo thêm nghĩa vụ hay Tax Expense | TAX-S03, TAX-004 | P1 |
| US-07-05 | Là Finance Manager, tôi muốn đổi Tax Rule theo ngày hiệu lực, để không viết lại lịch sử | Given Tax Rule mới có Effective Date, When xem kỳ cũ, Then giữ quy tắc cũ; nghĩa vụ cũ không tự đổi; cần Adjustment nếu muốn sửa | TAX-S04, TAX-006 | P1 |
| US-07-06 | Là Finance Manager, tôi muốn điều chỉnh nghĩa vụ thuế kỳ trước có lý do và AuditLog, để minh bạch | Given điều chỉnh, When lưu, Then trạng thái Adjusted, có lý do, người thực hiện, AuditLog | TAX-008 | P1 |
| US-07-07 | Là Business Owner, tôi muốn thấy rõ Tax Tracking không phải hồ sơ kê khai, để không hiểu nhầm | Given xem màn Tax, When đọc nhãn, Then có tuyên bố không thay thế kê khai thuế pháp định | TAX-009, BR-041 | P1 |
| US-07-08 | Là Accountant, tôi muốn ghi phí sàn, phí thanh toán, phí ngân hàng, vận chuyển, hoa hồng, dịch vụ, phạt riêng với Revenue, để đối soát | Given Gross Sales 1.000.000, phí sàn 50.000, phí thanh toán 10.000, When lưu, Then Gross Revenue 1.000.000, hai phí ghi riêng, Net Settlement 940.000; không chỉ ghi Revenue 940.000 | FEE-S01, FEE-002, FEE-004 | P0 |
| US-07-09 | Là Accountant, tôi muốn đối soát doanh thu, phí và tiền thực nhận theo kỳ thanh toán sàn, để không ghi phí hai lần | Given kỳ đối soát, When đối chiếu, Then khớp Gross, phí, Settlement; Fee không ghi hai lần | FEE-005 | P0 |
| US-07-10 | Là Accountant, tôi muốn ghi phí phát sinh nhưng chưa bị trừ khỏi tài khoản, để Cash không giảm sớm | Given phí chưa trừ, When lưu, Then Fee Expense ghi theo ngày phát sinh, theo dõi Payable hoặc Settlement Receivable, Cash chưa giảm | FEE-S02 | P0 |
| US-07-11 | Là Finance Manager, tôi muốn thấy Estimated, Confirmed, Paid, Outstanding Tax riêng, để lập kế hoạch dòng tiền | Given nhiều nghĩa vụ, When xem Tax Obligations Report, Then bốn nhóm hiển thị riêng với ngày đến hạn | PRD 9.5 | P1 |

## Epic 8: Assets, Liabilities, Equity

Mục tiêu: tách vay, góp vốn, rút vốn, mua tài sản khỏi doanh thu và chi phí hoạt động. MVP theo dõi số dư và biến động cơ bản.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-08-01 | Là Accountant, tôi muốn ghi nhận khoản vay nhận được, để tiền và nợ cùng tăng mà lợi nhuận không đổi | Given vay 100.000.000, When lưu, Then Cash +100.000.000, Loan Liability +100.000.000, Revenue 0, Profit không đổi; Financing Inflow | LIA-001, FIN-S01 | P1 |
| US-08-02 | Là Accountant, tôi muốn ghi trả nợ gốc, để nợ giảm mà không thành chi phí | Given trả gốc 10.000.000, When lưu, Then Cash −10.000.000, Loan Liability −10.000.000, Expense không đổi; Financing Outflow | LIA-002, FIN-S02 | P1 |
| US-08-03 | Là Accountant, tôi muốn ghi trả lãi vay là chi phí tài chính, để lợi nhuận phản ánh lãi vay | Given trả lãi 1.000.000, When lưu, Then Cash −1.000.000, Financial Expense +1.000.000, Loan Principal không đổi | LIA-003, FIN-S03 | P1 |
| US-08-04 | Là Business Owner, tôi muốn ghi góp vốn, để tiền tăng mà không thành doanh thu | Given góp 50.000.000, When lưu, Then Cash +50.000.000, Equity +50.000.000, Revenue 0 | EQU-001, FIN-S04 | P1 |
| US-08-05 | Là Business Owner, tôi muốn ghi rút vốn, để không thành chi phí hoạt động | Given rút 5.000.000, When lưu, Then Cash −5.000.000, Equity giảm 5.000.000, Operating Expense không đổi | EQU-002, FIN-S05 | P1 |
| US-08-06 | Là Accountant, tôi muốn mua tài sản ghi vào Asset, để không đưa toàn bộ vào chi phí kỳ | Given mua thiết bị 60.000.000 trả đủ, When lưu, Then Cash −60.000.000, Asset +60.000.000, Expense không tự tăng; Investing Outflow | AST-001, AST-002, FIN-S06 | P1 |
| US-08-07 | Là Finance Manager, tôi muốn khấu hao quản trị theo kỳ, để chi phí phản ánh tài sản | Given nguyên giá 60.000.000, 60 tháng, giá trị còn lại 0, đường thẳng, When chạy kỳ, Then khấu hao 1.000.000 mỗi tháng, Expense +1.000.000, giá trị sổ sách giảm; gắn nhãn Management Depreciation, không là khấu hao thuế | AST-003, AST-004, FIN-S07 | P1 |
| US-08-08 | Là Accountant, tôi muốn lịch trả nợ vay, để biết kỳ trả gốc và lãi | Given khoản vay, When tạo LoanSchedule, Then hiển thị kỳ, gốc, lãi, hạn; thanh toán phân bổ vào đúng kỳ | PRD domain I | P1 |
| US-08-09 | Là Accountant, tôi muốn thanh lý tài sản ghi tiền thu, giá trị còn lại, lãi/lỗ quản trị, để số liệu tài sản đúng | Given thanh lý, When ghi, Then ghi tiền thu, giá trị còn lại và lãi/lỗ quản trị nếu được hỗ trợ | AST-005 | P1 |
| US-08-10 | Là Business Owner, tôi muốn xem tổng quan tài sản, nợ, vốn kèm kiểm tra Assets = Liabilities + Equity, để biết tình trạng tài chính | Given dữ liệu đủ ba nhóm, When xem, Then kiểm tra cân đối; nếu thiếu nhóm thì gắn Partial Management View, không tuyên bố cân đối hoàn chỉnh | mục 26.1 | P1 |
| US-08-11 | Là Accountant, tôi muốn payroll payable, tax payable, supplier payable không ghi trùng, để số nợ chính xác | Given các khoản phải trả, When tổng hợp Liabilities, Then không cộng trùng giữa các nhóm | LIA-004 | P1 |

## Epic 9: Dashboard, P&L, Cash Flow, Reports, Analytics

Mục tiêu: giúp chủ doanh nghiệp trả lời năm câu hỏi cốt lõi; báo cáo truy ngược được về giao dịch nguồn.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-09-01 | Là Business Owner, tôi muốn Dashboard tổng quan, để thấy bức tranh tài chính | Given mở Dashboard, When chọn Date Range, Branch, Department, Project, Channel, Business Unit, Then thấy Total và Net Revenue, Total Expenses, Gross, Operating, Net Profit, Cash Balance, Receivables, Payables, Tax Obligations, Budget Status, Alerts | PRD 7.1 | P0 |
| US-09-02 | Là Business Owner, tôi muốn drill-down từ chỉ số đến giao dịch nguồn, để kiểm chứng số liệu | Given con số trên báo cáo, When bấm, Then đi từ Report đến Financial Journal, Source Transaction, Supporting Document | BR-008, FIN-021 | P0 |
| US-09-03 | Là Finance Manager, tôi muốn báo cáo P&L theo công thức cấu hình, để biết lãi/lỗ quản trị | Given kỳ có dữ liệu, When xem P&L, Then Gross Revenue, Net Revenue, COGS, Gross Profit, Operating Expenses, Operating Profit, Profit Before Tax, Net Profit đúng công thức; mapping qua Report Configuration, không hardcode tên danh mục | mục 14.1, CAL-009 | P0 |
| US-09-04 | Là Finance Manager, tôi muốn thấy ví dụ P&L khớp, để kiểm chứng: Net Revenue 195.000.000, COGS 80.000.000, Gross Profit 115.000.000, Operating Profit 70.000.000, Profit Before Tax 69.000.000, Net Profit 59.000.000 | Given dữ liệu mẫu của PRD mục 13, When chạy, Then ra đúng các số trên | PRD 13 | P0 |
| US-09-05 | Là Finance Manager, tôi muốn báo cáo Cash Flow Operating, Investing, Financing, để biết tiền | Given giao dịch kỳ, When xem, Then Net Cash Flow = Inflow − Outflow, Ending Cash = Opening + Net; phân loại theo loại nghiệp vụ cấu hình | mục 14.2 | P0 |
| US-09-06 | Là Business Owner, tôi muốn chuyển Accrual View và Cash View, để hiểu lãi và tiền | Given báo cáo hỗ trợ, When đổi góc nhìn, Then dùng chung dữ liệu nguồn, không cộng trùng; Cash View không gọi nhầm là lợi nhuận kế toán | mục 2.5 | P1 |
| US-09-07 | Là Finance Manager, tôi muốn Contribution Margin và Break-even, để biết điểm hòa vốn | Given Fixed Costs và Contribution Margin Ratio, When CM Ratio > 0, Then Break-even Revenue = Fixed Costs / CM Ratio; CM Ratio ≤ 0 thì thông báo chưa có điểm hòa vốn khả thi; Net Revenue = 0 thì N/A | PRD 6.4, 6.12 | P1 |
| US-09-08 | Là Finance Manager, tôi muốn báo cáo công nợ phải thu, phải trả theo Aging, để quản lý dòng tiền | Given công nợ, When xem Receivables, Payables Report, Then theo bucket Aging | PRD 7.12 | P0 |
| US-09-09 | Là Finance Manager, tôi muốn phân tích lợi nhuận theo kênh, chi nhánh, dự án, để biết nơi sinh lời | Given dữ liệu có chiều, When xem, Then profit theo Channel, Branch, Project | PRD 7.13 | P1 |
| US-09-10 | Là Business Owner, tôi muốn so sánh theo kỳ, lọc và xuất Excel/PDF, để chia sẻ | Given báo cáo, When xuất, Then có Excel và PDF; tổng chi tiết khớp tổng báo cáo | PRD 7.12 | P1 |
| US-09-11 | Là Business Owner, tôi muốn cảnh báo tài chính dựa trên quy tắc kiểm chứng được, để không phụ thuộc AI | Given vượt ngưỡng, When kích hoạt, Then cảnh báo nêu quy tắc và số liệu gây ra | PRD 7.13 | P1 |

## Epic 10: Budget & Forecast

Mục tiêu: so sánh kế hoạch với thực tế và nhìn trước dòng tiền, tách Actual, Committed, Estimated.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-10-01 | Là Finance Manager, tôi muốn lập ngân sách tháng, quý, năm cho doanh thu và chi phí theo danh mục, chi nhánh, phòng ban, dự án, để kiểm soát | Given tạo Budget, When xác định kỳ và phạm vi, Then lưu Budget và BudgetLine; Budget không cộng vào P&L | BUD-001, BUD-002, BUD-004 | P1 |
| US-10-02 | Là Finance Manager, tôi muốn xem Budget vs Actual với số còn lại và mức sử dụng, để biết tiến độ | Given Budget Marketing 10.000.000, Actual 8.000.000, When xem, Then Remaining 2.000.000, Utilization 80% | BUD-S01 | P1 |
| US-10-03 | Là Business Owner, tôi muốn cảnh báo ở 80%, 100% và trên 100% ngân sách, để dừng kịp thời | Given Actual 12.000.000 trên Budget 10.000.000, When tính, Then Variance +2.000.000 (+20%) và cảnh báo vượt; ngưỡng đổi được | BUD-S02, BUD-006 | P1 |
| US-10-04 | Là Finance Manager, tôi muốn Actual chỉ từ dữ liệu đã ghi nhận và cùng phạm vi, để Variance đúng | Given có giao dịch dự kiến, When tính Variance, Then dữ liệu dự kiến không vào Actual; Budget Branch B không so với Actual Branch A | BUD-003, BUD-005 | P1 |
| US-10-05 | Là Finance Manager, tôi muốn xử lý Budget = 0 không lỗi chia 0, để báo cáo ổn định | Given Budget = 0, When tính phần trăm, Then hiển thị trạng thái phù hợp | mục 14.7 | P1 |
| US-10-06 | Là Business Owner, tôi muốn dự báo dòng tiền từ phải thu, phải trả, chi phí định kỳ, thuế, trả nợ, để biết tiền sắp tới | Given Opening 50.000.000, phải thu 20.000.000, phải trả 15.000.000, chi định kỳ 5.000.000, When dự báo, Then Projected Cash 50.000.000; các khoản chưa chắc chắn gắn Forecast | BUD-S03 | P1 |
| US-10-07 | Là Business Owner, tôi muốn Forecast phân biệt Actual, Committed, Estimated và không trộn vào báo cáo lịch sử, để không nhầm số dự báo với tiền thật | Given Forecast, When xem, Then ba loại hiển thị riêng; sửa Forecast không đổi giao dịch nguồn | BUD-007 đến BUD-009 | P1 |
| US-10-08 | Là Finance Manager, tôi muốn đặt mục tiêu tài chính, để theo dõi kết quả | Given tạo FinancialTarget, When xem Dashboard, Then thấy tiến độ | PRD domain J | P1 |

## Epic 11: Audit Trail, Approval Workflow, Period Closing

Mục tiêu: dữ liệu tài chính truy vết được, kiểm soát duyệt và khóa kỳ.

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-11-01 | Là Finance Manager, tôi muốn mọi thay đổi số tiền, ngày, danh mục, tài khoản được ghi AuditLog, để truy vết | Given sửa giao dịch, When lưu, Then lưu người tạo, người cập nhật, thời điểm, giá trị trước và sau, lý do, nguồn thay đổi | BR-006, FIN-019 | P0 |
| US-11-02 | Là Accountant, tôi muốn giao dịch Posted không bị xóa cứng, để giữ lịch sử | Given giao dịch Posted, When muốn bỏ, Then chỉ có Reversal hoặc Adjustment tham chiếu bản gốc | BR-005, FIN-016 đến FIN-018 | P0 |
| US-11-03 | Là Finance Manager, tôi muốn đảo giao dịch đúng ảnh hưởng của bản gốc, để báo cáo đúng | Given Reversal, When tính báo cáo, Then ảnh hưởng của bản gốc bị đảo đúng; Adjustment chỉ ảnh hưởng phần điều chỉnh | CAL-004, CAL-005 | P0 |
| US-11-04 | Là Finance Manager, tôi muốn cấu hình workflow duyệt theo hạn mức và phạm vi, để kiểm soát chi | Given Approval Workflow, When tạo giao dịch vượt hạn mức, Then chuyển Pending Approval; không bắt buộc duyệt với giao dịch dưới hạn mức | mục 27 | P1 |
| US-11-05 | Là Finance Manager, tôi muốn trạng thái duyệt tách khỏi trạng thái thanh toán, để theo dõi đúng | Given Approved, When thanh toán một phần, Then Status Approved/Posted độc lập với Partially Paid | mục 4.3 | P0 |
| US-11-06 | Là Finance Manager, tôi muốn đóng kỳ qua các bước kiểm tra, để chốt số liệu | Given kỳ Open, When đóng, Then chuyển Closing, chạy kiểm tra (doanh thu, chi phí, khoản chưa phân loại, công nợ, số dư tiền, tồn kho và giá vốn, thuế, P&L, Cash Flow), xác nhận, chuyển Closed, lưu Report Snapshot | PER-S01, PRD 8.8 | P1 |
| US-11-07 | Là Accountant, tôi muốn không sửa trực tiếp giao dịch kỳ Closed, để số liệu đã chốt không đổi | Given kỳ Closed, When sửa giao dịch, Then bị chặn; cần quyền đặc biệt, tạo Adjustment hoặc mở lại kỳ, có AuditLog | PER-S02, PER-003 | P1 |
| US-11-08 | Là Finance Manager, tôi muốn mở lại kỳ có lý do và đóng lại sau điều chỉnh, để sửa đúng quy trình | Given mở lại kỳ, When nhập lý do, Then chỉ người có quyền mở; lưu thời gian, người thực hiện; sau điều chỉnh kỳ phải được đóng lại | PER-S03, PER-007 | P1 |
| US-11-09 | Là Finance Manager, tôi muốn báo cáo kỳ đã khóa tái tạo được và không đổi khi cấu hình đổi, để tin cậy | Given kỳ Closed, When đổi cấu hình hoặc công thức, Then báo cáo kỳ đó không đổi, tái tạo được từ dữ liệu và quy tắc tại thời điểm khóa | PER-006, PER-008, CAL-010 | P1 |
| US-11-10 | Là Accountant, tôi muốn hai người cùng sửa một giao dịch được xử lý nhất quán, để không mất dữ liệu | Given hai người sửa, When người thứ hai lưu, Then phát hiện xung đột phiên bản và yêu cầu xử lý | PRD 9.6 | P0 |

## Epic 12: Import/Export, Permissions, Mobile Web

| ID | User story | Acceptance criteria | Ref | Ưu tiên |
| --- | --- | --- | --- | --- |
| US-12-01 | Là Accountant, tôi muốn import doanh thu và chi phí từ Excel, để bỏ ghi chép thủ công | Given file Excel, When import, Then báo lỗi theo từng dòng, dòng hợp lệ nhập, dòng lỗi không làm sai báo cáo | PRD 11.5 | P1 |
| US-12-02 | Là Accountant, tôi muốn import danh mục và số dư ban đầu, để khởi tạo nhanh | Given file danh mục và số dư đầu kỳ, When import, Then tạo cấu hình và Opening Balance, không tạo Revenue | PRD 11.5, CASH-S03 | P1 |
| US-12-03 | Là Finance Manager, tôi muốn xuất báo cáo Excel và PDF, để chia sẻ | Given báo cáo, When xuất, Then đúng số liệu hiển thị; chỉ người có quyền Export Reports | PRD 7.12 | P1 |
| US-12-04 | Là Business Admin, tôi muốn gán vai trò và phạm vi Business, Branch, Department cho người dùng, để kiểm soát truy cập | Given gán Branch Manager cho A1, When đăng nhập, Then chỉ thấy dữ liệu A1 | FIN-008 | P1 |
| US-12-05 | Là Business Owner, tôi muốn dữ liệu Business của tôi tách biệt với Business khác, để bảo mật | Given hai Business, When người dùng Business A truy cập dữ liệu Business B, Then bị từ chối | PRD 11.4 | P0 |
| US-12-06 | Là Business Owner, tôi muốn xem Dashboard và thêm doanh thu, chi phí, thanh toán trên Mobile Web, để dùng khi di chuyển | Given màn hình điện thoại, When dùng, Then xem Dashboard, thêm doanh thu, thêm chi phí, ghi nhận thanh toán, theo dõi công nợ, xem báo cáo chính, nhận cảnh báo | PRD 11.6 | P0 |
| US-12-07 | Là Finance Manager, tôi muốn báo cáo chuyên sâu ưu tiên màn hình lớn, để đọc rõ | Given báo cáo chuyên sâu, When mở trên desktop, Then đầy đủ cột và drill-down | PRD 11.6 | P1 |
| US-12-08 | Là Accountant, tôi muốn lưu vết các thao tác nhạy cảm như xem hoặc xuất báo cáo, để kiểm soát | Given xuất báo cáo tài chính, When thực hiện, Then ghi log người, thời điểm | PRD 11.4 | P1 |

## Backlog tổng hợp

125 story: 67 P0, 58 P1. P0 đủ để MVP giải quyết bài toán cốt lõi; P1 mở rộng MVP.

| Epic | Chủ đề | Số story | P0 | P1 | Phụ thuộc |
| --- | --- | --- | --- | --- | --- |
| 1 | Configuration, Business Setup, Organization | 11 | 9 | 2 | Không (nền tảng) |
| 2 | Financial Accounts & Transfer | 9 | 8 | 1 | Epic 1 |
| 3 | Revenue & Adjustments | 12 | 11 | 1 | Epic 1, 2 |
| 4 | Expense, Cost Behavior | 12 | 6 | 6 | Epic 1, 2 |
| 5 | Payments, Receivables, Payables | 12 | 9 | 3 | Epic 2, 3, 4 |
| 6 | Inventory & COGS | 10 | 8 | 2 | Epic 3, 5 |
| 7 | Tax & Fee | 11 | 3 | 8 | Epic 3, 5 |
| 8 | Assets, Liabilities, Equity | 11 | 0 | 11 | Epic 2, 5 |
| 9 | Dashboard, P&L, Cash Flow, Reports | 11 | 6 | 5 | Epic 3 đến 6 |
| 10 | Budget & Forecast | 8 | 0 | 8 | Epic 3, 4, 5, 9 |
| 11 | Audit, Approval, Period Closing | 10 | 5 | 5 | Mọi epic (Audit song song từ đầu) |
| 12 | Import/Export, Permissions, Mobile Web | 8 | 2 | 6 | Epic 1, 9 |

### Gợi ý thứ tự triển khai

1. Epic 1 và Audit của Epic 11 (US-11-01 đến US-11-03) làm đầu tiên vì mọi epic dùng chung.
2. Epic 2, 3, 4, 5 tạo vòng Revenue và Expense, Payment, công nợ; xong chu trình này thì chạy được scenario REV và EXP.
3. Epic 6 và Fee (US-07-08 đến US-07-10) tiếp theo để có giá vốn và phí sàn.
4. Epic 9 P0 (Dashboard, P&L, Cash Flow) khi dữ liệu nguồn đã ổn định.
5. P1: Epic 7 Tax, 8, 10, Period Closing, Import.
