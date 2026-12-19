# Business Financial OS – Data Model & Data Dictionary

Dec 19, 2026 · @Steve

## 1. Nguyên tắc thiết kế dữ liệu và quy ước chung

Mô hình dữ liệu tách sự kiện kinh tế (Revenue, Expense) khỏi biến động tiền (FinancialTransaction, Payment); mọi báo cáo tổng hợp từ FinancialJournal và truy ngược được về giao dịch nguồn.

### 1.1 Nguyên tắc

- Multi-tenant: mọi bảng nghiệp vụ có `BusinessId`; dữ liệu giữa các Business tách biệt hoàn toàn.
- Không xóa cứng bản ghi Posted; dùng Reversal hoặc Adjustment tham chiếu bản gốc.
- Tiền lưu dạng decimal cố định, không dùng số thực; không làm tròn bước trung gian, quy tắc làm tròn lấy từ cấu hình.
- Trạng thái nghiệp vụ và trạng thái thanh toán là hai cột độc lập.
- Cấu hình, danh mục và công thức có version, EffectiveFrom, EffectiveTo; bản ghi đã được giao dịch tham chiếu không xóa vật lý.
- Fixed/Variable là thuộc tính của giao dịch chi phí (CostBehavior), độc lập với danh mục chi phí.

### 1.2 Cột chuẩn

Mọi bảng nghiệp vụ dùng bộ cột sau, các mục sau chỉ liệt kê cột riêng của bảng.

| Cột | Kiểu | Ý nghĩa |
| --- | --- | --- |
| Id | uuid | Khóa chính |
| BusinessId | uuid | Business sở hữu, bắt buộc |
| BranchId | uuid, null | Chi nhánh/cửa hàng, theo cấu hình |
| CreatedBy, CreatedAt | uuid, datetime | Người và thời điểm tạo |
| UpdatedBy, UpdatedAt | uuid, datetime | Người và thời điểm cập nhật cuối |
| RowVersion | int | Khóa lạc quan, chống hai người cùng sửa |
| Status | enum | Trạng thái nghiệp vụ, xem mục 14 |
| ReversalOfId | uuid, null | Trỏ về bản ghi gốc nếu là bản đảo |
| PeriodId | uuid | Kỳ tài chính chứa ngày phát sinh |

### 1.3 Chiều phân tích (Financial Dimensions)

Branch, Department, Project, BusinessUnit, RevenueChannel, Customer, Supplier, Product/Service, ExpenseCategory, CostBehavior, FinancialAccount, Currency. Các chiều là cột tùy chọn; Business cấu hình chiều nào bắt buộc.

## 2. Configuration

Một bảng ConfigurationItem duy nhất lưu mọi cấu hình cho ba cấp; giá trị hiệu lực được resolve khi đọc, không sao chép xuống từng cửa hàng.

### 2.1 ConfigurationItem

| Thuộc tính | Kiểu | Mô tả |
| --- | --- | --- |
| Id | uuid | Khóa chính |
| ConfigurationKey | string | Khóa cấu hình, ví dụ expense.category, budget.alert.thresholds |
| ConfigurationValue | json | Giá trị |
| ScopeType | enum | System, Business, Branch |
| ScopeId | uuid, null | Null khi ScopeType = System |
| ParentConfigurationId | uuid, null | Cấu hình cấp trên mà bản ghi này kế thừa hoặc override |
| IsOverridden | bool | True khi cấp dưới ghi đè giá trị cấp trên |
| Version | int | Tăng mỗi lần đổi giá trị |
| EffectiveFrom | date | Ngày bắt đầu hiệu lực |
| EffectiveTo | date, null | Ngày hết hiệu lực |
| Status | enum | Active, Deprecated, Disabled |

### 2.2 ConfigurationType (metadata mỗi loại cấu hình)

| Thuộc tính | Mô tả |
| --- | --- |
| ConfigurationKey | Khóa của loại cấu hình |
| Group | Revenue, Expense, Cost, Transaction, Account, Payment, Financial, Calculation, Tax, Fee, Inventory, Budget, Approval, Organization, Reporting, Notification, Industry |
| Kind | Reference, BusinessPolicy, FinancialIntegrity |
| Inheritable, Overridable | Có kế thừa, có cho override không |
| AllowedScopes | Cấp được phép override |
| AllowAdd, AllowEdit, AllowDisable | Cho thêm mới, sửa, vô hiệu hóa |
| IsMandatory | Cấu hình bắt buộc của hệ thống, không xóa |
| AffectsReporting | Có ảnh hưởng báo cáo thì bắt buộc Version và EffectiveFrom |

