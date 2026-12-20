# Business Financial OS – Iconography Specification

> **Trạng thái: Đề xuất, chờ designer và chủ sản phẩm duyệt.** Mở rộng `04` §6 (Iconography) và `05` §11–13. Các tên icon trong mục 5–7 đã được kiểm tra tồn tại trong Lucide bằng `tools/check_icons.py` (xem mục 10). Giá trị stroke và một số lựa chọn icon là đề xuất thiết kế, chưa có mockup xác nhận.

## 1. Phạm vi

`04` §6 chỉ định Lucide, 6 cỡ, vài quy tắc và 20 icon điều hướng/hành động. Tài liệu này bổ sung: quy tắc stroke và màu, bộ icon cho **trạng thái, loại tài khoản, loại giao dịch, dòng tiền, tồn kho, nguồn cấu hình**, quy tắc truy cập, và cách quản trị thư viện. Các giá trị trong `04` §6.2 (cỡ) và §6.4 (20 icon) vẫn đúng và được giữ nguyên ở mục 5.

## 2. Nguyên tắc

1. **Icon bổ trợ, không thay thế chữ.** Mọi trạng thái tài chính phải có **chữ + màu + icon**. Không dùng icon hoặc màu làm cách duy nhất (`04` §14.2 "Không phụ thuộc màu sắc").
2. **Một bộ, một phong cách.** Chỉ Lucide, outline. Không trộn icon filled hoặc bộ khác.
3. **Một khái niệm, một icon.** Cùng một khái niệm dùng cùng một icon ở mọi màn hình. Cho phép hai khái niệm *cùng họ nghĩa* dùng chung icon (ví dụ Paid và Settled đều là "đã hoàn tất") nhưng luôn có nhãn chữ đi kèm. Danh sách trường hợp dùng chung ở mục 8.
4. **Số tiền không dùng icon tiền tệ.** Ký hiệu tiền (₫, $) là chữ, do `FinancialAmount` render theo locale (xem `09` K-09). Không dùng icon `dollar-sign` thay cho ký hiệu tiền của Business, vì Business có thể dùng VND.
5. **Không dùng icon trang trí.** Icon không mang thông tin thì không đặt (`04` §6.3).

## 3. Kích thước và căn chỉnh

Giữ nguyên thang cỡ ở `04` §6.2. Đặt tên token:

| Token | Cỡ | Dùng cho |
| --- | --- | --- |
| `icon-size-xs` | 14px | Metadata nội dòng, badge nhỏ |
| `icon-size-sm` | 16px | Button, label, ô bảng, badge trạng thái |
| `icon-size-md` | 18px | Điều hướng (Sidebar, Bottom Nav) |
| `icon-size-lg` | 20px | Hành động ở đầu section |
| `icon-size-xl` | 24px | Feature icon, header Dialog |
| `icon-size-2xl` | 32px | Empty State |

Quy tắc căn chỉnh:
- Icon trong Button: 16px (Button sm, md), 18px (Button lg). Khoảng cách icon–chữ là `spacing-2` (8px); với Button sm là `spacing-1` (4px).
- Icon cạnh chữ nội dòng: cỡ icon bằng cỡ chữ (14px chữ dùng icon 14 hoặc 16px), căn giữa theo trục dọc với dòng chữ (`display: inline-flex; align-items: center`).
- Vùng bấm: IconButton luôn có vùng bấm tối thiểu `control-height-sm` (32px) trên desktop và `touch-target-min` (44px) trên mobile, dù icon chỉ 16–20px (`09` §7).
- Không phóng to icon để lấp chỗ. Muốn nhấn mạnh thì dùng nền tròn `radius-full` với `status-*-bg`.

## 4. Stroke và màu

| Thuộc tính | Giá trị đề xuất | Ghi chú |
| --- | --- | --- |
| Stroke width | **1.75px** cho mọi cỡ | Lucide mặc định 2px. Ở cỡ 14–18px, 2px nhìn nặng hơn chữ Inter 400/500. Cần designer xác nhận trên màn hình thật. Nếu giữ mặc định thì đặt `stroke-width: 2` trong một chỗ duy nhất |
| Stroke linecap/linejoin | round (mặc định Lucide) | |
| Màu mặc định | `currentColor` | Icon kế thừa màu chữ của phần tử cha |
| Icon trạng thái | Token `--icon-*` ở `09` §8 | `--icon-success` (success-500), `--icon-warning` (warning-600), `--icon-danger` (danger-500), `--icon-info` (info-500). Các giá trị này đạt 3:1 trên nền trắng (`09` mục 4); `success-500` đạt 3,24:1 |
| Icon trên nền nhạt `status-*-bg` | Dùng `--status-*-fg` | Tương phản chữ ≥ 4,5:1 |
| Icon disabled | `--color-text-disabled` | Được miễn tương phản |

