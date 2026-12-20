# Business Financial OS – Component Specification Addendum

> **Trạng thái: Đề xuất, chờ designer, tech lead và chủ sản phẩm duyệt.** Bổ sung cho `05` §11–§34. Theo định dạng `05` §34 (13 mục), được rút gọn thành các khối: Mục đích, Anatomy, API, Variants/Sizes/States, Tương tác, Accessibility, Responsive, Do/Don't, Tests.
>
> Cột "Màn hình dùng" tra theo từ khóa trong `docs/ux/07`, **chưa rà thủ công**; xem như gợi ý để xác nhận phạm vi, không phải danh sách chính thức.

## 1. Phạm vi và nguyên tắc

| Phần | Nội dung | Số lượng |
| --- | --- | --- |
| A | Component có trong inventory (`05` §11.2) nhưng chưa có đặc tả | 10 |
| B | Component mới, chưa có trong inventory | 5 |
| C | Đính chính và mở rộng đặc tả hiện có (phát hiện khi đối chiếu `docs/01` và `docs/02`) | 6 |

Nguyên tắc áp dụng (`05` §37): không tạo component mới nếu component hiện có đáp ứng được (vì vậy `MultiSelect` là mở rộng của Combobox, `Banner` là mở rộng của Alert); component không tự tính số liệu tài chính, không tự quyết định quyền truy cập; tiền là chuỗi decimal; mọi trạng thái (Loading, Empty, Error, Disabled) được xử lý; không chỉ dùng màu để truyền nghĩa. Token màu, icon, motion dùng theo `09`, `10`, `11`.

**Ưu tiên theo giai đoạn** theo `05` §35 (roadmap): mỗi component ghi P0 hoặc P1 theo inventory; component mới ghi ưu tiên đề xuất theo màn hình P0/P1 cần đến nó.

---

## A. Component có trong inventory, chưa có đặc tả

### A1. SearchInput (P0)
**Mục đích.** Ô tìm kiếm cục bộ trong một màn hình hoặc bảng. Tìm kiếm toàn cục là `CommandPalette` (A5).
**Màn hình dùng.** SCR-SHELL-001 (Topbar), các màn danh sách.

**API**
```ts
interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;          // mỗi lần gõ
  onSearch?: (query: string) => void;         // sau debounce, hoặc khi nhấn Enter
  debounceMs?: number;                        // mặc định 300
  minLength?: number;                         // mặc định 0
  loading?: boolean;
  placeholder?: string;
  size?: "sm" | "md" | "lg";                  // 32 / 40 / 44px (09 §7)
  disabled?: boolean;
  "aria-label": string;                       // bắt buộc nếu không có <label>
}
```
**Anatomy.** Icon `search` bên trái, input, nút xóa (`x`) khi có giá trị, spinner khi `loading`.
**States.** Default, Hover, Focus, Filled (có nút xóa), Loading, Disabled.
**Tương tác.** `Esc` xóa nội dung (khi có giá trị) rồi mới thoát focus; `Enter` gọi `onSearch` ngay; `onSearch` không gọi khi dưới `minLength`.
**Accessibility.** `<input type="search">` có label; nút xóa là `button` có `aria-label` "Xóa tìm kiếm"; số kết quả sau khi tìm thông báo qua `aria-live="polite"` do màn hình chứa component cung cấp.
**Responsive.** Mobile: rộng 100%; chiều cao 44px.
**Do / Don't.** Do: hiển thị rõ trạng thái "Không có kết quả" ở danh sách, không ở ô. Don't: tự gọi API, tự lọc dữ liệu.
**Tests.** Debounce đúng; `Esc` xóa; `minLength`; `aria-label`; không gọi `onSearch` khi `disabled`.

### A2. DropdownMenu (P0)
**Mục đích.** Menu thao tác (hành động trên hàng bảng, nút "Thêm", "Xuất").
**Màn hình dùng.** Hầu hết màn danh sách và chi tiết.

**API**
```ts
type MenuItem =
  | { type: "item"; id: string; label: string; icon?: IconName; disabled?: boolean; disabledReason?: string;
      destructive?: boolean; shortcut?: string; onSelect: () => void }
  | { type: "checkbox"; id: string; label: string; checked: boolean; onCheckedChange: (v: boolean) => void }
  | { type: "radio-group"; id: string; value: string; onValueChange: (v: string) => void; options: {value: string; label: string}[] }
  | { type: "separator" }
  | { type: "label"; label: string };
interface DropdownMenuProps {
  trigger: React.ReactNode;                   // Button hoặc IconButton
  items: MenuItem[];
  align?: "start" | "end";
}
```
**Quy tắc nghiệp vụ.**
- Menu **không quyết định quyền** (`05` §37.9): bên gọi truyền `disabled` và `disabledReason` đã tính từ quyền và trạng thái.
- Mục bị vô hiệu hóa **vẫn hiện** và có `disabledReason` trong tooltip (ví dụ "Kỳ đã khóa", "Bạn không có quyền"), để người dùng biết vì sao.
- Với giao dịch Posted, hành động là **Reverse** (`undo-2`), không có "Delete" (`FIN-016`); Reverse luôn mở Confirmation Dialog (`05` §22.2).
- Mục `destructive` đặt cuối menu, sau một separator.
- Menu hàng bảng: trigger là IconButton `ellipsis-vertical`, `aria-label` "Thao tác cho {mã tham chiếu}".

