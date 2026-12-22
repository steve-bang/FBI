# Business Financial OS – Design System (bản hợp nhất)

> Đây là **điểm vào duy nhất** của Design System. Tài liệu này không thay thế các tài liệu gốc `ux/04`–`ux/12`; nó cho biết cái nào là nguồn chuẩn, cái nào đã duyệt, cái nào còn là đề xuất, và bổ sung các phần mà màn hình `ux/13`–`ux/18` cần nhưng chưa có đặc tả.
>
> Ngày: 2026-12-22. Trạng thái: **Bản nháp chờ duyệt**. Errata và addendum `ux/09`–`ux/12` chưa được Product/Design duyệt, nên mọi giá trị lấy từ đó mang nhãn **Proposed**.

## Mục lục

1. Cách dùng và nguồn chuẩn
2. Nguyên tắc thiết kế
3. Foundation
4. Quy ước hiển thị dữ liệu tài chính
5. Component
6. Pattern trang và form
7. Khoảng trống cần đặc tả (G-1 … G-6)
8. Quy trình duyệt và áp dụng
9. Triển khai và kiểm soát chất lượng
10. Việc còn mở

Tệp đi kèm (tự sinh, không sửa tay):

| Tệp | Nội dung |
| --- | --- |
| [`tokens/tokens.css`](tokens/tokens.css) | Toàn bộ token dạng CSS custom property (baseline `ux/09` §8 và motion bổ sung `ux/11` §2.2) kèm khối Reduce Motion |
| [`tokens/tokens.json`](tokens/tokens.json) | Cùng token, có giá trị đã phân giải (`resolved`) và tầng (`primitive`, `semantic`, `scale`), dùng cho Figma Tokens, Style Dictionary hoặc test |
| [`contrast-report.md`](contrast-report.md) | Kết quả kiểm tra contrast 34 cặp quan trọng, tính từ chính token |
| [`component-registry.md`](component-registry.md) | 50 mục component: đặc tả ở đâu, đã duyệt chưa, màn hình nào dùng |

Sinh lại bằng `python3 tools/gen_design_system.py`.

---

## 1. Cách dùng và nguồn chuẩn

### 1.1 Thứ tự ưu tiên khi các tài liệu mâu thuẫn

| Ưu tiên | Nguồn | Ghi chú |
| --- | --- | --- |
| 1 | Quyết định đã duyệt (hiện **chưa có** quyết định nào cho `ux/09`–`ux/12`) | Khi duyệt xong, ghi vào mục 8 |
| 2 | `ux/09` (errata, bảng K-01…K-09, CSS baseline) | Proposed |
| 3 | `ux/10` Iconography, `ux/11` Motion, `ux/12` Component addendum | Proposed |
| 4 | `ux/05` Tokens & Component Library | Approved (gốc) |
| 5 | `ux/04` Design System Specification | Approved (gốc), nhiều chỗ chỉ là khái niệm |
| 6 | `ux/06` Implementation Blueprint | Thứ tự triển khai, quy tắc API component |

Quy tắc thực tế cho dev: **nếu `ux/09` đã nêu một giá trị thì dùng giá trị đó**, vì nó sửa lỗi contrast đo được. Nếu bị từ chối, chỉ cần sửa nguồn và sinh lại `tokens/`.

### 1.2 Bản đồ tài liệu

| Chủ đề | Tài liệu gốc | Tài liệu sửa/bổ sung | Mục trong bản hợp nhất |
| --- | --- | --- | --- |
| Màu, typography, spacing, radius, elevation | `ux/04` §2–5, `ux/05` §4–7 | `ux/09` §3–8 | 3.1–3.5 |
| Iconography | `ux/04` §6 | `ux/10` | 3.6 |
| Motion | `ux/04` §7, `ux/05` §8 | `ux/11` | 3.7 |
| Layout, breakpoint | `ux/04` §4, `ux/05` §9 | `ux/08` (shell) | 3.8 |
| Component | `ux/05` §11–28, `ux/06` §9–12 | `ux/12`, `ux/09` | 5 |
| Data visualization | `ux/04` §9, `ux/05` §27 | `ux/16` | 4.5, G-4 |
| Pattern trang | `ux/04` §11 | `ux/14` P-1…P-8 | 6 |
| Accessibility | `ux/04` §14, `ux/05` §29 | `ux/09` §2–4 | 3.9 |

