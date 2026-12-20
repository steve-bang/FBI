# Business Financial OS – SRS theo module

Dec 19, 2026 · @Steve

## 1. Giới thiệu

Tài liệu SRS đặc tả yêu cầu chức năng của Business Financial OS theo từng module, tổng hợp từ PRD v1.0, bổ sung Configuration-Driven & Hierarchical Inheritance và Business Rules & Financial Scenarios Specification v1.0.

### 1.1 Mục đích và phạm vi

- Hệ thống quản trị tài chính (Management Financial System) cho hộ kinh doanh, cửa hàng, doanh nghiệp siêu nhỏ, nhỏ và vừa tại Việt Nam; nền tảng Web và Mobile Web.
- Không phải POS, không thay thế hệ thống kho chuyên sâu, không phải phần mềm kế toán pháp định, không lập hay nộp tờ khai thuế.
- Mọi báo cáo là báo cáo quản trị. Việc dùng dữ liệu cho mục đích kế toán, thuế hoặc pháp lý cần được kiểm tra riêng.

### 1.2 Thuật ngữ

| Thuật ngữ | Định nghĩa |
| --- | --- |
| Economic Event | Sự kiện kinh tế phát sinh (bán hàng, phát sinh chi phí, mua tài sản, nhận vay). Quyết định doanh thu, chi phí, tài sản, công nợ, vốn thay đổi thế nào |
| Cash Transaction | Giao dịch làm thay đổi số dư tiền; không mặc định là doanh thu hay chi phí |
| Financial Obligation | Nghĩa vụ tài chính: Receivable, Payable, Tax Payable, Loan Payable, Other Liability |
| FinancialJournal | Sổ quản trị nội bộ, nguồn tổng hợp mọi báo cáo; không mặc định là sổ kế toán pháp định |
| Accrual View | Ghi nhận doanh thu, chi phí theo ngày phát sinh kinh tế |
| Cash View | Ghi nhận thu, chi theo ngày tiền thực tế biến động |
| Store/Branch | Cửa hàng hoặc chi nhánh thuộc một Business, cấp thấp nhất của cây cấu hình |
| Override | Giá trị cấu hình riêng ở cấp dưới, thay thế giá trị kế thừa |
| Posted | Trạng thái đã ghi nhận chính thức; không xóa cứng, chỉ đảo hoặc điều chỉnh |
| Reversal / Adjustment | Đảo toàn bộ ảnh hưởng của giao dịch gốc / chỉ điều chỉnh phần chênh lệch, đều tham chiếu giao dịch gốc |

### 1.3 Quy ước tài liệu

- Yêu cầu chức năng đánh số FR-\<module>-nn. Business rule giữ nguyên ID gốc (FIN, REV, EXP, PAY, AR, AP, INV, TAX, FEE, AST, LIA, EQU, BUD, PER, CAL, CFG).
- Ưu tiên P0 (bắt buộc cho MVP) và P1 (MVP mở rộng) theo mục 16.
- Giá trị ví dụ dùng VND, mang tính minh họa.

### 1.4 Tài liệu tham chiếu

- PRD Business Financial OS v1.0.
- Bổ sung Configuration-Driven & Hierarchical Inheritance.
- Business Rules & Financial Scenarios Specification v1.0.

## 2. Nguyên tắc thiết kế và Financial Integrity Rules

Hệ thống tuân thủ 16 nguyên tắc không thương lượng; các quy tắc bảo vệ tính đúng đắn tài chính nằm trong domain logic và Business không được tắt.

### 2.1 Nguyên tắc thiết kế

| # | Nguyên tắc | Yêu cầu cốt lõi |
| --- | --- | --- |
| 1 | Configuration First | Hạn chế hardcode giá trị và quy tắc có thể cấu hình |
| 2 | Hierarchical Inheritance | System → Business → Store/Branch |
| 3 | Financial Integrity | Quy tắc bảo vệ tính đúng đắn không bị vô hiệu hóa tùy tiện |
| 4 | Economic Event Separation | Tách sự kiện kinh tế khỏi biến động tiền |
| 5 | Profit vs Cash | Không đánh đồng lợi nhuận với dòng tiền |
| 6 | Revenue vs Collection | Thu công nợ không ghi doanh thu lần hai |
| 7 | Expense vs Payment | Thanh toán không ghi chi phí lần hai |
| 8 | Inventory vs COGS | Mua hàng tồn kho không phải giá vốn |
| 9 | Tax vs Fee | Hai domain độc lập |
| 10 | Asset vs Expense | Mua tài sản không mặc định là chi phí |
| 11 | Auditability | Mọi thay đổi tài chính có lịch sử |
| 12 | Versioning | Quy tắc ảnh hưởng dữ liệu tài chính có version |
| 13 | Traceability | Báo cáo truy xuất đến nguồn |
| 14 | Universal Core | Ngành nghề khác nhau bằng cấu hình, không bằng workflow riêng |
| 15 | Progressive Complexity | Doanh nghiệp nhỏ không bắt buộc dùng mọi module |
| 16 | Deterministic Calculation | Cùng dữ liệu, cấu hình, version cho cùng kết quả |

### 2.2 Ba loại cấu hình

| Loại | Ví dụ | Quyền thay đổi |
| --- | --- | --- |
| Reference Configuration | Danh mục, loại giao dịch, phương thức thanh toán, trạng thái | Thêm và tùy chỉnh trong phạm vi được cấp quyền |
| Business Policy Configuration | Quy tắc duyệt, ngưỡng cảnh báo, kỳ tài chính, cách phân loại, báo cáo | Override theo phạm vi được cấp quyền |
| Financial Integrity Rules | Quy tắc bảo vệ tính đúng đắn | Không cho Business vô hiệu hóa |

### 2.3 Financial Integrity Rules (P0)

- FR-INT-01: Thu công nợ không tạo doanh thu mới; thanh toán công nợ không tạo chi phí mới (REV-005, EXP-004).
- FR-INT-02: Internal Transfer không tạo doanh thu hoặc chi phí; phí chuyển khoản là Expense riêng (PAY-012, PAY-013).
- FR-INT-03: Vay vốn, trả nợ gốc, góp vốn, rút vốn không ảnh hưởng lợi nhuận hoạt động (FIN-S01, FIN-S02, FIN-S04, FIN-S05).
- FR-INT-04: Tổng PaymentAllocation không vượt Payment Amount (PAY-006).
- FR-INT-05: Thanh toán không vượt số dư khoản phải trả nếu không có nghiệp vụ tương ứng; phần thừa thành Unapplied Credit, không thành doanh thu (AR-S03).
- FR-INT-06: Giao dịch Posted không xóa cứng; sửa phải để lại lịch sử, đảo phải tham chiếu bản gốc (FIN-016 đến FIN-018).
- FR-INT-07: Một Financial Event không ghi trùng trong cùng một báo cáo; tổng chi tiết khớp tổng báo cáo (CAL-001 đến CAL-003).
- FR-INT-08: Khi hệ thống chưa quản lý đủ tài sản, nợ, vốn, báo cáo cân đối phải đánh dấu Partial Management View thay vì tuyên bố cân đối đầy đủ.