**States.** Item: Default, Hover/Highlighted (bàn phím), Disabled, Selected (checkbox/radio).
**Tương tác.** Mở: click hoặc `Enter`/`Space`/`ArrowDown` ở trigger; `ArrowUp/Down` di chuyển; `Home/End`; gõ chữ cái nhảy tới mục; `Esc` đóng và trả focus về trigger; chọn xong đóng (trừ checkbox/radio). Không quá một cấp submenu.
**Accessibility.** Theo mẫu WAI-ARIA Menu Button (`role="menu"`, `menuitem`, `menuitemcheckbox`, `menuitemradio`); `aria-haspopup`, `aria-expanded` ở trigger.
**Responsive.** Mobile: chuyển thành Bottom Sheet khi có hơn 5 mục; mục cao 44px.
**Do / Don't.** Do: nhãn là động từ ("Đảo giao dịch"). Don't: đặt hành động chính duy nhất vào menu; dùng menu để điều hướng chính.
**Tests.** Điều hướng bàn phím; trả focus; `disabledReason` hiển thị; không gọi `onSelect` khi disabled.

### A3. Tabs (P0)
**Mục đích.** Chuyển giữa các phần cùng cấp của một màn hình (ví dụ Chi tiết giao dịch: Tổng quan, Thanh toán, Lịch sử).

**API**
```ts
interface TabsProps {
  value: string;
  onValueChange: (v: string) => void;
  tabs: { value: string; label: string; count?: number; disabled?: boolean; hasWarning?: boolean }[];
  syncToUrl?: boolean;                        // mặc định true: ?tab=value
  activation?: "automatic" | "manual";        // mặc định automatic
  children: React.ReactNode;                  // TabPanel
}
```
**Variants.** Chỉ một kiểu: gạch chân (line). Chuyển đổi chế độ xem dữ liệu dùng `SegmentedControl` (B4), không dùng Tabs.
**Quy tắc.**
- Trạng thái tab hiện tại lưu trong URL để chia sẻ và làm mới trang không mất.
- Panel tải lười: chỉ tải khi mở lần đầu, giữ lại khi chuyển qua lại.
- `count` là số do domain cung cấp (ví dụ số thanh toán). `hasWarning` hiện chấm cảnh báo kèm văn bản ẩn cho trình đọc màn hình ("có cảnh báo").
- Không đặt thông tin bắt buộc để ra quyết định (trạng thái, số tiền chính) chỉ trong tab không mặc định; phần tóm tắt luôn nằm ngoài Tabs.

**States.** Default, Hover, Focus, Selected, Disabled.
**Tương tác.** `ArrowLeft/Right` đổi tab, `Home/End`; `automatic`: đổi panel khi focus; `manual`: cần `Enter`/`Space` (dùng khi tải panel nặng).
**Accessibility.** `role="tablist"`, `tab`, `tabpanel`, `aria-selected`, `aria-controls`. Chỉ tab đang chọn nằm trong thứ tự Tab (roving tabindex).
**Responsive.** Mobile: danh sách tab cuộn ngang, tab đang chọn tự cuộn vào khung nhìn; không xuống dòng.
**Tests.** Đồng bộ URL; roving tabindex; phím mũi tên; lazy panel; count hiển thị.

### A4. Separator (P0)
**API.** `orientation?: "horizontal" | "vertical"` (mặc định horizontal), `decorative?: boolean` (mặc định `true`).
**Quy tắc.** Màu `color-border-default`, dày 1px. `decorative=true` thì `role="none"`; chỉ khi ngăn các nhóm nội dung có nghĩa mới đặt `decorative=false` (`role="separator"`). Không dùng margin riêng bên trong component; khoảng cách do bố cục cha quyết định (`spacing-*`).
**Tests.** Hai hướng; `role` đúng theo `decorative`.

### A5. CommandPalette (P1)
**Mục đích.** Tìm kiếm toàn cục và lối tắt hành động. **Màn hình dùng.** SCR-SHELL-001, SCR-GLB-001 (Global Search).

**API**
```ts
interface CommandItem { id: string; label: string; group: "navigation" | "action" | "recent" | "result"; icon?: IconName;
  description?: string; shortcut?: string; onSelect: () => void }
interface CommandPaletteProps {
  open: boolean; onOpenChange: (o: boolean) => void;
  items: CommandItem[];                       // nhóm tĩnh (điều hướng, hành động)
  onQuery?: (q: string) => Promise<CommandItem[]>;   // kết quả động (giao dịch, khách hàng, nhà cung cấp)
  placeholder?: string;
}
```
**Quy tắc.**
- Phím tắt mở: `Ctrl+K` / `Cmd+K`. Hiện gợi ý phím tắt cạnh nút tìm kiếm trên Topbar.
- Kết quả động do tầng dữ liệu trả về **đã lọc theo quyền** (palette không biết quyền). Tối đa 8 kết quả mỗi nhóm.
- **Không có hành động hủy dữ liệu** (Reverse, Cancel, Close Period) trong palette; chỉ điều hướng và tạo mới (ví dụ "Tạo doanh thu").
- Lịch sử gần đây lưu cục bộ theo người dùng, theo từng Business; không đồng bộ lên máy chủ trong MVP (đề xuất).
- Kết quả hiển thị số tiền dùng `FinancialAmount`, không hiển thị dữ liệu nhạy cảm vượt mức màn hình chi tiết.

