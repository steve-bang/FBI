# Business Financial OS – Foundation Errata & Addendum

> **Trạng thái: Đề xuất, chờ chủ sản phẩm và designer duyệt.** Tài liệu này bổ sung và đính chính `04-Design-System-Specification` và `05-Design-Tokens-and-Component-Library`. Các file gốc giữ nguyên. Sau khi được duyệt, các mục ở phần 9 sẽ được áp vào hai tài liệu đó.
>
> Phạm vi: Color, Typography, Spacing, Radius, Elevation (đợt 1). Iconography, Motion, Component và Screen-level nằm ở các đợt sau.

## 1. Cách dùng và thứ tự ưu tiên

- Khi nội dung ở đây **mâu thuẫn** với `04` hoặc `05` ở các mục được liệt kê, **tài liệu này thắng** kể từ khi được duyệt.
- Mọi con số tương phản trong tài liệu được tính tự động bằng `python3 tools/gen_foundation_audit.py` theo công thức WCAG 2.x (relative luminance). Sửa danh sách cặp màu trong script rồi chạy lại, không sửa tay các bảng giữa marker `AUDIT`.
- Ngưỡng áp dụng (tài liệu gốc đặt mục tiêu **WCAG 2.2 AA**, `04` §14): chữ thường 4,5:1; thành phần giao diện và đồ họa có ý nghĩa 3:1 (WCAG 1.4.11). Chữ ở trạng thái disabled và thành phần thuần trang trí được miễn.

## 2. Kết quả kiểm tra contrast hiện tại

Giá trị lấy từ `04` §2.1 và `05` §4. Bảng bên dưới do script sinh ra.