---

## 2. Nguyên tắc thiết kế

Rút từ `ux/01`, `ux/04` và các quyết định trong `ux/13`–`ux/18`. Đây là các nguyên tắc dùng để phân xử khi chưa có quy tắc cụ thể.

1. **Chính xác trước đẹp.** Số tiền là chuỗi decimal. Component không tính toán, không làm tròn, không suy luận ý nghĩa tài chính. Số do UI tính tạm (Impact Preview) phải ghi rõ "tạm tính".
2. **Ba khái niệm không được gộp.** Event Status, Payment Status và Document Status là ba trục riêng (`ux/14` P-1). Doanh thu khác thu tiền, chi phí khác chi tiền.
3. **Không bao giờ xóa, chỉ đảo.** Giao diện dùng "Reverse", không có nút "Delete" trên bản ghi đã ghi nhận.
4. **Null khác 0.** "Chưa theo dõi" (null) hiển thị khác "0 ₫". Không vẽ cột 0 cho dữ liệu vắng; không tính % khi mẫu số bằng 0.
5. **Màu không phải thông tin duy nhất.** Mọi trạng thái đi kèm icon hoặc chữ (WCAG 1.4.1).
6. **Cấu hình thấy được.** Giá trị đến từ cấu hình phải cho biết nguồn (System, Business, Branch) và phiên bản có hiệu lực (`ConfigurationSourceBadge`).
7. **Design System không biết nghiệp vụ.** Không gọi API, không kiểm tra quyền, không chứa rule Revenue/Expense (`ux/06` §15, `ux/05` §37). Component nhận dữ liệu đã chuẩn hóa.
8. **Mọi component có đủ trạng thái:** default, hover, focus, active, disabled, loading, empty, error (`ux/05` §37).

---

## 3. Foundation

Giá trị cụ thể nằm trong `tokens/tokens.css`. Mục này chỉ nêu quy tắc dùng.

### 3.1 Cấu trúc token

Ba tầng:

| Tầng | Tiền tố | Ai được dùng |
| --- | --- | --- |
| Primitive | `--primitive-*` | Chỉ file định nghĩa token. **Component không dùng trực tiếp** |
| Semantic | `--color-*`, `--status-*`, `--icon-*`, `--financial-*`, `--chart-*` | Component và màn hình |
| Scale | `--spacing-*`, `--radius-*`, `--shadow-*`, `--font-*`, `--duration-*`, `--z-*`… | Mọi nơi |

Tên token dùng `spacing-n` (không phải `space-n`), theo K-03. Dark mode chưa thuộc MVP; mọi token mới đều là semantic để sau này gán giá trị riêng (`ux/09` §7).

### 3.2 Màu

| Nhóm | Quy tắc chính |
| --- | --- |
| Nền ứng dụng / surface | `background-primary` (neutral-50) cho nền trang; `surface-default` (trắng) cho Card; `surface-hover` = neutral-100 (K-01) |
| Chữ | `text-primary` mặc định; `text-secondary` cho mô tả; `text-tertiary` **chỉ** trên `surface-default` hoặc `background-primary` (E-03, 4,34:1 trên hover nên không đạt) |
| Viền control | `border-input` = neutral-450 `#8190A6` (E-02, đạt 3:1); viền card/bảng dùng `border-default` (trang trí, không cần 3:1) |
| Hành động | Primary = brand-600; Destructive = danger-600; nút success solid = success-600 (E-05) |
| Trạng thái | Cặp `status-*-bg` / `status-*-fg`; icon dùng `icon-*` (E-06: warning dùng warning-600) |
| Tài chính | `financial-positive` trên nền trắng; trên nền nhạt dùng `financial-positive-on-tint` (E-04). Dương/âm **không chỉ dựa vào màu** (dấu, mũi tên hoặc chữ) |
| Chart | `chart-1…8`; series 4 đổi sang `#B7791F` (E-07). Tối đa 8 series; quá 5 series cân nhắc gộp "Khác" |