**States.** Closed, Open-empty (nhóm gợi ý), Typing, Loading, Results, No results, Error.
**Tương tác.** `ArrowUp/Down` chọn, `Enter` thực hiện, `Esc` đóng, debounce 250ms (đề xuất); nhóm cố định thứ tự: Gần đây, Điều hướng, Hành động, Kết quả.
**Accessibility.** Dialog modal chứa combobox với listbox (`role="dialog"`, `aria-modal`, `role="combobox"`, `role="listbox"`, `aria-activedescendant`); tiêu đề ẩn cho trình đọc màn hình; focus trap; trả focus về nút kích hoạt.
**Responsive.** Mobile: toàn màn hình, mở từ icon tìm kiếm.
**Tests.** Phím tắt; lọc; điều hướng bàn phím; kết quả động có hủy yêu cầu cũ khi gõ tiếp; không có mục hủy dữ liệu.

### A6. AuditLogTable (P1)
**Mục đích.** Hiển thị nhật ký thay đổi, **chỉ đọc** (`FIN-017`, `FIN-019`). **Màn hình dùng.** SCR-SET-011 (Audit Log), tab Lịch sử ở chi tiết giao dịch.

Xây trên `DataTable` (`05` §21).

**Cột chuẩn**

| Cột | Nội dung |
| --- | --- |
| Thời điểm | Tuyệt đối theo múi giờ của Business (ví dụ `20/12/2026 12:44`); tooltip hiển thị UTC và thời gian tương đối |
| Người thực hiện | Tên và vai trò; hệ thống/API/Import hiển thị là nguồn (`Source`) |
| Hành động | Created, Updated, Posted, Reversed, Cancelled, Approved, Rejected, PeriodClosed, PeriodReopened, ConfigChanged |
| Đối tượng | Loại và mã tham chiếu, có liên kết sang bản ghi |
| Trường thay đổi | Tên trường |
| Giá trị cũ → mới | Số tiền dùng `FinancialAmount`; các trường khác hiển thị văn bản; thay đổi dài có nút mở rộng |
| Lý do | Bắt buộc với thay đổi Posted và mở lại kỳ (`PER-007`) |

**Quy tắc.**
- Không có nút sửa, xóa; không chọn hàng; không chỉnh sửa tại chỗ.
- Che dữ liệu nhạy cảm do tầng dữ liệu quyết định; component chỉ hiển thị `maskedValue` nếu được cung cấp.
- Xuất log cần quyền riêng và bản thân việc xuất cũng được ghi log.
- Lọc: khoảng thời gian, người dùng, loại đối tượng, hành động, Branch. Phân trang phía máy chủ.

**States.** Loading (Skeleton), Empty ("Chưa có thay đổi"), Filtered Empty, Error, Permission Denied.
**Accessibility.** Bảng có `caption`; cột "Giá trị cũ → mới" có nhãn đọc rõ "từ A thành B".
**Responsive.** Mobile: mỗi bản ghi là một thẻ (Thời điểm, Người, Hành động) và nhấn để xem chi tiết.
**Tests.** Không có hành động ghi; múi giờ đúng; thay đổi số tiền hiển thị đúng định dạng locale; lọc.

### A7. ConfigurationSourceBadge (P1)
**Mục đích.** Cho biết giá trị cấu hình **đến từ đâu**: kế thừa, tự định nghĩa, ghi đè hay đã lên lịch. **Màn hình dùng.** SCR-SET-002/003, SCR-ORG-003, SCR-REV-004, SCR-FIN-010.

**API**
```ts
interface ConfigurationSourceBadgeProps {
  scope: "system" | "business" | "branch";    // cấp nơi giá trị được định nghĩa
  state: "inherited" | "defined" | "overridden" | "scheduled";
  sourceName?: string;                        // ví dụ "Business ABC"
  version?: number;
  effectiveFrom?: string;                     // ISO date
  onNavigate?: () => void;                    // mở nơi định nghĩa
}
```
**Hiển thị.** Icon theo `10` §7.5 và nhãn chữ, ví dụ "Kế thừa từ Business", "Ghi đè tại Chi nhánh A", "Có hiệu lực từ 01/01/2027". Tooltip: nguồn, phiên bản, ngày hiệu lực.
**Quy tắc.** Badge **chỉ mô tả**, không cho biết người dùng có quyền sửa hay không. Tông `neutral` cho kế thừa, `brand` cho ghi đè, `warning` cho lên lịch.
**Accessibility.** Nội dung đầy đủ nằm trong chữ, không chỉ trong tooltip.
**Tests.** Mọi tổ hợp (scope × state); ngày hiệu lực theo locale; có `onNavigate` thì là link.

### A8. InheritanceTree (P1)
**Mục đích.** Hiển thị chuỗi kế thừa của **một** cấu hình qua System → Business → Branch/Store và ai ghi đè. **Màn hình dùng.** SCR-SET-002/003, SCR-ORG-003.

**API**
```ts
interface InheritanceNode {
  id: string; scope: "system" | "business" | "branch"; scopeName: string;
  valueSummary: string;                       // chuỗi đã định dạng bởi tầng trên
  state: "defined" | "inherited" | "overridden";
  isEffective: boolean;                       // node cho giá trị đang có hiệu lực
  effectiveFrom?: string; effectiveTo?: string; version?: number;
  canOverride?: boolean; canReset?: boolean;  // do tầng quyền cung cấp
  children?: InheritanceNode[];
}
interface InheritanceTreeProps {
  root: InheritanceNode;
  onOverride?: (nodeId: string) => void;
  onResetToInherited?: (nodeId: string) => void;
  readOnly?: boolean;
}
```
**Quy tắc.**
- Node có hiệu lực được nhấn mạnh (viền `brand`, nhãn "Đang áp dụng"); các node kế thừa hiển thị mờ nhẹ nhưng vẫn đọc được (chữ vẫn đạt 4,5:1).
- Hành động hiện theo `canOverride`/`canReset`; component không tự suy quyền. Loại cấu hình không cho override thì `canOverride=false` kèm lý do.
- Phiên bản và khoảng hiệu lực hiển thị bằng `ConfigurationSourceBadge` (A7).
- Độ sâu tối đa theo hệ thống cấp bậc (hiện 3 cấp); không vẽ đường nối phức tạp, thụt lề đủ.

