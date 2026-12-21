# Business Financial OS – Traceability Matrix

> **Tài liệu sinh tự động** bởi `tools/gen_traceability.py` từ các tài liệu trong `docs/`. Không sửa tay phần ma trận; sửa tài liệu nguồn rồi chạy lại script. Các bảng đánh dấu *(đặt tay)* là ánh xạ do người soạn quyết định, cần chuyên gia xác nhận.

## 1. Cách đọc và giới hạn

Chuỗi truy vết: **Business Rule / Scenario (nguồn) → FR (SRS) → User Story → Test Case → Screen**.

| Liên kết | Cách xác lập | Độ tin cậy |
| --- | --- | --- |
| Rule/Scenario ↔ User Story | Cột `Ref` của story (ID tường minh) | Cao, kiểm chứng được bằng script |
| Rule/Scenario ↔ Test Case | Cột `Ref` của test case (ID tường minh) | Cao |
| Rule ↔ FR | ID trong nội dung FR (nếu FR có nêu) | Một phần: nhiều FR không nêu ID |
| FR ↔ Story/Test | Suy ra qua Rule dùng chung; nếu không có thì chỉ ở mức module | Thấp ở mức từng FR |
| Module ↔ Epic ↔ Nhóm test | Bảng ánh xạ *(đặt tay)* theo `docs/04` mục 14 | Trung bình |
| Screen ↔ Epic | Bảng ánh xạ *(đặt tay)* | Trung bình |

Chưa có liên kết trực tiếp **từng FR ↔ từng Story**. Đây là việc còn lại (xem mục 9).

## 2. Số liệu tổng hợp (tính từ tài liệu)

| Hạng mục | Số lượng | Ghi chú |
| --- | --- | --- |
| Functional Requirement (FR) | 144 | P0: 84, P1: 54, hỗn hợp (một FR có phần P0, phần P1): 6 |
| User Story | 125 | P0: 67, P1: 58 |
| Test Case | 143 | P0: 104, P1: 39 (gồm TC-RPT-01, 02 viết dạng văn xuôi) |
| Screen | 73 | P0: 37, P1: 32, P2: 4 |
| Business Rule (tài liệu Business Rules) | 153 | Quy tắc có ID dạng `XXX-nnn` |
| Financial Invariant (mục 26) | 15 | INV-001..015 |
| Scenario | 61 | ID dạng `XXX-Snn` |
| Business Rule (PRD) | 45 | BR-001..045 |

### 2.1 Độ phủ theo loại nguồn

| Loại | Tổng | Có Story | Có Test | Có FR nêu ID | Có cả Story và Test | Không có liên kết nào |
| --- | --- | --- | --- | --- | --- | --- |
| Business Rule | 153 | 97 | 51 | 131 | 40 | 15 |
| Financial Invariant | 15 | 0 | 15 | 0 | 0 | 0 |
| Scenario | 61 | 57 | 61 | 18 | 57 | 0 |
| PRD Business Rule (BR-xxx) | 45 | 5 | 1 | 10 | 1 | 34 |

## 3. Chuỗi module → epic → test → screen *(ánh xạ đặt tay, số liệu tính)*

| Mục SRS / Module | FR (P0/P1/hỗn hợp) | Epic | Story (P0/P1) | Nhóm test | Test (P0/P1) | Screen (P0/P1/P2) |
| --- | --- | --- | --- | --- | --- | --- |
| 3, 4. Configuration & Hierarchical Inheritance + Organization | 25 (17/7/1) | 1 | 11 (9/2) | TC-CFG | 16 (15/1) | 7 (4/2/1) |
| 5. Financial Accounts & Internal Transfer | 10 (8/1/1) | 2 | 9 (8/1) | TC-CASH | 11 (9/2) | 5 (3/2/0) |
| 6. Revenue | 12 (10/1/1) | 3 | 12 (11/1) | TC-REV | 13 (11/2) | 5 (4/1/0) |
| 7. Expense & Cost Management | 12 (7/5/0) | 4 | 12 (6/6) | TC-EXP | 15 (14/1) | 5 (4/1/0) |
| 8. Payments, Receivables, Payables | 13 (10/2/1) | 5 | 12 (9/3) | TC-AR, TC-AP | 10 (9/1) | 8 (7/1/0) |
| 9. Inventory & COGS | 10 (8/2/0) | 6 | 10 (8/2) | TC-INV | 12 (10/2) | 7 (1/6/0) |
| 10. Tax & Fee | 12 (4/8/0) | 7 | 11 (3/8) | TC-TAX, TC-FEE | 10 (4/6) | 4 (2/2/0) |
| 11. Assets, Liabilities, Equity | 9 (0/9/0) | 8 | 11 (0/11) | TC-FIN | 11 (7/4) | 1 (0/1/0) |
| 14. Dashboard, Reports & Analytics | 13 (8/3/2) | 9 | 11 (6/5) | TC-RPT | 2 (2/0) | 10 (8/1/1) |
| 12. Budget & Forecast | 7 (0/7/0) | 10 | 8 (0/8) | TC-BUD | 10 (0/10) | 5 (0/4/1) |
| 13. Period Closing, Audit, Workflow | 10 (4/6/0) | 11 | 10 (5/5) | TC-PER | 15 (6/9) | 5 (0/5/0) |
| 15. Import/Export, Mobile Web, NFR | 3 (0/3/0) | 12 | 8 (2/6) | — | 0 (0/0) | 4 (2/2/0) |
| 2. Financial Integrity Rules (xuyên module) | 8 | mọi epic | — | TC-INVT | 18 (17/1) | — |
| Màn hình không thuộc epic nào | — | — | — | — | — | 7 |

Số FR theo mục lấy từ tiêu đề `## n.` trong `docs/01-SRS.md`; FR-INT (mục 2) được tính riêng. Nhóm test TC-CASH vừa phục vụ Epic 2 vừa có ca của Epic 5, giữ như trong `docs/04` mục 14.

## 4. Ma trận chi tiết theo Rule / Scenario

Ký hiệu: `—` là chưa có liên kết tường minh. Mã INV được tách: `INV-R` = quy tắc tồn kho (mục 9), `INV-I` = invariant (mục 26), vì tài liệu gốc dùng trùng `INV-001..010` (xem mục 9).

### 4.1 Configuration & Inheritance

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| CFG-001 | Mỗi cấu hình phải xác định phạm vi áp dụng. | FR-CFG-01 | — | — |
| CFG-002 | Cấu hình tại System là giá trị mặc định toàn hệ thống. | — | — | — |
| CFG-003 | Business kế thừa cấu hình System nếu chưa có override. | FR-CFG-04 | — | — |
| CFG-004 | Store/Branch kế thừa cấu hình hiệu lực từ Business. | FR-CFG-04 | — | — |
| CFG-005 | Store/Branch có thể override cấu hình nếu loại cấu hình đó cho phép. | — | US-01-04 | — |
| CFG-006 | Cấu hình cấp dưới không được thay đổi trực tiếp cấu hình cấp trên. | FR-CFG-05 | — | TC-CFG-09 |
| CFG-007 | Khi bỏ override, hệ thống phải sử dụng lại cấu hình kế thừa. | FR-CFG-06 | US-01-06 | TC-CFG-08 |
| CFG-008 | Cấu hình mới tại cấp trên chỉ ảnh hưởng các cấp dưới đang kế thừa, không được… | FR-CFG-04 | US-01-05 | — |
| CFG-009 | Mỗi cấu hình phải xác định khả năng kế thừa, override, thêm mới, chỉnh sửa và… | FR-CFG-01 | — | — |
| CFG-010 | Cấu hình bắt buộc của hệ thống không được xóa tùy tiện. | FR-CFG-10 | — | TC-CFG-12 |
| CFG-011 | Cấu hình có ảnh hưởng đến báo cáo tài chính phải có version và thời gian hiệu… | FR-CFG-01, FR-CFG-07 | — | — |
| CFG-012 | Mọi thay đổi cấu hình phải được lưu AuditLog. | FR-CFG-11, FR-CFG-13 | US-01-02, US-01-10 | TC-CFG-15 |
| CFG-013 | Cấu hình mới không được làm thay đổi ngược kết quả của kỳ đã khóa. | FR-CFG-08 | US-01-08 | TC-CFG-14 |
| CFG-014 | Khi cấu hình bị deprecated, dữ liệu lịch sử vẫn phải đọc được. | FR-CFG-09 | US-01-09 | TC-CFG-10 |
| CFG-015 | Cấu hình có tham chiếu đến giao dịch lịch sử không được xóa vật lý. | FR-CFG-09 | — | TC-CFG-10 |
| CFG-S01 | Business có nhiều cửa hàng | FR-ORG-05 | — | TC-CFG-01 |
| CFG-S02 | Store kế thừa danh mục từ Business | — | US-01-03 | TC-CFG-02 |
| CFG-S03 | Store thêm danh mục riêng | — | US-01-04 | TC-CFG-03 |
| CFG-S04 | Business thay đổi cấu hình | — | US-01-05 | TC-CFG-04 |
| CFG-S05 | System thay đổi cấu hình mặc định | — | US-01-09 | TC-CFG-05, TC-CFG-11 |
| CFG-S06 | Cấu hình có hiệu lực từ tương lai | — | US-01-08 | TC-CFG-06 |
| CFG-S07 | Store bị ngừng hoạt động | FR-ORG-06 | US-01-11 | TC-CFG-07 |