### 2.3 Thứ tự resolve cấu hình hiệu lực

1. Override của Store/Branch.
2. Override của Business.
3. Mặc định của System.
4. Industry Template chỉ dùng khi khởi tạo hoặc khi được chọn rõ ràng; không phải một cấp quyền.

Resolve lọc theo EffectiveFrom ≤ ngày giao dịch ≤ EffectiveTo, nên giao dịch cũ luôn dùng cấu hình hiệu lực lúc phát sinh.

### 2.4 Hành vi dữ liệu

- Bỏ override: xóa bản ghi override, giá trị trả về kế thừa cấp trên.
- Cấp trên đổi giá trị: chỉ cấp dưới có IsOverridden = false nhận giá trị mới.
- Deprecated: không cho tạo giao dịch mới với giá trị đó sau EffectiveTo, dữ liệu lịch sử vẫn đọc được.
- Bản ghi được giao dịch tham chiếu không xóa vật lý.
- Cấu hình AffectsReporting mới không viết lại kỳ đã Closed.
- Mọi thay đổi ghi AuditLog (người, giá trị trước và sau, lý do).

## 3. Organization

Business là gốc dữ liệu; Branch, Department, Project, BusinessUnit là chiều phân tích tùy chọn theo cấu hình. Mỗi giao dịch tài chính thuộc đúng một Business.

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| Business | Name, BusinessType, Industry, Currency, TaxProfileId, RecognitionBasis, RoundingPolicy, InventoryEnabled, Status | 1-N Branch, User, FinancialAccount, FinancialPeriod; tiền tệ mặc định ở cấp Business |
| Branch (Store) | Name, Code, Address, BusinessId, Status (Active, Closed), ClosedAt | Thuộc 1 Business; Closed thì không tạo giao dịch mới, dữ liệu lịch sử giữ nguyên |
| Department | Name, Code, BusinessId | Chiều phân tích; gắn giao dịch tùy chọn |
| BusinessUnit | Name, Description | Chiều phân tích |
| Project | Name, StartDate, EndDate, Status | Chiều phân tích; chi phí và doanh thu có thể gắn dự án |
| User | Name, Email, Status | N-N Business qua UserBusinessRole |
| Role | Name, Permissions\[\] | Vai trò: Business Owner, Business Admin, Finance Manager, Accountant/Bookkeeper, Department Manager, Branch Manager, Viewer |
| UserBusinessRole | UserId, RoleId, BusinessId, ScopeBranchId?, ScopeDepartmentId? | Giới hạn phạm vi dữ liệu theo Business, Branch, Department |
| FinancialPeriod | StartDate, EndDate, Status (Open, Closing, Closed), ClosedBy, ClosedAt, ReopenReason | Khoảng ngày của các kỳ không chồng lấn; xem mục 13 |

### Nhóm quyền (Permission)

View Financial Data, Create/Edit/Approve Revenue, Create/Approve Expense, Manage Payments, Manage Receivables, Manage Payables, Manage Financial Accounts, Manage Tax, Manage Budgets, View Reports, Export Reports, Manage Users, Close Financial Period, Reopen Financial Period.

## 4. Financial Account

FinancialAccount là nơi chứa tiền; số dư tính từ giao dịch Posted, tách khỏi số dư đã đối soát.

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| FinancialAccount | Name, AccountType, Currency, OpeningBalance, OpeningDate, AllowNegative, Status, BranchId? | Mọi khoản thu và chi gắn một tài khoản (BR-023); AccountType lấy từ cấu hình |
| AccountBalance | AccountId, AsOfDate, BookBalance, ReconciledBalance, AvailableBalance | Book = Opening + Posted Inflows − Posted Outflows; ba số dư lưu riêng |
| AccountTransaction | AccountId, TransactionId, Direction (In, Out), Amount, Date, RunningBalance | Sinh từ FinancialTransaction Posted; bất biến, đảo bằng bản ghi ngược |
| Transfer | FromAccountId, ToAccountId, Amount, FeeAmount?, FxRate?, Date, Status | Hai tài khoản cùng Business; không tạo Revenue/Expense; phí là Expense riêng |
| Reconciliation | AccountId, PeriodId, StatementBalance, ReconciledBalance, Difference, Status | Đánh dấu giao dịch đã đối soát; giao dịch đã đối soát không xóa nếu không có điều chỉnh |