Kết quả contrast: xem [`contrast-report.md`](contrast-report.md). Với bộ token đề xuất, mọi cặp mục tiêu đạt; hai cặp bị cấm (tertiary trên hover, positive trên nền xanh nhạt) được giữ trong báo cáo để chứng minh lý do.

### 3.3 Typography

Font: Inter, fallback hệ thống. Bảng chuẩn (px của `ux/04` §3.2 là nguồn, K-05):

| Vai trò | Size / Line-height | Weight | Dùng cho |
| --- | --- | --- | --- |
| Display XL | 40 / 48 | 600 | Trang đặc biệt |
| Display LG | 36 / 44 | 600 | KPI chính |
| Heading XL | 30 / 38 | 600 | Tiêu đề trang, KPI phụ |
| Heading LG | 24 / 32 | 600 | Tiêu đề trang ngắn |
| Heading MD | 20 / 28 | 600 | Section |
| Heading SM | 18 / 26 | 600 | Subsection |
| Body LG | 16 / 24 | 400 | |
| Body MD | 14 / 22 | 400 | Mặc định |
| Body SM (Table) | 13 / 20 | 400 | Bảng dày |
| Label | 13 / 18 | 500 | |
| Caption | 12 / 18 | 400 | |

Quy tắc: số tiền và cột số dùng `font-variant-numeric: tabular-nums`, căn phải trong bảng. 11px (`font-size-2xs`) chỉ cho nhãn trục chart và bộ đếm trong badge; weight 700 chỉ cho KPI nếu designer chọn (K-04). Không hạ line-height dưới giá trị trong bảng vì dấu tiếng Việt.

### 3.4 Spacing, radius, elevation, layer

- Spacing nền 4px: `spacing-0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24`.
- Radius: control và Button 8px (`radius-md`); control cỡ nhỏ, checkbox, tag 6px (`radius-sm`); card 12px (`radius-lg`); chip/badge tròn `radius-full` (K-02).
- Border: 1px mặc định, 2px cho focus và nhấn mạnh (K-06).
- Shadow: hai lớp, `xs`…`xl` (K-07). Card tĩnh dùng viền thay vì shadow; shadow dành cho lớp nổi (dropdown, drawer, dialog).
- Z-index: `base 0, sticky 100, dropdown 200, drawer 300, modal 400, toast 500, tooltip 600`. Toast nằm trên modal, tooltip trên cả hai.
- Control height: sm 32, md 40, lg 44. Touch target tối thiểu 44px trên mobile.

### 3.5 Focus

Vòng focus 2px, offset 2px, màu brand-600 (5,49:1 trên trắng). Không dùng `outline: none` mà không có thay thế. Focus phải thấy được cả trên nền inverse (sidebar tối nếu có).

### 3.6 Iconography (`ux/10`, Proposed)

Lucide, stroke 1.75px (cần designer xác nhận trên mockup), cỡ: 14 / 16 / 18 / 20 / 24 / 32 (`icon-size-xs…2xl`). Icon trong Button 16px (18px ở Button lg). Icon thuần trang trí có `aria-hidden`; icon độc lập có nhãn. Bảng icon theo trạng thái tài chính, loại tài khoản, loại giao dịch, nguồn cấu hình nằm ở `ux/10` §5–7 và đã được kiểm tra tồn tại bởi `tools/check_icons.py`.

### 3.7 Motion (`ux/11`, Proposed)

| Token | Giá trị | Dùng |
| --- | --- | --- |
| `duration-fast` | 100ms | Hover, focus, tooltip |
| `duration-normal` | 180ms | Dropdown, Tabs, thoát Dialog |
| `duration-moderate` | 240ms | Vào Dialog, Drawer, Toast |
| `duration-slow` | 320ms | Tối đa; chart và progress lần đầu |
| `duration-highlight / spin / loop` | 1000 / 800 / 1600ms | Làm nổi giá trị đổi, Spinner, Skeleton |
| `delay-tooltip` | 400ms | |