### 4.2 General Financial Rules

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| FIN-001 | Mỗi Financial Event phải thuộc một Business. | FR-ORG-03 | — | — |
| FIN-002 | Mỗi Financial Event có thể thuộc một Branch, Department hoặc Project. | — | — | — |
| FIN-003 | Giao dịch phải xác định rõ loại nghiệp vụ. | — | — | — |
| FIN-004 | Mọi giao dịch đã ghi nhận phải có ngày phát sinh và giá trị tiền tệ. | — | — | — |
| FIN-005 | Giao dịch có thể liên kết với Customer, Supplier hoặc Contact. | — | — | — |
| FIN-006 | Mọi giao dịch có thể đính kèm chứng từ. | — | — | — |
| FIN-007 | Không cho phép một giao dịch thuộc đồng thời nhiều Business. | FR-ORG-03 | — | — |
| FIN-008 | Người dùng chỉ được xem và thao tác dữ liệu thuộc phạm vi được cấp quyền. | FR-ORG-07 | US-12-04 | TC-PER-09 |
| FIN-009 | Tiền tệ mặc định được cấu hình ở cấp Business. | FR-ORG-01 | US-01-01 | — |
| FIN-010 | Giao dịch sử dụng đồng tiền khác phải có tỷ giá và ngày áp dụng nếu hệ thống… | — | — | TC-CASH-11 |
| FIN-011 | Phải lưu giá trị gốc và giá trị quy đổi nếu có. | — | — | — |
| FIN-012 | Không làm tròn từng bước trung gian nếu việc đó gây sai lệch tổng. | — | — | — |
| FIN-013 | Quy tắc làm tròn phải được cấu hình và áp dụng nhất quán. | — | — | — |
| FIN-014 | Số tiền bằng 0 chỉ được phép với loại nghiệp vụ được định nghĩa rõ. | — | — | — |
| FIN-015 | Không sử dụng số âm tùy tiện để biểu diễn giao dịch đảo. Phải có Adjustment,… | — | — | — |
| FIN-016 | Giao dịch đã Posted không được xóa cứng. | FR-AUD-02, FR-INT-06 | US-03-09, US-11-02 | TC-PER-07 |
| FIN-017 | Thay đổi giao dịch Posted phải tạo lịch sử. | FR-AUD-02, FR-INT-06 | US-11-02 | TC-PER-06 |
| FIN-018 | Đảo giao dịch phải tham chiếu giao dịch gốc. | FR-AUD-02, FR-INT-06 | US-11-02 | TC-PER-08 |
| FIN-019 | Lưu người tạo, người cập nhật, thời điểm và lý do. | FR-AUD-01, FR-AUD-02 | US-11-01 | TC-PER-06 |
| FIN-020 | Không được chỉnh sửa trực tiếp dữ liệu nguồn thông qua chức năng sửa báo cáo. | FR-AUD-02 | — | — |
| FIN-021 | Tổng hợp báo cáo phải tái tạo được từ dữ liệu nguồn. | FR-RPT-09 | US-09-02 | — |
| FIN-S01 | Nhận khoản vay | FR-INT-03 | US-08-01 | TC-FIN-01 |
| FIN-S02 | Trả nợ gốc | FR-INT-03 | US-08-02 | TC-FIN-02 |
| FIN-S03 | Trả lãi vay | — | US-08-03 | TC-FIN-03 |
| FIN-S04 | Góp vốn | FR-INT-03 | US-08-04 | TC-FIN-04 |
| FIN-S05 | Chủ sở hữu rút tiền | FR-INT-03 | US-08-05 | TC-FIN-05 |
| FIN-S06 | Mua tài sản | — | US-08-06 | TC-EXP-14, TC-FIN-06 |
| FIN-S07 | Khấu hao | FR-AST-02 | US-08-07 | TC-FIN-07 |

### 4.3 Revenue

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| REV-001 | Doanh thu được ghi nhận theo ngày phát sinh kinh tế. | FR-REV-03 | — | — |
| REV-002 | Ngày thu tiền không thay thế ngày ghi nhận doanh thu trong Accrual View. | FR-REV-03 | — | — |
| REV-003 | Doanh thu có thể phát sinh trước, đồng thời hoặc sau thời điểm thu tiền tùy n… | — | — | — |
| REV-004 | Doanh thu chưa thu tiền có thể tạo Receivable. | FR-REV-04 | US-03-03 | — |
| REV-005 | Thu tiền từ Receivable không tạo thêm Revenue. | FR-INT-01, FR-REV-04 | — | — |
| REV-006 | Doanh thu phải có Revenue Category. | FR-REV-02 | US-03-01 | TC-REV-11 |
| REV-007 | Revenue Channel là chiều phân tích độc lập với Revenue Category. | FR-REV-02 | US-03-01 | — |
| REV-008 | Discount và Sales Return phải được thể hiện riêng. | FR-REV-06 | US-03-04 | — |
| REV-009 | Tiền đặt cọc không mặc định là doanh thu. | FR-REV-07 | US-03-06 | — |
| REV-010 | Doanh thu tài chính và thu nhập khác phải được phân biệt với doanh thu hoạt đ… | FR-REV-08 | US-03-07 | TC-REV-13 |
| REV-S01 | Bán hàng và thu tiền ngay | — | US-03-02 | TC-REV-01 |
| REV-S02 | Bán hàng công nợ | — | US-03-03 | TC-REV-02 |
| REV-S03 | Thu công nợ nhiều lần | — | US-05-02 | TC-REV-03 |
| REV-S04 | Bán hàng có giảm giá | — | US-03-04 | TC-REV-04 |
| REV-S05 | Khách hàng trả hàng | — | US-03-05 | TC-REV-05, TC-REV-06 |
| REV-S06 | Nhận tiền đặt cọc | FR-REV-07 | US-03-06 | TC-REV-07, TC-REV-08 |
| REV-S07 | Doanh thu từ nhiều kênh | — | US-03-08 | TC-REV-09 |
| REV-S08 | Hủy giao dịch đã Posted | — | US-03-09 | TC-REV-10 |

### 4.4 Expense

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| EXP-001 | Chi phí được ghi nhận theo thời điểm phát sinh nghĩa vụ kinh tế. | FR-EXP-03 | — | — |
| EXP-002 | Ngày thanh toán không mặc định là ngày phát sinh chi phí. | FR-EXP-03 | — | — |
| EXP-003 | Chi phí chưa thanh toán phải được thể hiện trong Payables nếu có nghĩa vụ phả… | FR-EXP-03 | US-04-02 | — |
| EXP-004 | Thanh toán Payable không ghi nhận Expense lần thứ hai. | FR-EXP-04, FR-INT-01 | — | TC-EXP-03 |
| EXP-005 | Expense phải có Expense Category. | FR-EXP-02 | US-04-01 | — |
| EXP-006 | Expense có thể có Cost Behavior. | FR-EXP-02 | — | — |
| EXP-007 | Cost Behavior không được suy luận chỉ từ tên danh mục. | FR-EXP-02 | US-04-03 | TC-EXP-13 |
| EXP-008 | Expense có thể phân bổ theo Branch, Department, Project hoặc Business Unit. | — | — | — |
| EXP-009 | Chi phí trả trước phải có cơ chế phân bổ theo kỳ. | FR-EXP-06 | US-04-07 | — |
| EXP-010 | Chi phí định kỳ dự kiến không phải chi phí thực tế. | FR-EXP-05 | — | — |
| EXP-011 | Recurring Schedule chỉ tạo nghĩa vụ dự kiến hoặc bản nháp, không mặc định ghi… | FR-EXP-05 | US-04-05 | TC-EXP-04 |
| EXP-012 | Người dùng có thể xác nhận số tiền thực tế khác số dự kiến. | FR-EXP-05 | US-04-06 | — |
| EXP-013 | Schedule có thể thay đổi từ kỳ sau mà không sửa lịch sử. | FR-EXP-05 | US-04-06 | — |
| EXP-014 | Có thể tạm dừng hoặc kết thúc lịch định kỳ. | FR-EXP-05 | US-04-05 | — |
| EXP-015 | Một kỳ không được tự động tạo hai Expense trùng nhau từ cùng Schedule. | FR-EXP-05 | US-04-05 | TC-EXP-05 |
| EXP-S01 | Chi phí phát sinh và thanh toán ngay | — | US-04-01 | TC-EXP-01 |
| EXP-S02 | Chi phí phát sinh nhưng chưa thanh toán | — | US-04-02 | TC-EXP-02 |
| EXP-S03 | Thanh toán chi phí nhiều lần | — | US-05-03 | TC-EXP-03 |
| EXP-S04 | Chi phí cố định | — | — | TC-EXP-04 |
| EXP-S05 | Chi phí biến đổi | — | — | TC-EXP-06 |
| EXP-S06 | Chi phí bán biến đổi | — | US-04-04 | TC-EXP-07 |
| EXP-S07 | Chi phí trả trước | FR-EXP-06 | US-04-07 | TC-EXP-08 |
| EXP-S08 | Chi phí định kỳ thay đổi | — | US-04-06 | TC-EXP-09 |
| EXP-S09 | Chi phí dùng chung nhiều chi nhánh | — | US-04-08 | TC-EXP-10 |
| EXP-S10 | Chi phí không có chứng từ | — | US-04-09 | TC-EXP-12 |