Màu không mang nghĩa riêng ngoài các token trên. Không dùng `brand` cho icon trạng thái.

## 5. Điều hướng và chức năng

<!-- ICONS:BEGIN -->
### 5.1 Điều hướng chính (giữ nguyên `04` §6.4)

| Chức năng | Icon |
| --- | --- |
| Overview | `layout-dashboard` |
| Revenue | `trending-up` |
| Expenses | `trending-down` |
| Finance | `wallet` |
| Payments | `credit-card` |
| Receivables | `arrow-down-left` |
| Payables | `arrow-up-right` |
| Inventory | `package` |
| Reports | `chart-no-axes-combined` |
| Organization | `building-2` |
| Approvals | `clipboard-check` |
| Settings | `settings` |

### 5.2 Điều hướng và đối tượng bổ sung (đề xuất)

| Chức năng | Icon |
| --- | --- |
| Customers | `users` |
| Suppliers | `truck` |
| Branch / Store | `store` |
| Department | `network` |
| Project | `folder-kanban` |
| Revenue Channel | `waypoints` |
| Tax | `percent` |
| Fees | `receipt-cent` |
| Assets | `factory` |
| Loans | `hand-coins` |
| Budget | `target` |
| Forecast | `chart-line` |
| Period Closing | `lock` |
| Audit Log | `history` |
| Roles and Permissions | `shield-check` |
| Help | `circle-help` |
| Profile | `user` |
| Sign out | `log-out` |

### 5.3 Hành động chung (giữ nguyên `04` §6.4, bổ sung)

| Hành động | Icon |
| --- | --- |
| Search | `search` |
| Notifications | `bell` |
| Add | `plus` |
| Edit | `pencil` |
| Delete (chỉ cho Draft) | `trash-2` |
| Filter | `list-filter` |
| Export | `download` |
| More (hàng ngang) | `ellipsis` |
| More (hàng dọc, trong bảng) | `ellipsis-vertical` |
| Import | `upload` |
| Save | `save` |
| Confirm | `check` |
| Cancel, Close | `x` |
| Reverse (đảo giao dịch) | `undo-2` |
| Duplicate | `copy` |
| Attach document | `paperclip` |
| Print | `printer` |
| Refresh | `refresh-cw` |
| Sort | `arrow-up-down` |
| View | `eye` |
| Hide | `eye-off` |
| Link to source (drill-down) | `external-link` |
| Expand / Collapse | `chevron-down`, `chevron-up` |
| Navigate next / back | `chevron-right`, `chevron-left` |
| Date | `calendar` |
| Date range | `calendar-range` |
| Column settings | `sliders-horizontal` |
| Collapse / expand sidebar | `panel-left-close`, `panel-left-open` |
| Mobile menu | `menu` |

Hành động hủy giao dịch Posted dùng **Reverse** (`undo-2`), không dùng `trash-2`. `trash-2` chỉ xuất hiện với dữ liệu Draft hoặc cấu hình chưa dùng (`FIN-016`, `FIN-017`).

## 6. Trạng thái tài chính

Dùng cho `FinancialStatusBadge` (`05` §26). Cột "Tông" là token `status-*` của badge.

### 6.1 Event Status

| Giá trị | Icon | Tông |
| --- | --- | --- |
| Draft | `file-pen` | neutral |
| PendingApproval | `clock` | warning |
| Approved | `circle-check` | info |
| Posted | `book-check` | success |
| Reversed | `undo-2` | neutral |
| Cancelled | `ban` | neutral |

### 6.2 Payment Status

| Giá trị | Icon | Tông |
| --- | --- | --- |
| Unpaid | `circle` | warning |
| PartiallyPaid | `chart-pie` | info |
| Paid | `check-check` | success |
| Unapplied | `unlink` | info |
| Reversed | `undo-2` | neutral |
| NotApplicable | `minus` | neutral |

### 6.3 Receivable / Payable Status