Chỉ animate `opacity`, `transform` và một số thuộc tính được liệt kê ở `ux/11` §3. **Cấm** animate số tiền (đếm số tăng dần) và làm chart lại hiệu ứng khi đổi bộ lọc (`ux/11` §5.4). `prefers-reduced-motion` đặt các duration về 0 (đã có trong `tokens.css`); Skeleton và Spinner vẫn phải có chỉ báo tĩnh.

### 3.8 Layout và breakpoint

Breakpoint: 640, 768, 1024, 1280, 1536. Sidebar 248px (thu gọn 72px), topbar 64px (mobile 56px), bottom nav 64px, nội dung tối đa 1440px, padding 32 / 24 / 16 (desktop / tablet / mobile), grid gap 24 / 20 / 16. Chi tiết shell: `ux/08`.

### 3.9 Accessibility

WCAG 2.2 AA là mức tối thiểu. Hợp đồng chung: `ux/05` §29. Bổ sung từ các đợt gần đây:

- Mọi chart quan trọng có bảng dữ liệu tương đương hoặc tóm tắt văn bản (`ux/05` §27).
- Bảng phân cấp dùng `aria-expanded` và `aria-level` (xem G-3).
- Trạng thái chỉ báo bằng màu luôn có chữ hoặc icon kèm nhãn.
- Thông báo kết quả thao tác tài chính dùng `role="status"`; lỗi chặn dùng `role="alert"` (`ux/12` C2).

---

## 4. Quy ước hiển thị dữ liệu tài chính

Các quy tắc này lặp lại trong mọi màn hình; gom về một chỗ.

### 4.1 Số tiền

- Giá trị lưu và truyền là **chuỗi decimal**; không dùng `number` của JavaScript để cộng, trừ, nhân (`ux/06` Phase 4).
- Định dạng theo **locale của Business** bằng `Intl.NumberFormat` (K-09). `vi-VN`: `125.500.000 ₫`, `-8.500.000 ₫`, `12,5%`. `en-US`: `₫125,500,000`. Không hardcode dấu phân cách.
- Số âm: dấu trừ (không dùng ngoặc trừ khi báo cáo yêu cầu) kèm màu `financial-negative`; hướng "tăng tốt / tăng xấu" do metric quyết định, không do màu (`ux/16` metric catalog).
- Compact (`1,2 tỷ`, `45 tr`) chỉ cho KPI và trục chart; tooltip và bảng luôn đầy đủ.
- Precision theo currency và cấu hình; component không tự làm tròn.

### 4.2 Null, 0, N/A

| Trường hợp | Hiển thị |
| --- | --- |
| Giá trị bằng 0 thật | `0 ₫` |
| Chưa theo dõi / chưa cấu hình | `—` kèm tooltip "Chưa có dữ liệu" hoặc CTA cấu hình |
| Không áp dụng | `N/A` |
| Mẫu số bằng 0 | `—`, không tính % |

### 4.3 Trạng thái

Ba trục độc lập hiển thị bằng `FinancialStatusBadge` (mỗi trục một badge, thứ tự cố định Event, Payment, Document). Danh sách giá trị và icon: `ux/10` §6, `ux/12` C1, `ux/14` P-1. Ma trận hành động theo trạng thái: `ux/14` P-2.

### 4.4 Accrual / Cash, kỳ, phạm vi

Mọi con số tổng hợp nêu rõ cơ sở (Accrual hay Cash), kỳ và phạm vi (Business hoặc Branch) ở chính vị trí hiển thị hoặc trong header báo cáo. Đổi cơ sở, kỳ, Branch không có animation đếm số (`ux/11` §5.2).

### 4.5 Chart

- Dùng chung metric definition với bảng (`ux/16` M-01…M-32).
- Forecast phân biệt với Actual bằng nét đứt hoặc kiểu tô khác, không chỉ bằng màu.
- Tooltip hiện giá trị chính xác kèm đơn vị.
- Chart lần đầu hiển thị animate tối đa `duration-slow`; cập nhật sau đó đổi ngay.

