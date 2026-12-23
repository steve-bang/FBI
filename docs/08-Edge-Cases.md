# Business Financial OS – Edge Cases

> **Tài liệu sinh bởi** `tools/gen_edge_cases.py`. Sửa danh sách `ec(...)` trong script rồi chạy lại. Cột "Test hiện có" tra tự động từ `docs/04`.

## 1. Mục đích và cách đọc

Liệt kê tình huống biên, ngoại lệ, sai sót của người dùng và xung đột nghiệp vụ cho từng module, kèm hành vi hệ thống mong đợi. Dùng làm đầu vào cho thiết kế, test case bổ sung và review với chuyên gia kế toán.

| Ký hiệu | Ý nghĩa |
| --- | --- |
| **S** (Source) | Có trong tài liệu gốc (scenario hoặc rule). Hành vi mong đợi lấy từ nguồn, cột Ref chỉ ID |
| **Đ** (Đề xuất) | Do người soạn bổ sung vì nguồn chưa nói tới. **Chưa được chuyên gia xác nhận.** Câu "Cần chốt" nghĩa là chưa có quyết định |
| P0 / P1 | Ưu tiên theo module tương ứng trong SRS. Với dòng **Đ** là đề xuất của người soạn |

Tổng **111** edge case: **60** có trong nguồn, **51** đề xuất bổ sung.

## 2. Danh sách edge case

### 1. Configuration, Hierarchy, Organization (Epic 1)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-CFG-01 | Business đổi tên danh mục; một Store đã override danh mục đó | Store chưa override nhận tên mới; Store đã override giữ cấu hình riêng; giao dịch lịch sử vẫn truy xuất được; giá trị tài chính không đổi | CFG-S04 | S | P0 | TC-CFG-04 |
| EC-CFG-02 | Cấu hình mới có Effective Date trong tương lai | Giao dịch kỳ hiện tại dùng cấu hình cũ, từ ngày hiệu lực dùng cấu hình mới; lịch sử không bị viết lại | CFG-S06 | S | P0 | TC-CFG-06 |
| EC-CFG-03 | Store ngừng hoạt động nhưng còn công nợ, nghĩa vụ chưa hoàn tất | Chặn tạo giao dịch mới; vẫn xem lịch sử; công nợ và nghĩa vụ vẫn được quản lý và thanh toán; không xóa dữ liệu | CFG-S07 | S | P0 | TC-CFG-07 |
| EC-CFG-04 | System bổ sung danh mục mặc định mới | Business thấy và có thể bật theo quyền; báo cáo cũ không thay đổi | CFG-S05 | S | P0 | TC-CFG-05, TC-CFG-11 |
| EC-CFG-05 | Tổng hợp báo cáo nhiều Store của một Business | Không cộng trùng giao dịch; xem được từng Store và tổng hợp | CFG-S01 | S | P0 | TC-CFG-01 |
| EC-CFG-06 | Giao dịch nhập sau nhưng có ngày phát sinh trước Effective Date của cấu hình mới | Cần chốt: dùng cấu hình hiệu lực tại ngày phát sinh hay ngày nhập. Đề xuất: theo ngày phát sinh, trừ khi kỳ đã Closed | CFG-S06, PER-008 | Đ | P0 | TC-CFG-06 |
| EC-CFG-07 | Hai phiên bản cấu hình cùng loại có khoảng Effective From/To chồng lấn | Chặn khi lưu và báo khoảng bị chồng; không tự ghi đè phiên bản cũ | CFG-S06 | Đ | P0 | TC-CFG-06 |
| EC-CFG-08 | Xóa override ở Store | Store quay về kế thừa Business; giao dịch đã ghi nhận giữ nguyên giá trị phân loại cũ | CFG-S02 | Đ | P1 | TC-CFG-02 |
| EC-CFG-09 | Store thêm danh mục trùng tên với danh mục Business | Cảnh báo trùng tên, yêu cầu xác nhận hoặc đổi tên; không gộp tự động | CFG-S03 | Đ | P1 | TC-CFG-03 |
| EC-CFG-10 | Danh mục bị vô hiệu hóa khi đã có giao dịch | Giao dịch cũ vẫn hiển thị đúng danh mục; không cho chọn cho giao dịch mới | CFG-S04 | Đ | P0 | TC-CFG-04 |
| EC-CFG-11 | Chuyển Store sang Business khác | Không hỗ trợ trong MVP vì một giao dịch không được thuộc nhiều Business. Cần quyết định có hỗ trợ hay không | FIN-007 | Đ | P1 | — |