**Tương tác và accessibility.** `role="tree"`, `treeitem`, `aria-expanded`, `aria-level`; `ArrowUp/Down` di chuyển, `ArrowRight/Left` mở/đóng, `Enter` kích hoạt hành động chính.
**Responsive.** Mobile: danh sách thụt lề, hành động trong DropdownMenu.
**Tests.** Duyệt bàn phím; node effective đúng; ẩn hành động khi `readOnly`; tuân thủ `canOverride`.

### A9. ApprovalStatus (P1)
**Mục đích.** Hiển thị tiến độ phê duyệt của một giao dịch. **Màn hình dùng.** SCR-APR-001/002, SCR-REV-001/002, SCR-OV-003.

**Phân biệt.** `ApprovalStatus` mô tả **quy trình phê duyệt** (từng cấp), khác với `FinancialStatusBadge` domain `transaction` (trạng thái giao dịch `PendingApproval`, `Approved`…). Không dùng cái này thay cái kia (`05` §37.5).

**API**
```ts
type ApprovalStepState = "pending" | "approved" | "rejected" | "changes_requested" | "skipped";
interface ApprovalStep {
  level: number; approverRole: string; approverName?: string;
  state: ApprovalStepState; decidedAt?: string; comment?: string;
}
interface ApprovalStatusProps {
  steps: ApprovalStep[];
  variant?: "compact" | "detail";             // compact: huy hiệu "Cấp 1/2"; detail: danh sách bước
}
```
**Quy tắc.** Compact: một badge ("Chờ duyệt cấp 1/2", "Đã duyệt", "Bị từ chối") kèm icon; Detail: danh sách theo thứ tự, bước hiện tại nhấn mạnh, có người duyệt, thời điểm và ghi chú. `rejected` và `changes_requested` luôn hiển thị lý do nếu có.

**Cần xác nhận.** `docs/02` mới có `ApprovalRequest.Status` mà **chưa định nghĩa các giá trị** (chỉ có Event Status `PendingApproval/Approved`). Màn hình `SCR-APR-002` yêu cầu ba hành động Approve, Reject, Request Changes. Cần bổ sung enum trạng thái và bảng bước duyệt (nhiều cấp) vào Data Model. Các giá trị `ApprovalStepState` ở trên là đề xuất.
**Accessibility.** Danh sách có thứ tự (`ol`); trạng thái bước có chữ; bước hiện tại `aria-current="step"`.
**Tests.** Mọi trạng thái; compact/detail; lý do từ chối hiển thị; thứ tự cấp.

### A10. BudgetProgress (P1)
**Mục đích.** Cho biết **mức đã dùng** so với ngân sách. **Màn hình dùng.** SCR-PLN-001..004, SCR-RPT-001.

**API**
```ts
interface BudgetProgressProps {
  label: string;                              // danh mục, Branch hoặc Project
  budget: string;  actual: string;  currency: string;     // chuỗi decimal đã tính ở domain
  utilizationPercent: string | null;          // domain tính; null khi Budget = 0
  warningThresholdPercent: string;            // cấu hình, mặc định do hệ thống cung cấp (BUD-006)
  overThresholdPercent?: string;              // mặc định 100
  forecast?: string;                          // vẽ như dấu mốc, khác Actual
}
```
**Quy tắc.**
- Component **không tự tính phần trăm** (`05` §37.8). Tính tại domain từ Actual và Budget cùng phạm vi (`BUD-005`); Actual lấy từ dữ liệu đã ghi nhận (`BUD-003`).
- Ba mức: bình thường, gần ngưỡng (`warning`), vượt (`danger`). Mỗi mức có **icon và nhãn chữ** (`check`/`triangle-alert`/`octagon-alert` theo `10` §7.6), không chỉ màu.
- Thanh vẽ tối đa 100% chiều rộng; phần vượt ngân sách hiển thị bằng họa tiết gạch chéo và con số "+20%" (EC-BUD-02).
- `utilizationPercent = null` (Budget = 0): hiển thị "N/A", không chia cho 0 (EC-BUD-04).
- Forecast hiển thị bằng dấu mốc nét đứt, nhãn "Dự báo", không tô như Actual (`BUD-007`, `BUD-008`).
- Budget không cộng vào P&L (`BUD-004`); component không dùng ở báo cáo lợi nhuận.

**States.** Loading (Skeleton), Empty (chưa có ngân sách), Error.
**Accessibility.** `role="progressbar"` với `aria-valuemin=0`, `aria-valuemax=100`, `aria-valuenow` bị kẹp ở 100, `aria-valuetext` nêu đủ: "Đã dùng 120% ngân sách, vượt 2.000.000 ₫".
**Responsive.** Mobile: số liệu chữ xuống dòng dưới thanh.
**Tests.** Ba mức; vượt 100%; Budget = 0; Forecast; `aria-valuetext`; tuân thủ định dạng tiền theo locale.

---

## B. Component mới