### 4.5 Payment & Cash

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| PAY-001 | Payment phải thuộc một Financial Account. | FR-ACC-01, FR-PAY-01 | US-02-01, US-05-01 | — |
| PAY-002 | Payment phải có Payment Date. | FR-PAY-01 | US-05-01 | — |
| PAY-003 | Payment có thể liên kết với Revenue, Expense, Receivable hoặc Payable. | FR-PAY-01 | — | — |
| PAY-004 | Một Payment có thể phân bổ cho nhiều khoản. | FR-PAY-02 | US-05-04 | — |
| PAY-005 | Một khoản công nợ có thể nhận nhiều Payment. | FR-PAY-02 | — | — |
| PAY-006 | Tổng Payment Allocation không được vượt Payment Amount. | FR-INT-04, FR-PAY-02 | US-05-05 | TC-CASH-09 |
| PAY-007 | Phần Payment chưa phân bổ phải được thể hiện rõ. | FR-PAY-02 | US-05-05 | — |
| PAY-008 | Payment bị hủy phải đảo biến động tài khoản và xử lý lại các Allocation liên… | FR-PAY-03 | US-05-08 | TC-CASH-10 |
| PAY-009 | Không được xóa Payment đã đối soát mà không có quy trình điều chỉnh. | FR-ACC-08, FR-PAY-03 | US-02-07, US-05-08 | TC-CASH-08 |
| PAY-010 | Internal Transfer gồm tài khoản nguồn và tài khoản đích. | FR-ACC-05 | US-02-04 | — |
| PAY-011 | Hai tài khoản phải thuộc phạm vi Business hợp lệ. | FR-ACC-05 | US-02-04 | — |
| PAY-012 | Transfer không tạo Revenue hoặc Expense. | FR-ACC-05, FR-INT-02 | US-02-04 | — |
| PAY-013 | Phí chuyển khoản phải là một Expense riêng nếu có. | FR-ACC-06, FR-INT-02 | US-02-05 | — |
| PAY-014 | Transfer liên tài khoản khác tiền tệ phải có tỷ giá và xử lý chênh lệch theo… | FR-ACC-06 | — | TC-CASH-11 |
| CASH-S01 | Chuyển tiền nội bộ | — | US-02-04 | TC-CASH-01 |
| CASH-S02 | Chuyển tiền có phí | — | US-02-05 | TC-CASH-02 |
| CASH-S03 | Số dư đầu kỳ | FR-ACC-02 | US-02-02, US-12-02 | TC-CASH-03 |
| CASH-S04 | Tài khoản bị âm | FR-ACC-07 | US-02-06 | TC-CASH-04, TC-CASH-05 |
| CASH-S05 | Giao dịch trùng | FR-ACC-09 | US-02-08 | TC-CASH-06 |

### 4.6 Receivable & Payable

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| AR-001 | Receivable phát sinh từ doanh thu hoặc nghiệp vụ tạo quyền thu tiền. | FR-AR-01 | — | — |
| AR-002 | Một Revenue có thể tạo một hoặc nhiều Receivable theo điều khoản. | FR-AR-01 | — | — |
| AR-003 | Receivable có thể thanh toán một phần. | FR-AR-02 | US-05-02 | — |
| AR-004 | Receivable có thể thanh toán nhiều lần. | FR-AR-02 | US-05-02 | — |
| AR-005 | Thu tiền phải phân bổ vào Receivable. | FR-AR-02 | US-05-02 | — |
| AR-006 | Collection không tạo doanh thu mới. | FR-AR-02 | US-05-02 | — |
| AR-007 | Receivable có thể được điều chỉnh hoặc xóa nợ theo nghiệp vụ riêng và có quyề… | FR-AR-04 | US-05-09 | TC-AR-05 |
| AR-008 | Receivable phải có Due Date nếu có điều khoản thanh toán. | FR-AR-03 | — | — |
| AR-009 | Hệ thống phải hỗ trợ Aging. | FR-AR-03 | US-05-07 | TC-AR-04 |
| AP-001 | Payable phát sinh từ Expense hoặc nghiệp vụ tạo nghĩa vụ thanh toán. | FR-AP-01 | — | — |
| AP-002 | Một Expense có thể tạo một hoặc nhiều Payables. | FR-AP-01 | — | — |
| AP-003 | Payable có thể thanh toán một phần hoặc nhiều lần. | FR-AP-02 | US-05-03 | — |
| AP-004 | Thanh toán Payable không ghi nhận Expense mới. | FR-AP-02 | US-05-03 | TC-AP-04 |
| AP-005 | Payable có thể được điều chỉnh theo quy trình. | FR-AP-04 | US-05-09 | — |
| AP-006 | Payable phải hỗ trợ Due Date và Aging. | FR-AP-03 | US-05-07 | — |
| AR-S01 | Một khách hàng có nhiều khoản phải thu | — | US-05-10 | TC-AR-01 |
| AR-S02 | Một lần thu tiền cho nhiều khoản phải thu | — | US-05-04 | TC-AR-02, TC-REV-12 |
| AR-S03 | Thu thừa công nợ | FR-INT-05 | US-05-06 | TC-AR-03 |
| AP-S01 | Một nhà cung cấp có nhiều khoản phải trả | — | US-05-10 | TC-AP-01 |
| AP-S02 | Thanh toán nhiều khoản phải trả | — | — | TC-AP-02 |
| AP-S03 | Nhà cung cấp hoàn tiền | FR-EXP-09 | US-05-11 | TC-AP-03, TC-EXP-15 |

### 4.7 Inventory & COGS (mục 9, 20)

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| INV-R001 | Mua hàng tồn kho không tự động ghi nhận toàn bộ vào COGS. | FR-INV-02 | US-06-02 | — |
| INV-R002 | COGS được ghi nhận khi hàng được bán hoặc dịch vụ được cung cấp theo phương p… | FR-INV-03 | US-06-03 | — |
| INV-R003 | Inventory Purchase phải tạo biến động tồn kho nếu doanh nghiệp sử dụng Invent… | FR-INV-02 | — | — |
| INV-R004 | Goods Return phải có chính sách xử lý số lượng và giá vốn. | FR-INV-05 | US-06-07 | — |
| INV-R005 | Stock Adjustment phải có lý do. | FR-INV-06 | US-06-08 | TC-INV-11 |
| INV-R006 | Negative Stock phải theo chính sách cấu hình. | FR-INV-07 | US-06-05 | — |
| INV-R007 | Giá vốn phải xác định phương pháp tính. | FR-INV-03 | US-06-10 | TC-INV-12 |
| INV-R008 | Giá vốn bằng 0 phải có cảnh báo. | FR-INV-08 | US-06-06 | TC-INV-09 |
| INV-R009 | Hàng hư hỏng hoặc thất thoát phải được phân loại riêng. | FR-INV-06 | US-06-08 | TC-INV-06, TC-REV-06 |
| INV-R010 | Không được vừa ghi nhận giá vốn thủ công vừa tự động ghi nhận giá vốn tồn kho… | FR-INV-04 | US-06-04 | TC-INV-10 |
| INV-S01 | Nhập hàng tồn kho | — | US-06-02 | TC-INV-01 |
| INV-S02 | Bán hàng có giá vốn | — | US-06-03 | TC-INV-02 |
| INV-S03 | Bán vượt tồn kho | FR-INV-07 | US-06-05 | TC-INV-03, TC-INV-04 |
| INV-S04 | Hàng trả lại | — | US-06-07 | TC-INV-05, TC-INV-06 |
| INV-S05 | Hàng thất thoát | — | US-06-08 | TC-INV-07 |
| INV-S06 | Điều chỉnh giá nhập | FR-INV-09 | US-06-09 | TC-INV-08 |