### 2. Revenue (Epic 3)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-REV-01 | Bán hàng thu một phần | Revenue ghi theo giá trị bán; AR bằng phần chưa thu; không ghi Revenue theo số tiền đã thu | REV-S02 | S | P0 | TC-REV-02 |
| EC-REV-02 | Thu công nợ nhiều lần | Revenue không đổi qua các lần thu; AR giảm đúng; về 0 sau lần cuối | REV-S03 | S | P0 | TC-REV-03 |
| EC-REV-03 | Bán có giảm giá | Gross, Discount, Net hiển thị riêng; Cash theo số thực thu | REV-S04 | S | P0 | TC-REV-04 |
| EC-REV-04 | Khách trả hàng một phần | Revenue Adjustment, hoàn tiền nếu đã hoàn, nhập kho lại và đảo COGS tương ứng; hàng không bán lại được thì ghi tổn thất riêng | REV-S05, INV-S04 | S | P0 | TC-INV-05, TC-INV-06, TC-REV-05, TC-REV-06 |
| EC-REV-05 | Trả hàng vượt số lượng hoặc giá trị đã bán | Chặn; báo số tối đa còn trả được, tính cả các lần trả trước | REV-S05 | Đ | P0 | TC-REV-05, TC-REV-06 |
| EC-REV-06 | Nhận tiền đặt cọc chưa giao hàng | Cash tăng, Customer Advance (nghĩa vụ) tăng, Revenue = 0; chuyển sang Revenue khi giao, phần chưa giao vẫn là nghĩa vụ | REV-S06 | S | P0 | TC-REV-07, TC-REV-08 |
| EC-REV-07 | Khách hủy, cọc không được hoàn lại | Cần chính sách: hoàn cọc, hoặc chuyển phần giữ lại thành thu nhập khác có nguồn rõ ràng. Không tự chuyển thành Revenue | REV-S06 | Đ | P0 | TC-REV-07, TC-REV-08 |
| EC-REV-08 | Hủy giao dịch đã Posted và đã có thanh toán | Tạo Reversal liên kết giao dịch gốc; **Payment giữ nguyên Posted** (tiền vẫn nằm trong tài khoản), phân bổ được gỡ và số đã thu thành Unapplied Credit của khách; hoàn tiền cho khách là Payment chi riêng; dialog nêu rõ hệ quả; không xóa lịch sử | REV-S08, FIN-016, FIN-018 | S | P0 | TC-PER-07, TC-PER-08, TC-REV-10 |
| EC-REV-09 | Đối soát doanh thu nhiều kênh | Báo cáo tách theo Revenue Channel; không tạo Business riêng chỉ vì có nhiều kênh | REV-S07 | S | P0 | TC-REV-09 |
| EC-REV-10 | Giảm giá lớn hơn Gross Revenue làm Net Revenue âm | Chặn; số âm chỉ được biểu diễn bằng Adjustment, Refund hoặc Reversal | FIN-014, FIN-015 | Đ | P0 | — |
| EC-REV-11 | Trả hàng sau khi kỳ đã Closed | Không sửa kỳ cũ; tạo Adjustment ghi vào kỳ đang mở (hoặc mở lại kỳ theo quyền) và liên kết giao dịch gốc | PER-S02, PER-005 | Đ | P0 | TC-PER-02 |
| EC-REV-12 | Giao dịch ngoại tệ thiếu tỷ giá | Chặn; lưu giá trị gốc và giá trị quy đổi cùng tỷ giá, ngày áp dụng (chỉ khi bật đa tiền tệ) | FIN-010, FIN-011 | S | P1 | TC-CASH-11 |