AccountType: Cash, Bank, EWallet, PaymentGateway, OtherFinancialAccount.

## 5. Revenue

Revenue ghi sự kiện kinh tế phát sinh doanh thu; tiền thu nằm ở Payment, nợ nằm ở Receivable.

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| Revenue | RevenueDate, RevenueType, CategoryId (bắt buộc), ChannelId?, CustomerId?, GrossAmount, DiscountAmount, AdjustmentAmount, TaxTreatment, NetAmount, DueDate?, Status, PaymentStatus, DocumentStatus, CostMethod (Manual, Inventory) | 1-N RevenueItem, Payment (qua PaymentAllocation), Receivable; Net = Gross − Discount − Returns − Adjustments |
| RevenueItem | RevenueId, ItemName, ProductId?, Quantity, UnitPrice, LineAmount | LineAmount = Quantity × UnitPrice; tổng LineAmount = GrossAmount |
| RevenueChannel | Name, ChannelType | Chiều phân tích; cấu hình theo cấp |
| RevenueAdjustment | RevenueId (gốc), Type, Amount, Reason, Date, Status | Type: Discount, SalesReturn, Refund, PriceAdjustment, RevenueCorrection, Cancellation |
| Customer | Name, ContactInfo (dùng chung cấu trúc Contact, Type = Customer) | Một khách hàng có nhiều Receivable |
| SalesDocument | RevenueId, DocumentType, DocumentNumber, FileReference | Chứng từ doanh thu |
| CustomerAdvance | CustomerId, Amount, UsedAmount, Status | Nghĩa vụ tiền đặt cọc; chuyển phần giao hàng sang Revenue |

RevenueType: ProductSales, ServiceRevenue, ContractRevenue, OnlineSales, OtherOperatingRevenue, FinancialIncome, OtherIncome.

## 6. Expense & Cost

Expense ghi nghĩa vụ kinh tế phát sinh; ExpenseCategory và CostBehavior là hai chiều phân loại độc lập.

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| Expense | ExpenseDate, CategoryId (bắt buộc), CostBehaviorId?, SupplierId?, Amount, Status, PaymentStatus, DocumentStatus (Present, Missing), IsOneTime, ScheduleId?, PrepaidScheduleId? | 1-N ExpenseItem, Payment, Payable, ExpenseAllocation |
| ExpenseItem | ExpenseId, Name, Quantity, UnitCost, LineAmount | Tổng LineAmount = Amount |
| ExpenseCategory | Name, ParentCategoryId?, ReportGroup | Cây danh mục từ cấu hình; ReportGroup ánh xạ vào dòng báo cáo, công thức không phụ thuộc tên hiển thị |
| CostBehavior | Code (Fixed, Variable, SemiVariable, OneTime, Unclassified) | Gán trên giao dịch, không suy từ tên danh mục |
| ExpenseSchedule | Frequency, StartDate, EndDate?, NextDueDate, ExpectedAmount, CategoryId, Status (Active, Paused, Ended) | Chỉ sinh nghĩa vụ dự kiến hoặc Draft; không tự thành Expense thực tế |
| PrepaidSchedule | ExpenseId, StartDate, Months, MonthlyAmount, RecognizedAmount | Phân bổ chi phí trả trước theo kỳ |
| ExpenseAllocation | ExpenseId, TargetType (Branch, Department, Project, BusinessUnit), TargetId, Method, Percent?, Amount | Tổng Amount phải bằng Expense; phần chưa phân bổ giữ lại và cảnh báo |
| ExpenseDocument | ExpenseId, DocumentType, FileReference | Đính kèm hóa đơn, chứng từ |

AllocationMethod: Percentage, FixedAmount, Equal, QuantityBased, RevenueBased, Custom.

Khoản mua thiết bị không mặc định là Expense; xem mục 11 (Asset).

## 7. Transaction & Payment