### 4.8 Tax & Fee

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| TAX-001 | Tax Profile phải gắn với Business. | FR-TAX-01 | US-07-01 | — |
| TAX-002 | Tax Rule phải có Effective From và Effective To. | FR-TAX-02 | US-07-01 | — |
| TAX-003 | Tax Obligation phải có trạng thái Estimated, Confirmed, Partially Paid, Paid… | FR-TAX-03 | — | — |
| TAX-004 | Thanh toán thuế không được tự động tạo thêm Tax Expense nếu nghĩa vụ thuế đã… | FR-TAX-04 | US-07-04 | — |
| TAX-005 | Thuế gián thu có thể là nghĩa vụ phải trả thay vì chi phí tùy phương pháp áp… | FR-TAX-05 | — | TC-TAX-06 |
| TAX-006 | Tax Rule thay đổi không tự động viết lại kỳ lịch sử. | FR-TAX-02 | US-07-05 | — |
| TAX-007 | Thuế ước tính phải phân biệt với thuế đã xác nhận. | FR-TAX-03 | US-07-02 | — |
| TAX-008 | Mọi Tax Adjustment phải có lý do và AuditLog. | FR-TAX-06 | US-07-06 | TC-TAX-05 |
| TAX-009 | Hệ thống không được tuyên bố Tax Tracking tương đương kê khai thuế pháp định. | FR-TAX-08 | US-07-07 | — |
| FEE-001 | Fee phải được ghi nhận theo nghiệp vụ nguồn. | FR-FEE-02 | — | — |
| FEE-002 | Fee phải được phân loại riêng với Revenue. | FR-FEE-02 | US-07-08 | — |
| FEE-003 | Fee có thể được khấu trừ trực tiếp vào khoản thanh toán từ đối tác. | FR-FEE-03 | — | — |
| FEE-004 | Fee không được làm mất khả năng truy xuất Gross Revenue. | FR-FEE-02 | US-07-08 | — |
| FEE-005 | Một khoản Fee không được ghi nhận hai lần khi đối soát. | FR-FEE-04 | US-07-09 | TC-FEE-03 |
| TAX-S01 | Ghi nhận nghĩa vụ thuế dự kiến | — | US-07-02 | TC-TAX-01 |
| TAX-S02 | Xác nhận nghĩa vụ thuế | — | US-07-03 | TC-TAX-02 |
| TAX-S03 | Thanh toán thuế một phần | — | US-07-04 | TC-TAX-03 |
| TAX-S04 | Thay đổi quy tắc thuế | — | US-07-05 | TC-TAX-04 |
| FEE-S01 | Doanh thu qua sàn | — | US-07-08 | TC-FEE-01 |
| FEE-S02 | Phí chưa bị trừ khỏi tài khoản | FR-FEE-03 | US-07-10 | TC-FEE-02 |

### 4.9 Asset, Liability, Equity

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| AST-001 | Mua tài sản không mặc định là Expense toàn bộ trong kỳ. | FR-AST-01, FR-EXP-10 | US-08-06 | TC-EXP-14 |
| AST-002 | Asset phải có Acquisition Date và Acquisition Cost. | FR-AST-01 | US-08-06 | — |
| AST-003 | Asset có thể có Useful Life và Depreciation Method. | FR-AST-01 | US-08-07 | — |
| AST-004 | Khấu hao quản trị phải được ghi nhận theo kỳ. | FR-AST-02 | US-08-07 | — |
| AST-005 | Thanh lý tài sản phải ghi nhận tiền thu, giá trị còn lại và lãi/lỗ quản trị n… | FR-AST-03 | US-08-09 | TC-FIN-08 |
| LIA-001 | Loan Receipt làm tăng Cash và Loan Liability. | FR-LIA-01 | US-08-01 | — |
| LIA-002 | Loan Principal Repayment làm giảm Cash và Loan Liability. | FR-LIA-01 | US-08-02 | — |
| LIA-003 | Interest Expense được ghi nhận riêng. | FR-LIA-01 | US-08-03 | — |
| LIA-004 | Payroll Payable, Tax Payable và Supplier Payable không được ghi nhận trùng. | FR-LIA-02 | US-08-11 | TC-FIN-11 |
| EQU-001 | Owner Contribution không phải Revenue. | FR-EQU-01 | US-08-04 | — |
| EQU-002 | Owner Withdrawal không phải Operating Expense. | FR-EQU-01 | US-08-05 | — |
| EQU-003 | Retained Profit phải được tổng hợp từ kết quả kinh doanh theo quy tắc quản tr… | FR-EQU-02 | — | — |

### 4.10 Budget & Forecast

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| BUD-001 | Budget phải xác định kỳ áp dụng. | FR-BUD-01 | US-10-01 | — |
| BUD-002 | Budget có thể phân theo Revenue, Expense, Branch, Department hoặc Project. | FR-BUD-01 | US-10-01 | — |
| BUD-003 | Actual phải lấy từ dữ liệu tài chính đã ghi nhận, không lấy từ dữ liệu dự kiế… | FR-BUD-02 | US-10-04 | TC-BUD-05 |
| BUD-004 | Budget không được cộng vào P&L. | FR-BUD-02 | US-10-01 | TC-BUD-06 |
| BUD-005 | Budget Variance phải tính từ Actual và Budget cùng phạm vi. | FR-BUD-02 | US-10-04 | TC-BUD-10 |
| BUD-006 | Ngưỡng cảnh báo có thể cấu hình. | FR-BUD-03 | US-10-03 | TC-BUD-09 |
| BUD-007 | Forecast phải phân biệt Actual, Committed và Estimated. | FR-BUD-05 | US-10-07 | TC-BUD-07 |
| BUD-008 | Forecast không được trộn với số liệu thực tế trong báo cáo lịch sử. | FR-BUD-05 | US-10-07 | TC-BUD-07 |
| BUD-009 | Thay đổi Forecast không được làm thay đổi giao dịch nguồn. | FR-BUD-05 | US-10-07 | TC-BUD-08 |
| BUD-S01 | Tạo ngân sách chi phí | — | US-10-02 | TC-BUD-01 |
| BUD-S02 | Vượt ngân sách | — | US-10-03 | TC-BUD-02 |
| BUD-S03 | Dự báo dòng tiền | — | US-10-06 | TC-BUD-03 |

### 4.11 Period & Closing

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| PER-001 | Business phải có Financial Period Configuration. | — | US-01-01 | — |
| PER-002 | Financial Period có trạng thái Open, Closing, Closed. | FR-PER-01 | — | — |
| PER-003 | Giao dịch thuộc kỳ Closed không được chỉnh sửa trực tiếp. | FR-PER-03 | US-11-07 | — |
| PER-004 | Điều chỉnh kỳ đã khóa phải có quyền phù hợp. | FR-PER-03 | — | TC-PER-04 |
| PER-005 | Mọi điều chỉnh phải tham chiếu giao dịch gốc nếu có. | FR-PER-03 | — | — |
| PER-006 | Báo cáo kỳ đã khóa phải tái tạo được. | FR-PER-05 | US-11-09 | TC-PER-05 |
| PER-007 | Mở lại kỳ phải ghi AuditLog và lý do. | FR-PER-04 | US-11-08 | — |
| PER-008 | Cấu hình mới không được tự động làm thay đổi báo cáo kỳ đã khóa. | FR-PER-05 | US-11-09 | — |
| PER-S01 | Đóng kỳ tài chính | FR-PER-01 | US-11-06 | TC-PER-01 |
| PER-S02 | Sửa giao dịch kỳ đã khóa | — | US-11-07 | TC-PER-02 |
| PER-S03 | Mở lại kỳ | — | US-11-08 | TC-PER-03 |

### 4.12 Calculation

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| CAL-001 | Một giao dịch chỉ được tính vào một nhóm báo cáo tương ứng theo mapping hiệu… | FR-INT-07 | — | — |
| CAL-002 | Không được cộng cùng một giá trị vào nhiều nhóm P&L do nhiều mapping trùng. | FR-INT-07 | — | TC-INVT-12 |
| CAL-003 | Tổng chi tiết phải khớp tổng báo cáo. | FR-INT-07 | — | TC-INVT-16, TC-RPT-02 |
| CAL-004 | Reversal phải đảo ảnh hưởng của giao dịch gốc. | — | US-11-03 | TC-PER-08 |
| CAL-005 | Adjustment chỉ ảnh hưởng phần điều chỉnh, không sửa mất lịch sử. | — | US-11-03 | — |
| CAL-006 | Số liệu báo cáo phải có thể truy xuất đến Financial Event. | — | — | — |
| CAL-007 | Công thức phải có version. | — | — | — |
| CAL-008 | Cùng một dữ liệu, cùng cấu hình và cùng kỳ phải cho cùng kết quả. | — | — | TC-INVT-17, TC-PER-05 |
| CAL-009 | Công thức không được phụ thuộc vào tên hiển thị của danh mục. | — | US-04-03, US-09-03 | TC-EXP-13 |
| CAL-010 | Thay đổi công thức phải có hiệu lực rõ ràng và không tự động viết lại kỳ đã k… | FR-PER-05 | US-11-09 | — |