### 3. Expense & Cost Behavior (Epic 4)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-EXP-01 | Chi phí chưa thanh toán | Expense ghi nhận, AP tăng, không có Cash Outflow | EXP-S02 | S | P0 | TC-EXP-02 |
| EC-EXP-02 | Thanh toán chi phí nhiều lần | Expense chỉ ghi một lần; AP giảm theo từng lần | EXP-S03 | S | P0 | TC-EXP-03 |
| EC-EXP-03 | Chi phí trả trước 12 tháng | Cash giảm, Prepaid Asset tăng; mỗi tháng ghi Expense 1/12; tổng 12 tháng bằng số đã trả | EXP-S07 | S | P0 | TC-EXP-08 |
| EC-EXP-04 | Hủy bảo hiểm giữa kỳ hoặc nhận hoàn phần chưa dùng | Phần Prepaid còn lại được đảo hoặc điều chỉnh theo hoàn tiền; không xóa các tháng đã ghi nhận | EXP-S07 | Đ | P1 | TC-EXP-08 |
| EC-EXP-05 | Chi phí định kỳ đến hạn nhưng chưa xác nhận | Tạo Draft hoặc nhắc xác nhận; không tự Post | EXP-S04 | S | P1 | TC-EXP-04 |
| EC-EXP-06 | Chi phí định kỳ có số tiền thay đổi mỗi kỳ | Giữ quy tắc định kỳ, xác nhận số thực từng kỳ; không dùng số kỳ trước cho mọi tháng | EXP-S08 | S | P1 | TC-EXP-09 |
| EC-EXP-07 | Phân bổ chi phí dùng chung (60/40) | Tổng phân bổ bằng số gốc; không nhân chi phí cho từng chi nhánh | EXP-S09 | S | P0 | TC-EXP-10 |
| EC-EXP-08 | Tỷ lệ phân bổ không bằng 100% | Chặn lưu, hiển thị phần thiếu hoặc thừa | EXP-S09 | Đ | P0 | TC-EXP-10 |
| EC-EXP-09 | Chia chi phí cho 3 chi nhánh (33,33% mỗi nơi) sinh số dư lẻ | Không làm tròn từng bước gây lệch tổng; phần dư gán theo quy tắc làm tròn đã cấu hình (ví dụ về chi nhánh lớn nhất) | FIN-012, FIN-013 | Đ | P0 | — |
| EC-EXP-10 | Phân bổ vào chi nhánh đã đóng | Chặn hoặc yêu cầu chọn chi nhánh khác; không tạo giao dịch trên Store đã ngừng hoạt động | CFG-S07 | Đ | P1 | TC-CFG-07 |
| EC-EXP-11 | Chi phí không có chứng từ | Cho ghi nếu có quyền; Document Status = Missing, cảnh báo, lọc được; không kết luận khoản chi hợp lệ về thuế | EXP-S10 | S | P0 | TC-EXP-12 |
| EC-EXP-12 | Hoa hồng tính trên Net Revenue, sau đó có trả hàng | Cơ sở tính theo cấu hình; cần chốt: điều chỉnh hoa hồng khi doanh thu bị trả hay giữ nguyên | EXP-S05 | Đ | P1 | TC-EXP-06 |
| EC-EXP-13 | Chi phí bán biến đổi nhập gộp, không tách cố định/biến đổi | Ghi tổng; phân tích tách chỉ khi người dùng nhập tách riêng | EXP-S06 | S | P1 | TC-EXP-07 |