<!-- AUDIT:CURRENT:BEGIN -->
| ID | Cặp màu | Foreground | Background | Tỉ lệ | Ngưỡng | Kết quả |
| --- | --- | --- | --- | --- | --- | --- |
| C-01 | Chữ nút chính (trắng trên brand-600) | `#FFFFFF` | `#6554D9` | 5.49 | 4.5:1 chữ | Đạt |
| C-02 | Link (brand-700 trên trắng) | `#5142B8` | `#FFFFFF` | 7.44 | 4.5:1 chữ | Đạt |
| C-03 | Chữ phụ (neutral-600 trên trắng) | `#475569` | `#FFFFFF` | 7.58 | 4.5:1 chữ | Đạt |
| C-04 | Chữ tertiary (neutral-500 trên trắng) | `#64748B` | `#FFFFFF` | 4.76 | 4.5:1 chữ | Đạt |
| C-05 | Chữ tertiary trên neutral-100 (header bảng, vùng muted) | `#64748B` | `#F1F5F9` | 4.34 | 4.5:1 chữ | **Trượt** |
| C-06 | Placeholder (neutral-400 trên trắng) | `#94A3B8` | `#FFFFFF` | 2.56 | 4.5:1 chữ | **Trượt** |
| C-07 | Viền input (neutral-300 trên trắng) (WCAG 1.4.11) | `#CBD5E1` | `#FFFFFF` | 1.48 | 3:1 thành phần UI/đồ họa | **Trượt** |
| C-08 | Viền card (neutral-200 trên trắng) | `#E2E8F0` | `#FFFFFF` | 1.23 | 1:1 trang trí, không bắt buộc | Đạt |
| C-09 | Chữ trắng trên nền success-500 | `#FFFFFF` | `#16A36A` | 3.24 | 4.5:1 chữ | **Trượt** |
| C-10 | Chữ success-600 trên trắng (financial-positive) | `#13845A` | `#FFFFFF` | 4.69 | 4.5:1 chữ | Đạt |
| C-11 | Chữ success-600 trên success-50 (nền nhạt) (financial-positive trong badge/hàng nền nhạt) | `#13845A` | `#ECFDF3` | 4.45 | 4.5:1 chữ | **Trượt** |
| C-12 | Chữ warning-500 trên trắng | `#DFA000` | `#FFFFFF` | 2.29 | 4.5:1 chữ | **Trượt** |
| C-13 | Icon warning-500 trên trắng | `#DFA000` | `#FFFFFF` | 2.29 | 3:1 thành phần UI/đồ họa | **Trượt** |
| C-14 | Chữ warning-600 trên warning-50 | `#B7791F` | `#FFFAEB` | 3.49 | 4.5:1 chữ | **Trượt** |
| C-15 | Badge warning (warning-700 trên warning-50) (status-warning) | `#925F14` | `#FFFAEB` | 5.20 | 4.5:1 chữ | Đạt |
| C-16 | Badge success (success-700 trên success-50) (status-success) | `#116B4A` | `#ECFDF3` | 6.17 | 4.5:1 chữ | Đạt |
| C-17 | Badge danger (danger-700 trên danger-50) (status-danger) | `#912018` | `#FEF3F2` | 7.97 | 4.5:1 chữ | Đạt |
| C-18 | Badge info (info-700 trên info-50) (status-info) | `#175CD3` | `#EFF8FF` | 5.57 | 4.5:1 chữ | Đạt |
| C-19 | Chữ danger-600 trên trắng (financial-negative) | `#B42318` | `#FFFFFF` | 6.57 | 4.5:1 chữ | Đạt |
| C-20 | Chữ info-600 trên trắng (financial-forecast) | `#1570EF` | `#FFFFFF` | 4.57 | 4.5:1 chữ | Đạt |
| C-21 | Vòng focus (brand-600 trên trắng) | `#6554D9` | `#FFFFFF` | 5.49 | 3:1 thành phần UI/đồ họa | Đạt |
| C-22 | Chữ trên hàng hover/selected neutral-200 (neutral-500) | `#64748B` | `#E2E8F0` | 3.86 | 4.5:1 chữ | **Trượt** |
| C-23 | Chart series 1 (9.3 của 04) | `#6554D9` | `#FFFFFF` | 5.49 | 3:1 thành phần UI/đồ họa | Đạt |
| C-24 | Chart series 2 | `#2498A5` | `#FFFFFF` | 3.44 | 3:1 thành phần UI/đồ họa | Đạt |
| C-25 | Chart series 3 | `#3984D6` | `#FFFFFF` | 3.86 | 3:1 thành phần UI/đồ họa | Đạt |
| C-26 | Chart series 4 | `#D69E36` | `#FFFFFF` | 2.39 | 3:1 thành phần UI/đồ họa | **Trượt** |
| C-27 | Chart series 5 | `#D97757` | `#FFFFFF` | 3.12 | 3:1 thành phần UI/đồ họa | Đạt |
| C-28 | Chart series 6 | `#7C8CA5` | `#FFFFFF` | 3.41 | 3:1 thành phần UI/đồ họa | Đạt |
| C-29 | Chart series 7 | `#8A6BC1` | `#FFFFFF` | 4.24 | 3:1 thành phần UI/đồ họa | Đạt |
| C-30 | Chart series 8 | `#4E9B76` | `#FFFFFF` | 3.35 | 3:1 thành phần UI/đồ họa | Đạt |
<!-- AUDIT:CURRENT:END -->

Các hàng **Trượt** là lý do của các đính chính E-01 đến E-07 ở mục 3. C-08 (viền card) không bắt buộc đạt 3:1 vì chỉ là đường phân tách trang trí, nhưng viền của **control** có thể thao tác (input, checkbox, radio, switch, select) thì bắt buộc.

## 3. Đính chính màu (Errata)