---

## 5. Component

Danh mục đầy đủ, nguồn đặc tả và màn hình sử dụng: [`component-registry.md`](component-registry.md). Tóm tắt:

| Nhóm | Số mục | Ghi chú |
| --- | --- | --- |
| Approved (`ux/05`, `ux/06`) | 30 | Một số có phần sửa ở `ux/12` mục C |
| Proposed (`ux/12`) | 15 | A1–A10 và B1–B5 |
| Chưa có đặc tả đầy đủ | 5 | G-1…G-4 và G-6 |

Quy tắc API chung (`ux/06` §15): tên theo domain, có TypeScript type, props tối thiểu, hành vi mặc định hợp lý, không chứa business logic, không gọi API, export qua barrel file; thay đổi phá vỡ API phải versioning.

Thứ tự triển khai theo `ux/06`: Phase 1 token, Phase 2 primitive (Button, IconButton, Input, CurrencyInput, FormField, Select, Checkbox, Radio, Switch, Card, Badge, Dialog, Tooltip, Alert, Skeleton), Phase 3 data display, Phase 4 financial, Phase 5 chart, Phase 6 shell, Phase 7 docs và QA. Các component P0 của `ux/12` và G-1…G-4 phải chen vào Phase 2–5 như sau:

| Phase | Bổ sung từ `ux/12` / bản này |
| --- | --- |
| 2 | SearchInput, DropdownMenu, Tabs, Separator, SegmentedControl, FileUpload / AttachmentList |
| 3 | HierarchicalTable (G-3) |
| 4 | PaymentAllocation, ImpactPreview (G-1), AgingBar (G-2) |
| 5 | WaterfallChart (G-4) |

---

## 6. Pattern trang và form

| Pattern | Nguồn | Dùng ở |
| --- | --- | --- |
| Dashboard (header, bộ lọc ngữ cảnh, lưới KPI, chart, insight) | `ux/04` §11.1, `ux/13` | SCR-OV-001 |
| List (breadcrumb, tiêu đề, hành động chính, filter, bảng, phân trang) | `ux/04` §11.2, `ux/14` P-3 | SCR-REV/EXP-001, FIN-xxx |
| Detail (tiêu đề + ID, trạng thái, hành động, tóm tắt, section, liên quan, đính kèm, timeline) | `ux/04` §11.3, `ux/14` P-4 | SCR-REV/EXP-003 |
| Form (section, Impact Preview, sticky footer) | `ux/04` §11.4, `ux/14` P-5 | SCR-REV/EXP-002, FIN-xxx, `ux/18` |
| Report | `ux/04` §11.5, `ux/16` R-0…R-14 | SCR-RPT-xxx |
| Reverse dialog | `ux/14` P-6 | Mọi bản ghi đã ghi nhận |
| Trạng thái trang (loading, empty, error, no-permission) | `ux/14` P-7 | Mọi màn hình |
| Responsive | `ux/14` P-8 | Mọi màn hình |

Hành vi form bắt buộc (P-5): `CurrencyInput` giữ chuỗi decimal; idempotency key tạo một lần cho mỗi lần mở form; cảnh báo khi rời form chưa lưu (dirty guard); xử lý xung đột phiên bản (409) bằng hộp thoại so sánh; footer dính chứa Hủy và Lưu, Lưu bị vô hiệu khi đang gửi.

---

## 7. Khoảng trống cần đặc tả

Các component dưới đây được màn hình `ux/13`–`ux/18` yêu cầu nhưng chưa có đặc tả đầy đủ trong `ux/04`–`ux/12`. Mỗi mục dưới đây là **đề xuất ban đầu đủ để bắt đầu thiết kế và code**, cần Design duyệt.

### G-1. ImpactPreview

Panel hiển thị hệ quả tài chính của form trước khi lưu (`ux/04` §12.2, `ux/14` P-5).