FinancialTransaction ghi sự kiện tiền biến động; Revenue và Expense ghi sự kiện kinh tế. Hai khái niệm không nhập nhằng.

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| FinancialTransaction | Type, Amount (> 0), Date, AccountId, Status, Direction, SourceType, SourceId | Type lấy từ TransactionType; số âm không dùng, đảo bằng Reversal |
| Payment | PaymentDate, Amount, Method, AccountId, PaymentStatus, UnappliedAmount | UnappliedAmount = Amount − tổng Allocation |
| PaymentAllocation | PaymentId, TargetType (Receivable, Payable, TaxObligation, Loan), TargetId, Amount | Tổng Amount theo PaymentId ≤ Payment.Amount |
| TransactionLink | TransactionId, SourceType, SourceId | Liên kết giao dịch với chứng từ hoặc nguồn nghiệp vụ |
| Reconciliation | Xem mục 4 | Đối soát theo tài khoản và kỳ |

TransactionType: IncomeReceipt, ExpensePayment, ReceivableCollection, PayableSettlement, AccountTransfer, LoanReceipt, LoanRepayment, OwnerContribution, OwnerWithdrawal, AssetPurchase, TaxPayment, Refund.

Phân loại dòng tiền (CashFlowClass) gán theo TransactionType qua cấu hình được kiểm soát: Operating, Investing, Financing.

## 8. Receivable & Payable

Receivable và Payable lưu số gốc; số còn lại tính từ phân bổ thanh toán và điều chỉnh hợp lệ.

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| Receivable | CustomerId, RevenueId, OriginalAmount, DueDate, PaymentTermId?, Status | Outstanding = Original − Allocated Collections − Valid Adjustments; Overdue tính từ DueDate |
| ReceivablePayment | ReceivableId, PaymentId, Amount, Date | Dòng phân bổ thu tiền; không sinh Revenue |
| Payable | SupplierId, ExpenseId, OriginalAmount, DueDate, PaymentTermId?, Status | Outstanding = Original − Allocated Payments − Valid Adjustments |
| PayablePayment | PayableId, PaymentId, Amount, Date | Dòng phân bổ chi tiền; không sinh Expense |
| ReceivableAdjustment, PayableAdjustment | TargetId, Type (Adjustment, WriteOff, Dispute), Amount, Reason, ApprovedBy | Cần quyền phê duyệt |
| Contact | Name, Type (Customer, Supplier, Both), ContactInfo | Một Contact có thể vừa là khách hàng vừa là nhà cung cấp |
| PaymentTerm | DueDays, Description | Cấu hình theo cấp |

AgingBucket: cấu hình, mặc định Not Due, 1–30, 31–60, 61–90, trên 90 ngày.

## 9. Inventory & COGS

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| Product | SKU (duy nhất theo Business), Name, Unit, DefaultCost, SalePrice?, Status | Liên kết InventoryMovement, COGSEvent, RevenueItem |
| InventoryItem | ProductId, BranchId?, Quantity, UnitCost, Value | Quantity < 0 chỉ khi chính sách Negative Stock = Enabled |
| InventoryMovement | ProductId, MovementType, Quantity, UnitCost, Date, SourceType, SourceId, Reason? | MovementType: Purchase, Sale, Return, Adjustment, Loss, Damage; Adjustment và Loss bắt buộc Reason |
| InventoryValuation | ProductId, AsOfDate, Quantity, UnitCost, Method | Method theo Costing Method cấu hình |
| COGSEvent | ProductId?, RevenueId, Quantity, UnitCost, Cost, Method (Manual, Inventory), IsEstimated, ReversalOfId? | Không cùng lúc có COGSEvent Manual và Inventory cho cùng lượng hàng (INV-010); Cost = Quantity × UnitCost |

Chính sách cấu hình: CostingMethod, NegativeStockPolicy, ZeroCostWarning.

## 10. Tax & Fee