## 3. Module Configuration & Hierarchical Inheritance

Mọi giá trị, danh mục, quy tắc có thể cấu hình được quản lý tập trung theo cây System → Business → Store/Branch, có kế thừa, override có kiểm soát, version và lịch sử. Không lưu bản sao cấu hình riêng tại từng cửa hàng.

### 3.1 Nhóm cấu hình tối thiểu

| Nhóm | Giá trị cấu hình |
| --- | --- |
| Revenue | Revenue Categories, Revenue Types, Channels |
| Expense / Cost | Expense Categories, Expense Types, Cost Behavior, Cost Classification |
| Transaction / Account / Payment | Transaction Types, Statuses, Account Types, Payment Methods, Payment Rules, Allocation Policies |
| Financial / Calculation | Recognition Basis, Reporting Period, Formula Parameters, Rounding Rules |
| Tax / Fee | Tax Types, Tax Methods, Tax Periods, Fee Categories, Fee Treatment |
| Inventory / Budget | Costing Method, Stock Policies, Alert Thresholds, Budget Categories |
| Approval / Organization | Approval Workflow, Approval Limits, Branch, Department, Project Dimensions |
| Reporting / Notification / Industry | Report Templates, Grouping Rules, Reminder Rules, Alert Rules, Industry Templates |

### 3.2 Yêu cầu chức năng

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-CFG-01 | Mỗi cấu hình khai báo ConfigurationType: nhóm, loại (Reference, Business Policy, Financial Integrity), khả năng kế thừa, override, thêm, sửa, vô hiệu hóa, phạm vi áp dụng (CFG-001, CFG-009, CFG-011) | P0 |
| FR-CFG-02 | Lưu cấu hình theo ConfigurationKey, Value, ScopeType, ScopeId, ParentConfigurationId, IsOverridden, Version, EffectiveFrom, EffectiveTo, Status | P0 |
| FR-CFG-03 | Resolve cấu hình hiệu lực theo thứ tự: Store/Branch override, Business override, System default; Industry Template chỉ dùng khi khởi tạo | P0 |
| FR-CFG-04 | Cấp dưới chưa cấu hình thì kế thừa cấp trên; cấp trên cập nhật thì chỉ cấp dưới chưa override nhận giá trị mới, không ghi đè bản override (CFG-003, CFG-004, CFG-008) | P0 |
| FR-CFG-05 | Cấp dưới không được sửa trực tiếp cấu hình cấp trên (CFG-006) | P0 |
| FR-CFG-06 | Bỏ override thì quay về giá trị kế thừa hiện tại (CFG-007) | P0 |
| FR-CFG-07 | Cấu hình ảnh hưởng báo cáo tài chính bắt buộc có Version và EffectiveFrom; cấu hình có hiệu lực từ tương lai áp dụng theo ngày giao dịch (CFG-011) | P0 |
| FR-CFG-08 | Cấu hình mới không làm thay đổi ngược kết quả kỳ Closed (CFG-013) | P0 |
| FR-CFG-09 | Deprecated: chặn tạo giao dịch mới bằng giá trị đó sau thời điểm hiệu lực, dữ liệu lịch sử vẫn đọc được; cấu hình có tham chiếu giao dịch không xóa vật lý (CFG-014, CFG-015) | P0 |
| FR-CFG-10 | Cấu hình bắt buộc của hệ thống không xóa hoặc vô hiệu hóa tùy tiện; Financial Integrity Rules không cho Business tắt (CFG-010) | P0 |
| FR-CFG-11 | Mọi thay đổi cấu hình ghi AuditLog gồm người thực hiện, giá trị trước và sau (CFG-012) | P0 |
| FR-CFG-12 | Danh mục riêng của Business hoặc Store không xuất hiện ở Business hoặc Store khác | P0 |
| FR-CFG-13 | Industry Template cung cấp danh mục, quy tắc gợi ý ban đầu và cho phép chỉnh sửa; không tạo workflow riêng theo ngành (CFG-012 PRD) | P0 |
| FR-CFG-14 | Chính sách áp dụng khi System thêm cấu hình mới cho Business: Business có thể bật hoặc dùng theo quyền cấu hình | P1 |

### 3.3 Kịch bản thay đổi cấu hình

| Tình huống | Kết quả mong đợi |
| --- | --- |
| System thêm danh mục mới | Business chưa override nhận danh mục theo chính sách áp dụng |
| Business thêm danh mục | Các Store thuộc Business có thể kế thừa |
| Store override danh mục | Chỉ Store đó dùng cấu hình riêng |
| Business đổi tên danh mục | Store kế thừa nhận tên mới, Store đã override giữ riêng |
| System deprecated danh mục | Không tạo giao dịch mới bằng danh mục đó sau ngày hiệu lực |
| Danh mục đã dùng | Giữ tham chiếu lịch sử |
| Store bỏ override | Về giá trị kế thừa hiện tại |
| Cấu hình hiệu lực kỳ sau | Giao dịch trước ngày hiệu lực giữ cách xử lý cũ |

### 3.4 Giao diện quản lý cấu hình

- Mỗi mục hiển thị nguồn: System default, Business override, Custom category.
- Xem được cấu hình gốc cấp trên và cấu hình đang dùng; override và khôi phục kế thừa; xem lịch sử thay đổi.
- Nhận biết cấu hình không được phép thay đổi (cấu hình bắt buộc, Financial Integrity).

## 4. Module Business Setup, Organization và Phân quyền