| Giá trị | Icon | Tông |
| --- | --- | --- |
| Open | `circle-dot` | info |
| PartiallySettled | `chart-pie` | info |
| Settled | `check-check` | success |
| Disputed | `flag` | danger |
| WrittenOff | `file-x` | neutral |
| Cancelled | `ban` | neutral |
| Overdue (suy từ DueDate, hiển thị cùng Open/PartiallySettled) | `alarm-clock` | danger |

### 6.4 Period, Tax, Forecast, Document

| Nhóm | Giá trị | Icon | Tông |
| --- | --- | --- | --- |
| Period | Open | `lock-open` | success |
| Period | Closing | `hourglass` | warning |
| Period | Closed | `lock` | neutral |
| Tax Obligation | Estimated | `circle-dashed` | warning |
| Tax Obligation | Confirmed | `circle-check` | info |
| Tax Obligation | PartiallyPaid | `chart-pie` | info |
| Tax Obligation | Paid | `check-check` | success |
| Tax Obligation | Adjusted | `pencil-line` | neutral |
| Forecast Certainty | Actual | `check` | neutral |
| Forecast Certainty | Committed | `calendar-check` | info |
| Forecast Certainty | Estimated | `circle-dashed` | warning |
| Document Status | Present | `paperclip` | neutral |
| Document Status | Missing | `file-warning` | warning |

Forecast không được hiển thị giống Actual (`04` §9.4, `05` §27.5): ngoài icon, cần nhãn chữ và kiểu đường nét đứt trên chart.

## 7. Loại đối tượng nghiệp vụ

### 7.1 Account Type

| Giá trị | Icon |
| --- | --- |
| Cash | `banknote` |
| Bank | `landmark` |
| EWallet | `smartphone` |
| PaymentGateway | `qr-code` |
| Other | `circle-ellipsis` |

### 7.2 Transaction Type

| Giá trị | Icon |
| --- | --- |
| IncomeReceipt | `banknote-arrow-down` |
| ExpensePayment | `banknote-arrow-up` |
| ReceivableCollection | `circle-arrow-down` |
| PayableSettlement | `circle-arrow-up` |
| AccountTransfer | `arrow-left-right` |
| LoanReceipt | `hand-coins` |
| LoanRepayment | `receipt` |
| OwnerContribution | `circle-plus` |
| OwnerWithdrawal | `circle-minus` |
| AssetPurchase | `factory` |
| TaxPayment | `percent` |
| Refund | `rotate-ccw` |

### 7.3 Cash Flow Class

| Giá trị | Icon |
| --- | --- |
| Operating | `activity` |
| Investing | `sprout` |
| Financing | `hand-coins` |

### 7.4 Inventory Movement

| Giá trị | Icon |
| --- | --- |
| Purchase | `package-plus` |
| Sale | `package-minus` |
| Return | `rotate-ccw` |
| Adjustment | `sliders-horizontal` |
| Loss | `package-x` |
| Damage | `triangle-alert` |

### 7.5 Nguồn cấu hình (Configuration Source)

Dùng cho `ConfigurationSourceBadge` và `InheritanceTree` (`05` §11.2).

| Giá trị | Icon |
| --- | --- |
| Inherited from System | `layers` |
| Inherited from Business | `building-2` |
| Defined at Branch | `store` |
| Overridden | `git-branch` |
| Scheduled change (Effective From trong tương lai) | `calendar-clock` |

### 7.6 Thông báo hệ thống (Alert, Toast, Banner)

| Loại | Icon |
| --- | --- |
| Info | `info` |
| Success | `circle-check` |
| Warning | `triangle-alert` |
| Danger (lỗi chặn thao tác) | `octagon-alert` |
| Lỗi hiển thị cạnh field | `circle-alert` |
<!-- ICONS:END -->

## 8. Trường hợp dùng chung icon (chấp nhận được)

Các cặp dưới đây dùng cùng icon vì cùng họ nghĩa. **Luôn có nhãn chữ**, và không đặt hai giá trị này trong cùng một cột mà chỉ phân biệt bằng icon.