### B1. FileUpload và AttachmentList (P0)
**Mục đích.** Đính kèm chứng từ cho doanh thu, chi phí, thanh toán. Liên quan **Document Status** (Present/Missing, `docs/02` §14) và EC-EXP-11 (chi phí không chứng từ). **Màn hình dùng.** SCR-REV-002/003, SCR-EXP-002/003.

**API**
```ts
interface AttachmentFile { id: string; name: string; sizeBytes: number; mimeType: string; uploadedAt?: string; uploadedBy?: string; url?: string }
interface FileUploadProps {
  files: AttachmentFile[];
  onUpload: (file: File, onProgress: (pct: number) => void) => Promise<AttachmentFile>;
  onRemove?: (id: string) => Promise<void>;   // không có khi chỉ đọc
  accept: string[];                           // ví dụ ["application/pdf", "image/jpeg", "image/png"]
  maxSizeBytes: number;
  maxFiles: number;
  readOnly?: boolean;
  disabled?: boolean;
}
```
**Giá trị mặc định đề xuất:** PDF, JPG, PNG; 10 MB mỗi tệp; tối đa 10 tệp. **Đây là đề xuất; cần chốt trong NFR/Security** (chưa có trong tài liệu gốc).

**Anatomy.** Vùng thả tệp (kéo thả hoặc nút "Chọn tệp"), danh sách tệp (tên, dung lượng, trạng thái, nút tải xuống, nút gỡ).
**States.** Empty, Drag-over, Uploading (tiến độ %), Uploaded, Error (sai loại, quá dung lượng, quá số lượng, lỗi mạng) với Retry, Read-only, Disabled.
**Quy tắc.**
- Kiểm tra loại và dung lượng phía trình duyệt chỉ để phản hồi nhanh; **máy chủ vẫn kiểm tra lại** (không tin trình duyệt).
- Gỡ tệp khỏi giao dịch **đã Posted** không xóa thật: `onRemove` chạy quy trình do domain quyết định (đánh dấu gỡ, ghi AuditLog, giữ bản gốc theo chính sách lưu trữ). Component hiển thị yêu cầu xác nhận trước khi gọi `onRemove`.
- Khi giao dịch chưa có tệp nào, bên chứa màn hình hiển thị `Document Status = Missing` kèm `FinancialStatusBadge` domain `document`; component này không tự đặt trạng thái.
- Không hiển thị bản xem trước nội dung nhạy cảm trong thông báo lỗi.

**Tương tác.** Nút "Chọn tệp" là `button` thật, dùng bàn phím được; vùng thả không phải điểm duy nhất. Dán ảnh từ clipboard: không hỗ trợ trong MVP.
**Accessibility.** Tiến độ tải có `role="progressbar"` hoặc thông báo `aria-live="polite"` ở các mốc 0/50/100%; lỗi nêu rõ lý do và cách xử lý ("Tệp lớn hơn 10 MB").
**Responsive.** Mobile: nút "Chọn tệp" và "Chụp ảnh" (thuộc tính `capture`) thay vùng kéo thả.
**Tests.** Từng loại lỗi; hủy; thử lại; chế độ chỉ đọc; xác nhận gỡ; bàn phím.

### B2. PaymentAllocation (P0)
**Mục đích.** Phân bổ **một** Payment cho **nhiều** khoản phải thu/phải trả, và hiển thị phần chưa phân bổ. Đây là nghiệp vụ lõi của Epic 5. **Màn hình dùng.** SCR-FIN-004, SCR-FIN-005, SCR-FIN-007.

Quy tắc nguồn: `PAY-004` (một Payment cho nhiều khoản), `PAY-005` (một khoản nhận nhiều Payment), `PAY-006` (tổng Allocation không vượt Payment), `PAY-007` (phần chưa phân bổ phải rõ), `AR-S02`, `AR-S03`, EC-PAY-01..04, EC-PAY-07..08.

**API**
```ts
interface AllocationItem {
  id: string; reference: string; counterpartyName: string;
  dueDate?: string; originalAmount: string; outstanding: string;   // chuỗi decimal
  allocated: string;                                                // giá trị người dùng nhập
  error?: string;                                                   // do domain trả về
}
interface PaymentAllocationProps {
  direction: "collect" | "pay";               // thu hay chi
  paymentAmount: string; currency: string;    // cố định, lấy từ Payment đang tạo
  items: AllocationItem[];
  onChange: (allocations: { id: string; allocated: string }[]) => void;
  onAutoAllocate?: (strategy: "oldest_due_first" | "clear") => void;   // thực thi ở domain
  unappliedHandling: "keep_as_credit" | "disallow";   // theo cấu hình (EC-PAY-02)
  summaryErrors?: string[];                   // lỗi tổng thể do domain trả
  disabled?: boolean;
}
```
**Anatomy.**
1. Thanh tóm tắt cố định: **Số tiền Payment**, **Đã phân bổ**, **Chưa phân bổ** (và nhãn "Sẽ thành tín dụng chưa áp dụng" nếu `keep_as_credit`).
2. Bảng khoản nợ: Mã tham chiếu, Đối tượng, Hạn thanh toán, Số gốc, Còn lại, ô "Phân bổ" (CurrencyInput `05` §14.3), nút "Phân bổ đủ".
3. Hành động: "Phân bổ theo hạn cũ nhất", "Xóa phân bổ".