Module thiết lập Business, cấu trúc tổ chức và phạm vi truy cập dữ liệu; là điều kiện đầu vào của mọi module nghiệp vụ.

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-ORG-01 | Tạo Business với tên, loại hình, ngành, tiền tệ, kỳ tài chính, hồ sơ thuế, dùng tồn kho hay không, dùng chi nhánh/phòng ban hay không, tùy chọn báo cáo; tiền tệ mặc định cấu hình ở cấp Business (FIN-009) | P0 |
| FR-ORG-02 | Chọn Industry Template (Retail, F&B, Service, Trading) để khởi tạo danh mục và quy tắc gợi ý; người dùng chỉnh sửa tự do | P0 |
| FR-ORG-03 | Mỗi Financial Event thuộc đúng một Business; không được thuộc nhiều Business (FIN-001, FIN-007) | P0 |
| FR-ORG-04 | Một Business có nhiều Store/Branch, Department, Project, Business Unit; các chiều này là tùy chọn, Business cấu hình trường bắt buộc | P0 (Branch), P1 (còn lại) |
| FR-ORG-05 | Mỗi Store có thể có Financial Accounts, Revenue và Expense riêng; Business Owner xem báo cáo từng Store và tổng hợp không cộng trùng (CFG-S01) | P1 |
| FR-ORG-06 | Store ngừng hoạt động: chặn giao dịch mới, giữ giao dịch lịch sử, công nợ và nghĩa vụ chưa hoàn tất vẫn quản lý, không xóa dữ liệu (CFG-S07) | P1 |
| FR-ORG-07 | Dữ liệu giữa các Business tách biệt hoàn toàn; người dùng chỉ thấy và thao tác dữ liệu thuộc phạm vi được cấp quyền (FIN-008) | P0 |
| FR-ORG-08 | Bảy vai trò: Business Owner, Business Admin, Finance Manager, Accountant/Bookkeeper, Department Manager, Branch Manager, Viewer | P1 |
| FR-ORG-09 | Phân quyền theo nhóm quyền (xem dữ liệu tài chính, tạo/sửa/duyệt doanh thu, tạo/duyệt chi phí, quản lý thanh toán, công nợ, tài khoản, thuế, ngân sách, xem và xuất báo cáo, quản lý người dùng, đóng và mở lại kỳ) và theo phạm vi Business, Branch, Department | P1 |
| FR-ORG-10 | Thu hồi quyền có hiệu lực cho phiên đang nhập dữ liệu: lần lưu tiếp theo bị từ chối và dữ liệu nháp không mất | P1 |
| FR-ORG-11 | Kiểm soát riêng quyền xem và xuất báo cáo tài chính; lưu vết các thao tác nhạy cảm | P1 |

## 5. Module Financial Accounts và Internal Transfer

Quản lý nơi chứa tiền và biến động tiền; số dư luôn phân biệt Book, Reconciled và Available.

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-ACC-01 | Quản lý tài khoản loại Cash, Bank, E-Wallet, Payment Gateway, Other; mỗi khoản thu hoặc chi gắn một FinancialAccount (BR-023, PAY-001) | P0 |
| FR-ACC-02 | Nhập số dư đầu kỳ và ngày bắt đầu quản lý; số dư đầu kỳ không tạo doanh thu (CASH-S03) | P0 |
| FR-ACC-03 | Account Balance = Opening + Posted Inflows − Posted Outflows; hiển thị riêng Book Balance, Reconciled Balance, Available Balance, không mặc định bằng nhau (mục 7.3) | P0 |
| FR-ACC-04 | Lịch sử biến động tài khoản truy được về giao dịch nguồn | P0 |
| FR-ACC-05 | Internal Transfer có tài khoản nguồn và đích cùng Business; giảm nguồn, tăng đích, không tạo Revenue hay Expense (PAY-010 đến PAY-012) | P0 |
| FR-ACC-06 | Phí chuyển khoản ghi thành Expense riêng; chuyển liên tài khoản khác tiền tệ phải có tỷ giá và xử lý chênh lệch theo cấu hình (PAY-013, PAY-014) | P0 / P1 |
| FR-ACC-07 | Chính sách Negative Balance cấu hình: cảnh báo và yêu cầu xác nhận hoặc cho theo dõi thấu chi; không âm thầm sửa số dư (CASH-S04) | P0 |
| FR-ACC-08 | Đối soát số dư theo kỳ; Payment đã đối soát không xóa nếu không có quy trình điều chỉnh (PAY-009) | P0 |
| FR-ACC-09 | Cảnh báo giao dịch nghi trùng theo ngày, số tiền, tài khoản, nguồn, mô tả; cho phép người dùng xác nhận hợp lệ (CASH-S05) | P0 |
| FR-ACC-10 | Giao dịch tiền chưa xác định nguồn ghi ở trạng thái chờ phân loại | P1 |

## 6. Module Revenue

Ghi nhận doanh thu theo ngày phát sinh kinh tế trong Accrual View, tách biệt khỏi tiền thu; hỗ trợ điều chỉnh, đặt cọc, nhiều kênh.

### 6.1 Yêu cầu chức năng

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-REV-01 | Tạo, sửa, xem Revenue gồm: ngày, khách hàng, danh mục, kênh, các dòng RevenueItem (tên, số lượng, đơn giá) hoặc tổng giá trị, Gross, giảm giá, điều chỉnh, xử lý thuế, Net, trạng thái thanh toán, hạn thanh toán, tài khoản, Branch/Department/Project | P0 |
| FR-REV-02 | Revenue bắt buộc có Revenue Category; Revenue Channel là chiều phân tích độc lập với Category (REV-006, REV-007) | P0 |
| FR-REV-03 | Ngày thu tiền không thay thế ngày ghi nhận doanh thu trong Accrual View (REV-001, REV-002) | P0 |
| FR-REV-04 | Doanh thu chưa thu tạo Receivable; thu tiền từ Receivable không tạo Revenue (REV-004, REV-005) | P0 |
| FR-REV-05 | Một Revenue có nhiều RevenueItem và được thanh toán nhiều lần | P0 |
| FR-REV-06 | Discount, Sales Return, Refund, Price Adjustment, Revenue Correction, Cancellation thể hiện riêng và tham chiếu Revenue gốc (REV-008, mục 5.4) | P0 |
| FR-REV-07 | Tiền đặt cọc hoặc ứng trước ghi thành nghĩa vụ Customer Advance, không phải doanh thu; chuyển sang Revenue khi giao hàng hoặc hoàn thành dịch vụ (REV-009, REV-S06) | P0 |
| FR-REV-08 | Phân biệt doanh thu hoạt động với doanh thu tài chính và thu nhập khác (REV-010) | P0 |
| FR-REV-09 | Phí sàn, phí thanh toán, hoa hồng ghi riêng, không tự giảm doanh thu gộp (BR-014) | P0 |
| FR-REV-10 | Thuế gián thu lưu riêng thành phần thuế; cách trình bày doanh thu quản trị theo cấu hình hồ sơ thuế | P1 |
| FR-REV-11 | Đính kèm chứng từ; import Revenue từ Excel | P0 / P1 |
| FR-REV-12 | Theo dõi doanh thu chưa thu tiền và doanh thu qua sàn chưa đối soát | P0 |

### 6.2 Công thức

```latex
Gross\ Revenue = \sum Quantity \times Unit\ Price
```

```latex
Net\ Revenue = Gross\ Revenue - Discounts - Sales\ Returns - Revenue\ Adjustments
```

### 6.3 Trạng thái

| Thuộc tính | Giá trị |
| --- | --- |
| Trạng thái nghiệp vụ | Draft, Pending Approval, Approved, Posted, Reversed, Cancelled |
| Trạng thái thanh toán (độc lập) | Unpaid, Partially Paid, Paid, Overpaid/Unapplied Credit, Not Applicable |