| ID | Vấn đề | Đính chính | Ảnh hưởng |
| --- | --- | --- | --- |
| E-01 | Placeholder `neutral-400` không đủ tương phản (C-06) | `color-text-placeholder` = `neutral-500`. `color-text-disabled` vẫn là `neutral-400` (disabled được miễn). Hai token này **không còn dùng chung** primitive như trước | Input, Select, Combobox, SearchInput, Textarea |
| E-02 | Viền control `neutral-300` chỉ đạt 1,48:1 (C-07) | Thêm primitive **`neutral-450` = `#8190A6`** và semantic token `color-border-input` = `neutral-450`. Dùng cho viền Input, Select, Combobox, Textarea, Checkbox, Radio, Switch (track tắt), DatePicker. `color-border-default` (neutral-200) giữ nguyên cho Card, Table, Divider | Mọi control nhập liệu. Nhìn đậm hơn trước, cần xem lại tổng thể trên màn hình thật |
| E-03 | Chữ `neutral-500` trên nền muted (neutral-100, neutral-200) không đủ (C-05, C-22) | Trên `surface-muted`, header bảng, hàng selected/hover dùng `color-text-secondary` (`neutral-600`) hoặc đậm hơn. `color-text-tertiary` (`neutral-500`) chỉ dùng trên nền `surface-default` và `background-primary` | Table header, row hover, metadata trong vùng muted |
| E-04 | `financial-positive` (`success-600`) trên nền nhạt `success-50` thấp hơn 4,5:1 (C-11) | Trên nền màu nhạt (badge, hàng nổi bật, ô variance) dùng `success-700`. `success-600` chỉ dùng trên nền trắng và neutral | Variance dương, badge, Financial Impact Preview |
| E-05 | Chữ trắng trên `success-500` không đủ (C-09) | Nút, badge, banner **đặc** màu success dùng nền `success-600`. `success-500` chỉ dùng cho viền, icon, đồ họa (đạt 3:1) | Button/Badge/Alert success |
| E-06 | `warning-500` không đạt cho chữ lẫn icon (C-12, C-13); `warning-600` trên `warning-50` không đủ cho chữ (C-14) | Chữ cảnh báo: `warning-700`. Icon cảnh báo trên nền sáng: `warning-600`. `warning-500` chỉ làm **nền đặc** với chữ `neutral-900` (P-11), hoặc phần tô của chart có nhãn kèm | Badge, Alert, Banner, Budget threshold |
| E-07 | Chart series 4 `#D69E36` dưới 3:1 (C-26) | Thay bằng `#B7791F` (cùng họ vàng đất, `warning-600`). Giữ nguyên 7 màu còn lại | Chart palette `04` §9.3 |

**Ngoài phạm vi các đính chính trên** (vẫn đạt, không đổi): nút chính, link, chữ phụ, badge status (success/warning/danger/info), danger-600 và info-600 trên nền trắng, vòng focus, và 7 trong 8 màu chart.

**Lưu ý thiết kế:** các giá trị `neutral-450` và `warning` ở trên là **đề xuất kỹ thuật** để đạt AA. Nếu designer muốn tông khác, chỉ cần giữ tỉ lệ đạt ở bảng kiểm tra mục 4 rồi chạy lại script.

## 4. Kết quả kiểm tra sau khi đính chính