**Quy tắc.**
- **Số học tiền dùng thư viện decimal** (`docs/05-Tech-Stack-Proposal.md`, bảng nguyên tắc về tiền: chuỗi decimal ở API, thư viện decimal ở frontend, không dùng `number`). Component cộng và so sánh để hiển thị **tổng tạm thời**; **kết quả có hiệu lực do domain xác nhận** khi lưu.
- Ô phân bổ của từng khoản không được vượt `outstanding` (báo lỗi ngay, **không tự cắt về mức tối đa** vì sẽ che giấu nhập sai). Tổng phân bổ không được vượt `paymentAmount` (`PAY-006`): hiển thị lỗi và chặn lưu.
- Phần chưa phân bổ luôn hiển thị, kể cả bằng 0 (`PAY-007`). Khi `unappliedHandling = "disallow"` mà phần chưa phân bổ > 0, báo lỗi.
- Thu thừa (`AR-S03`): `Chưa phân bổ` > 0 là hợp lệ khi `keep_as_credit`; tín dụng này không phải doanh thu.
- Không nhập số âm. Hoàn tiền không dùng màn hình này (dùng Refund/Reversal, `FIN-015`).
- Sắp xếp mặc định theo hạn thanh toán tăng dần; người dùng đổi được.
- Danh sách khoản dài: phân trang hoặc cuộn bên trong bảng; thanh tóm tắt luôn nhìn thấy (sticky).

**States.** Empty ("Không có khoản nợ mở nào của đối tượng này"), Valid, Over-allocated (lỗi tổng), Row error, Loading, Disabled, Read-only (xem lịch sử phân bổ).
**Tương tác.** `Tab` đi qua ô phân bổ theo hàng; `Enter` ở ô không gửi form; nút "Phân bổ đủ" điền `min(outstanding, chưa phân bổ)` (tính ở domain qua `onAutoAllocate` hoặc cục bộ bằng decimal).
**Accessibility.** Mỗi ô có nhãn "Phân bổ cho {mã tham chiếu}"; tổng và phần chưa phân bổ trong vùng `aria-live="polite"`; lỗi gắn `aria-describedby`.
**Responsive.** Mobile: mỗi khoản là một thẻ (mã, hạn, còn lại, ô nhập); thanh tóm tắt dính cuối màn hình.
**Do / Don't.** Do: hiển thị rõ tín dụng chưa áp dụng. Don't: tự điều chỉnh số người dùng nhập; ghi nhận doanh thu theo số đã thu (`REV-S02`).
**Tests.** Tổng bằng đúng/nhỏ hơn/lớn hơn Payment; từng khoản vượt `outstanding`; thu thừa với hai giá trị `unappliedHandling`; số thập phân lớn không mất chính xác; bàn phím; thông báo `aria-live`.

### B3. Stepper (P1)
**Mục đích.** Dẫn người dùng qua luồng nhiều bước có thứ tự: thiết lập ban đầu, Import (Tải lên → Ánh xạ → Xem trước → Xác nhận). **Màn hình dùng.** SCR-SET-012 (Import & Export), Setup. Khác với danh sách kiểm tra khi **đóng kỳ**, vốn là kiểm tra đạt/chưa đạt chứ không phải các bước tuần tự; xem mục "Chưa thuộc phạm vi" bên dưới.

**API**
```ts
type StepState = "complete" | "current" | "upcoming" | "error" | "skipped";
interface StepperProps {
  steps: { id: string; label: string; description?: string; state: StepState }[];
  orientation?: "horizontal" | "vertical";
  onStepClick?: (id: string) => void;         // chỉ cho bước đã complete
  compactOnMobile?: boolean;                  // mặc định true
}
```
**Quy tắc.** Có thể quay lại bước đã hoàn tất; không nhảy tới bước chưa tới. Bước `error` có nhãn và icon, không chỉ màu đỏ. Không tự chuyển bước; luồng do màn hình quản lý.
**Accessibility.** Danh sách có thứ tự (`ol`), bước hiện tại `aria-current="step"`, trạng thái bằng chữ ẩn ("hoàn tất", "lỗi").
**Responsive.** Mobile: rút gọn thành "Bước 2/4: Ánh xạ cột".
**Tests.** Trạng thái, điều hướng ngược, không nhảy tiến, rút gọn mobile.

**Chưa thuộc phạm vi:** `ChecklistProgress` cho đóng kỳ (PER-S01) cần định nghĩa các kiểm tra đóng kỳ trước (chưa có trong tài liệu; xem EC-PER-02).

### B4. SegmentedControl (P0)
**Mục đích.** Chọn **một** trong 2 đến 4 chế độ xem ngang hàng: Accrual/Cash (`docs/02` Recognition Basis), Ngày/Tuần/Tháng, Thực tế/Ngân sách/Dự báo. **Màn hình dùng.** SCR-OV-001, SCR-REV-002, SCR-EXP-001 và các báo cáo.

**API**
```ts
interface SegmentedControlProps<T extends string> {
  value: T; onChange: (v: T) => void;
  options: { value: T; label: string; icon?: IconName; disabled?: boolean }[];
  "aria-label": string;                       // bắt buộc
  size?: "sm" | "md";
  loading?: boolean;                          // giữ nguyên lựa chọn nhưng báo đang tải
}
```
**Quy tắc.** Không dùng để điều hướng (dùng Tabs). Khi đổi chế độ làm thay đổi số liệu, màn hình chứa phải hiển thị trạng thái tải theo `11` §5.2 và nhãn cơ sở ghi nhận phải cập nhật cùng lúc. Component không tự tải dữ liệu.
**Accessibility.** `role="radiogroup"` với `radio`; `ArrowLeft/Right` đổi lựa chọn; chỉ lựa chọn hiện tại nằm trong thứ tự Tab.
**Responsive.** Mobile: toàn chiều rộng, các phân đoạn chia đều; hơn 3 nhãn dài thì chuyển sang Select.
**Tests.** Phím mũi tên; `aria-label`; disabled; loading không đổi giá trị đang chọn.