### 6.4 Ví dụ kiểm chứng

Bán 10.000.000, khách trả 6.000.000: Revenue 10.000.000, Cash 6.000.000, Receivable 4.000.000. Khi khách trả nốt 4.000.000, Revenue không đổi.

## 7. Module Expense & Cost Management

Ghi nhận chi phí theo thời điểm phát sinh nghĩa vụ kinh tế; phân loại theo hai chiều độc lập Expense Category và Cost Behavior.

### 7.1 Yêu cầu chức năng

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-EXP-01 | Tạo, sửa, xem Expense với ngày phát sinh, danh mục, Cost Behavior, nhà cung cấp, số tiền, phương thức thanh toán, chứng từ, Branch/Department/Project | P0 |
| FR-EXP-02 | Expense bắt buộc có Expense Category; Cost Behavior (Fixed, Variable, Semi-variable, One-time, Unclassified) cấu hình theo Business, không suy từ tên danh mục (EXP-005 đến EXP-007) | P0 |
| FR-EXP-03 | Ngày thanh toán không mặc định là ngày phát sinh chi phí; chưa thanh toán thì tạo Payable (EXP-001 đến EXP-003) | P0 |
| FR-EXP-04 | Thanh toán Payable không ghi Expense lần thứ hai (EXP-004) | P0 |
| FR-EXP-05 | Chi phí định kỳ: Schedule chỉ tạo nghĩa vụ dự kiến hoặc Draft, không tự thành chi phí thực tế; xác nhận được số khác dự kiến; tạm dừng, kết thúc; không tạo hai Expense trùng một kỳ (EXP-010 đến EXP-015) | P1 |
| FR-EXP-06 | Chi phí trả trước nhiều kỳ có lịch phân bổ theo thời gian; khoản trả ban đầu ghi Prepaid Asset (EXP-009, EXP-S07) | P1 |
| FR-EXP-07 | Phân bổ chi phí theo Percentage, Fixed Amount, Equal, Quantity-based, Revenue-based, Custom; tổng phân bổ khớp tổng chi phí; phần thiếu giữ lại và cảnh báo (mục 6.4) | P1 |
| FR-EXP-08 | Cho ghi chi phí không chứng từ nếu đủ quyền, đánh dấu Document Status = Missing, cảnh báo, lọc được; không kết luận khoản chi được chấp nhận khi quyết toán thuế | P0 |
| FR-EXP-09 | Hoàn chi phí ghi Expense Reversal hoặc Refund; xác định nguồn nghiệp vụ trước khi giảm Expense (AP-S03) | P1 |
| FR-EXP-10 | Khoản mua tài sản không mặc định ghi toàn bộ vào chi phí kỳ (BR-020, AST-001) | P0 |
| FR-EXP-11 | Trạng thái nghiệp vụ: Draft, Pending Approval, Approved, Posted, Reversed, Cancelled; trạng thái thanh toán độc lập: Unpaid, Partially Paid, Paid, Overdue (suy từ Due Date) | P0 |
| FR-EXP-12 | Import chi phí từ Excel với báo cáo lỗi từng dòng | P1 |

### 7.2 Hai chiều phân loại

| Chiều | Giá trị |
| --- | --- |
| Expense Category | Cost of Goods Sold, Personnel, Rent, Utilities, Marketing, Logistics, Administration, Technology, Financial Expense, Tax Expense, Maintenance, Depreciation, Other |
| Cost Behavior | Fixed, Variable, Semi-variable, One-time / Irregular, Unclassified |

Ví dụ: tiền thuê mặt bằng là Rent + Fixed; hoa hồng bán hàng là Marketing hoặc Selling + Variable; điện nước là Utilities + Semi-variable. Một danh mục có thể chứa nhiều Cost Behavior tùy giao dịch.

### 7.3 Cost Management (phân tích)

- Thiết lập Cost Categories và Cost Behavior theo cấu hình.
- Phân tích Fixed, Variable, Semi-variable; tỷ trọng chi phí; chi phí trên doanh thu; biến động chi phí.
- Phân bổ chi phí theo bộ phận, chi nhánh, dự án.

```latex
Fixed\ Cost\ Ratio = \frac{Fixed\ Costs}{Net\ Revenue} \times 100\%
```

```latex
Variable\ Cost\ Ratio = \frac{Variable\ Costs}{Net\ Revenue} \times 100\%
```

## 8. Module Payments, Receivables, Payables

Payment ghi biến động tiền thực tế, phân bổ vào Receivable hoặc Payable; Receivable và Payable theo dõi toàn vòng đời công nợ.

### 8.1 Payment

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-PAY-01 | Payment thuộc một Financial Account, có Payment Date, Amount, Method; liên kết Revenue, Expense, Receivable hoặc Payable (PAY-001 đến PAY-003) | P0 |
| FR-PAY-02 | Một Payment phân bổ cho nhiều khoản; một khoản nhận nhiều Payment; tổng Allocation không vượt Payment Amount; phần chưa phân bổ hiển thị rõ (PAY-004 đến PAY-007) | P0 |
| FR-PAY-03 | Hủy Payment đảo biến động tài khoản và xử lý lại Allocation liên quan; Payment đã đối soát không xóa nếu không có quy trình điều chỉnh (PAY-008, PAY-009) | P0 |
| FR-PAY-04 | Phần thanh toán vượt khoản nợ ghi Unapplied Credit hoặc nghiệp vụ khác xác định, không thành doanh thu | P0 |

### 8.2 Receivable

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-AR-01 | Receivable phát sinh từ doanh thu hoặc nghiệp vụ tạo quyền thu tiền; một Revenue tạo một hoặc nhiều Receivable theo điều khoản (AR-001, AR-002) | P0 |
| FR-AR-02 | Thu một phần, nhiều lần; Collection phân bổ vào Receivable và không tạo doanh thu mới (AR-003 đến AR-006) | P0 |
| FR-AR-03 | Due Date theo PaymentTerm; Aging mặc định Not Due, 1–30, 31–60, 61–90, trên 90 ngày, khoảng ngày cấu hình được (AR-008, AR-009) | P0 |
| FR-AR-04 | Điều chỉnh hoặc xóa nợ qua nghiệp vụ riêng có phê duyệt (AR-007) | P1 |
| FR-AR-05 | Customer Overview tổng hợp mọi khoản phải thu; nhắc hạn thanh toán | P0 / P1 |

### 8.3 Payable

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-AP-01 | Payable phát sinh từ Expense hoặc nghiệp vụ tạo nghĩa vụ trả; một Expense tạo một hoặc nhiều Payable (AP-001, AP-002) | P0 |
| FR-AP-02 | Trả một phần, nhiều lần; thanh toán Payable không ghi Expense mới (AP-003, AP-004) | P0 |
| FR-AP-03 | Due Date, Aging, ngày quá hạn, kế hoạch thanh toán (AP-006) | P0 |
| FR-AP-04 | Điều chỉnh Payable theo quy trình (AP-005) | P1 |