Tax và Fee lưu ở các bảng riêng; không dùng chung entity.

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| TaxProfile | BusinessId, BusinessType, TaxMethod, Version, EffectiveFrom | Một Business có nhiều phiên bản profile theo thời gian |
| TaxType | Name, Code | Cấu hình theo cấp |
| TaxRule | TaxTypeId, Rate, Base, EffectiveFrom, EffectiveTo, Version | Đổi rule tạo version mới; không viết lại kỳ lịch sử |
| TaxObligation | TaxTypeId, PeriodLabel, Amount, DueDate, Status (Estimated, Confirmed, PartiallyPaid, Paid, Adjusted), ConfirmedAt?, ConfirmedSource? | Outstanding = Amount − tổng TaxPayment |
| TaxPayment | ObligationId, Amount, PaymentDate, PaymentId | Giảm Outstanding; không tạo Tax Expense nếu nghĩa vụ đã ghi nhận |
| TaxAdjustment | ObligationId, Amount, Reason, ApprovedBy | Có AuditLog |
| FeeCategory | Name, Type, Treatment | Marketplace, PaymentProcessing, Bank, Delivery, Commission, Service, Penalty, Other |
| FeeTransaction | FeeCategoryId, Amount, Date, Source (SourceType, SourceId), SettlementId?, DeductedFromPayment (bool), Status | Fee gắn nghiệp vụ nguồn; một Fee không ghi hai lần khi đối soát |
| Settlement | ChannelId, PeriodStart, PeriodEnd, GrossAmount, FeeAmount, NetReceived, Status | Đối soát doanh thu, phí, tiền thực nhận theo kỳ thanh toán |

## 11. Asset, Liability, Equity

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| Asset | Name, AssetClass (Equipment, Machinery, Vehicle, Other), AcquisitionDate, AcquisitionCost, UsefulLifeMonths, ResidualValue, DepreciationMethod, BookValue, Status | Mua tài sản không tạo Expense toàn bộ |
| AssetAcquisition | AssetId, PaymentId?, PayableId?, Date, Cost | Liên kết sự kiện mua với Payment hoặc Payable |
| DepreciationRecord | AssetId, PeriodId, Amount, Label = ManagementDepreciation | Mỗi tài sản một bản ghi mỗi kỳ; tạo Expense khấu hao |
| AssetDisposal | AssetId, Date, Proceeds, BookValueAtDisposal, GainLoss | Lãi/lỗ quản trị |
| Liability | Type (Payable, Loan, PayrollPayable, TaxPayable, Other), Amount, DueDate | Không ghi trùng giữa các loại (LIA-004) |
| Loan | Lender, Principal, InterestRate, StartDate, EndDate, Status | Loan Receipt tăng Cash và nợ; trả gốc giảm Cash và nợ |
| LoanSchedule | LoanId, InstallmentNo, DueDate, PrincipalDue, InterestDue, Status | Thanh toán phân bổ vào kỳ; lãi vào FeeTransaction hoặc Expense loại Financial Expense |
| EquityTransaction | Type (OwnerContribution, OwnerWithdrawal, Adjustment), Amount, Date, AccountId | Không là Revenue hoặc Operating Expense |

Một PrepaidSchedule (mục 6) được trình bày là tài sản Prepaid trong tổng quan Assets.

## 12. Budget & Forecast

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| Budget | Name, PeriodType (Month, Quarter, Year), StartDate, EndDate, Scope (BranchId?, DepartmentId?, ProjectId?), Status, Version | Không cộng vào P&L |
| BudgetLine | BudgetId, Kind (Revenue, Expense), CategoryId, Amount | Mỗi dòng theo danh mục |
| BudgetVariance | BudgetLineId, ActualAmount, BudgetAmount, Variance, VariancePct?, AsOf | Cùng phạm vi; VariancePct null khi Budget = 0 |
| Forecast | Name, BasisPeriod, Status, Version | Không trộn với Actual |
| ForecastLine | ForecastId, Date, Kind, Amount, Certainty (Actual, Committed, Estimated), SourceType?, SourceId? | Cash Forecast tính từ AR, AP, lịch định kỳ, thuế, lịch trả nợ |
| FinancialTarget | Metric, TargetValue, PeriodId, Scope | Mục tiêu tài chính |

Ngưỡng cảnh báo ngân sách là ConfigurationItem (khóa budget.alert.thresholds), mặc định 80%, 100%, trên 100%.

## 13. Reporting & Audit

FinancialJournal là lớp ghi nhận thống nhất; mọi báo cáo tổng hợp từ đây và truy ngược về giao dịch nguồn.