### 4.13 Financial Invariants (mục 26)

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| INV-I001 | Thu công nợ không được làm tăng doanh thu lần hai. | — | — | TC-INVT-01 |
| INV-I002 | Thanh toán công nợ không được làm tăng chi phí lần hai. | — | — | TC-INVT-02 |
| INV-I003 | Chuyển tiền nội bộ không làm thay đổi tổng tiền của doanh nghiệp, ngoại trừ p… | — | — | TC-INVT-03 |
| INV-I004 | Vay vốn không làm tăng lợi nhuận. | — | — | TC-INVT-04 |
| INV-I005 | Trả nợ gốc không làm giảm lợi nhuận. | — | — | TC-INVT-05 |
| INV-I006 | Góp vốn và rút vốn không được đưa vào doanh thu hoặc chi phí hoạt động. | — | — | TC-INVT-06 |
| INV-I007 | Mua hàng tồn kho không mặc định làm tăng COGS. | — | — | TC-INVT-07 |
| INV-I008 | Mua tài sản không mặc định làm tăng toàn bộ Expense. | — | — | TC-INVT-08 |
| INV-I009 | Reversal phải đảo đúng ảnh hưởng của giao dịch gốc. | — | — | TC-INVT-09 |
| INV-I010 | Tổng Payment Allocation không vượt Payment Amount. | — | — | TC-INVT-10 |
| INV-I011 | Tổng Expense Allocation phải bằng tổng chi phí được phân bổ. | — | — | TC-INVT-11 |
| INV-I012 | Một Financial Event không được ghi nhận trùng trong cùng một báo cáo. | — | — | TC-INVT-12 |
| INV-I013 | Báo cáo phải tái tạo được từ giao dịch nguồn và cấu hình hiệu lực. | — | — | TC-INVT-13 |
| INV-I014 | Cấu hình cấp dưới không được làm thay đổi cấu hình cấp trên. | — | — | TC-INVT-14 |
| INV-I015 | Thay đổi cấu hình không được viết lại kỳ đã khóa. | — | — | TC-INVT-15 |

### 4.14 PRD Business Rules

| ID | Nội dung | FR | Story | Test |
| --- | --- | --- | --- | --- |
| BR-001 | Mỗi giao dịch tài chính phải thuộc một Business. | — | — | — |
| BR-002 | Mỗi giao dịch phải có ngày phát sinh, số tiền, loại giao dịch và trạng thái. | — | — | — |
| BR-003 | Giao dịch có thể liên kết với chứng từ hoặc nguồn nghiệp vụ. | — | — | — |
| BR-004 | Số tiền phải lớn hơn 0 đối với giao dịch thông thường. Các khoản điều chỉnh â… | — | — | — |
| BR-005 | Không cho phép xóa cứng giao dịch đã ghi nhận chính thức. Người dùng phải hủy… | — | US-11-02 | — |
| BR-006 | Mọi thay đổi về số tiền, ngày phát sinh, danh mục và tài khoản phải được ghi… | FR-AUD-01 | US-11-01 | — |
| BR-007 | Giao dịch đã đối soát hoặc thuộc kỳ đã khóa phải tuân thủ quyền điều chỉnh đặ… | — | — | — |
| BR-008 | Các báo cáo phải có khả năng truy ngược về giao dịch nguồn. | FR-RPT-09 | US-09-02 | — |
| BR-009 | Doanh thu được ghi nhận theo ngày phát sinh kinh tế, không mặc định theo ngày… | — | — | — |
| BR-010 | Một khoản thu tiền từ công nợ không được ghi nhận thành doanh thu lần thứ hai. | — | — | — |
| BR-011 | Giảm giá, chiết khấu và hàng trả lại phải được thể hiện như các khoản điều ch… | — | — | — |
| BR-012 | Tiền đặt cọc hoặc ứng trước không mặc định là doanh thu. Phải có trạng thái v… | — | — | — |
| BR-013 | Khoản vay và tiền góp vốn không được ghi nhận là doanh thu. | — | — | — |
| BR-014 | Phí sàn, phí thanh toán và hoa hồng phải được ghi nhận riêng, không tự động l… | FR-REV-09 | — | — |
| BR-015 | Doanh thu chưa thu tiền phải được phản ánh vào khoản phải thu nếu nghiệp vụ p… | — | — | — |
| BR-016 | Chi phí được ghi nhận theo thời điểm phát sinh nghĩa vụ kinh tế, không mặc đị… | — | — | — |
| BR-017 | Thanh toán khoản phải trả không được ghi nhận chi phí lần thứ hai. | — | — | — |
| BR-018 | Một khoản chi trả trước cho nhiều kỳ phải có khả năng phân bổ theo thời gian. | — | — | — |
| BR-019 | Chi phí cố định, biến đổi và bán biến đổi là thuộc tính quản trị, không phải… | — | — | — |
| BR-020 | Khoản mua tài sản không mặc định được ghi nhận toàn bộ vào chi phí trong kỳ. | FR-EXP-10 | — | — |
| BR-021 | Chi phí phải có danh mục và có thể gắn bộ phận, chi nhánh hoặc dự án. | — | — | — |
| BR-022 | Chi phí định kỳ dự kiến không được tính vào chi phí thực tế trước khi phát si… | — | — | — |
| BR-023 | Mọi khoản tiền nhận hoặc chi phải được gắn với FinancialAccount. | FR-ACC-01 | — | — |
| BR-024 | Chuyển tiền giữa hai tài khoản nội bộ không phải doanh thu hoặc chi phí. | — | — | — |
| BR-025 | Tiền vay nhận được làm tăng tiền và nợ phải trả, không làm tăng lợi nhuận. | — | — | — |
| BR-026 | Trả nợ gốc làm giảm tiền và nợ phải trả, không phải chi phí hoạt động. | — | — | — |
| BR-027 | Lãi vay là chi phí tài chính. | — | — | — |
| BR-028 | Góp vốn và rút vốn của chủ sở hữu không phải doanh thu hoặc chi phí hoạt động. | — | — | — |
| BR-029 | Một Payment có thể thanh toán một phần hoặc nhiều khoản công nợ. | — | — | — |
| BR-030 | Tổng số tiền phân bổ của một Payment không được vượt quá số tiền Payment, trừ… | — | — | — |
| BR-031 | Mua hàng tồn kho không mặc định được ghi nhận ngay thành giá vốn. | — | — | — |
| BR-032 | Giá vốn được ghi nhận khi hàng hóa hoặc dịch vụ liên quan được bán hoặc cung… | — | — | — |
| BR-033 | Hàng trả lại phải có quy tắc điều chỉnh doanh thu và giá vốn tương ứng. | FR-INV-05 | — | — |
| BR-034 | Hàng hư hỏng, thất thoát hoặc điều chỉnh tồn kho phải có loại nghiệp vụ riêng. | FR-INV-06 | — | — |
| BR-035 | Nếu doanh nghiệp không sử dụng quản lý tồn kho, hệ thống có thể cho phép nhập… | FR-INV-04 | US-06-04 | TC-INV-12 |
| BR-036 | Thuế được quản lý như một domain độc lập. | — | — | — |
| BR-037 | Không mặc định mọi khoản thuế đều là chi phí. | FR-TAX-05 | — | — |
| BR-038 | Thuế gián thu thu hộ hoặc phải nộp có thể là nghĩa vụ phải trả, tùy phương ph… | — | — | — |
| BR-039 | Quy tắc thuế phải có ngày hiệu lực và phiên bản. | — | — | — |
| BR-040 | Việc thay đổi quy tắc thuế không được tự động làm thay đổi các kỳ đã khóa mà… | — | — | — |
| BR-041 | Tax tracking không đồng nghĩa với xác nhận hồ sơ kê khai đúng quy định pháp l… | FR-TAX-08 | US-07-07 | — |
| BR-042 | Mỗi kỳ quản trị có trạng thái Open, Closing hoặc Closed. | — | — | — |
| BR-043 | Không được chỉnh sửa trực tiếp giao dịch trong kỳ Closed nếu không có quyền v… | — | — | — |
| BR-044 | Mọi điều chỉnh sau khóa kỳ phải lưu ngày điều chỉnh, lý do, người thực hiện v… | — | — | — |
| BR-045 | Báo cáo kỳ đã khóa phải có thể tái tạo từ dữ liệu và quy tắc áp dụng tại thời… | — | — | — |

## 5. Khoảng trống truy vết

### Scenario chưa có test case (0)

Không có.

### Scenario chưa có user story (4)

- **EXP** (2): EXP-S04, EXP-S05
- **AP** (1): AP-S02
- **CFG** (1): CFG-S01

### Business Rule / Invariant chưa có test case (102)

- **CFG** (8): CFG-001, CFG-002, CFG-003, CFG-004, CFG-005, CFG-008, CFG-009, CFG-011
- **FIN** (15): FIN-001, FIN-002, FIN-003, FIN-004, FIN-005, FIN-006, FIN-007, FIN-009, FIN-011, FIN-012, FIN-013, FIN-014, FIN-015, FIN-020, FIN-021
- **REV** (8): REV-001, REV-002, REV-003, REV-004, REV-005, REV-007, REV-008, REV-009
- **EXP** (11): EXP-001, EXP-002, EXP-003, EXP-005, EXP-006, EXP-008, EXP-009, EXP-010, EXP-012, EXP-013, EXP-014
- **PAY** (10): PAY-001, PAY-002, PAY-003, PAY-004, PAY-005, PAY-007, PAY-010, PAY-011, PAY-012, PAY-013
- **AR** (7): AR-001, AR-002, AR-003, AR-004, AR-005, AR-006, AR-008
- **AP** (5): AP-001, AP-002, AP-003, AP-005, AP-006
- **INV-R** (5): INV-R001, INV-R002, INV-R003, INV-R004, INV-R006
- **TAX** (7): TAX-001, TAX-002, TAX-003, TAX-004, TAX-006, TAX-007, TAX-009
- **FEE** (4): FEE-001, FEE-002, FEE-003, FEE-004
- **AST** (3): AST-002, AST-003, AST-004
- **LIA** (3): LIA-001, LIA-002, LIA-003
- **EQU** (3): EQU-001, EQU-002, EQU-003
- **BUD** (2): BUD-001, BUD-002
- **PER** (6): PER-001, PER-002, PER-003, PER-005, PER-007, PER-008
- **CAL** (5): CAL-001, CAL-005, CAL-006, CAL-007, CAL-010