### 8.4 Công thức và trạng thái

```latex
Outstanding\ Receivable = Original\ Receivable - Allocated\ Collections - Valid\ Adjustments
```

```latex
Outstanding\ Payable = Original\ Payable - Allocated\ Payments - Valid\ Adjustments
```

Trạng thái Receivable và Payable: Open, Partially Settled, Settled, Disputed, Written Off, Cancelled. Overdue suy từ Due Date và ngày hệ thống, không lưu cứng.

Trạng thái Payment: Unpaid, Partially Paid, Paid, Unapplied, Reversed.

## 9. Module Inventory & COGS

MVP chỉ hỗ trợ giá vốn đơn giản và số lượng tồn cơ bản; không thay thế hệ thống kho chuyên sâu.

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-INV-01 | Danh mục sản phẩm: SKU, tên, đơn vị tính, giá nhập, giá vốn cấu hình được | P0 |
| FR-INV-02 | Ghi nhận nhập kho và xuất kho; nhập kho tạo biến động tồn kho và không tự ghi COGS (INV-001, INV-003) | P0 |
| FR-INV-03 | COGS ghi khi hàng được bán hoặc dịch vụ được cung cấp, theo phương pháp đã chọn (INV-002, INV-007) | P0 |
| FR-INV-04 | Manual COGS khi không dùng tồn kho, đánh dấu phương pháp ước tính; không vừa ghi thủ công vừa tự ghi giá vốn cho cùng lượng hàng (BR-035, INV-010) | P0 |
| FR-INV-05 | Hàng trả lại có chính sách xử lý số lượng và giá vốn: Revenue Adjustment, Inventory Movement, COGS Reversal; hàng hỏng ghi riêng (INV-004, BR-033) | P0 |
| FR-INV-06 | Điều chỉnh tồn kho bắt buộc lý do; hàng hư hỏng và thất thoát là loại nghiệp vụ riêng (INV-005, INV-009, BR-034) | P0 |
| FR-INV-07 | Chính sách tồn kho âm cấu hình được (Disabled: chặn hoặc yêu cầu xử lý; Enabled: ghi theo chính sách và cảnh báo); không tự dùng giá vốn 0 (INV-006, INV-S03) | P0 |
| FR-INV-08 | Cảnh báo khi giá vốn bằng 0 (INV-008) | P0 |
| FR-INV-09 | Điều chỉnh giá nhập không sửa lịch sử giao dịch nhập kho; ảnh hưởng COGS hàng đã bán xử lý rõ (INV-S06) | P1 |
| FR-INV-10 | Xử lý đổi đơn vị tính và nhiều lần nhập với giá khác nhau theo Costing Method cấu hình | P1 |

### Ngoài phạm vi MVP

Kho nhiều vị trí chuyên sâu, Serial/Batch, quy trình mua hàng phức tạp, quản lý sản xuất, định giá tồn kho nâng cao. FIFO và Weighted Average triển khai ở giai đoạn sau.

```latex
COGS = Quantity\ Sold \times Unit\ Cost
```

## 10. Module Tax & Fee Management

Thuế và phí là hai domain độc lập. Tax tracking chỉ quản lý thông tin và nghĩa vụ thuế, không tự nhận là hệ thống kê khai thuế pháp định.

### 10.1 Tax Tracking

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-TAX-01 | Hồ sơ thuế gắn Business: loại hình, phương pháp tính thuế được cấu hình (TAX-001) | P1 |
| FR-TAX-02 | Loại thuế, Tax Rule có Effective From, Effective To và version; đổi rule không viết lại kỳ lịch sử (TAX-002, TAX-006) | P1 |
| FR-TAX-03 | Tax Obligation với trạng thái Estimated, Confirmed, Partially Paid, Paid, Adjusted; hiển thị riêng Estimated, Confirmed, Paid, Outstanding (TAX-003, TAX-007) | P1 |
| FR-TAX-04 | Thanh toán thuế (một phần, nhiều lần) giảm Outstanding và Cash, không tạo thêm Tax Expense nếu nghĩa vụ đã ghi nhận (TAX-004) | P1 |
| FR-TAX-05 | Không mặc định mọi khoản thuế là chi phí; thuế gián thu có thể là nghĩa vụ phải trả tùy phương pháp (BR-037, TAX-005) | P1 |
| FR-TAX-06 | Điều chỉnh nghĩa vụ thuế cần lý do và AuditLog; hỗ trợ hoàn thuế, khoản thuế không phải chi phí, thiếu chứng từ đối chiếu (TAX-008) | P1 |
| FR-TAX-07 | Lịch nghĩa vụ, ngày đến hạn, lịch sử thanh toán, tài liệu liên quan; đưa vào Forecast khi được chọn | P1 |
| FR-TAX-08 | Hiển thị tuyên bố: Tax Tracking không đồng nghĩa với xác nhận hồ sơ kê khai đúng quy định (TAX-009, BR-041) | P1 |

### 10.2 Fee Tracking

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-FEE-01 | Fee Categories: Marketplace Fee, Payment Processing Fee, Bank Fee, Delivery Fee, Commission, Service Fee, Penalty, Other Fee; cấu hình theo cấp | P0 |
| FR-FEE-02 | Fee ghi theo nghiệp vụ nguồn, phân loại riêng với Revenue; không làm mất khả năng truy xuất Gross Revenue (FEE-001, FEE-002, FEE-004) | P0 |
| FR-FEE-03 | Fee có thể khấu trừ trực tiếp vào khoản thanh toán từ đối tác; Fee Expense ghi theo ngày phát sinh, Cash giảm khi tiền thực tế bị trừ (FEE-003, FEE-S02) | P0 |
| FR-FEE-04 | Đối soát doanh thu, phí, tiền thực nhận theo kỳ thanh toán; không ghi Fee hai lần (FEE-005) | P0 |

Ví dụ: bán 1.000.000, phí sàn 50.000, phí thanh toán 10.000: Gross Revenue 1.000.000, hai khoản phí ghi riêng, tiền thực nhận 940.000.

## 11. Module Assets, Liabilities & Equity

