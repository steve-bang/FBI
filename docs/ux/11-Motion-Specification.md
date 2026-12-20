# Business Financial OS – Motion & Animation Specification

> **Trạng thái: Đề xuất, chờ designer và chủ sản phẩm duyệt.** Mở rộng `04` §7 và `05` §8. Các token duration và easing đã có ở `05` §8 được giữ nguyên; tài liệu này bổ sung quy tắc theo từng component, quy tắc riêng cho số liệu tài chính, ngưỡng phản hồi khi tải, hành vi Reduce Motion và cách kiểm thử. Mọi giá trị **không** nằm trong `04` hoặc `05` đều là đề xuất, chưa có prototype xác nhận.

## 1. Nguyên tắc

Kế thừa `04` §7.1: **Subtle, Fast, Predictable, Functional.** Thêm cho sản phẩm tài chính:

1. **Chuyển động chỉ để giải thích thay đổi trạng thái** (cái gì vừa xuất hiện, đóng lại, được chọn), không để trang trí.
2. **Con số tài chính không tự chạy.** Không hiệu ứng đếm tăng (count-up), không tween giữa hai giá trị. Người dùng đối chiếu số liệu; số phải đúng ngay khi hiển thị và không đổi nghĩa khi đang chuyển động.
3. **Không hiệu ứng ăn mừng.** Ghi nhận giao dịch, đóng kỳ, thanh toán xong chỉ có thông báo (Toast) và đổi trạng thái, không confetti hay hiệu ứng nổi bật.
4. **Không chặn thao tác.** Mọi chuyển động phải ≤ 320ms (trừ vòng lặp tải), và người dùng có thể thao tác tiếp trước khi nó kết thúc.
5. **Chỉ animate `opacity` và `transform`** khi có thể (hiệu năng, không gây reflow). Ngoại lệ ở mục 3.

## 2. Token

### 2.1 Token hiện có (`05` §8, giữ nguyên)

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `duration-instant` | 0ms | Reduce Motion; thay đổi không cần chuyển |
| `duration-fast` | 100ms | Hover, focus, press, tooltip, đóng nhanh |
| `duration-normal` | 180ms | Dropdown, Popover, Tabs, Accordion, thoát của Dialog/Drawer |
| `duration-moderate` | 240ms | Vào của Dialog, Drawer, Toast, thu gọn Sidebar |
| `duration-slow` | 320ms | Tối đa; Progress lần đầu, chart lần đầu |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Thay đổi trạng thái tại chỗ |
| `ease-enter` | `cubic-bezier(0, 0, 0.2, 1)` | Phần tử xuất hiện |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Phần tử biến mất |

**Làm rõ khác biệt giữa hai tài liệu gốc:** `04` §7.3 mô tả easing bằng tên (Standard: ease-out, Enter: ease-out, Exit: ease-in, Emphasis: ease-in-out) còn `05` §8 cho giá trị cụ thể. **Giá trị ở `05` là chuẩn.** Riêng "Emphasis" của `04` chưa có token trong `05`.

### 2.2 Token bổ sung (đề xuất)

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `ease-emphasis` | `cubic-bezier(0.42, 0, 0.58, 1)` (tương đương `ease-in-out`) | Chuyển tiếp hai chiều, hiếm dùng |
| `duration-highlight` | 1000ms | Nền làm nổi giá trị vừa đổi (mục 5.3) |
| `duration-spin` | 800ms | Một vòng quay của Spinner |
| `duration-loop` | 1600ms | Một chu kỳ của Skeleton |
| `delay-tooltip` | 400ms | Độ trễ trước khi Tooltip hiện |

`duration-highlight` và `duration-loop` vượt giới hạn 320ms ở nguyên tắc 4 vì không chặn thao tác (hiệu ứng nền, vòng lặp).

## 3. Thuộc tính được phép animate

| Mục đích | Thuộc tính | Ghi chú |
| --- | --- | --- |
| Hiện/ẩn | `opacity` | |
| Dịch chuyển, nhẹ phóng to | `transform` (`translate`, `scale`) | Scale chỉ 0.98 → 1 |
| Đổi màu tại chỗ | `background-color`, `border-color`, `color`, `box-shadow` | Chỉ cho trạng thái hover/focus |
| Mở rộng vùng nội dung | `grid-template-rows: 0fr → 1fr` (Accordion, Collapsible, chi tiết hàng bảng) | Kiểm tra hỗ trợ trình duyệt mục tiêu trước khi dùng |
| Thu gọn Sidebar | `width` (248px ↔ 72px) | **Ngoại lệ có chủ đích**, vì thu gọn là thay đổi bố cục; không animate lại nội dung chính trong lúc chuyển |