| Mục | Quy định |
| --- | --- |
| Props | `lines: { id, label, amount: string, currency, emphasis?: 'total' \| 'normal', tone?: 'positive' \| 'negative' \| 'neutral', note?: string, status?: 'ready' \| 'pending' \| 'unavailable' }[]`, `asOfLabel?`, `loading?`, `error?` |
| Bố cục | Desktop: Context Panel bên phải form, dính khi cuộn. Mobile: thu thành thanh tóm tắt dưới cùng, mở bằng Drawer đáy |
| Nhãn bắt buộc | "Tạm tính. Số chính thức do hệ thống xác nhận khi lưu." luôn hiển thị |
| Cập nhật | Debounce 150ms theo dữ liệu nhập; không animate số (`ux/11` §5) |
| Dòng phụ thuộc quy tắc | `status: 'pending'` hiển thị "Sẽ tính khi lưu" thay vì số đoán (ví dụ thuế, phí cấu hình) |
| Phân biệt | Tổng ở `emphasis: 'total'` (Label 600, đường kẻ trên); mọi số dùng `FinancialAmount` |
| A11y | `aria-live="polite"` chỉ cho dòng tổng, tránh đọc lại toàn bộ khi gõ; vùng có `aria-label="Tác động tài chính"` |
| Không làm | Không tính bằng `number` float; không ẩn khi dữ liệu thiếu (hiện trạng thái `unavailable`) |

### G-2. AgingBar

Thanh xếp chồng 5 bucket cho Receivable/Payable (`ux/15` F-7): Not Yet Due, 1–30, 31–60, 61–90, >90.

| Mục | Quy định |
| --- | --- |
| Props | `buckets: { key, label, amount: string, count?: number }[]` (đúng 5 phần tử, theo thứ tự), `total`, `currency`, `onSelect?(key)`, `selectedKey?`, `loading?` |
| Hiển thị | Thanh ngang chia theo tỉ lệ số tiền; phía dưới là 5 ô nhãn gồm số tiền và %. Bucket 0 vẫn có ô nhãn, thanh chiếm chiều rộng tối thiểu 0 (không vẽ vạch rỗng) |
| Màu | Thang tăng dần mức độ trễ: neutral, rồi `warning-500`, `warning-600`, `danger-500`, `danger-600`. Phân biệt thêm bằng nhãn chữ, không chỉ màu |
| Tương tác | Bấm một bucket lọc bảng bên dưới (toggle); trạng thái chọn có viền 2px và `aria-pressed` |
| Tổng | Tổng các bucket phải bằng `total`; nếu lệch, hiển thị lỗi dữ liệu, không tự điều chỉnh |
| Mẫu số 0 | Không hiển thị %, hiển thị `—` |
| A11y | Mỗi bucket là `button` có nhãn "31–60 ngày: 12.000.000 ₫, 18%" |
| Responsive | Mobile: thanh giữ nguyên, 5 ô nhãn chuyển thành danh sách dọc |

### G-3. HierarchicalTable (TreeTable)

Bảng có cấu trúc cha-con cho P&L và nhóm Category (`ux/16`).

| Mục | Quy định |
| --- | --- |
| Props | `columns`, `rows: { id, parentId?, label, values, kind: 'group' \| 'line' \| 'subtotal' \| 'total', source?: string }[]`, `defaultExpanded?`, `onRowOpen?(id)`, `loading?` |
| Cấu trúc | Cột nhãn dính trái; cột số căn phải, `tabular-nums`; thụt lề `spacing-4` mỗi cấp, tối đa 4 cấp |
| Hàng tổng | `subtotal` và `total` luôn hiển thị (không thu gọn), nền `surface-subtle`, chữ 600; `total` có viền trên 2px |
| Mở rộng | Nút mũi tên 24×24 trong vùng bấm 32px; phím: Right mở, Left đóng, Up/Down di chuyển, Home/End, Enter mở nguồn (drill-down), `*` mở tất cả cùng cấp |
| A11y | `role="treegrid"`; mỗi hàng có `aria-level`, `aria-expanded` (nếu có con), `aria-posinset`, `aria-setsize` |
| Số liệu | Hàng cha **không tự cộng**: giá trị do server trả; component chỉ hiển thị. Hàng "chưa theo dõi" hiển thị `—` và chú thích, không hiển thị 0 |
| Drill-down | Bấm giá trị mở Financial Journal Drawer (G-6) lọc theo dòng đó (`ux/16`) |
| Responsive | Mobile: cột nhãn dính, cuộn ngang cho cột số; không biến thành thẻ vì mất so sánh theo cột |
| Hiệu năng | Hơn 500 hàng thì virtual hóa; mở rộng không tải lại toàn bảng |