MVP theo dõi số dư và biến động cơ bản; chưa triển khai toàn bộ nghiệp vụ kế toán tài sản.

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-AST-01 | Asset có Acquisition Date, Acquisition Cost, Useful Life, Depreciation Method; mua tài sản ghi Asset, không mặc định ghi Expense toàn bộ (AST-001 đến AST-003) | P1 |
| FR-AST-02 | Khấu hao quản trị đường thẳng theo kỳ, gắn nhãn Management Depreciation, không tự nhận là khấu hao thuế hoặc pháp định (AST-004, FIN-S07) | P1 |
| FR-AST-03 | Thanh lý tài sản ghi tiền thu, giá trị còn lại, lãi/lỗ quản trị nếu được hỗ trợ (AST-005) | P1 |
| FR-LIA-01 | Loan Receipt tăng Cash và Loan Liability; trả gốc giảm Cash và Loan Liability; lãi vay là chi phí tài chính ghi riêng (LIA-001 đến LIA-003) | P1 |
| FR-LIA-02 | Lịch trả nợ (LoanSchedule); Payroll Payable, Tax Payable, Supplier Payable không ghi trùng (LIA-004) | P1 |
| FR-EQU-01 | Owner Contribution không là Revenue; Owner Withdrawal không là Operating Expense (EQU-001, EQU-002) | P1 |
| FR-EQU-02 | Retained Profit tổng hợp từ kết quả kinh doanh theo quy tắc quản trị (EQU-003) | P1 |
| FR-ALO-01 | Báo cáo tổng quan Assets: Cash, Bank Balance, Receivables, Inventory, Equipment, Machinery, Vehicles, Other; Liabilities: Payables, Loans, Payroll Payables, Tax Payables, Other; Equity: Contribution, Withdrawal, Retained Profit, Adjustments | P1 |
| FR-ALO-02 | Kiểm tra Assets = Liabilities + Equity khi đủ dữ liệu; thiếu nhóm thì đánh dấu Partial Management View | P1 |

Ví dụ khấu hao: nguyên giá 60.000.000, 60 tháng, giá trị còn lại 0: khấu hao 1.000.000 mỗi tháng.

## 12. Module Budget & Forecast

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-BUD-01 | Lập ngân sách tháng, quý, năm, theo Revenue, Expense, danh mục, Branch, Department, Project (BUD-001, BUD-002) | P1 |
| FR-BUD-02 | Actual lấy từ dữ liệu đã ghi nhận, không từ dữ liệu dự kiến; Variance tính từ Actual và Budget cùng phạm vi; Budget không cộng vào P&L (BUD-003 đến BUD-005) | P1 |
| FR-BUD-03 | Ngưỡng cảnh báo mặc định 80%, 100%, trên 100%; tùy chỉnh theo cấu hình (BUD-006) | P1 |
| FR-BUD-04 | Budget = 0: không chia thông thường, hiển thị trạng thái phù hợp | P1 |
| FR-BUD-05 | Forecast phân biệt Actual, Committed, Estimated; không trộn với báo cáo lịch sử; đổi Forecast không sửa giao dịch nguồn (BUD-007 đến BUD-009) | P1 |
| FR-BUD-06 | Cash Forecast xét phải thu dự kiến, phải trả, chi phí định kỳ, thuế, lịch trả nợ, kế hoạch đầu tư, dự báo doanh thu | P1 |
| FR-BUD-07 | Mục tiêu tài chính (FinancialTarget) và so sánh thực tế với kế hoạch | P1 |

```latex
Budget\ Variance = Actual - Budget
```

```latex
Variance\ \% = \frac{Actual - Budget}{Budget} \times 100\%
```

```latex
Projected\ Cash = Opening\ Cash + Expected\ Inflows - Expected\ Outflows
```

Với chi phí, chênh lệch dương là vượt ngân sách; với doanh thu, chênh lệch dương là tốt hơn kế hoạch. Ví dụ: Budget 10.000.000, Actual 12.000.000 cho Variance +2.000.000 (+20%) và cảnh báo vượt ngân sách.

## 13. Module Period Closing, Audit Log và Workflow duyệt

### 13.1 Workflow Financial Event chung

1. Create Draft.
2. Validate Input.
3. Submit for Approval (nếu cần).
4. Approve.
5. Post Financial Event.
6. Tạo Receivable, Payable, Inventory, Asset liên quan.
7. Record Payment.
8. Allocate Payment.
9. Update Financial Records.
10. Refresh Reports.
11. Audit.

Không phải nghiệp vụ nào cũng cần Approval; workflow cấu hình theo Business và quyền hạn, có Approval Limits.

### 13.2 Yêu cầu chức năng

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-AUD-01 | Mọi thay đổi số tiền, ngày phát sinh, danh mục, tài khoản và cấu hình ghi AuditLog: người tạo, người cập nhật, thời gian, giá trị trước và sau, lý do, nguồn thay đổi (BR-006, FIN-019) | P0 |
| FR-AUD-02 | Giao dịch Posted không xóa cứng; sửa để lại lịch sử; đảo tham chiếu bản gốc; không sửa dữ liệu nguồn qua chức năng sửa báo cáo (FIN-016 đến FIN-020) | P0 |
| FR-AUD-03 | Chống xung đột khi hai người cùng sửa một giao dịch (RowVersion) | P0 |
| FR-AUD-04 | Cảnh báo giao dịch trùng; quy tắc nhất quán khi Payment bị hủy sau phân bổ và khi giao dịch nguồn bị đảo | P0 |
| FR-WFL-01 | Approval Workflow cấu hình điều kiện và hạn mức duyệt theo Business, Branch; Draft, Pending Approval, Approved, Posted, Reversed, Cancelled | P1 |
| FR-PER-01 | Kỳ có trạng thái Open, Closing, Closed; thao tác đóng kỳ qua các bước kiểm tra, xác nhận, lưu Report Snapshot (PER-002, PER-S01) | P1 |
| FR-PER-02 | Kiểm tra trước khi đóng: doanh thu, chi phí, khoản chưa phân loại, công nợ phải thu và phải trả, số dư tiền và ngân hàng, tồn kho và giá vốn, nghĩa vụ thuế, P&L, Cash Flow, điều chỉnh | P1 |
| FR-PER-03 | Kỳ Closed không sửa trực tiếp; điều chỉnh cần quyền, ngày điều chỉnh, lý do, người thực hiện, tham chiếu giao dịch gốc (PER-003 đến PER-005) | P1 |
| FR-PER-04 | Mở lại kỳ chỉ người có quyền, bắt buộc lý do, ghi AuditLog; sau điều chỉnh phải đóng lại (PER-007) | P1 |
| FR-PER-05 | Báo cáo kỳ Closed tái tạo được; cấu hình, công thức, Tax Rule mới không tự viết lại kỳ Closed (PER-006, PER-008, CAL-010) | P1 |

## 14. Module Dashboard, Reports & Analytics

### 14.1 Dashboard

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-DSH-01 | Hiển thị Total Revenue, Net Revenue, Total Expenses, Gross Profit, Operating Profit, Net Profit, Cash Balance, Receivables, Payables, Tax Obligations, Budget Status, Financial Alerts | P0 |
| FR-DSH-02 | Bộ lọc: Date Range, Branch, Department, Project, Revenue Channel, Business Unit | P0 |
| FR-DSH-03 | Drill-down đến báo cáo và giao dịch nguồn | P0 |