### 4. Financial Accounts & Cash (Epic 2)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-CASH-01 | Chuyển tiền nội bộ | Tổng tiền không đổi; Revenue = 0, Expense = 0 | CASH-S01 | S | P0 | TC-CASH-01 |
| EC-CASH-02 | Chuyển tiền có phí ngân hàng | Nguồn giảm gồm phí, đích tăng đúng số chuyển, phí là Expense riêng; không ghi toàn bộ số chuyển là Expense | CASH-S02 | S | P0 | TC-CASH-02 |
| EC-CASH-03 | Tài khoản nguồn trùng tài khoản đích | Chặn | CASH-S01 | Đ | P0 | TC-CASH-01 |
| EC-CASH-04 | Chuyển giữa tài khoản khác tiền tệ | Bắt buộc tỷ giá; chênh lệch xử lý theo cấu hình | PAY-013, PAY-014 | S | P1 | TC-CASH-11 |
| EC-CASH-05 | Nhập số dư đầu kỳ | Không ghi là Revenue; có nguồn dữ liệu và ngày bắt đầu quản lý | CASH-S03 | S | P0 | TC-CASH-03 |
| EC-CASH-06 | Sửa số dư đầu kỳ sau khi đã có giao dịch hoặc đã đóng kỳ | Chỉ qua Adjustment có quyền và AuditLog; không sửa trực tiếp | CASH-S03, PER-003 | Đ | P0 | TC-CASH-03 |
| EC-CASH-07 | Tài khoản bị âm | Kiểm tra chính sách Negative Balance, cảnh báo nếu không cho phép; không âm thầm sửa số dư | CASH-S04 | S | P0 | TC-CASH-04, TC-CASH-05 |
| EC-CASH-08 | Hai giao dịch giống nhau về ngày, số tiền, tài khoản, mô tả | Cảnh báo nghi trùng; không tự xóa hay từ chối vì có thể hợp lệ; người dùng xác nhận | CASH-S05 | S | P0 | TC-CASH-06 |
| EC-CASH-09 | Chuyển tiền giữa hai Store cùng Business | Không tạo Revenue/Expense; báo cáo tổng hợp không cộng trùng | CASH-S01, CFG-S01 | Đ | P1 | TC-CASH-01, TC-CFG-01 |

### 5. Payments, Receivables, Payables (Epic 5)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-PAY-01 | Một lần thu cho nhiều khoản phải thu | Phân bổ theo từng khoản; tổng phân bổ không vượt số tiền thu | AR-S02, PAY-006 | S | P0 | TC-AR-02, TC-CASH-09, TC-REV-12 |
| EC-PAY-02 | Thu thừa công nợ | AR chỉ giảm tối đa số nợ; phần thừa là Unapplied Customer Credit; không thành Revenue | AR-S03 | S | P0 | TC-AR-03 |
| EC-PAY-03 | Dùng Unapplied Credit cho hóa đơn mới hoặc hoàn lại cho khách | Phân bổ được vào khoản mới; hoàn tiền tạo Cash Outflow liên kết credit | AR-S03 | Đ | P0 | TC-AR-03 |
| EC-PAY-04 | Thanh toán vượt số dư khoản phải trả | Phần thừa thành Unapplied Credit của nhà cung cấp, không thành doanh thu | AR-S03, AP-S02 | S | P0 | TC-AP-02, TC-AR-03 |
| EC-PAY-05 | Nhà cung cấp hoàn tiền | Ghi Refund hoặc Payable Adjustment; không là doanh thu bán hàng; không tự giảm Expense nếu không gắn nguồn | AP-S03 | S | P0 | TC-AP-03, TC-EXP-15 |
| EC-PAY-06 | Một khách có nhiều khoản phải thu | Mỗi khoản giữ nguồn riêng; Customer Overview tổng hợp; xem theo Due Date, Aging | AR-S01 | S | P0 | TC-AR-01 |
| EC-PAY-07 | Sửa hoặc hủy Payment đã được phân bổ | Tạo Reversal liên kết; công nợ liên quan khôi phục đúng; không xóa allocation cũ | FIN-016, FIN-018 | Đ | P0 | TC-PER-07, TC-PER-08 |
| EC-PAY-08 | Thu tiền cho khoản phải thu thuộc giao dịch đã bị Reversal | Chặn phân bổ vào khoản đã đảo; tiền nhận được thành Unapplied Credit | REV-S08 | Đ | P0 | TC-REV-10 |
| EC-PAY-09 | Khoản nợ đến hạn đúng ngày cuối kỳ hoặc ở biên nhóm Aging | Quy ước rõ biên (ngày đến hạn tính là chưa quá hạn hay quá 0 ngày) và dùng nhất quán trong báo cáo | AR-S01 | Đ | P1 | TC-AR-01 |
| EC-PAY-10 | Khách hàng hoặc nhà cung cấp bị vô hiệu hóa khi còn công nợ | Vẫn thu và trả được; không cho tạo giao dịch mới | AR-S01 | Đ | P1 | TC-AR-01 |
| EC-PAY-11 | Nợ khó đòi, xóa nợ | Chưa có trong tài liệu gốc. Cần quyết định có hỗ trợ không, nếu có thì xử lý bằng Adjustment có phê duyệt | — | Đ | P1 | — |