### Business Rule / Invariant chưa có user story (71)

- **CFG** (9): CFG-001, CFG-002, CFG-003, CFG-004, CFG-006, CFG-009, CFG-010, CFG-011, CFG-015
- **FIN** (14): FIN-001, FIN-002, FIN-003, FIN-004, FIN-005, FIN-006, FIN-007, FIN-010, FIN-011, FIN-012, FIN-013, FIN-014, FIN-015, FIN-020
- **REV** (4): REV-001, REV-002, REV-003, REV-005
- **EXP** (6): EXP-001, EXP-002, EXP-004, EXP-006, EXP-008, EXP-010
- **PAY** (3): PAY-003, PAY-005, PAY-014
- **AR** (3): AR-001, AR-002, AR-008
- **AP** (2): AP-001, AP-002
- **INV-R** (1): INV-R003
- **TAX** (2): TAX-003, TAX-005
- **FEE** (2): FEE-001, FEE-003
- **EQU** (1): EQU-003
- **PER** (3): PER-002, PER-004, PER-005
- **CAL** (6): CAL-001, CAL-002, CAL-003, CAL-006, CAL-007, CAL-008
- **INV-I** (15): INV-I001, INV-I002, INV-I003, INV-I004, INV-I005, INV-I006, INV-I007, INV-I008, INV-I009, INV-I010, INV-I011, INV-I012, INV-I013, INV-I014, INV-I015

> Rule không có liên kết tường minh **không có nghĩa** là chưa được phủ: một story/test có thể phủ rule đó mà không ghi `Ref`. Cần rà soát từng mục trước khi kết luận thiếu.

### PRD Business Rule chưa được tham chiếu ở bất cứ đâu (34/45)

BR-001, BR-002, BR-003, BR-004, BR-007, BR-009, BR-010, BR-011, BR-012, BR-013, BR-015, BR-016, BR-017, BR-018, BR-019, BR-021, BR-022, BR-024, BR-025, BR-026, BR-027, BR-028, BR-029, BR-030, BR-031, BR-032, BR-036, BR-038, BR-039, BR-040, BR-042, BR-043, BR-044, BR-045

### Tham chiếu trỏ tới ID không tồn tại trong nguồn

Không có.

## 6. FR → Rule → Story → Test (chỉ các FR có nêu ID rule)

90/144 FR nêu ID rule tường minh; 54 FR chỉ truy vết được ở mức module.

| FR | Ưu tiên | Rule nêu trong FR | Story (qua rule) | Test (qua rule) |
| --- | --- | --- | --- | --- |
| FR-INT-01 | P0 | EXP-004, REV-005 | — | TC-EXP-03 |
| FR-INT-02 | P0 | PAY-012, PAY-013 | US-02-04, US-02-05 | — |
| FR-INT-03 | P0 | FIN-S01, FIN-S02, FIN-S04, FIN-S05 | US-08-01, US-08-02, US-08-04, US-08-05 | TC-FIN-01, TC-FIN-02, TC-FIN-04, TC-FIN-05 |
| FR-INT-04 | P0 | PAY-006 | US-05-05 | TC-CASH-09 |
| FR-INT-05 | P0 | AR-S03 | US-05-06 | TC-AR-03 |
| FR-INT-06 | P0 | FIN-016, FIN-017, FIN-018 | US-03-09, US-11-02 | TC-PER-06, TC-PER-07, TC-PER-08 |
| FR-INT-07 | P0 | CAL-001, CAL-002, CAL-003 | — | TC-INVT-12, TC-INVT-16, TC-RPT-02 |
| FR-CFG-01 | P0 | CFG-001, CFG-009, CFG-011 | — | — |
| FR-CFG-04 | P0 | CFG-003, CFG-004, CFG-008 | US-01-05 | — |
| FR-CFG-05 | P0 | CFG-006 | — | TC-CFG-09 |
| FR-CFG-06 | P0 | CFG-007 | US-01-06 | TC-CFG-08 |
| FR-CFG-07 | P0 | CFG-011 | — | — |
| FR-CFG-08 | P0 | CFG-013 | US-01-08 | TC-CFG-14 |
| FR-CFG-09 | P0 | CFG-014, CFG-015 | US-01-09 | TC-CFG-10 |
| FR-CFG-10 | P0 | CFG-010 | — | TC-CFG-12 |
| FR-CFG-11 | P0 | CFG-012 | US-01-02, US-01-10 | TC-CFG-15 |
| FR-CFG-13 | P0 | CFG-012 | US-01-02, US-01-10 | TC-CFG-15 |
| FR-ORG-01 | P0 | FIN-009 | US-01-01 | — |
| FR-ORG-03 | P0 | FIN-001, FIN-007 | — | — |
| FR-ORG-05 | P1 | CFG-S01 | — | TC-CFG-01 |
| FR-ORG-06 | P1 | CFG-S07 | US-01-11 | TC-CFG-07 |
| FR-ORG-07 | P0 | FIN-008 | US-12-04 | TC-PER-09 |
| FR-ACC-01 | P0 | BR-023, PAY-001 | US-02-01, US-05-01 | — |
| FR-ACC-02 | P0 | CASH-S03 | US-02-02, US-12-02 | TC-CASH-03 |
| FR-ACC-05 | P0 | PAY-010, PAY-011, PAY-012 | US-02-04 | — |
| FR-ACC-06 | P0 / P1 | PAY-013, PAY-014 | US-02-05 | TC-CASH-11 |
| FR-ACC-07 | P0 | CASH-S04 | US-02-06 | TC-CASH-04, TC-CASH-05 |
| FR-ACC-08 | P0 | PAY-009 | US-02-07, US-05-08 | TC-CASH-08 |
| FR-ACC-09 | P0 | CASH-S05 | US-02-08 | TC-CASH-06 |
| FR-REV-02 | P0 | REV-006, REV-007 | US-03-01 | TC-REV-11 |
| FR-REV-03 | P0 | REV-001, REV-002 | — | — |
| FR-REV-04 | P0 | REV-004, REV-005 | US-03-03 | — |
| FR-REV-06 | P0 | REV-008 | US-03-04 | — |
| FR-REV-07 | P0 | REV-009, REV-S06 | US-03-06 | TC-REV-07, TC-REV-08 |
| FR-REV-08 | P0 | REV-010 | US-03-07 | TC-REV-13 |
| FR-REV-09 | P0 | BR-014 | — | — |
| FR-EXP-02 | P0 | EXP-005, EXP-006, EXP-007 | US-04-01, US-04-03 | TC-EXP-13 |
| FR-EXP-03 | P0 | EXP-001, EXP-002, EXP-003 | US-04-02 | — |
| FR-EXP-04 | P0 | EXP-004 | — | TC-EXP-03 |
| FR-EXP-05 | P1 | EXP-010, EXP-011, EXP-012, EXP-013, EXP-014 … (+1) | US-04-05, US-04-06 | TC-EXP-04, TC-EXP-05 |
| FR-EXP-06 | P1 | EXP-009, EXP-S07 | US-04-07 | TC-EXP-08 |
| FR-EXP-09 | P1 | AP-S03 | US-05-11 | TC-AP-03, TC-EXP-15 |
| FR-EXP-10 | P0 | AST-001, BR-020 | US-08-06 | TC-EXP-14 |
| FR-PAY-01 | P0 | PAY-001, PAY-002, PAY-003 | US-02-01, US-05-01 | — |
| FR-PAY-02 | P0 | PAY-004, PAY-005, PAY-006, PAY-007 | US-05-04, US-05-05 | TC-CASH-09 |
| FR-PAY-03 | P0 | PAY-008, PAY-009 | US-02-07, US-05-08 | TC-CASH-08, TC-CASH-10 |
| FR-AR-01 | P0 | AR-001, AR-002 | — | — |
| FR-AR-02 | P0 | AR-003, AR-004, AR-005, AR-006 | US-05-02 | — |
| FR-AR-03 | P0 | AR-008, AR-009 | US-05-07 | TC-AR-04 |
| FR-AR-04 | P1 | AR-007 | US-05-09 | TC-AR-05 |
| FR-AP-01 | P0 | AP-001, AP-002 | — | — |
| FR-AP-02 | P0 | AP-003, AP-004 | US-05-03 | TC-AP-04 |
| FR-AP-03 | P0 | AP-006 | US-05-07 | — |
| FR-AP-04 | P1 | AP-005 | US-05-09 | — |
| FR-INV-02 | P0 | INV-001, INV-003 | US-06-02 | — |
| FR-INV-03 | P0 | INV-002, INV-007 | US-06-03, US-06-10 | TC-INV-12 |
| FR-INV-04 | P0 | BR-035, INV-010 | US-06-04 | TC-INV-10, TC-INV-12 |
| FR-INV-05 | P0 | BR-033, INV-004 | US-06-07 | — |
| FR-INV-06 | P0 | BR-034, INV-005, INV-009 | US-06-08 | TC-INV-06, TC-INV-11, TC-REV-06 |
| FR-INV-07 | P0 | INV-006, INV-S03 | US-06-05 | TC-INV-03, TC-INV-04 |
| FR-INV-08 | P0 | INV-008 | US-06-06 | TC-INV-09 |
| FR-INV-09 | P1 | INV-S06 | US-06-09 | TC-INV-08 |
| FR-TAX-01 | P1 | TAX-001 | US-07-01 | — |
| FR-TAX-02 | P1 | TAX-002, TAX-006 | US-07-01, US-07-05 | — |
| FR-TAX-03 | P1 | TAX-003, TAX-007 | US-07-02 | — |
| FR-TAX-04 | P1 | TAX-004 | US-07-04 | — |
| FR-TAX-05 | P1 | BR-037, TAX-005 | — | TC-TAX-06 |
| FR-TAX-06 | P1 | TAX-008 | US-07-06 | TC-TAX-05 |
| FR-TAX-08 | P1 | BR-041, TAX-009 | US-07-07 | — |
| FR-FEE-02 | P0 | FEE-001, FEE-002, FEE-004 | US-07-08 | — |
| FR-FEE-03 | P0 | FEE-003, FEE-S02 | US-07-10 | TC-FEE-02 |
| FR-FEE-04 | P0 | FEE-005 | US-07-09 | TC-FEE-03 |
| FR-AST-01 | P1 | AST-001, AST-002, AST-003 | US-08-06, US-08-07 | TC-EXP-14 |
| FR-AST-02 | P1 | AST-004, FIN-S07 | US-08-07 | TC-FIN-07 |
| FR-AST-03 | P1 | AST-005 | US-08-09 | TC-FIN-08 |
| FR-LIA-01 | P1 | LIA-001, LIA-002, LIA-003 | US-08-01, US-08-02, US-08-03 | — |
| FR-LIA-02 | P1 | LIA-004 | US-08-11 | TC-FIN-11 |
| FR-EQU-01 | P1 | EQU-001, EQU-002 | US-08-04, US-08-05 | — |
| FR-EQU-02 | P1 | EQU-003 | — | — |
| FR-BUD-01 | P1 | BUD-001, BUD-002 | US-10-01 | — |
| FR-BUD-02 | P1 | BUD-003, BUD-004, BUD-005 | US-10-01, US-10-04 | TC-BUD-05, TC-BUD-06, TC-BUD-10 |
| FR-BUD-03 | P1 | BUD-006 | US-10-03 | TC-BUD-09 |
| FR-BUD-05 | P1 | BUD-007, BUD-008, BUD-009 | US-10-07 | TC-BUD-07, TC-BUD-08 |
| FR-AUD-01 | P0 | BR-006, FIN-019 | US-11-01 | TC-PER-06 |
| FR-AUD-02 | P0 | FIN-016, FIN-017, FIN-018, FIN-019, FIN-020 | US-03-09, US-11-01, US-11-02 | TC-PER-06, TC-PER-07, TC-PER-08 |
| FR-PER-01 | P1 | PER-002, PER-S01 | US-11-06 | TC-PER-01 |
| FR-PER-03 | P1 | PER-003, PER-004, PER-005 | US-11-07 | TC-PER-04 |
| FR-PER-04 | P1 | PER-007 | US-11-08 | — |
| FR-PER-05 | P1 | CAL-010, PER-006, PER-008 | US-11-09 | TC-PER-05 |
| FR-RPT-09 | P0 | BR-008, FIN-021 | US-09-02 | — |