<!-- AUDIT:PROPOSED:BEGIN -->
| ID | Cặp màu | Foreground | Background | Tỉ lệ | Ngưỡng | Kết quả |
| --- | --- | --- | --- | --- | --- | --- |
| P-01 | Placeholder = neutral-500 trên trắng (thay neutral-400) (E-01) | `#64748B` | `#FFFFFF` | 4.76 | 4.5:1 chữ | Đạt |
| P-02 | Placeholder = neutral-500 trên neutral-50 (E-01) | `#64748B` | `#F8FAFC` | 4.55 | 4.5:1 chữ | Đạt |
| P-03 | Viền input = neutral-450 (#8190A6) trên trắng (E-02) | `#8190A6` | `#FFFFFF` | 3.24 | 3:1 thành phần UI/đồ họa | Đạt |
| P-04 | Viền input = neutral-450 trên neutral-50 (E-02) | `#8190A6` | `#F8FAFC` | 3.10 | 3:1 thành phần UI/đồ họa | Đạt |
| P-05 | Chữ tertiary trên vùng muted = neutral-600 (E-03) | `#475569` | `#F1F5F9` | 6.92 | 4.5:1 chữ | Đạt |
| P-06 | Chữ success-700 trên success-50 (financial-positive trên nền nhạt) (E-04) | `#116B4A` | `#ECFDF3` | 6.17 | 4.5:1 chữ | Đạt |
| P-07 | Chữ trắng trên nền success-600 (nút/badge đặc) (E-05) | `#FFFFFF` | `#13845A` | 4.69 | 4.5:1 chữ | Đạt |
| P-08 | Chữ warning-700 trên trắng (thay warning-500) (E-06) | `#925F14` | `#FFFFFF` | 5.43 | 4.5:1 chữ | Đạt |
| P-09 | Icon warning-600 trên trắng (thay warning-500) (E-06) | `#B7791F` | `#FFFFFF` | 3.64 | 3:1 thành phần UI/đồ họa | Đạt |
| P-10 | Chữ warning-700 trên warning-50 (E-06) | `#925F14` | `#FFFAEB` | 5.20 | 4.5:1 chữ | Đạt |
| P-11 | Chữ neutral-900 trên nền warning-500 (badge/banner đặc) (E-06) | `#0F172A` | `#DFA000` | 7.79 | 4.5:1 chữ | Đạt |
| P-12 | Chữ neutral-700 trên neutral-200 (hàng selected/hover) (E-03) | `#334155` | `#E2E8F0` | 8.40 | 4.5:1 chữ | Đạt |
| P-13 | Chart series 4 mới #B7791F (E-07) | `#B7791F` | `#FFFFFF` | 3.64 | 3:1 thành phần UI/đồ họa | Đạt |
<!-- AUDIT:PROPOSED:END -->

Màu chart vẫn **không** được dùng làm cách duy nhất để phân biệt series (`05` §27.5): cần legend, nhãn trực tiếp hoặc pattern. Việc kiểm tra mù màu (color-vision deficiency) chưa được thực hiện; nên làm ở bước thiết kế chart.

## 5. Mâu thuẫn giữa `04` và `05` và cách thống nhất

| ID | Mâu thuẫn | Quyết định | Lý do |
| --- | --- | --- | --- |
| K-01 | `surface-hover`: `04` §2.1.6 là `neutral-100`, `05` §4.2 và §10.1 là `neutral-50` | **`neutral-100`** | Nền ứng dụng đã là `neutral-50`, hover bằng đúng màu nền sẽ không thấy được trên card trắng. Disabled cũng dùng `neutral-100` nhưng khác hẳn về chữ và con trỏ |
| K-02 | Radius input: `04` §5.1 ghi `radius-sm` (6px) cho Inputs, nhưng cũng ghi "Default Input Radius: 8px" | Input, Select, Textarea, Button **8px** (`radius-md`). `radius-sm` (6px) dành cho control cỡ nhỏ (size sm), checkbox, tag, badge vuông | Khớp Button 8px ở `05` §12.3 và chiều cao control đồng nhất |
| K-03 | Tên token khoảng cách: `04` dùng `space-n`, `05` dùng `spacing-n` | Dùng **`spacing-n`** trong code và CSS. `space-n` trong `04` chỉ là tên khái niệm | `05` §10 là hợp đồng CSS |
| K-04 | `05` §5.2 có `font-size-2xs` (11px) và §5.3 có `font-weight-bold` (700), nhưng thang chữ `04` §3.2 không dùng | Giữ token nhưng **hạn chế**: 11px chỉ cho nhãn trục chart và bộ đếm trong badge; 700 chỉ cho số KPI nếu designer chọn, mặc định dùng 600. Không dùng trong body, label, bảng | Tránh phát sinh cỡ chữ ngoài thang |
| K-05 | Line-height: `04` §3.2 ghi bằng px (ví dụ Heading XL 30/38), `05` §5.5 ghi tỉ lệ (Page Heading 1.3 ≈ 39px) | **Giá trị px ở `04` §3.2 là chuẩn**. Bảng quy đổi ở mục 6. Tỉ lệ ở `05` §5.4 vẫn dùng cho nội dung văn bản dài | Tránh lệch 1px giữa Figma và code |
| K-06 | Border width: `04` §5.2 ghi "Emphasized: 1px" trùng Default | Bỏ dòng "Emphasized". Có ba mức: 1px (default), 2px (strong, focus), 0 | Loại trùng lặp |
| K-07 | Giá trị shadow chỉ có ở `05` §7.3 (hai lớp) nhưng `05` §10.1 viết shadow-sm và shadow-md một lớp | Dùng giá trị **hai lớp** ở `05` §7.3 làm chuẩn; CSS ở mục 8 đã sửa | Một nguồn duy nhất |
| K-08 | CSS contract `05` §10.1 thiếu nhiều token đã định nghĩa (neutral-450 mới, shade 200, spacing-0/20/24, shadow-xl, duration-instant/slow, ease-enter/exit, danger/warning/info/success semantic) và rút gọn fallback font | Dùng khối CSS đầy đủ ở mục 8 thay §10.1 | Tránh code thiếu token |
| K-09 | Ví dụ số tiền `04` §3.4 dùng dấu phẩy (`125,500,000 ₫`) | Định dạng do **locale của Business** quyết định, không hardcode. Với `vi-VN`: `125.500.000 ₫`, `-8.500.000 ₫`, `12,5%`. Với `en-US`: `₫125,500,000` (ký hiệu đứng trước). Dùng `Intl.NumberFormat` với locale và currency của Business | Người dùng Việt Nam đọc dấu chấm là phân cách nghìn; ví dụ cũ dễ bị đọc nhầm khi làm UI |

## 6. Typography: bảng quy đổi chuẩn

Giá trị px của `04` §3.2 là nguồn chuẩn. Cột "Role" là tên vai trò trong `05` §5.5.

| Token (04) | Role (05) | Size / Line-height | Weight | Ghi chú |
| --- | --- | --- | --- | --- |
| Display XL | — | 40 / 48 | 600 | Chỉ cho trang đặc biệt (landing, onboarding) |
| Display LG | Display, KPI (lớn) | 36 / 44 | 600 | Giá trị KPI chính |
| Heading XL | Page Heading, KPI | 30 / 38 | 600 | Tiêu đề trang, KPI phụ |
| Heading LG | — | 24 / 32 | 600 | Tiêu đề trang ngắn |
| Heading MD | Section Heading | 20 / 28 | 600 | |
| Heading SM | Subheading | 18 / 26 | 600 | |
| Body LG | Body Large | 16 / 24 | 400 | |
| Body MD | Body | 14 / 22 | 400 | Nội dung mặc định |
| Body SM | Table | 13 / 20 | 400 | Bảng dữ liệu dày |
| Label | Label | 13 / 18 | 500 | |
| Caption | Caption | 12 / 18 | 400 | |

Ghi chú:
- `05` §5.5 gán Display = 40px, còn `04` §3.2 đặt KPI ở Display LG (36px) hoặc Heading XL (30px). Thống nhất: Display = **Display XL 40**, KPI chính = **Display LG 36**, KPI phụ = **Heading XL 30**.
- Font Inter hỗ trợ tiếng Việt đầy đủ, nhưng dấu thanh làm tăng chiều cao nét: không hạ line-height dưới giá trị trong bảng, và kiểm tra hiển thị chữ hoa có dấu (ví dụ "ĐỀ NGHỊ") ở cỡ Caption/Label.
- Số tiền và cột số dùng `font-variant-numeric: tabular-nums`, căn phải trong bảng (`04` §3.4).

## 7. Token bổ sung

Các token dưới đây chưa có trong `04` hoặc `05`. Giá trị là **đề xuất**.

| Nhóm | Token | Giá trị | Mục đích |
| --- | --- | --- | --- |
| Focus | `focus-ring-width` | 2px | `04` §14.3 |
| Focus | `focus-ring-offset` | 2px | Khoảng cách giữa control và vòng focus, để không bị che |
| Focus | `focus-ring-color` | `brand-600` (5,49:1 trên trắng, đạt) | |
| Control | `control-height-sm / md / lg` | 32 / 40 / 44px | Khớp Button ở `05` §12.3, áp dụng cho Input, Select, DatePicker |
| Touch | `touch-target-min` | 44px | Mobile; WCAG 2.2 chỉ yêu cầu tối thiểu 24px, đề xuất 44px cho thao tác tài chính |
| Z-index | `z-base 0`, `z-sticky 100`, `z-dropdown 200`, `z-drawer 300`, `z-modal 400`, `z-toast 500`, `z-tooltip 600` | | Tránh xung đột lớp. Toast phải nằm trên modal, tooltip nằm trên cả hai |
| Opacity | `opacity-disabled` | 0.5 | Chỉ dùng cho phần tử không có token màu disabled riêng |
| Overlay | `color-background-overlay` | `rgba(15,23,42,0.48)` (đã có ở `05` §4.2) | Giữ nguyên |
| Border | `color-border-input` | `neutral-450` | Xem E-02 |
| Border | `color-border-input-hover` | `neutral-500` | Trạng thái hover của control |

**Dark Mode:** theo `04` §15, chưa thuộc MVP. Tài liệu này không định nghĩa giá trị dark; chỉ yêu cầu mọi token mới ở mục 7 là **semantic** để sau này gán giá trị riêng. `neutral-450` là primitive nên không dùng trực tiếp trong component.

## 8. CSS token baseline (thay `05` §10.1)

Khối này gom toàn bộ token của `05` §4–§9 cùng các đính chính ở trên. Component chỉ dùng token **semantic** (`--color-*`), không dùng `--primitive-*` trực tiếp.

```css
:root {
  /* ---------- Primitive: Brand ---------- */
  --primitive-brand-50: #F5F3FF;  --primitive-brand-100: #EDE9FE;
  --primitive-brand-200: #DDD6FE; --primitive-brand-300: #C4B5FD;
  --primitive-brand-400: #A78BFA; --primitive-brand-500: #7C6AE6;
  --primitive-brand-600: #6554D9; --primitive-brand-700: #5142B8;
  --primitive-brand-800: #403494; --primitive-brand-900: #30266F;

  /* ---------- Primitive: Neutral (neutral-450 là token mới, E-02) ---------- */
  --primitive-neutral-0: #FFFFFF;   --primitive-neutral-25: #FCFCFD;
  --primitive-neutral-50: #F8FAFC;  --primitive-neutral-100: #F1F5F9;
  --primitive-neutral-200: #E2E8F0; --primitive-neutral-300: #CBD5E1;
  --primitive-neutral-400: #94A3B8; --primitive-neutral-450: #8190A6;
  --primitive-neutral-500: #64748B; --primitive-neutral-600: #475569;
  --primitive-neutral-700: #334155; --primitive-neutral-800: #1E293B;
  --primitive-neutral-900: #0F172A;

  /* ---------- Primitive: Success / Warning / Danger / Info ---------- */
  --primitive-success-50: #ECFDF3;  --primitive-success-100: #D1FAE5;  --primitive-success-200: #A7F3D0;
  --primitive-success-500: #16A36A; --primitive-success-600: #13845A;  --primitive-success-700: #116B4A;
  --primitive-warning-50: #FFFAEB;  --primitive-warning-100: #FEF0C7;  --primitive-warning-200: #FDE68A;
  --primitive-warning-500: #DFA000; --primitive-warning-600: #B7791F;  --primitive-warning-700: #925F14;
  --primitive-danger-50: #FEF3F2;   --primitive-danger-100: #FEE4E2;   --primitive-danger-200: #FECDCA;
  --primitive-danger-500: #D92D20;  --primitive-danger-600: #B42318;   --primitive-danger-700: #912018;
  --primitive-info-50: #EFF8FF;     --primitive-info-100: #D1E9FF;     --primitive-info-200: #B2DDFF;
  --primitive-info-500: #2E90FA;    --primitive-info-600: #1570EF;     --primitive-info-700: #175CD3;

  /* ---------- Semantic: Background / Surface ---------- */
  --color-background-primary: var(--primitive-neutral-50);
  --color-background-secondary: var(--primitive-neutral-100);
  --color-background-tertiary: var(--primitive-neutral-200);
  --color-background-inverse: var(--primitive-neutral-900);
  --color-background-overlay: rgba(15, 23, 42, 0.48);
  --color-surface-default: var(--primitive-neutral-0);
  --color-surface-subtle: var(--primitive-neutral-25);
  --color-surface-muted: var(--primitive-neutral-100);
  --color-surface-hover: var(--primitive-neutral-100);      /* K-01 */
  --color-surface-selected: var(--primitive-brand-50);
  --color-surface-disabled: var(--primitive-neutral-100);

  /* ---------- Semantic: Text ---------- */
  --color-text-primary: var(--primitive-neutral-900);
  --color-text-secondary: var(--primitive-neutral-600);
  --color-text-tertiary: var(--primitive-neutral-500);      /* chỉ trên surface-default / background-primary (E-03) */
  --color-text-placeholder: var(--primitive-neutral-500);   /* E-01 */
  --color-text-disabled: var(--primitive-neutral-400);
  --color-text-inverse: var(--primitive-neutral-0);
  --color-text-link: var(--primitive-brand-700);

  /* ---------- Semantic: Border ---------- */
  --color-border-subtle: var(--primitive-neutral-100);
  --color-border-default: var(--primitive-neutral-200);
  --color-border-strong: var(--primitive-neutral-300);
  --color-border-input: var(--primitive-neutral-450);       /* E-02 */
  --color-border-input-hover: var(--primitive-neutral-500);
  --color-border-focus: var(--primitive-brand-600);
  --color-border-error: var(--primitive-danger-500);
  --color-border-success: var(--primitive-success-500);

  /* ---------- Semantic: Action ---------- */
  --color-action-primary: var(--primitive-brand-600);
  --color-action-primary-hover: var(--primitive-brand-700);
  --color-action-primary-active: var(--primitive-brand-800);
  --color-action-primary-disabled: var(--primitive-brand-300);
  --color-action-secondary: var(--primitive-neutral-0);
  --color-action-secondary-hover: var(--primitive-neutral-50);
  --color-action-destructive: var(--primitive-danger-600);
  --color-action-destructive-hover: var(--primitive-danger-700);
  --color-action-success-solid: var(--primitive-success-600);  /* E-05 */

  /* ---------- Semantic: Status (nền / chữ / icon) ---------- */
  --status-success-bg: var(--primitive-success-50);  --status-success-fg: var(--primitive-success-700);
  --status-warning-bg: var(--primitive-warning-50);  --status-warning-fg: var(--primitive-warning-700);
  --status-danger-bg:  var(--primitive-danger-50);   --status-danger-fg:  var(--primitive-danger-700);
  --status-info-bg:    var(--primitive-info-50);     --status-info-fg:    var(--primitive-info-700);
  --status-neutral-bg: var(--primitive-neutral-100); --status-neutral-fg: var(--primitive-neutral-700);
  --status-brand-bg:   var(--primitive-brand-50);    --status-brand-fg:   var(--primitive-brand-700);
  --icon-warning: var(--primitive-warning-600);       /* E-06 */
  --icon-success: var(--primitive-success-500);
  --icon-danger:  var(--primitive-danger-500);
  --icon-info:    var(--primitive-info-500);

  /* ---------- Product: Financial ---------- */
  --financial-positive: var(--primitive-success-600);          /* trên nền nhạt dùng success-700 (E-04) */
  --financial-positive-on-tint: var(--primitive-success-700);
  --financial-negative: var(--primitive-danger-600);
  --financial-neutral: var(--primitive-neutral-600);
  --financial-actual: var(--primitive-neutral-800);
  --financial-budget: var(--primitive-brand-600);
  --financial-forecast: var(--primitive-info-600);
  --financial-inflow: var(--primitive-success-600);
  --financial-outflow: var(--primitive-danger-600);

  /* ---------- Chart (E-07: series 4 đổi) ---------- */
  --chart-1: #6554D9; --chart-2: #2498A5; --chart-3: #3984D6; --chart-4: #B7791F;
  --chart-5: #D97757; --chart-6: #7C8CA5; --chart-7: #8A6BC1; --chart-8: #4E9B76;

  /* ---------- Typography ---------- */
  --font-family-sans: "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-family-mono: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  --font-size-2xs: 11px; --font-size-xs: 12px; --font-size-sm: 13px; --font-size-md: 14px;
  --font-size-lg: 16px;  --font-size-xl: 18px; --font-size-2xl: 20px; --font-size-3xl: 24px;
  --font-size-4xl: 30px; --font-size-5xl: 36px; --font-size-6xl: 40px;
  --font-weight-regular: 400; --font-weight-medium: 500; --font-weight-semibold: 600; --font-weight-bold: 700;
  --line-height-tight: 1.2; --line-height-heading: 1.35; --line-height-normal: 1.5; --line-height-relaxed: 1.65;

  /* ---------- Spacing (nền 4px) ---------- */
  --spacing-0: 0;      --spacing-1: 4px;   --spacing-2: 8px;   --spacing-3: 12px;
  --spacing-4: 16px;   --spacing-5: 20px;  --spacing-6: 24px;  --spacing-8: 32px;
  --spacing-10: 40px;  --spacing-12: 48px; --spacing-16: 64px; --spacing-20: 80px; --spacing-24: 96px;

  /* ---------- Radius / Border ---------- */
  --radius-none: 0; --radius-xs: 4px; --radius-sm: 6px; --radius-md: 8px;
  --radius-lg: 12px; --radius-xl: 16px; --radius-2xl: 20px; --radius-full: 9999px;
  --border-width-0: 0; --border-width-1: 1px; --border-width-2: 2px;

  /* ---------- Elevation (K-07) ---------- */
  --shadow-xs: 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-md: 0 4px 8px rgba(15, 23, 42, 0.08), 0 2px 4px rgba(15, 23, 42, 0.04);
  --shadow-lg: 0 12px 24px rgba(15, 23, 42, 0.12);
  --shadow-xl: 0 20px 40px rgba(15, 23, 42, 0.16);

  /* ---------- Focus / Control / Touch / Z-index / Opacity (mục 7) ---------- */
  --focus-ring-width: 2px; --focus-ring-offset: 2px; --focus-ring-color: var(--primitive-brand-600);
  --control-height-sm: 32px; --control-height-md: 40px; --control-height-lg: 44px;
  --touch-target-min: 44px;
  --z-base: 0; --z-sticky: 100; --z-dropdown: 200; --z-drawer: 300; --z-modal: 400; --z-toast: 500; --z-tooltip: 600;
  --opacity-disabled: 0.5;

  /* ---------- Motion (không đổi so với 05 §8) ---------- */
  --duration-instant: 0ms; --duration-fast: 100ms; --duration-normal: 180ms;
  --duration-moderate: 240ms; --duration-slow: 320ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-enter: cubic-bezier(0, 0, 0.2, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);

  /* ---------- Breakpoints (dùng trong JS/CSS-in-JS; CSS thuần dùng media query trực tiếp) ---------- */
  --breakpoint-sm: 640px; --breakpoint-md: 768px; --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px; --breakpoint-2xl: 1536px;

  /* ---------- Layout ---------- */
  --sidebar-width: 248px; --sidebar-collapsed-width: 72px;
  --topbar-height: 64px;  --topbar-height-mobile: 56px; --bottom-nav-height: 64px;
  --content-max-width: 1440px;
  --content-padding: 32px;           /* tablet 24px, mobile 16px */
  --grid-gap: 24px;                  /* tablet 20px, mobile 16px */
}
```

Các giá trị Layout, Motion, Breakpoint, Radius, Spacing không đổi so với `05`. Chỉ các dòng có chú thích E-xx hoặc K-xx là thay đổi.

## 9. Việc áp dụng sau khi duyệt

| # | Tài liệu | Mục cần sửa | Nội dung |
| --- | --- | --- | --- |
| 1 | `05` | §4.1, §4.2, §4.3 | Thêm `neutral-450`, `color-border-input`, `color-text-placeholder` = neutral-500, token icon và status mới |
| 2 | `05` | §10.1 | Thay bằng khối CSS ở mục 8 |
| 3 | `05` | §14.x (Input), §17 (Checkbox, Radio, Switch) | Dùng `color-border-input` thay `color-border-default/strong` cho viền control |
| 4 | `04` | §2.1.4, §2.1.6, §5.1, §5.2, §9.3 | E-04 đến E-07, K-01, K-02, K-06 |
| 5 | `04` | §3.4 | Sửa ví dụ số tiền theo K-09 |
| 6 | `05` | §27.5 | Cập nhật chart series 4 |
| 7 | Code (khi có) | Style Dictionary hoặc file token gốc | Sinh CSS từ một nguồn duy nhất, không viết tay hai nơi |

## 10. Việc chưa làm trong đợt này

- Chưa có giá trị Dark Mode.
- Chưa kiểm tra mù màu cho chart palette.
- Chưa kiểm tra hiển thị thực tế của Inter với chữ Việt có dấu trên các cỡ nhỏ.
- Chưa có mockup để xác nhận mắt nhìn của `neutral-450` trên input. Tỉ lệ đạt 3:1 nhưng cảm nhận thị giác cần designer đánh giá.
- Chưa đối chiếu mỗi component trong `05` §12–28 xem đã dùng đúng semantic token chưa (thuộc đợt 3).