### 6. Inventory & COGS (Epic 6)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-INV-01 | Nhập kho | Tăng số lượng và giá trị tồn; chưa phát sinh COGS | INV-S01 | S | P0 | TC-INV-01 |
| EC-INV-02 | Bán hàng có giá vốn | COGS = số lượng × giá vốn, giảm tồn tương ứng | INV-S02 | S | P0 | TC-INV-02 |
| EC-INV-03 | Bán vượt tồn kho | Negative Stock tắt: chặn hoặc yêu cầu xử lý; bật: ghi theo chính sách và cảnh báo; không dùng giá vốn 0 | INV-S03 | S | P0 | TC-INV-03, TC-INV-04 |
| EC-INV-04 | Hàng trả lại bị hỏng | Revenue Adjustment, hoàn tiền nếu có, không nhập kho; ghi tổn thất riêng | INV-S04 | S | P0 | TC-INV-05, TC-INV-06 |
| EC-INV-05 | Hàng thất thoát | Giảm số lượng và giá trị tồn; ghi Inventory Loss hoặc Expense theo cấu hình; không là Sales Revenue | INV-S05 | S | P0 | TC-INV-07 |
| EC-INV-06 | Điều chỉnh giá nhập sau khi đã bán một phần | Điều chỉnh giá trị tồn; phần đã bán ảnh hưởng COGS xử lý rõ; không sửa lịch sử nhập kho | INV-S06 | S | P0 | TC-INV-08 |
| EC-INV-07 | Bán khi tồn âm, sau đó nhập hàng với giá khác | Cần quy tắc bù giá vốn: điều chỉnh COGS đã ghi theo giá nhập thực khi hàng về | INV-S03, INV-S06 | Đ | P1 | TC-INV-03, TC-INV-04, TC-INV-08 |
| EC-INV-08 | Nhập kho giá 0 (hàng tặng, mẫu) | Chỉ cho phép với loại nghiệp vụ định nghĩa rõ; ghi nhận số lượng, giá trị 0 | FIN-014 | Đ | P1 | — |
| EC-INV-09 | Trả hàng cho nhà cung cấp | Giảm tồn, giảm AP hoặc tạo Refund; không là doanh thu | AP-S03 | Đ | P1 | TC-AP-03, TC-EXP-15 |
| EC-INV-10 | Kiểm kê chênh lệch | Tạo điều chỉnh tồn có lý do và AuditLog; không sửa số lượng trực tiếp | INV-S05 | Đ | P1 | TC-INV-07 |
| EC-INV-11 | Business không dùng Inventory nhưng muốn có COGS | Cho nhập giá vốn thủ công ở mức giao dịch hoặc kỳ, gắn nhãn nguồn; liên quan vấn đề V5 ở docs/07 | INV-S02 | Đ | P0 | TC-INV-02 |