### FR không nêu ID rule (chỉ truy vết mức module)

- **2. Nguyên tắc thiết kế và Financial Integrity Rules** (1): FR-INT-08
- **3. Module Configuration & Hierarchical Inheritance** (4): FR-CFG-02, FR-CFG-03, FR-CFG-12, FR-CFG-14
- **4. Module Business Setup, Organization và Phân quyền** (6): FR-ORG-02, FR-ORG-04, FR-ORG-08, FR-ORG-09, FR-ORG-10, FR-ORG-11
- **5. Module Financial Accounts và Internal Transfer** (3): FR-ACC-03, FR-ACC-04, FR-ACC-10
- **6. Module Revenue** (5): FR-REV-01, FR-REV-05, FR-REV-10, FR-REV-11, FR-REV-12
- **7. Module Expense & Cost Management** (5): FR-EXP-01, FR-EXP-07, FR-EXP-08, FR-EXP-11, FR-EXP-12
- **8. Module Payments, Receivables, Payables** (2): FR-PAY-04, FR-AR-05
- **9. Module Inventory & COGS** (2): FR-INV-01, FR-INV-10
- **10. Module Tax & Fee Management** (2): FR-TAX-07, FR-FEE-01
- **11. Module Assets, Liabilities & Equity** (2): FR-ALO-01, FR-ALO-02
- **12. Module Budget & Forecast** (3): FR-BUD-04, FR-BUD-06, FR-BUD-07
- **13. Module Period Closing, Audit Log và Workflow duyệt** (4): FR-AUD-03, FR-AUD-04, FR-WFL-01, FR-PER-02
- **14. Module Dashboard, Reports & Analytics** (12): FR-DSH-01, FR-DSH-02, FR-DSH-03, FR-RPT-01, FR-RPT-02, FR-RPT-03, FR-RPT-04, FR-RPT-05, FR-RPT-06, FR-RPT-07, FR-RPT-08, FR-RPT-10
- **15. Import/Export, Mobile Web, Yêu cầu phi chức năng** (3): FR-IMP-01, FR-IMP-02, FR-IMP-03

## 7. Tiêu chí nghiệm thu (Business Rules mục 29) *(đặt tay)*

| # | Tiêu chí | Mục SRS | Epic | Test chính | Ưu tiên theo Business Rules mục 31–32 |
| --- | --- | --- | --- | --- | --- |
| 1 | Tạo và quản lý nhiều Business | 4 | 1 | TC-CFG-01 | P0 (Business Configuration) |
| 2 | Business quản lý nhiều Store/Branch | 4 | 1 | TC-CFG-01, TC-PER-09 | P1 (Branch/Department Dimensions) |
| 3 | Cấu hình được kế thừa theo cấp | 3 | 1 | TC-CFG-02, TC-INVT-14 | P0 |
| 4 | Override cấu hình trong phạm vi cho phép | 3 | 1 | TC-CFG-03, TC-INVT-14 | P0 |
| 5 | Có version và lịch sử cấu hình | 3 | 1, 11 | TC-CFG (nhóm), TC-INVT-15 | P0 |
| 6 | Ghi nhận được doanh thu và chi phí | 6, 7 | 3, 4 | TC-REV, TC-EXP (nhóm) | P0 |
| 7 | Phân biệt doanh thu và tiền thu | 6, 8 | 3, 5 | TC-REV-01, TC-INVT-01 | P0 |
| 8 | Phân biệt chi phí và tiền chi | 7, 8 | 4, 5 | TC-EXP (nhóm), TC-INVT-02 | P0 |
| 9 | Hỗ trợ công nợ phải thu và phải trả | 8 | 5 | TC-AR, TC-AP (nhóm) | P0 |
| 10 | Thanh toán một phần và nhiều lần | 8 | 5 | TC-AR, TC-AP (nhóm) | P0 |
| 11 | Nhiều tài khoản tài chính | 5 | 2 | TC-CASH (nhóm) | P0 |
| 12 | Không ghi nhận trùng doanh thu và chi phí | 2.3 | 5 | TC-INVT-01, 02, 12 | P0 |
| 13 | Giá vốn cơ bản | 9 | 6 | TC-INV (nhóm) | P0 (Basic COGS) |
| 14 | Chi phí cố định và biến đổi | 7 | 4 | TC-EXP (nhóm) | P0 (Cost Behavior) |
| 15 | Theo dõi được thuế và phí | 10 | 7 | TC-TAX, TC-FEE (nhóm) | Thuế P1; Phí: BR P1, SRS P0 |
| 16 | Theo dõi tài sản và khoản vay cơ bản | 11 | 8 | TC-FIN (nhóm) | P1 |
| 17 | Có P&L và Cash Flow | 14 | 9 | TC-RPT-01, TC-INVT-16 | P0 |
| 18 | Có Budget và Forecast cơ bản | 12 | 10 | TC-BUD (nhóm) | P1 |
| 19 | Có Audit Trail | 13 | 11 | TC-PER (nhóm) | P0 |
| 20 | Có Period Closing | 13 | 11 | TC-PER (nhóm), TC-INVT-15 | P1 |
| 21 | Truy xuất báo cáo đến giao dịch nguồn | 14, 15.3 | 9 | TC-RPT-02, TC-INVT-13 | P0 |
| 22 | Xuất được báo cáo | 15.1 | 12 | TC-PER-10, TC-PER-15 | P1 (Import/Export) |
| 23 | Cấu hình ngành nghề, không cần workflow riêng | 2.1 (nguyên tắc 14), 3 | 1 | TC-CFG (nhóm) | P0 (Universal Core) |