### 14.2 Báo cáo

| ID | Báo cáo | Ưu tiên |
| --- | --- | --- |
| FR-RPT-01 | Profit & Loss Statement (quản trị) | P0 |
| FR-RPT-02 | Cash Flow Statement (Operating, Investing, Financing) | P0 |
| FR-RPT-03 | Revenue Report, Expense Report, Cost Structure Report, Gross Profit Report | P0 / P1 |
| FR-RPT-04 | Contribution Margin Report, Break-even Analysis | P1 |
| FR-RPT-05 | Receivables Report, Payables Report (có Aging) | P0 |
| FR-RPT-06 | Tax Obligations Report, Asset & Liability Overview, Budget vs Actual, Financial Performance Report | P1 |
| FR-RPT-07 | Mọi báo cáo hỗ trợ lọc, drill-down, so sánh theo kỳ, xuất Excel và PDF | P0 / P1 |
| FR-RPT-08 | Mapping dòng báo cáo qua Report Configuration, không hardcode tên danh mục vào công thức (mục 14.1 BR) | P0 |
| FR-RPT-09 | Truy xuất mọi con số: Report → Financial Journal → Source Transaction → Supporting Document (BR-008, FIN-021) | P0 |
| FR-RPT-10 | Hỗ trợ Accrual View và Cash View trên cùng dữ liệu nguồn, không cộng trùng | P1 |

### 14.3 Phân tích

Revenue Growth, Profit Margin, Expense Growth, Cost-to-Revenue Ratio, Fixed Cost Burden, Contribution Margin, Break-even, Cash Runway, Receivables Aging, Payables Aging, Budget Variance, Profitability by Channel, Branch, Project (P1). Cảnh báo dựa trên quy tắc kiểm chứng được, AI chỉ giải thích, phát hiện bất thường và đề xuất; số liệu tài chính do Financial Calculation Engine tính.

### 14.4 Công thức P&L

```latex
Gross\ Profit = Net\ Revenue - COGS
```

```latex
Gross\ Profit\ Margin = \frac{Gross\ Profit}{Net\ Revenue} \times 100\%
```

```latex
Contribution\ Margin = Net\ Revenue - Variable\ Costs
```

```latex
Operating\ Profit = Gross\ Profit - Operating\ Expenses
```

```latex
Profit\ Before\ Tax = Operating\ Profit + Financial\ Income - Financial\ Expenses + Other\ Income - Other\ Expenses
```

```latex
Net\ Profit = Profit\ Before\ Tax - Income\ Tax\ Expense
```

```latex
Break\text{-}even\ Revenue = \frac{Fixed\ Costs}{Contribution\ Margin\ Ratio}
```

Break-even chỉ tính khi Contribution Margin Ratio lớn hơn 0; bằng 0 hoặc âm thì thông báo chưa có điểm hòa vốn khả thi. Net Revenue bằng 0 thì các tỷ suất hiển thị N/A.

### 14.5 Dòng tiền và công thức khác

```latex
Net\ Cash\ Flow = Cash\ Inflows - Cash\ Outflows
```

```latex
Ending\ Cash = Opening\ Cash + Net\ Cash\ Flow
```

Net Profit là lợi nhuận quản trị sau thuế ước tính hoặc đã ghi nhận theo cấu hình, không phải lợi nhuận chịu thuế hay kết quả kê khai pháp định.

### 14.6 Tính nhất quán

- Một giao dịch chỉ tính vào một nhóm báo cáo theo mapping hiệu lực (CAL-001, CAL-002).
- Tổng chi tiết khớp tổng báo cáo (CAL-003); Reversal đảo đúng ảnh hưởng (CAL-004).
- Công thức có version; cùng dữ liệu, cấu hình, kỳ cho cùng kết quả (CAL-007, CAL-008).
- Không cho chỉnh dữ liệu nguồn qua báo cáo; không làm tròn tùy tiện, quy tắc làm tròn cấu hình.

## 15. Import/Export, Mobile Web, Yêu cầu phi chức năng

### 15.1 Import và Export

| ID | Yêu cầu | Ưu tiên |
| --- | --- | --- |
| FR-IMP-01 | Import Revenue, Expense, danh mục, số dư ban đầu từ Excel | P1 |
| FR-IMP-02 | Báo cáo lỗi import theo từng dòng; dòng lỗi không làm sai báo cáo; dòng hợp lệ vẫn nhập | P1 |
| FR-IMP-03 | Export báo cáo Excel và PDF, kiểm soát quyền xuất | P1 |

### 15.2 Mobile Web

Mobile Web hỗ trợ: xem Dashboard, thêm doanh thu, thêm chi phí, ghi nhận thanh toán, theo dõi công nợ, xem báo cáo chính, nhận cảnh báo (P0). Báo cáo chuyên sâu ưu tiên màn hình lớn.

### 15.3 Yêu cầu phi chức năng

| Nhóm | Yêu cầu |
| --- | --- |
| Accuracy | Không làm tròn tùy tiện; quy tắc làm tròn cấu hình và nhất quán; tổng báo cáo khớp tổng giao dịch nguồn; phân biệt số thực tế, ước tính, dự báo |
| Traceability | Mọi con số truy xuất được: Report → Financial Journal → Source Transaction → Supporting Document |
| Auditability | Lưu người tạo, người cập nhật, thời gian tạo, cập nhật, giá trị trước và sau, lý do, nguồn thay đổi |
| Security | Dữ liệu tách giữa các Business; không truy cập ngoài phạm vi quyền; kiểm soát quyền xem và xuất báo cáo; lưu vết thao tác nhạy cảm |
| Determinism | Cùng dữ liệu, cấu hình, version quy tắc cho cùng kết quả |
| Configurability | Giá trị cấu hình được không hardcode; mọi loại cấu hình có định nghĩa kế thừa, override, phạm vi |
| Progressive complexity | Doanh nghiệp nhỏ không bắt buộc dùng mọi module; trường bắt buộc cấu hình được |
| Data integrity | Quy tắc nhất quán cho trùng giao dịch, sửa sau khi tạo báo cáo, thu hồi quyền khi nhập, hai người cùng sửa, Payment hủy sau phân bổ, giao dịch nguồn bị đảo |

Chỉ tiêu hiệu năng, khả năng chịu tải, thời gian phản hồi và retention chưa được nêu trong tài liệu nguồn; cần bổ sung khi chốt kiến trúc triển khai.

## 16. Phạm vi MVP, ngoài phạm vi, tiêu chí nghiệm thu

MVP phải giải quyết một bài toán hoàn chỉnh: nhập doanh thu, chi phí, tiền thực tế, công nợ và nghĩa vụ để biết doanh thu, chi phí, lợi nhuận, dòng tiền và tình hình tài chính trong một kỳ.