| Entity | Thuộc tính chính | Quan hệ và ràng buộc |
| --- | --- | --- |
| FinancialJournal | BusinessId, PeriodId, Basis (Accrual, Cash), Status | Sổ quản trị nội bộ, không mặc định là sổ pháp định |
| JournalEntry | JournalId, Date, SourceType, SourceId, Description, ReversalOfId?, MappingVersion | Mỗi Financial Event tạo một hoặc nhiều Entry; một Event không ghi trùng trong cùng báo cáo |
| JournalLine | EntryId, ReportGroup, AccountClass?, Amount, DimensionKeys (Branch, Department, Project, Channel, Customer, Supplier, Product, Category, CostBehavior, Account), CashFlowClass? | Tổng Line của Entry nhất quán; ReportGroup lấy từ mapping hiệu lực, không từ tên danh mục |
| ReportMapping | Key, ReportGroup, Version, EffectiveFrom, EffectiveTo | Cấu hình ánh xạ danh mục và loại giao dịch vào dòng báo cáo |
| AuditLog | EntityType, EntityId, Action, FieldChanges (trước, sau), Reason, ChangedBy, ChangedAt, Source | Chỉ thêm, không sửa, không xóa |
| Attachment | EntityType, EntityId, FileReference, DocumentType, UploadedBy | Chứng từ đính kèm |
| ReportSnapshot | ReportType, PeriodId, Parameters, Data, ConfigVersions, CreatedAt | Lưu khi khóa kỳ để tái tạo báo cáo |
| PeriodClosing | PeriodId, Action (Close, Reopen), Checklist, Reason?, PerformedBy, PerformedAt | Lịch sử đóng và mở lại kỳ |
| ApprovalRequest | EntityType, EntityId, RequestedBy, ApproverId?, Status, DecidedAt | Theo Approval Workflow cấu hình |

## 14. Enumerations

Các giá trị dưới đây là mặc định của System; các enum có thể mở rộng được lưu như Reference Configuration. Enum bất biến (Financial Integrity) được ghi chú.

| Enum | Giá trị |
| --- | --- |
| Event Status | Draft, PendingApproval, Approved, Posted, Reversed, Cancelled |
| Payment Status | Unpaid, PartiallyPaid, Paid, Unapplied, Reversed, NotApplicable |
| Receivable/Payable Status | Open, PartiallySettled, Settled, Disputed, WrittenOff, Cancelled (Overdue suy từ DueDate) |
| Period Status | Open, Closing, Closed |
| TransactionType | IncomeReceipt, ExpensePayment, ReceivableCollection, PayableSettlement, AccountTransfer, LoanReceipt, LoanRepayment, OwnerContribution, OwnerWithdrawal, AssetPurchase, TaxPayment, Refund |
| AccountType | Cash, Bank, EWallet, PaymentGateway, Other |
| RevenueType | ProductSales, ServiceRevenue, ContractRevenue, OnlineSales, OtherOperatingRevenue, FinancialIncome, OtherIncome |
| Revenue Adjustment Type | Discount, SalesReturn, Refund, PriceAdjustment, RevenueCorrection, Cancellation |
| Expense Category (mặc định) | CostOfGoodsSold, Personnel, Rent, Utilities, Marketing, Logistics, Administration, Technology, FinancialExpense, TaxExpense, Maintenance, Depreciation, Other |
| Cost Behavior | Fixed, Variable, SemiVariable, OneTime, Unclassified |
| Allocation Method | Percentage, FixedAmount, Equal, QuantityBased, RevenueBased, Custom |
| Inventory Movement Type | Purchase, Sale, Return, Adjustment, Loss, Damage |
| Tax Obligation Status | Estimated, Confirmed, PartiallyPaid, Paid, Adjusted |
| Fee Category | MarketplaceFee, PaymentProcessingFee, BankFee, DeliveryFee, Commission, ServiceFee, Penalty, OtherFee |
| Cash Flow Class | Operating, Investing, Financing |
| Config ScopeType | System, Business, Branch |
| Config Status | Active, Deprecated, Disabled |
| Document Status | Present, Missing |
| Forecast Certainty | Actual, Committed, Estimated |
| Recognition Basis | Accrual, Cash |
| Aging Bucket (mặc định) | NotDue, 1-30, 31-60, 61-90, Over90 |
| Role | BusinessOwner, BusinessAdmin, FinanceManager, AccountantBookkeeper, DepartmentManager, BranchManager, Viewer |

## 15. Ràng buộc toàn vẹn và ánh xạ sự kiện vào FinancialJournal

### 15.1 Ánh xạ sự kiện

Mỗi sự kiện tạo JournalEntry theo bảng dưới. Cột Cash chỉ phát sinh khi có Payment hoặc FinancialTransaction.