### G-4. WaterfallChart

Profit Bridge của P&L (`ux/16` R-7; AC-RPT-P09).

| Mục | Quy định |
| --- | --- |
| Props | `steps: { key, label, amount: string \| null, kind: 'start' \| 'delta' \| 'subtotal' \| 'end', absentNote?: string }[]`, `currency`, `summary` (văn bản) |
| Dữ liệu | `amount: null` = bước chưa theo dõi: **không vẽ cột**, hiển thị chú thích ở trục. Không thay bằng 0 |
| Mã hóa | Bước tăng: `financial-positive`; bước giảm: `financial-negative`; tổng và đầu/cuối: `financial-actual`. Mỗi bước có mũi tên hoặc dấu +/− và nhãn giá trị, không chỉ màu |
| Kiểm tra | Tổng chạy từ bước đầu phải khớp bước cuối; nếu lệch, hiển thị lỗi dữ liệu thay vì vẽ |
| Tooltip | Giá trị chính xác, % so với doanh thu thuần, tên dòng P&L |
| A11y | Bảng dữ liệu tương đương (nút "Xem dạng bảng") và `summary` văn bản cho trình đọc màn hình |
| Chuyển động | Chỉ lần đầu, `duration-slow`; không animate khi đổi kỳ |
| Cần thêm vào | `ux/05` §27 (hiện chỉ liệt kê tên "Waterfall") |

### G-5. CurrencyInput: mở rộng

`ux/05` §14 mô tả cơ bản; `ux/14` P-5 cần thêm:

- Dán chuỗi có dấu phân cách theo locale (`1.250.000`, `1,250,000`) thì chuẩn hóa về chuỗi decimal; ký tự lạ làm hiện lỗi, không tự cắt.
- Giới hạn số chữ số nguyên và thập phân theo currency và cấu hình Business; vượt giới hạn thì chặn nhập kèm thông báo, không làm tròn.
- Giá trị phát ra (`onChange`) luôn là chuỗi decimal chuẩn (`"1250000.50"`), hiển thị theo locale khi blur; khi focus hiển thị dạng dễ sửa.
- Số âm chỉ khi `allowNegative`; mặc định không cho.
- `inputmode="decimal"` trên mobile; cuộn chuột không đổi giá trị.

### G-6. FinancialJournalDrawer

Ngăn kéo hiển thị bút toán/dòng sổ nguồn của một giá trị (drill-down từ báo cáo, chi tiết giao dịch). Dựng từ `Drawer` + `DataTable`:

- Rộng 560px (desktop), toàn màn hình (mobile).
- Header: tên giá trị, kỳ, cơ sở (Accrual/Cash), tổng; nhãn "Tổng các dòng = giá trị trên báo cáo" kèm dấu kiểm khi khớp.
- Bảng: ngày, mã chứng từ (liên kết), mô tả, số tiền, trạng thái; phân trang phía server.
- Chỉ đọc: không có hành động sửa (FIN-020, `ux/16`).
- Đóng bằng Esc, focus trả về phần tử đã mở.

---

## 8. Quy trình duyệt và áp dụng

### 8.1 Cần Product/Design quyết định