Không animate `height`, `top`, `left`, `margin` ở nơi khác (`05` §8: "Avoid animating layout dimensions unnecessarily").

## 4. Chuyển động theo component

Cột "Vào" là khi xuất hiện; "Ra" là khi biến mất. "—" là không có chuyển động (đổi tức thì).

| Component | Thuộc tính | Vào | Ra | Ghi chú |
| --- | --- | --- | --- | --- |
| Button (hover, active) | `background-color`, `box-shadow` | `fast`, `ease-standard` | `fast` | Không scale khi bấm. Button loading: spinner thay icon, **giữ nguyên chiều rộng** |
| Link, hàng bảng hover | `color`, `background-color` | `fast` | `fast` | |
| Input, Select, Textarea (focus) | `border-color`, vòng focus | `fast` | `fast` | Vòng focus xuất hiện ngay, không chậm hơn `fast` |
| Checkbox, Radio | Dấu chọn `opacity` | `fast` | `fast` | |
| Switch | `transform` của nút gạt; `background-color` track | `normal`, `ease-standard` | `normal` | |
| Dropdown, Popover, Select, Combobox, DatePicker | `opacity` + `translateY(-4px → 0)` | `normal`, `ease-enter` | `fast`, `ease-exit` | Gốc dịch chuyển theo hướng mở |
| Tooltip | `opacity` | `fast` sau `delay-tooltip` | `instant` | Khi di chuyển từ tooltip này sang tooltip khác, hiện ngay không chờ delay |
| Tabs (gạch chân) | `transform`, `width` của chỉ báo | `normal`, `ease-standard` | | |
| Accordion, Collapsible, mở rộng hàng bảng | `grid-template-rows` + `opacity` | `normal`, `ease-standard` | `normal` | Nội dung bên trong không co giãn chữ |
| Dialog | Overlay `opacity`; panel `opacity` + `scale(0.98 → 1)` | `moderate`, `ease-enter` | `normal`, `ease-exit` | Overlay vào/ra cùng thời lượng với panel. Focus chuyển vào Dialog ngay khi mở, không chờ hết hiệu ứng |
| Drawer (phải), Filter panel | `transform: translateX(100% → 0)`; overlay `opacity` | `moderate`, `ease-enter` | `normal`, `ease-exit` | |
| Bottom Sheet (mobile) | `transform: translateY(100% → 0)` | `moderate`, `ease-enter` | `normal`, `ease-exit` | |
| Toast | `opacity` + `translateY(8px → 0)` | `moderate`, `ease-enter` | `normal`, `ease-exit` | Xếp chồng: các toast cũ dịch chuyển bằng `transform` `normal` |
| Sidebar thu gọn/mở | `width`; nhãn menu `opacity` | `moderate`, `ease-standard` | `moderate` | Nhãn mờ đi trong nửa đầu, hiện lại ở nửa sau để không bị cắt chữ |
| Dropdown nav lồng nhau, menu mobile | `opacity` + `translateY` | `normal` | `fast` | |
| Skeleton | `opacity` 1 → 0.5 → 1 | Vòng lặp `duration-loop`, `ease-emphasis` | | Tắt khi Reduce Motion (mục 7) |
| Spinner | `transform: rotate` | Vòng lặp `duration-spin`, `linear` | | Luôn có chữ hoặc `aria-label` đi kèm |
| Progress, BudgetProgress | `transform: scaleX` | `slow`, `ease-standard` **chỉ lần hiển thị đầu**; cập nhật sau đó đổi ngay | | |
| Chart | Lần đầu: `opacity` | `slow` | | Không animate vẽ từng cột/đường. Cập nhật dữ liệu: đổi ngay. Tooltip chart: `fast` |
| Banner/Alert (kỳ đã khóa, Partial Management View) | — | — | — | Xuất hiện cùng nội dung trang, không hiệu ứng |
| Validation error | `opacity` | `fast` | `fast` | Không rung (shake). Khi submit lỗi, chuyển focus tới field đầu tiên lỗi |
| Chuyển trang, đổi route | — | — | — | Không hiệu ứng chuyển trang. Hiện khung trang ngay, vùng dữ liệu dùng Skeleton |

## 5. Quy tắc riêng cho số liệu tài chính

### 5.1 KPI, tổng, số dư
- Khi dữ liệu mới về, **thay giá trị ngay**, không count-up, không tween.
- Trong lúc tải lại (ví dụ đổi kỳ, đổi Accrual/Cash), **giữ giá trị cũ mờ đi** (`opacity` 0.6) hoặc Skeleton cho đến khi giá trị mới sẵn sàng, để không có khoảnh khắc hiển thị số lẫn lộn. Không hiển thị 0 làm giá trị tạm.
- Vùng số liệu đang tải đặt `aria-busy="true"`; khi xong, thông báo qua vùng `aria-live="polite"` một câu ngắn (ví dụ "Đã cập nhật báo cáo theo cơ sở Cash").