| Sự kiện | Doanh thu / Chi phí | Tiền | Công nợ | Tài sản, nợ, vốn |
| --- | --- | --- | --- | --- |
| Bán hàng thu đủ | Revenue +Gross | Cash +Gross | Không | Không |
| Bán công nợ 10.000.000, thu 6.000.000 | Revenue +10.000.000 | Cash +6.000.000 | AR +4.000.000 | Không |
| Thu AR | Không | Cash + | AR − | Không |
| Nhận đặt cọc 5.000.000 | Không | Cash +5.000.000 | Không | Customer Advance +5.000.000 |
| Chi phí chưa trả 8.000.000 | Expense +8.000.000 | Không | AP +8.000.000 | Không |
| Trả AP | Không | Cash − | AP − | Không |
| Chuyển tiền nội bộ | Không | Nguồn −, đích + | Không | Không |
| Nhận vay 100.000.000 | Không | Cash +100.000.000 | Không | Loan Liability + |
| Trả gốc | Không | Cash − | Không | Loan Liability − |
| Trả lãi | Financial Expense + | Cash − | Không | Không |
| Góp vốn, rút vốn | Không | Cash +, − | Không | Equity +, − |
| Mua thiết bị trả đủ | Không | Cash − | Không | Asset + |
| Khấu hao kỳ | Expense + | Không | Không | Asset Book Value − |
| Nhập kho | Không | Cash − hoặc AP + | AP + nếu chưa trả | Inventory + |
| Bán có giá vốn | Revenue +, COGS + | theo thanh toán | theo thanh toán | Inventory − |
| Trả trước chi phí nhiều kỳ | Expense theo kỳ phân bổ | Cash − lúc trả | Không | Prepaid Asset + rồi − |
| Thanh toán thuế | Không thêm Tax Expense nếu đã ghi nghĩa vụ | Cash − | Tax Payable − | Không |

### 15.2 Ràng buộc toàn vẹn

| ID | Ràng buộc | Mức thực thi |
| --- | --- | --- |
| DB-01 | Mọi bảng nghiệp vụ có BusinessId; truy vấn luôn lọc theo Business của phiên | Ứng dụng và row-level |
| DB-02 | Số tiền giao dịch thông thường > 0; số 0 chỉ với loại nghiệp vụ định nghĩa rõ; số âm không dùng thay cho đảo | Domain và CHECK |
| DB-03 | SUM(PaymentAllocation.Amount) theo PaymentId ≤ Payment.Amount | Domain, kiểm tra khi ghi |
| DB-04 | Outstanding của Receivable, Payable ≥ 0 sau phân bổ (phần thừa chuyển thành Unapplied Credit) | Domain |
| DB-05 | SUM(ExpenseAllocation.Amount) = Expense.Amount hoặc phần còn lại là Unallocated có cảnh báo | Domain |
| DB-06 | Bản ghi Posted bất biến: chỉ thêm Reversal hoặc Adjustment; ReversalOfId bắt buộc cho bản đảo | Domain và trigger chặn xóa, sửa |
| DB-07 | Giao dịch không thuộc nhiều Business; mọi khóa ngoại cùng BusinessId | Domain |
| DB-08 | Giao dịch trong kỳ Closed không sửa, không thêm trực tiếp; chỉ qua Adjustment có quyền | Domain |
| DB-09 | COGSEvent Manual và Inventory loại trừ nhau cho cùng lượng hàng | Domain |
| DB-10 | ConfigurationItem: (ConfigurationKey, ScopeType, ScopeId, EffectiveFrom) duy nhất; không xóa vật lý bản có tham chiếu | Unique index và domain |
| DB-11 | AuditLog chỉ thêm | Quyền DB |
| DB-12 | FinancialPeriod của một Business không chồng lấn | Domain |
| DB-13 | Cùng một Settlement không ghi FeeTransaction hai lần | Unique index (SettlementId, FeeCategoryId, SourceId) |
| DB-14 | Tổng JournalLine theo Event khớp ảnh hưởng của Event; tổng chi tiết báo cáo khớp tổng nguồn | Kiểm tra đối chiếu định kỳ |

Số cột, kiểu dữ liệu cụ thể và chỉ mục tối ưu truy vấn cần được chốt khi chọn công nghệ lưu trữ.