### 7. Tax & Fee (Epic 7)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-TAX-01 | Thuế dự kiến | Ghi là Estimated, không coi là Confirmed; ảnh hưởng Forecast nếu đưa vào kế hoạch | TAX-S01 | S | P1 | TC-TAX-01 |
| EC-TAX-02 | Xác nhận nghĩa vụ thuế | Chuyển Estimated sang Confirmed hoặc tạo phiên bản xác nhận; lưu nguồn và ngày; không tạo nghĩa vụ trùng | TAX-S02 | S | P1 | TC-TAX-02 |
| EC-TAX-03 | Thanh toán thuế một phần | Tax Paid và Outstanding đúng; không tạo thêm nghĩa vụ | TAX-S03 | S | P1 | TC-TAX-03 |
| EC-TAX-04 | Quy tắc thuế đổi theo ngày hiệu lực | Giao dịch trước ngày hiệu lực giữ quy tắc cũ; nghĩa vụ cũ không tự đổi; muốn đổi phải Adjustment | TAX-S04 | S | P1 | TC-TAX-04 |
| EC-TAX-05 | Giá bán đã bao gồm hoặc chưa bao gồm thuế | Cần cấu hình rõ cách tách thuế khỏi Revenue; không tính thuế hai lần | TAX-S01 | Đ | P1 | TC-TAX-01 |
| EC-TAX-06 | Nộp thừa hoặc được hoàn thuế | Phần thừa thành khoản phải thu từ cơ quan thuế hoặc Adjustment; không là Revenue | TAX-S03 | Đ | P1 | TC-TAX-03 |
| EC-FEE-01 | Doanh thu qua sàn có phí sàn và phí thanh toán | Ghi Gross Revenue 1.000.000, phí riêng 50.000 và 10.000, Net Settlement 940.000; không chỉ ghi Revenue 940.000 | FEE-S01 | S | P0 | TC-FEE-01 |
| EC-FEE-02 | Phí phát sinh nhưng chưa bị trừ khỏi tài khoản | Ghi Fee Expense theo ngày phát sinh; theo dõi Payable hoặc Settlement Receivable; không giảm Cash trước khi tiền bị trừ | FEE-S02 | S | P0 | TC-FEE-02 |
| EC-FEE-03 | Đơn hoàn hoặc hủy sau khi sàn đã thu phí | Cần chốt sàn có hoàn phí hay không; ghi theo thực tế đối soát, không tự đảo phí | FEE-S01 | Đ | P1 | TC-FEE-01 |
| EC-FEE-04 | Net Settlement thực nhận khác Gross trừ các loại phí | Hiển thị chênh lệch chưa giải thích để đối soát; không tự điều chỉnh Revenue | FEE-S01 | Đ | P1 | TC-FEE-01 |

### 8. Assets, Liabilities, Equity (Epic 8)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-FIN-01 | Nhận khoản vay | Cash và Loan Liability cùng tăng; Revenue = 0; Profit không đổi | FIN-S01 | S | P1 | TC-FIN-01 |
| EC-FIN-02 | Trả nợ gốc và trả lãi | Gốc giảm Cash và Liability, không là Expense; lãi là Financial Expense, không giảm gốc | FIN-S02, FIN-S03 | S | P1 | TC-FIN-02, TC-FIN-03 |
| EC-FIN-03 | Một khoản chi trả gộp cả gốc và lãi | Bắt buộc tách thành hai phần trước khi ghi nhận | FIN-S02, FIN-S03 | Đ | P1 | TC-FIN-02, TC-FIN-03 |
| EC-FIN-04 | Góp vốn và rút vốn | Ảnh hưởng Cash và Equity; không là Revenue hay Operating Expense | FIN-S04, FIN-S05 | S | P1 | TC-FIN-04, TC-FIN-05 |
| EC-FIN-05 | Mua tài sản | Cash giảm, Asset tăng; Expense không tăng toàn bộ giá mua | FIN-S06 | S | P1 | TC-EXP-14, TC-FIN-06 |
| EC-FIN-06 | Khấu hao quản trị | Ghi Expense hàng tháng theo lịch; gắn nhãn Management Depreciation, không nhận là khấu hao thuế | FIN-S07 | S | P1 | TC-FIN-07 |
| EC-FIN-07 | Tài sản nhỏ dưới ngưỡng vốn hóa | Cần chốt ngưỡng cấu hình: ghi thẳng Expense hay ghi tài sản | FIN-S06 | Đ | P1 | TC-EXP-14, TC-FIN-06 |
| EC-FIN-08 | Thanh lý hoặc bán tài sản | Chưa có scenario gốc. Ghi chênh lệch giữa giá bán và Book Value là lãi/lỗ riêng, không là Sales Revenue | FIN-S06 | Đ | P1 | TC-EXP-14, TC-FIN-06 |
| EC-FIN-09 | Business chưa quản lý đủ tài sản, nợ, vốn | Báo cáo cân đối đánh dấu Partial Management View, không tuyên bố cân đối đầy đủ | FR-INT-08 | S | P1 | — |