| Icon | Dùng cho | Ghi chú |
| --- | --- | --- |
| `check-check` | Paid, Settled, Tax Paid | Đã hoàn tất thanh toán |
| `chart-pie` | PartiallyPaid, PartiallySettled, Tax PartiallyPaid | Thanh toán một phần |
| `undo-2` | Reverse (hành động), Reversed (trạng thái) | Hành động và kết quả của nó |
| `ban` | Cancelled (Event, AR/AP) | |
| `circle-dashed` | Tax Estimated, Forecast Estimated | Số chưa chắc chắn |
| `hand-coins` | Loans (điều hướng), LoanReceipt, Financing | Vốn vay |
| `factory` | Assets, AssetPurchase | |
| `percent` | Tax, TaxPayment | |
| `rotate-ccw` | Refund, Return | Hoàn trả |
| `building-2` | Organization, Inherited from Business | |
| `store` | Branch, Defined at Branch | |
| `circle-check` | Approved, Tax Confirmed, Success alert | Ba nghĩa khác nhau nhưng đều là "đã xác nhận"; luôn có chữ |

## 9. Quy tắc truy cập (Accessibility)

| Tình huống | Yêu cầu |
| --- | --- |
| Icon trang trí cạnh chữ | `aria-hidden="true"`, không focus được |
| Icon mang thông tin nhưng đã có chữ cạnh bên | `aria-hidden="true"`; chữ là nội dung chính |
| Icon-only button | `aria-label` mô tả hành động ("Đảo giao dịch", không phải "undo"), kèm Tooltip (`04` §6.3) |
| Icon-only mang trạng thái (hiếm, ví dụ ô bảng hẹp) | Có `title` hoặc Tooltip và `role="img"` với `aria-label` đầy đủ, ví dụ "Quá hạn 12 ngày" |
| Trạng thái chỉ khác nhau bằng màu | Không chấp nhận; luôn cần nhãn chữ hoặc icon khác nhau |
| Hướng icon | Ứng dụng chỉ có ngôn ngữ trái-sang-phải; không lật icon. `arrow-down-left` (Receivables) và `arrow-up-right` (Payables) giữ nguyên hướng |
| Ngôn ngữ nhãn | Nhãn tiếng Việt theo `docs/` cho giao diện tiếng Việt; tên icon trong code là tiếng Anh |

Nghĩa của hai mũi tên điều hướng cần được giải thích lần đầu cho người mới: `arrow-down-left` = tiền vào (phải thu), `arrow-up-right` = tiền ra (phải trả). Bổ sung tooltip hoặc nhãn ở Sidebar khi thu gọn.

## 10. Quản trị thư viện

1. **Ghim phiên bản.** Khoá phiên bản `lucide-react` trong `package.json` (không dùng `latest`). Phiên bản dùng để kiểm tra các tên ở trên là `lucide-static` 1.94.0; khi nâng cấp, chạy lại kiểm tra bên dưới vì Lucide có thể đổi tên hoặc loại icon.
2. **Một registry duy nhất.** Tạo module `icons` ánh xạ tên ngữ nghĩa sang component, ví dụ `Icon.status.posted`, `Icon.nav.revenue`, `Icon.account.bank`. Code tính năng **không** import trực tiếp từ `lucide-react`. Việc đổi icon chỉ sửa một chỗ.
3. **Import theo tên** để tree-shaking hoạt động; không import cả bộ.
4. **Icon tùy biến.** Chỉ tạo khi Lucide không có biểu tượng phù hợp. Yêu cầu: viewBox 24×24, stroke theo mục 4, outline, được designer duyệt, đặt trong cùng registry. Hiện **chưa có** nhu cầu icon tùy biến trong các danh sách trên.
5. **Kiểm tra tự động.** Chạy kiểm tra tên icon trong CI khi thay đổi tài liệu hoặc nâng cấp thư viện:

```bash
npm i lucide-static
python3 tools/check_icons.py node_modules/lucide-static/icons
```

6. **Test thành phần.** `FinancialStatusBadge` có test ánh xạ trạng thái sang (icon, nhãn, tông) cho toàn bộ giá trị ở mục 6 (`05` §26 đã yêu cầu test cho status mapping).

## 11. Việc chưa làm trong đợt này

- Chưa có mockup xác nhận stroke 1.75px và độ rõ của các icon ở 14–16px.
- Chưa kiểm tra các cặp icon dễ nhầm trong cùng một bảng thực tế (ví dụ `circle-dot` Open và `circle` Unpaid).
- Chưa có icon cho đơn vị tiền tệ ngoài chữ; đa tiền tệ thuộc phase sau.
- Chưa xác định bộ icon cho Revenue Type và Expense Category (người dùng tự cấu hình danh mục, cần cơ chế chọn icon riêng hoặc không dùng icon).