### B5. Collapsible (P1)
**Mục đích.** Mở/đóng một vùng nội dung (chi tiết hàng bảng, phần nâng cao của form, khối ghi chú).
**API.** `open`, `onOpenChange`, `defaultOpen?: boolean`, `trigger` (nút có chữ), `children`.
**Quy tắc.** Trigger là `button` với `aria-expanded` và `aria-controls`; icon `chevron-down`/`chevron-up`. Mặc định đóng; nếu nội dung có lỗi validation bên trong thì **tự mở** và đưa focus tới field lỗi đầu tiên. Chuyển động theo `11` §4 (Accordion). Nhóm nhiều Collapsible (accordion) dùng cùng component, không thêm component thứ hai.
**Tests.** `aria-expanded`; tự mở khi có lỗi; bàn phím `Enter`/`Space`.

---

## C. Đính chính và mở rộng đặc tả hiện có

### C1. FinancialStatusBadge (`05` §20.2): đồng bộ với Data Model
**Vấn đề.** `05` chỉ có bốn `domain` và các kiểu giá trị không khớp `docs/02` §14:

| Điểm lệch | `05` §20.2 | `docs/02` §14 |
| --- | --- | --- |
| Payment Status | `unpaid, partially_paid, paid, unapplied_credit, reversed` | `Unpaid, PartiallyPaid, Paid, Unapplied, Reversed, NotApplicable` (thiếu NotApplicable; tên `unapplied_credit` ≠ `Unapplied`) |
| Receivable/Payable | không có kiểu | `Open, PartiallySettled, Settled, Disputed, WrittenOff, Cancelled`; Overdue suy từ DueDate |
| Domain khác | không có | Period (Open/Closing/Closed), Tax Obligation, Forecast Certainty, Document Status |

**Đề xuất.**
```ts
type StatusDomain = "transaction" | "payment" | "receivable" | "payable"
                  | "period" | "tax" | "forecast" | "document";
interface FinancialStatusBadgeProps {
  domain: StatusDomain;
  status: string;                  // giá trị enum của API theo snake_case: "partially_paid", "not_applicable"…
  overdue?: boolean;               // domain/application tính từ DueDate; chỉ có nghĩa với receivable/payable
  label?: string;
  size?: "sm" | "md";
}
```
- **Quy ước tên:** giá trị API dùng snake_case của đúng enum trong `docs/02` (`Unapplied` → `unapplied`, `NotApplicable` → `not_applicable`). Bỏ `unapplied_credit`.
- Bảng ánh xạ (icon và tông) theo `10` §6, tập trung một nơi, có test cho **mọi** giá trị.
- `overdue` hiển thị thêm một badge phụ (`alarm-clock`, tông danger) cạnh trạng thái chính; không thay trạng thái chính.
- Giá trị lạ: hiển thị nhãn gốc với tông `neutral` và ghi cảnh báo console ở môi trường dev; không làm hỏng trang.
- Vẫn tuân thủ: không tự đổi trạng thái, không suy Payment Status từ Transaction Status.

### C2. Alert (`05` §23.2): bổ sung `placement` và quy tắc ARIA
```ts
interface AlertProps {
  variant: "info" | "success" | "warning" | "danger";
  placement?: "inline" | "page";   // page: dải ngang ở đầu nội dung trang (Banner)
  title?: string; description: React.ReactNode;
  actions?: { label: string; onClick: () => void }[];
  dismissible?: boolean; onDismiss?: () => void;
}
```
- Icon theo variant (`10` §7.6), luôn có; chữ thể hiện nghĩa, không chỉ màu.
- `role="alert"` cho `danger`, `role="status"` cho các variant còn lại. Chỉ dùng `alert` khi thông báo xuất hiện **sau** thao tác hoặc thay đổi; thông báo có sẵn lúc tải trang dùng `status`.
- **Alert cấp trang dùng cho:** kỳ đã khóa (`PER-003`), Partial Management View (FR-INT-08), Branch đã đóng (CFG-S07), giao dịch thiếu chứng từ (EC-EXP-11), Forecast không phải số thực tế. Không dismiss được nếu trạng thái còn đúng.
- Nhãn **cơ sở ghi nhận** (Accrual/Cash) không phải Alert; đó là phần cố định của tiêu đề báo cáo.

### C3. AccountBalanceCard (`05` §26.4): ba loại số dư
**Vấn đề.** API hiện chỉ có một trường `balance`, trong khi FR-ACC-03 yêu cầu luôn phân biệt **Book, Reconciled, Available** và "không mặc định bằng nhau". Trường `status` (`active | inactive | restricted`) cũng chưa được định nghĩa trong `docs/02` (có `FinancialAccount.Status` nhưng chưa nêu giá trị).
```ts
interface AccountBalanceCardProps {
  accountName: string; accountType: "cash" | "bank" | "ewallet" | "payment_gateway" | "other";
  currency: string;
  balances: { book: string; reconciled: string; available: string };   // chuỗi decimal
  primaryBalance?: "book" | "reconciled" | "available";               // mặc định "book"; luôn gắn nhãn
  status: string;                                                      // giá trị theo Data Model (cần chốt)
  allowNegative?: boolean;                                             // để cảnh báo khi book < 0 (FR-ACC-07)
  lastReconciledAt?: string;
}
```
Quy tắc: số chính **luôn có nhãn** (ví dụ "Số dư sổ sách"); hai số còn lại nhìn thấy được (nội dung thẻ hoặc tooltip có thể tiếp cận bằng bàn phím); khi tài khoản âm mà không cho phép thì cảnh báo, không sửa số. Icon loại tài khoản theo `10` §7.1. **Cần chốt** giá trị `FinancialAccount.Status`.