### 9. Budget & Forecast (Epic 10)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-BUD-01 | Chi thực tế dưới ngân sách | Remaining và Utilization đúng (80% khi chi 8/10 triệu) | BUD-S01 | S | P1 | TC-BUD-01 |
| EC-BUD-02 | Vượt ngân sách | Variance dương và %, cảnh báo vượt | BUD-S02 | S | P1 | TC-BUD-02 |
| EC-BUD-03 | Forecast dòng tiền có khoản chưa chắc chắn | Đánh dấu Forecast, không hiển thị như tiền thực tế | BUD-S03 | S | P1 | TC-BUD-03 |
| EC-BUD-04 | Ngân sách bằng 0 nhưng có chi thực tế | Không chia cho 0; hiển thị Variance tuyệt đối, % là N/A | BUD-S02 | Đ | P1 | TC-BUD-02 |
| EC-BUD-05 | Danh mục có ngân sách bị đổi tên hoặc gộp | Ngân sách theo dõi qua ID danh mục, không theo tên | CFG-S04 | Đ | P1 | TC-CFG-04 |

### 10. Period Closing, Audit, Workflow (Epic 11)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-PER-01 | Đóng kỳ | Open → Closing → Closed, có kiểm tra và xác nhận; lưu Report Snapshot | PER-S01 | S | P1 | TC-PER-01 |
| EC-PER-02 | Đóng kỳ khi còn giao dịch Draft hoặc Pending Approval | Hiển thị danh sách tồn đọng; chặn hoặc yêu cầu xử lý/xác nhận ngoại lệ theo cấu hình | PER-S01 | Đ | P1 | TC-PER-01 |
| EC-PER-03 | Sửa giao dịch thuộc kỳ Closed | Không sửa trực tiếp; cần quyền đặc biệt; Adjustment hoặc mở lại kỳ; ghi AuditLog | PER-S02, PER-003, PER-004 | S | P1 | TC-PER-02, TC-PER-04 |
| EC-PER-04 | Mở lại kỳ | Chỉ người có quyền; bắt buộc lý do; ghi thời điểm và người; sau điều chỉnh phải đóng lại | PER-S03, PER-007 | S | P1 | TC-PER-03 |
| EC-PER-05 | Cấu hình mới có hiệu lực trong khi kỳ đã Closed | Báo cáo kỳ đã khóa không tự đổi | PER-008, PER-006 | S | P1 | TC-PER-05 |
| EC-PER-06 | Mở lại kỳ N khi kỳ N+1 đã Closed | Cần chốt: chặn, hoặc cho phép và buộc kiểm tra lại số dư đầu kỳ N+1 | PER-S03 | Đ | P1 | TC-PER-03 |
| EC-PER-07 | Nhập giao dịch có ngày thuộc kỳ Closed | Chặn hoặc chuyển thành Adjustment vào kỳ mở theo quyền | PER-003 | Đ | P1 | — |
| EC-PER-08 | Hai người cùng thực hiện đóng hoặc mở kỳ | Chỉ một thao tác thành công; thao tác còn lại nhận thông báo trạng thái hiện tại | PER-002 | Đ | P1 | — |
| EC-PER-09 | Người dùng bị thu hồi quyền khi đang thao tác | Kiểm quyền tại thời điểm lưu, không chỉ lúc mở màn hình | FIN-008 | Đ | P0 | TC-PER-09 |

### 11. Cross-cutting (nhiều module)