### 5.2 Chuyển Accrual / Cash, đổi kỳ, đổi Branch
- Không crossfade giữa hai bộ số. Dùng trạng thái tải ở mục 6, rồi hiển thị bộ số mới.
- Nhãn cơ sở ghi nhận (Accrual/Cash) trên báo cáo đổi ngay cùng lúc với số liệu.

### 5.3 Làm nổi giá trị vừa thay đổi (tùy chọn)
Chỉ dùng khi số liệu đổi do **tác nhân khác** (làm mới nền, người dùng khác sửa, sau khi lưu từ Drawer trên màn hình danh sách):
- Nền ô số chuyển từ `--color-surface-selected` về trong suốt trong `duration-highlight`, `ease-exit`.
- Không dùng màu xanh/đỏ để tô làm nổi (tránh mang nghĩa tăng/giảm). Không dùng khi tải trang lần đầu.
- Không lặp lại nếu giá trị đổi liên tục trong 2 giây (chỉ làm nổi lần cuối).

### 5.4 Điều bị cấm
- Nhấp nháy, nhảy số, đổi màu liên tục (WCAG 2.3.1: không quá ba lần chớp trong một giây).
- Carousel tự chạy trên Dashboard.
- Animation gắn với số âm hoặc cảnh báo (đỏ nhấp nháy).
- Âm thanh kèm chuyển động.

## 6. Phản hồi khi tải (ngưỡng đề xuất)

| Thời gian chờ | Phản hồi |
| --- | --- |
| < 100ms | Không hiển thị chỉ báo |
| Hành động của người dùng (nút, submit) từ 100ms | Button chuyển trạng thái loading ngay (đã có ở `05` §12), chặn submit lặp |
| Tải vùng dữ liệu, sau 300ms chưa xong | Hiện Skeleton đúng bố cục. Đã hiện thì giữ tối thiểu 400ms để tránh nháy |
| Sau 10 giây chưa xong | Thêm dòng "Mất nhiều thời gian hơn dự kiến" cùng nút Thử lại hoặc Hủy |
| Lỗi | Thay Skeleton bằng trạng thái Error có Retry (`07` mục 11) |

Các ngưỡng 300ms, 400ms và 10 giây là đề xuất; cần đo thực tế khi có hệ thống chạy.

Skeleton phải có đúng kích thước nội dung thật (không gây nhảy bố cục khi nội dung thay vào). Spinner dùng cho hành động ngắn của người dùng, Skeleton dùng cho nội dung trang.

## 7. Reduce Motion

Tôn trọng `prefers-reduced-motion: reduce` (`04` §7.5). Hành vi:

| Loại chuyển động | Khi Reduce Motion |
| --- | --- |
| Hover, focus (đổi màu) | Giữ nguyên (không phải chuyển động không gian) |
| Dịch chuyển, scale (Dropdown, Dialog, Drawer, Toast, Bottom Sheet) | Bỏ `transform`; chỉ còn `opacity` trong `duration-fast`, hoặc đổi tức thì |
| Thu gọn Sidebar | Đổi tức thì |
| Accordion, mở rộng hàng | Đổi tức thì |
| Skeleton | Tĩnh (không pulse), giữ màu nền |
| Spinner | Giữ quay nhưng chậm hơn (`duration-spin` gấp 2); luôn kèm chữ "Đang tải" vì đây là phản hồi thiết yếu |
| Progress, Chart lần đầu | Đổi tức thì |
| Làm nổi giá trị (5.3) | Bỏ |

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-fast: 0ms;
    --duration-normal: 0ms;
    --duration-moderate: 0ms;
    --duration-slow: 0ms;
    --duration-highlight: 0ms;
  }
  .skeleton { animation: none; }
  .spinner  { animation-duration: calc(var(--duration-spin) * 2); }
}
```

Mẫu này làm mọi chuyển tiếp dựa trên token tự tắt. Component dùng `transform` cho vào/ra cần thêm quy tắc riêng để chỉ còn `opacity` (nếu muốn giữ fade): trong media query trên, đặt `transform: none` cho trạng thái bắt đầu của Dialog, Drawer, Toast, Popover.

Ứng dụng không có công tắc "giảm chuyển động" riêng trong MVP; chỉ theo thiết lập của hệ điều hành hoặc trình duyệt.

## 8. Ví dụ triển khai

```css
/* Dialog: Radix gắn data-state="open|closed" */
.dialog-overlay[data-state="open"]   { animation: fade-in  var(--duration-moderate) var(--ease-enter); }
.dialog-overlay[data-state="closed"] { animation: fade-out var(--duration-normal)   var(--ease-exit); }
.dialog-panel[data-state="open"]     { animation: dialog-in  var(--duration-moderate) var(--ease-enter); }
.dialog-panel[data-state="closed"]   { animation: dialog-out var(--duration-normal)   var(--ease-exit); }