| # | Việc | Nguồn | Hậu quả nếu không duyệt |
| --- | --- | --- | --- |
| 1 | Duyệt errata màu E-01…E-07 | `ux/09` §3 | 10 trên 30 cặp contrast hiện tại không đạt WCAG AA |
| 2 | Duyệt K-01…K-09 | `ux/09` §5 | Figma và code lệch (hover, radius, line-height, ví dụ số tiền) |
| 3 | Xác nhận stroke icon 1,75px trên mockup | `ux/10` §4 | Giữ 2px mặc định của Lucide |
| 4 | Duyệt token motion bổ sung | `ux/11` §2.2 | Dev tự chọn thời lượng Spinner, Skeleton, Tooltip |
| 5 | Duyệt 15 component của `ux/12` | `ux/12` | Dev tự dựng không đồng nhất |
| 6 | Duyệt G-1…G-6 ở trên | bản này | Màn hình `ux/13`–`ux/16` không có component để dựng |
| 7 | Dark mode: xác nhận ngoài MVP | `ux/04` §15 | Token semantic vẫn sẵn sàng, không tốn công làm lại |

### 8.2 Sau khi duyệt

1. Cập nhật `ux/05` §4, §5, §10.1 theo `ux/09` §9; thêm G-1…G-4 vào `ux/05` §26–27 và các mục của `ux/12`.
2. Xóa nhãn Proposed trong `component-registry.md` (sửa nguồn trong `tools/gen_design_system.py` rồi sinh lại).
3. Chép `tokens/` vào `src/design-system/tokens/` theo cấu trúc `ux/05` §32 (có thể tách thành `primitives.css`, `semantic.css`… bằng script, giữ một nguồn).
4. Ghi quyết định vào bảng này kèm ngày.

---

## 9. Triển khai và kiểm soát chất lượng

### 9.1 Cách dùng token

```css
.card {
  background: var(--color-surface-default);
  border: var(--border-width-1) solid var(--color-border-default);
  border-radius: var(--radius-lg);
  padding: var(--spacing-6);
  box-shadow: var(--shadow-xs);
}
.input {
  height: var(--control-height-md);
  border: var(--border-width-1) solid var(--color-border-input);
  border-radius: var(--radius-md);
}
.input:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring-color);
  outline-offset: var(--focus-ring-offset);
}
```

### 9.2 Kiểm tra tự động nên có trong CI

| Kiểm tra | Cách làm |
| --- | --- |
| Không dùng `--primitive-*` ngoài file token | Stylelint rule hoặc grep |
| Không có màu hex, px khoảng cách hardcode trong component | Stylelint `declaration-property-value-disallowed-list` |
| Contrast token | Chạy `tools/gen_design_system.py` và so sánh `contrast-report.md` (diff khác thì fail) |
| Component có đủ trạng thái | Storybook story bắt buộc cho default, disabled, loading, error, empty (`ux/05` §31) |
| A11y | `axe` trong test Storybook; kiểm tra bàn phím theo `ux/05` §29 |
| Không có float cho tiền | Lint cấm `parseFloat`, `Number(` trong thư mục `financial` |

### 9.3 Definition of Done của một component

Theo `ux/05` §36 và `ux/06` Phase 2: TypeScript type; đủ biến thể và trạng thái; bàn phím và ARIA; responsive; test đơn vị; story; tài liệu theo mẫu `ux/05` §34; không phụ thuộc nghiệp vụ; qua kiểm tra contrast; thuộc đúng thư mục theo `ux/05` §32.

---

## 10. Việc còn mở

- Chưa có Figma hoặc mockup; mọi giá trị chưa được kiểm trên màn hình thật (stroke icon, độ rõ icon 14–16px, chữ hoa có dấu cỡ Caption).
- Chưa kiểm contrast cho các cặp dùng ở trạng thái hover/active của từng component; báo cáo hiện chỉ có 34 cặp chính.
- Dark mode chưa có giá trị.
- `ux/05` chưa được sửa trực tiếp; mọi sửa đổi vẫn ở dạng addendum cho đến khi duyệt.
- G-1…G-6 mới ở mức đề xuất ngắn; khi duyệt cần chuyển sang đúng mẫu 14 mục của `ux/05` §34 (API đầy đủ, ví dụ, test).