| ID | Tình huống | Hành vi mong đợi | Ref | Nguồn | Ưu tiên | Test hiện có |
| --- | --- | --- | --- | --- | --- | --- |
| EC-X-01 | Hai người cùng sửa một giao dịch | Dùng khóa lạc quan (version); người lưu sau nhận thông báo xung đột, không ghi đè im lặng | FIN-017 | Đ | P0 | TC-PER-06 |
| EC-X-02 | Gửi lại cùng request tạo Payment (mạng lỗi, bấm đúp) | Idempotency key; không tạo Payment trùng | REV-S01 | Đ | P0 | TC-REV-01 |
| EC-X-03 | Tổng các dòng chi tiết lệch tổng báo cáo vì làm tròn | Không làm tròn trung gian; quy tắc làm tròn cấu hình; tổng chi tiết khớp tổng báo cáo | FIN-012, FIN-013, CAL-003 | S | P0 | TC-INVT-16 |
| EC-X-04 | Giao dịch lúc 23:59 ngày cuối kỳ hoặc khác múi giờ | Dùng múi giờ cấu hình của Business để xác định kỳ; lưu thời điểm gốc dạng UTC | PER-001 | Đ | P0 | — |
| EC-X-05 | Import Excel có một số dòng lỗi | Báo lỗi theo dòng; cần chốt: nhập các dòng hợp lệ hoặc hủy toàn bộ. Đề xuất: xem trước, người dùng chọn | FR-IMP | Đ | P1 | — |
| EC-X-06 | Import lại cùng file | Phát hiện dòng nghi trùng theo CASH-S05; không tự nhân đôi | CASH-S05 | Đ | P1 | TC-CASH-06 |
| EC-X-07 | Giao dịch có ngày trong tương lai | Cho phép như dự kiến chỉ với loại phù hợp (lịch, Forecast); ghi nhận Posted thì cảnh báo | FIN-004 | Đ | P1 | — |
| EC-X-08 | Báo cáo không có dữ liệu hoặc mẫu số bằng 0 (tỷ suất lợi nhuận) | Hiển thị 0 hoặc N/A có chú thích; không lỗi, không NaN | CAL-001 | Đ | P0 | — |
| EC-X-09 | Người dùng muốn xóa giao dịch nhập nhầm đã Posted | Chỉ Reversal hoặc Cancel có lý do; không xóa cứng | FIN-016, FIN-017 | S | P0 | TC-PER-06, TC-PER-07 |
| EC-X-10 | Sửa số liệu ngay trên báo cáo | Không cho phép; chỉ drill-down về giao dịch nguồn để sửa | FIN-020, FIN-021 | S | P0 | — |
| EC-X-11 | Giá trị tiền rất lớn hoặc có phần thập phân (VND) | Dùng decimal, không dùng float; hiển thị theo định dạng tiền tệ của Business | FIN-012 | Đ | P0 | — |

## 3. Việc cần quyết định (các dòng Đ có "Cần chốt")

| ID | Câu hỏi |
| --- | --- |
| EC-CFG-06 | Giao dịch nhập sau nhưng có ngày phát sinh trước Effective Date của cấu hình mới |
| EC-CFG-11 | Chuyển Store sang Business khác |
| EC-REV-07 | Khách hủy, cọc không được hoàn lại |
| EC-EXP-12 | Hoa hồng tính trên Net Revenue, sau đó có trả hàng |
| EC-PAY-11 | Nợ khó đòi, xóa nợ |
| EC-FEE-03 | Đơn hoàn hoặc hủy sau khi sàn đã thu phí |
| EC-FIN-07 | Tài sản nhỏ dưới ngưỡng vốn hóa |
| EC-FIN-08 | Thanh lý hoặc bán tài sản |
| EC-PER-06 | Mở lại kỳ N khi kỳ N+1 đã Closed |
| EC-X-05 | Import Excel có một số dòng lỗi |

## 4. Khoảng trống test

2/60 edge case có trong nguồn chưa tra được test case nào qua cột Ref (khớp ID tường minh, có thể bỏ sót nếu test không ghi Ref). Mọi dòng **Đ** chưa có test vì chưa có trong tài liệu gốc.

EC-FIN-09, EC-X-10

Bước tiếp theo: sau khi chốt mục 3, chuyển các dòng đã chốt thành test case trong `docs/04` và story/AC trong `docs/03`, rồi chạy lại `tools/gen_traceability.py`.