### 16.1 Module MVP

| Module | Phạm vi MVP | Ưu tiên |
| --- | --- | --- |
| Business Setup | Hồ sơ doanh nghiệp, tiền tệ, kỳ tài chính | P0 |
| Hierarchical Configuration | Kế thừa System → Business → Store/Branch | P0 |
| Organization | Chi nhánh, phòng ban cơ bản | P1 |
| Financial Accounts | Tiền mặt, ngân hàng, ví | P0 |
| Revenue | Tạo và quản lý doanh thu, điều chỉnh | P0 |
| Expense và Cost Management | Chi phí, danh mục, tính chất chi phí | P0 |
| Payments, Receivables, Payables | Thu, chi, thanh toán một phần, công nợ | P0 |
| COGS | Giá vốn thủ công và cơ bản | P0 |
| Fee Management | Phí sàn, phí thanh toán, phí ngân hàng | P0 |
| Dashboard, P&L, Cash Flow | Tổng quan, kết quả kinh doanh quản trị, dòng tiền | P0 |
| Audit Log, Financial Event Workflow | Lịch sử thay đổi, vòng đời giao dịch | P0 |
| Tax Tracking | Nghĩa vụ thuế và lịch thanh toán | P1 |
| Assets & Liabilities | Tài sản, khoản vay, vốn cơ bản | P1 |
| Budget và Forecast cơ bản | Ngân sách, dự báo | P1 |
| Financial Analytics | Phân tích doanh thu, chi phí, lợi nhuận | P1 |
| Recurring Expenses, Approval Workflow | Chi phí định kỳ, duyệt | P1 |
| Import/Export | Excel cơ bản | P1 |
| Period Closing | Khóa kỳ quản trị | P1 |
| User Permissions | Vai trò và phân quyền cơ bản | P1 |

### 16.2 Ngoài phạm vi MVP

- Kế toán kép đầy đủ theo chuẩn pháp định.
- Tự động lập và nộp tờ khai thuế; tích hợp nộp thuế điện tử; tích hợp hóa đơn điện tử đầy đủ.
- Tự động đồng bộ ngân hàng; tích hợp tự động mọi sàn thương mại điện tử.
- Quản lý kho chuyên sâu; quản lý sản xuất; payroll chuyên sâu.
- Multi-currency accounting nâng cao; Consolidated Financial Statements.
- Dự báo AI nâng cao; tự động đề xuất tối ưu thuế; quản lý tài sản cố định đầy đủ theo chuẩn kế toán.

### 16.3 Tiêu chí nghiệm thu MVP

MVP đạt khi:

1. Tạo được Business và cấu hình thông tin tài chính, gồm cấu hình kế thừa và override theo cấp, có version và lịch sử.
2. Tạo được doanh thu và chi phí; ghi nhận được khoản thu, chi thực tế.
3. Hỗ trợ thanh toán một phần và nhiều lần; phân biệt doanh thu với tiền thu, chi phí với tiền chi.
4. Tính được giá vốn, lợi nhuận gộp, lợi nhuận hoạt động và lợi nhuận ròng quản trị theo cấu hình.
5. Hiển thị được dòng tiền và quản lý được công nợ.
6. Không ghi trùng doanh thu hoặc chi phí khi thanh toán công nợ.
7. Xử lý đúng chuyển khoản nội bộ, vay vốn, trả nợ, góp vốn.
8. Truy xuất được giao dịch nguồn từ báo cáo; lưu lịch sử thay đổi dữ liệu tài chính.
9. Xuất được báo cáo cơ bản.
10. Business quản lý được nhiều Store/Branch; cấu hình ngành nghề không cần workflow riêng.

### 16.4 Lộ trình

| Giai đoạn | Nội dung |
| --- | --- |
| Phase 1: Financial Foundation | Revenue, Expense, Accounts, Payments, Receivables, Payables, P&L, Cash Flow, Basic COGS, Audit |
| Phase 2: Financial Control | Budget, Tax Tracking, Assets & Liabilities, Period Closing, Advanced Cost Management, Multi-branch, Financial Forecast |
| Phase 3: Business Intelligence | Channel, Product, Branch Profitability, Cash Forecast, Business Health Score, Financial Alerts, AI Financial Assistant |
| Phase 4: Financial Ecosystem | Tích hợp ngân hàng, hóa đơn điện tử, sàn, cổng thanh toán, phần mềm kế toán; Advanced Inventory, Multi-currency, Consolidated Reporting |

## Phụ lục A. Đối chiếu Business Rules mục 34–35

### A.1 Mục 34 (Non-negotiable Principles)

16 nguyên tắc ở mục 34 của tài liệu Business Rules đã có đủ tại mục 2.1 của SRS này (đối chiếu từng mục, thứ tự giống nhau). Không cần bổ sung thêm yêu cầu.

### A.2 Mục 35 (Definition of Done – Business Foundation)

| # | Điều kiện hoàn thiện (Business Rules mục 35) | Nơi kiểm chứng |
| --- | --- | --- |
| 1 | Các domain có ranh giới rõ ràng | SRS mục 3–15 (mỗi module một mục); `docs/02` |
| 2 | Các Entity có quan hệ và trách nhiệm rõ ràng | `docs/02` (Data Model, Data Dictionary) |
| 3 | Mọi Financial Event có vòng đời xác định | Mục lifecycle/trạng thái trong SRS mục 6–8, 13; `docs/02` |
| 4 | Các loại giao dịch có ảnh hưởng tài chính được đặc tả | Business Rules mục 5–21; SRS mục 6–11 |
| 5 | Công thức tài chính có ví dụ kiểm chứng | Business Rules mục 27–28 (CAL); `docs/04` mục 2, bộ số liệu P&L |
| 6 | Tình huống công nợ và thanh toán được kiểm thử | TC-AR, TC-AP, TC-CASH |
| 7 | Quy tắc cấu hình và kế thừa được kiểm thử | TC-CFG |
| 8 | Đảo giao dịch và điều chỉnh được kiểm thử | TC-REV, TC-EXP, TC-INVT |
| 9 | Báo cáo đối chiếu được với dữ liệu nguồn | TC-RPT-02, TC-INVT-13, TC-INVT-16 |
| 10 | Ngoại lệ tài chính quan trọng có phương án xử lý | Scenario `*-Snn` và các TC tương ứng |
| 11 | Không còn nghiệp vụ quan trọng chỉ mô tả bằng giả định ngầm | Chưa kiểm chứng được tự động. Cần chuyên gia kế toán rà soát (xem `docs/07` mục 9) |

Product Promise: *"Understand your business. Control your money. Know your profit."*

Cột "Nơi kiểm chứng" là ánh xạ của người soạn; chưa được chuyên gia nghiệp vụ xác nhận.