### C4. Combobox (`05` §16.2): chế độ chọn nhiều (thay cho MultiSelect riêng)
```ts
interface ComboboxMultipleProps extends Omit<ComboboxProps, "value" | "onChange"> {
  multiple: true;
  values: string[];
  onChange: (values: string[]) => void;
  maxVisibleTags?: number;          // mặc định 3, phần còn lại gộp "+N"
  selectAll?: boolean;              // chỉ khi bên gọi cho phép
}
```
Giá trị đã chọn hiển thị dạng tag (Badge có nút gỡ, nút gỡ có `aria-label` "Gỡ {tên}"); `Backspace` ở ô tìm kiếm trống gỡ tag cuối; danh sách lớn dùng tìm kiếm bất đồng bộ. Dùng cho bộ lọc Branch, Category, Channel. **Phạm vi dữ liệu được chọn do tầng quyền xác định** (Branch được xem): component không tự lọc theo quyền.

### C5. FinancialAmount (`05` §26.1): dấu và hướng
`FinancialTransaction.Amount` luôn **dương** (`docs/02`); đảo giao dịch dùng Reversal, không dùng số âm (`FIN-015`). Vì vậy, để tránh hiểu nhầm một khoản chi dương là "lãi":
- `semantic` mặc định là `"none"` (không tô màu theo dấu).
- Thêm `direction?: "inflow" | "outflow" | "neutral"` để hiển thị mũi tên/nhãn và dấu `+`/`−` theo hướng tiền; màu chỉ áp khi bên gọi đặt `semantic`.
- Số liệu có thể âm (lợi nhuận lỗ, chênh lệch ngân sách) vẫn dùng `signDisplay` và `semantic="negative"` do bên gọi chỉ định.
- Định dạng theo locale của Business (`09` K-09), `value` là chuỗi decimal, không bao giờ làm tròn dữ liệu gốc để hiển thị (`05` §37.7).

### C6. Combobox, Select: giới hạn danh sách lớn
Bổ sung vào `05` §16.3: danh sách trên 50 mục bắt buộc tìm kiếm; trên 500 mục bắt buộc tìm bất đồng bộ phía máy chủ; hiển thị tối đa 50 kết quả kèm thông báo "Có thêm kết quả, hãy thu hẹp tìm kiếm". Các ngưỡng 50 và 500 là **đề xuất**.

---

## 2. Tổng hợp ưu tiên và phụ thuộc

| Component | Ưu tiên | Phụ thuộc đáng chú ý |
| --- | --- | --- |
| SearchInput, DropdownMenu, Tabs, Separator | P0 | Không |
| SegmentedControl | P0 | `11` §5.2 |
| FileUpload / AttachmentList | P0 | Chốt loại tệp, dung lượng, nơi lưu (NFR/Security) |
| PaymentAllocation | P0 | CurrencyInput (`05` §14.3), thư viện decimal ở frontend |
| FinancialStatusBadge (C1), Alert (C2), AccountBalanceCard (C3) | P0 | Chốt enum ở `docs/02` (account status, approval) |
| CommandPalette | P1 | Global Search backend |
| AuditLogTable | P1 | `DataTable`, quyền xem log |
| ConfigurationSourceBadge, InheritanceTree | P1 | Cấu trúc kế thừa (Epic 1) |
| ApprovalStatus | P1 | Bổ sung enum và bảng bước duyệt vào Data Model |
| BudgetProgress | P1 | Domain tính `utilizationPercent` |
| Stepper, Collapsible | P1 | Màn hình Import, Setup |

## 3. Việc cần quyết định và việc còn mở

| # | Việc | Ai |
| --- | --- | --- |
| 1 | Chốt enum `FinancialAccount.Status` và trạng thái/bước của `ApprovalRequest` trong `docs/02` | Chủ sản phẩm, BA |
| 2 | Chốt loại tệp, dung lượng, số lượng, nơi lưu của FileUpload | Tech lead, Security |
| 3 | Xác nhận chiến lược decimal ở frontend (thư viện) cho PaymentAllocation | Tech lead |
| 4 | Định nghĩa các kiểm tra đóng kỳ để thiết kế `ChecklistProgress` | BA, chuyên gia kế toán |
| 5 | Xác nhận các ngưỡng đề xuất (debounce, giới hạn danh sách) | Designer, Tech lead |
| 6 | Áp C1 đến C6 vào `05` sau khi duyệt, đồng thời cập nhật inventory `05` §11.2 với 5 component mới | Người duy trì Design System |
| 7 | Rà soát thủ công cột "Màn hình dùng" và phạm vi từng component | Designer |

## 4. Chưa làm trong đợt này

- Chưa có mockup, Storybook hoặc prototype cho các component trên.
- Chưa mô tả token riêng cho từng component (Layer 3 ở `05` §16.1).
- Chưa đối chiếu từng component sẵn có trong `05` §12–§28 với token màu đã sửa ở `09` (cần một lượt rà soát riêng).
- Chưa có Avatar, DataTable nâng cao (ghim cột, chọn hàng hàng loạt), Rich Text; chưa có nhu cầu trong tài liệu hiện tại.