@keyframes fade-in    { from { opacity: 0 } to { opacity: 1 } }
@keyframes fade-out   { from { opacity: 1 } to { opacity: 0 } }
@keyframes dialog-in  { from { opacity: 0; transform: scale(0.98) } to { opacity: 1; transform: scale(1) } }
@keyframes dialog-out { from { opacity: 1; transform: scale(1) }    to { opacity: 0; transform: scale(0.98) } }

/* Skeleton */
.skeleton { animation: skeleton-pulse var(--duration-loop) var(--ease-emphasis) infinite; }
@keyframes skeleton-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.5 } }

/* Spinner */
.spinner { animation: spin var(--duration-spin) linear infinite; }
@keyframes spin { to { transform: rotate(360deg) } }
```

Ghi chú triển khai:
- Dùng CSS và thuộc tính `data-state` của thư viện primitive (Radix ở `docs/05-Tech-Stack-Proposal.md`) cho hiệu ứng vào/ra; không thêm thư viện animation JS ở MVP.
- Phần tử phải được giữ trong DOM đến khi animation ra kết thúc (Radix `Presence` hoặc tương đương), nếu không hiệu ứng ra sẽ không chạy.
- Đặt token motion ở `:root` cùng khối CSS của `09` mục 8 (thêm 5 token ở mục 2.2).

## 9. Kiểm thử và tiêu chí chấp nhận

| # | Tiêu chí | Cách kiểm |
| --- | --- | --- |
| M-01 | Mọi chuyển động dùng token ở mục 2; không có `transition`/`animation` với số ms viết cứng | Lint/grep trong CSS |
| M-02 | Không animate thuộc tính bố cục ngoài ngoại lệ Sidebar và `grid-template-rows` | Review, hoặc rule stylelint |
| M-03 | Không có count-up hoặc tween số tiền ở bất kỳ màn hình nào | Review; Storybook cho `FinancialAmount`, `KPICard` |
| M-04 | Với Reduce Motion bật, Dialog, Drawer, Toast, Dropdown không còn dịch chuyển, Skeleton tĩnh | Playwright `page.emulateMedia({ reducedMotion: 'reduce' })` |
| M-05 | Focus chuyển vào Dialog/Drawer ngay khi mở và trả về nút kích hoạt khi đóng, kể cả khi animation đang chạy | Test tương tác |
| M-06 | Button loading không đổi chiều rộng; Skeleton không gây nhảy bố cục khi thay nội dung (CLS) | Test hình ảnh hoặc đo CLS |
| M-07 | Giá trị cũ không bị thay bằng 0 trong lúc tải lại (5.1) | Test với mạng chậm giả lập |
| M-08 | Không có chuyển động nhấp nháy quá ba lần mỗi giây | Review |
| M-09 | Vùng số liệu đang tải có `aria-busy`, hoàn tất có thông báo `aria-live` | Test với trình đọc màn hình |

Storybook của mỗi component có story cho trạng thái vào, ra và loading, và một story bật Reduce Motion (`05` §34 Acceptance Criteria đã yêu cầu story cho các state).

## 10. Việc áp dụng vào tài liệu gốc sau khi duyệt

| # | Tài liệu | Mục | Nội dung |
| --- | --- | --- | --- |
| 1 | `05` | §8 | Thêm token mục 2.2; thay các dòng Rules bằng bảng ở mục 4 |
| 2 | `05` | §10.1 | Thêm token motion vào khối CSS (đã có `duration-instant/slow`, `ease-enter/exit` ở `09` mục 8) |
| 3 | `05` | §12–§28 | Mỗi component ghi "Motion" tham chiếu hàng tương ứng ở mục 4 |
| 4 | `04` | §7.3 | Thay mô tả easing bằng tham chiếu `05` §8 |

## 11. Việc chưa làm trong đợt này

- Chưa có prototype để xác nhận cảm nhận thời lượng và độ mượt; các giá trị theo thang token sẵn có.
- Chưa định nghĩa chuyển động cho các luồng dài (Setup wizard, Period Closing nhiều bước, Import có xem trước); thuộc đợt Screen-level.
- Chưa đo hiệu năng trên thiết bị yếu hoặc mobile web.
- Chưa có công tắc "giảm chuyển động" riêng trong ứng dụng.