6/23 tiêu chí nghiệm thu phụ thuộc module được xếp P1 ở mục 31–32. Xem vấn đề V1 ở mục 8.

## 8. Screen ↔ Epic và độ phủ ưu tiên

### 8.1 Epic có story P0 nhưng không có screen P0 *(đặt tay)*

| Epic | Story P0 | Screen P0 | Screen P1/P2 | Nhận xét |
| --- | --- | --- | --- | --- |
| 1. Configuration, Business Setup, Organization | 9 | 4 | 3 |  |
| 2. Financial Accounts & Transfer | 8 | 3 | 2 |  |
| 3. Revenue & Adjustments | 11 | 4 | 1 |  |
| 4. Expense, Cost Behavior | 6 | 4 | 1 |  |
| 5. Payments, Receivables, Payables | 9 | 7 | 1 |  |
| 6. Inventory & COGS | 8 | 1 | 6 |  |
| 7. Tax & Fee | 3 | 2 | 2 |  |
| 8. Assets, Liabilities, Equity | 0 | 0 | 1 |  |
| 9. Dashboard, P&L, Cash Flow, Reports | 6 | 8 | 2 |  |
| 10. Budget & Forecast | 0 | 0 | 5 |  |
| 11. Audit, Approval, Period Closing | 5 | 0 | 5 | **Thiếu screen P0** |
| 12. Import/Export, Permissions, Mobile Web | 2 | 2 | 2 |  |

### 8.2 Screen không gắn với epic nào

SCR-OV-003 (Business Activity, P1), SCR-SET-010 (Notifications, P1), SCR-GLB-001 (Global Search, P1), SCR-GLB-002 (Notifications Center, P1), SCR-GLB-004 (Help Center, P2), SCR-GLB-006 (Not Found, P0), SCR-GLB-007 (System Error, P0)

## 9. Vấn đề phát hiện và việc cần quyết định

| # | Vấn đề | Bằng chứng | Đề xuất |
| --- | --- | --- | --- |
| V1 | Tiêu chí nghiệm thu MVP (23 mục, BR mục 29) yêu cầu cả thuế/phí, tài sản/khoản vay, Budget/Forecast, Period Closing, xuất báo cáo, nhiều Store/Branch; nhưng các hạng mục này được xếp P1 ở BR mục 31–32. `docs/03` (Backlog tổng hợp) viết "P0 đủ để MVP giải quyết bài toán cốt lõi; P1 mở rộng MVP" | Mục 7 của tài liệu này | Chủ sản phẩm chốt: MVP = P0 hay P0+P1. Làm rõ "cốt lõi" so với "nghiệm thu" trong `docs/03`/`docs/01` cho khớp |
| V2 | Fee Management: SRS 16.1 và Epic 7 (US-07-08..10) xếp P0; BR mục 32 xếp Fee Tracking P1; SCR-SET-007 P1. **Đã xử lý một phần:** `ux/17` Q09-A chọn P0, SCR-SET-007 đã nâng lên P0 (`docs/ux/18`). **Còn mở:** ghi phí trong Create Revenue và màn hình đối soát với sàn (US-07-09) chưa có Screen ID (`docs/ux/18` B.11) | `docs/01` mục 16.1, `docs/03` Epic 7, BR mục 32, `docs/ux/07`, `docs/ux/18` | Chốt D-B1: đăng ký màn hình đối soát sàn (P0) hoặc hạ phần đối soát về P1 |
| V3 | Trùng mã `INV-001..010` trong tài liệu gốc: mục 9 (quy tắc tồn kho) và mục 26 (invariant) | BR dòng 587–605 và 1763–1791 | Đổi mã ở tài liệu gốc (ví dụ quy tắc tồn kho thành `ICG-001..010`), hoặc quy ước tiền tố. Ma trận này tách thành `INV-R`/`INV-I` theo ngữ cảnh |
| V4 | Có 35 tham chiếu `INV-0xx` (≤010) mà ngữ cảnh không phân biệt được rule hay invariant; script gán theo epic/nhóm test | Danh sách ở cuối mục này | Ghi rõ tiền tố khi sửa V3 |
| V5 | COGS cơ bản là P0 (Epic 6: 8 story P0) nhưng mọi screen Inventory và SCR-RPT-009 là P1. **Đã xử lý:** `ux/17` Q10-A, đăng ký SCR-INV-005 Manual COGS (P0) trong `docs/ux/07` và đặc tả ở `docs/ux/18`. Các story nhập kho/tồn kho vẫn không có screen P0 | Mục 8.1, `docs/ux/18` | Xác nhận các story tồn kho (US-06-01/02/05/08) vẫn P0 hay hạ P1 |
| V6 | Audit Trail là P0 (BR mục 31) nhưng screen xem Audit Log (SCR-SET-011) là P1; Event Workflow P0 nhưng Approval screens P1 | Mục 8.1, `docs/ux/07` | Xác nhận: ghi log P0 là bắt buộc, xem log có thể P1 |
| V7 | Tính năng Notifications (SCR-GLB-002, SCR-SET-010), Global Search, Business Activity (SCR-OV-003) có trong UX nhưng không có FR/Story tương ứng | Mục 8.2 | Bổ sung FR/Story hoặc ghi nhận là yêu cầu UX không thuộc SRS |
| V8 | FR chưa có liên kết tường minh tới Story (mục 6) | Mục 6 | Thêm cột `FR` vào bảng Story, hoặc cột `Story` vào SRS |

<details><summary>Tham chiếu INV nhập nhằng (V4)</summary>

- Story US-06-02: `INV-001` → gán `INV-001` (tồn kho)
- Story US-06-03: `INV-002` → gán `INV-002` (tồn kho)
- Story US-06-04: `INV-010` → gán `INV-010` (tồn kho)
- Story US-06-05: `INV-006` → gán `INV-006` (tồn kho)
- Story US-06-06: `INV-008` → gán `INV-008` (tồn kho)
- Story US-06-07: `INV-004` → gán `INV-004` (tồn kho)
- Story US-06-08: `INV-009` → gán `INV-009` (tồn kho)
- Story US-06-08: `INV-005` → gán `INV-005` (tồn kho)
- Story US-06-10: `INV-007` → gán `INV-007` (tồn kho)
- Test TC-REV-06: `INV-009` → gán `INV-009` (tồn kho)
- Test TC-INV-06: `INV-009` → gán `INV-009` (tồn kho)
- Test TC-INV-09: `INV-008` → gán `INV-008` (tồn kho)
- Test TC-INV-10: `INV-010` → gán `INV-010` (tồn kho)
- Test TC-INV-11: `INV-005` → gán `INV-005` (tồn kho)
- Test TC-INV-12: `INV-007` → gán `INV-007` (tồn kho)
- Test TC-INVT-01: `INV-001` → gán `INV-001` (invariant)
- Test TC-INVT-02: `INV-002` → gán `INV-002` (invariant)
- Test TC-INVT-03: `INV-003` → gán `INV-003` (invariant)
- Test TC-INVT-04: `INV-004` → gán `INV-004` (invariant)
- Test TC-INVT-05: `INV-005` → gán `INV-005` (invariant)
- Test TC-INVT-06: `INV-006` → gán `INV-006` (invariant)
- Test TC-INVT-07: `INV-007` → gán `INV-007` (invariant)
- Test TC-INVT-08: `INV-008` → gán `INV-008` (invariant)
- Test TC-INVT-09: `INV-009` → gán `INV-009` (invariant)
- Test TC-INVT-10: `INV-010` → gán `INV-010` (invariant)
- FR FR-INV-02: `INV-001` → gán `INV-001` (tồn kho)
- FR FR-INV-02: `INV-003` → gán `INV-003` (tồn kho)
- FR FR-INV-03: `INV-002` → gán `INV-002` (tồn kho)
- FR FR-INV-03: `INV-007` → gán `INV-007` (tồn kho)
- FR FR-INV-04: `INV-010` → gán `INV-010` (tồn kho)
- FR FR-INV-05: `INV-004` → gán `INV-004` (tồn kho)
- FR FR-INV-06: `INV-009` → gán `INV-009` (tồn kho)
- FR FR-INV-06: `INV-005` → gán `INV-005` (tồn kho)
- FR FR-INV-07: `INV-006` → gán `INV-006` (tồn kho)
- FR FR-INV-08: `INV-008` → gán `INV-008` (tồn kho)

</details>

## 10. Tái tạo tài liệu này

```bash
python3 tools/gen_traceability.py
```

Script đọc `docs/01-SRS.md`, `docs/03-…`, `docs/04-…`, `docs/ux/07-…` và hai tài liệu trong `docs/source/`; ghi đè `docs/07-Traceability-Matrix.md`.
