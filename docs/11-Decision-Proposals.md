# 11 — Đề xuất phương án cho các quyết định đang treo

> **Trạng thái:** Steve duyệt "làm đi" ngày 2026-12-23. Các mục tôi đề xuất được coi là chốt tạm, trừ Q11, Q20 và C1 vẫn cần kế toán xác nhận.
> **Đã áp dụng vào tài liệu:** EC-REV-08, TC-REV-10, OpenAPI `reverseRevenue` (bỏ `has_active_payments`), docs/02 §4 AccountType. Bảng component P0/P1 đã có sẵn ở `ux/12` §2 (P0: SearchInput, DropdownMenu, Tabs, Separator, SegmentedControl, FileUpload/AttachmentList, PaymentAllocation, FinancialStatusBadge, Alert, AccountBalanceCard; còn lại P1).
> **Phạm vi:** các mục chờ duyệt sau khi có ADR, OpenAPI và 6 canvas thiết kế (`design/`).
> **Cách đọc:** mỗi mục có phương án đề xuất, phương án thay thế và cái giá của nó. Cột "Ai chốt" cho biết có cần người ngoài Steve (kế toán) hay không. Tôi đã cố nêu rõ chỗ tôi **không chắc** thay vì mặc định đề xuất là đúng.

## 0. Tóm tắt

| Nhóm | Số mục | Đề xuất | Cần người ngoài? |
|---|---|---|---|
| A. Design system | 7 | Duyệt 6, duyệt có điều kiện 1 (lọc component theo màn P0) | Không |
| B. Định nghĩa số liệu (Overview, báo cáo) | 13 | Duyệt gần hết; **2 mục cần kế toán** trước khi làm báo cáo | Có (Q11, Q20) |
| C. Hành vi nghiệp vụ | 2 | **Sửa 1 giả định của tôi** (đảo doanh thu có khoản thu); 1 mục đã được tài liệu chốt sẵn | Nên có kế toán xem C1 |
| D. ADR và API | 8 + 10 | Chấp nhận ADR để bắt đầu code; 2 giả định API cần sửa tài liệu | Không |

**Việc nên làm trước:** C1 (ảnh hưởng thiết kế, API và test), rồi gửi Q11 và Q20 cho kế toán. Nhóm A và D chỉ tốn vài phút.

---

## A. Design system (`docs/design-system/README.md` §8.1)

| # | Việc | Đề xuất | Lý do | Nếu chọn khác |
|---|---|---|---|---|
| A1 | Errata màu E-01..E-07 | **Duyệt cả 7** | 10/30 cặp màu hiện không đạt WCAG AA. Sáu canvas đã vẽ theo errata, anh xem trực tiếp: viền ô nhập đậm hơn (E-02) là thay đổi dễ thấy nhất | Bỏ E-02 thì viền ô nhập chỉ đạt 1,48:1, không đạt tiêu chí 3:1 cho thành phần giao diện. Nếu thấy viền quá đậm, chỉnh giá trị `neutral-450`, không bỏ errata |
| A2 | K-01..K-09 (mâu thuẫn giữa ux/04 và ux/05) | **Duyệt cả 9** | Đều là chọn một nguồn sự thật. K-09 quan trọng nhất: định dạng số tiền theo locale của Business, không hardcode dấu phẩy | Không duyệt thì code và thiết kế lệch nhau từ ngày đầu |
| A3 | Icon stroke 1,75px | **Duyệt** | Đã vẽ 6 canvas với 1,75, đọc rõ ở cỡ 14–16px | Quay về 2px mặc định của Lucide, đổi một biến CSS |
| A4 | Token motion bổ sung | **Duyệt** | Chỉ là giá trị mặc định cho Spinner, Skeleton, Tooltip, rủi ro thấp | Dev tự chọn, lệch nhau |
| A5 | 15 component của ux/12 | **Duyệt có điều kiện** | Tôi **chưa** đối chiếu từng component với 38 màn P0. Đề xuất: duyệt cả 15 làm chuẩn, nhưng chỉ dựng những cái P0 cần; tôi sẽ lập bảng ánh xạ rồi đánh dấu phần còn lại là Giai đoạn 2 | Duyệt không điều kiện dễ dẫn đến dựng thừa |
| A6 | G-1..G-6 (component còn thiếu) | **Duyệt G-1..G-5 và hoãn G-4 (WaterfallChart)** | ImpactPreview (G-1) và AgingBar (G-2) đã vẽ và đã dùng trong 4 canvas. HierarchicalTable cần cho P&L ở Giai đoạn 1. WaterfallChart chỉ phục vụ phân tích nâng cao | Dựng Waterfall sớm là tốn công không cần thiết |
| A7 | Dark mode ngoài MVP | **Xác nhận ngoài MVP** | Token semantic đã sẵn sàng nên không tốn công làm lại sau | Làm dark mode trong MVP kéo dài kiểm thử contrast gấp đôi |

Ghi chú: sau khi duyệt, việc còn lại là cập nhật `ux/05`, gỡ nhãn Proposed trong `component-registry.md` và chép `tokens/` vào code (README §8.2).

---

## B. Định nghĩa số liệu (`docs/ux/13`, `docs/ux/17`)

| ID | Vấn đề | Đề xuất | Lý do | Rủi ro / phương án khác | Ai chốt |
|---|---|---|---|---|---|
| **Q11 / D-02** | "Tổng chi phí" gồm gì | **COGS + OpEx**, không gồm thuế và chi phí tài chính; luôn có breakdown | Khớp số học: Doanh thu thuần − Tổng chi phí = Lợi nhuận hoạt động (mẫu: 57 − 42 = 15). Nếu chỉ lấy OpEx thì KPI không cộng ra lợi nhuận, người dùng sẽ tưởng sai | Khách hàng nhỏ có thể gọi "chi phí" là mọi khoản chi. Cần kế toán xác nhận thuật ngữ **trước khi làm báo cáo**, không cần trước khi dựng khung | **Kế toán** |
| **Q20** | Danh mục metric tạm M-01..M-32 và quy ước dấu | **Duyệt làm chuẩn tạm** nhưng chặn việc code P&L và Cash Flow cho đến khi kế toán đọc | P&L là báo cáo Giai đoạn 1 và là nơi sai sót tốn kém nhất. Một tài liệu metric riêng (phương án B) làm chậm quá nhiều so với giá trị | Nếu kế toán đổi công thức, chỉ sửa danh mục, chưa ai code nên chưa tốn | **Kế toán** |
| D-01 | Accrual/Cash | **P0 chỉ Accrual**, mỗi KPI ghi nhãn cơ sở; công tắc ở Giai đoạn 2 | Đã chốt ở docs/10; canvas 6 đã áp dụng | Làm công tắc sớm là gấp đôi số cần kiểm thử | Steve |
| D-03 | Số dư tiền dùng loại nào | **Book balance**, tooltip nêu Reconciled/Available | Giai đoạn 1 chưa có đối soát, hai loại kia chưa có giá trị | — | Steve |
| D-04 | Bộ lọc Overview | Branch ở Context Selector; Department/Project/Channel/BU ở "Bộ lọc khác" | Giai đoạn 1 chỉ có một cửa hàng mặc định nên ẩn luôn "Bộ lọc khác" cho đến khi có chiều dữ liệu | — | Steve |
| D-05 | Ngưỡng cảnh báo | AT-02 mặc định 7 ngày; AT-03 (số dư thấp) **tắt** đến khi cấu hình | Không bịa ngưỡng số dư thấp thay người dùng | — | Steve |
| D-06 | Kỳ so sánh | Kỳ trước / Cùng kỳ năm trước / Không | Có bảng "chiều tốt" theo KPI | Giai đoạn 1 mới có Kỳ trước, "cùng kỳ năm trước" cần dữ liệu một năm | Steve |
| D-07 | Giao dịch gần đây | 10 dòng mới nhất theo Context, **không** theo kỳ | Đã ghi chú rõ trên tiêu đề (canvas 6) | Theo kỳ thì rỗng đầu tháng | Steve |
| D-08 | KPI Net Profit, Thuế, Ngân sách | Để sẵn slot, bật bằng feature flag | Phụ thuộc module Giai đoạn 2 | — | Steve |
| D-09 | Quyền xem từng KPI | **Làm Permission Matrix** (Q34) rồi mới chốt | Nhiều tên quyền trong OpenAPI đang tạm | Hoãn thì code dùng tên tạm, phải đổi | Steve |
| D-10 | Export trên mobile | Ẩn ở P0 | — | — | Steve |
| D-11 | "Dữ liệu cũ" sau 15 phút, cache 60s | **Duyệt**, ghi chung vào NFR | — | Nên đo thực tế sau khi có dữ liệu thật | Steve |

---

## C. Hành vi nghiệp vụ

### C1. Đảo doanh thu đã có khoản thu — **tôi sửa giả định của mình**

Ở canvas 3 (bản "Đã đảo") tôi giả định khoản thu gắn với doanh thu cũng bị đảo. Khi đối chiếu với tài liệu và nguyên tắc kế toán, giả định đó **không đúng**:

- Tiền khách đã chuyển vẫn nằm trong tài khoản. Đảo cả khoản thu nghĩa là số dư sổ sách giảm trong khi ngân hàng không giảm, tức là số liệu sai.
- `EC-PAY-08` đã có nguyên tắc đối xứng: khoản phải thu bị đảo thì **tiền nhận được thành Unapplied Credit**, không biến mất.
- `EC-REV-08` ghi "đảo công nợ và tiền nếu cần", câu này mơ hồ và là nguồn gốc của giả định sai.

| Phương án | Mô tả | Đánh giá |
|---|---|---|
| **A (đề xuất)** | Đảo doanh thu → khoản thu **giữ nguyên Posted**, phân bổ được gỡ, số tiền thành **tín dụng chưa áp dụng** của khách; muốn trả lại thì dùng "Hoàn tiền" (tạo chi tiền riêng) | Số dư tiền luôn khớp ngân hàng; dùng lại hạ tầng Unapplied Credit đã có; dialog đảo nêu rõ hệ quả |
| B | Đảo luôn khoản thu | Số dư sổ sách lệch tiền thật, không dùng được |
| C | Chặn đảo doanh thu nếu còn khoản thu, buộc gỡ phân bổ thủ công trước | An toàn nhưng nhiều bước, người dùng dễ bỏ cuộc |

**Đề xuất A**, kèm hộp thoại: "Khoản đã thu 6.000.000 ₫ sẽ chuyển thành tín dụng của Khách hàng A. Việc này không hoàn tiền cho khách."
**Đã làm:** sửa canvas 3 bản "Đã đảo" theo A (khoản thu vẫn Đã ghi nhận, badge thanh toán "Chưa áp dụng", dòng "Tín dụng chưa áp dụng 6.000.000 ₫"). **Cần làm:** sửa `EC-REV-08` và `TC-REV-10` cho rõ, thêm vào OpenAPI mô tả hành vi của `POST /revenues/{id}/reverse`. Nên cho kế toán xem phương án A.

### C2. Thu thừa — **không cần quyết định mới**

`EC-PAY-02` và `AC-PM-42` đã chốt: phần thừa thành tín dụng chưa áp dụng, không thành doanh thu. Chỉ chặn khi **tổng phân bổ lớn hơn số tiền của chính khoản thu** (`AC-PM-41`). Tôi từng ghi trong canvas 4 rằng "chính sách thu thừa chờ anh chọn": ghi chú đó thừa, canvas đã đúng theo tài liệu. (Riêng ô "Đã thu" khi **tạo doanh thu** bị chặn vượt Net vì khi đó chưa có khoản phải thu nào khác để phân bổ.)

---

## D. ADR và OpenAPI

### D1. ADR

| ADR | Đề xuất | Ghi chú |
|---|---|---|
| 0001 Modular monolith | **Chấp nhận** | Đội nhỏ, một người code chính; vi dịch vụ chưa có lý do |
| 0002 Tiền là decimal, API trả chuỗi | **Chấp nhận** | Đã là yêu cầu. Precision `decimal(19,4)` đủ cho VND và ngoại tệ |
| 0003 Phạm vi Business trong đường dẫn, Branch từ đầu | **Chấp nhận** | Thêm cột Branch sau này tốn hơn nhiều so với thêm ngay bây giờ |
| 0005 REST `/v1`, ProblemDetails, phân trang kiểu trang | **Chấp nhận** | Phân trang kiểu trang ổn đến vài trăm nghìn dòng; đổi sang con trỏ khi cần |
| 0006 `version`, `Idempotency-Key` 24h | **Chấp nhận** | 24h là lựa chọn của tôi, nguồn không nêu |
| 0007 `intent`, thu/chi chỉ thực thi khi Post | **Chấp nhận** | Nhất quán với "doanh thu ≠ thu tiền" |
| 0008 SQL Server, Identity và JWT | **Chấp nhận cho Giai đoạn 1** | Khớp stack của Steve. Nếu sau này cần đăng nhập doanh nghiệp (SSO) thì thêm, không đổi |

### D2. Giả định API (`docs/api/README.md`)

Chấp nhận #2, #3, #5, #6, #8, #9, #10. Hai mục cần hành động:
- **#1** `AccountType = Other`: sửa `docs/02` §4 cho khớp (tài liệu đang mâu thuẫn nội bộ).
- **#4** tên quyền tạm: làm Permission Matrix (Q34) trước khi code phần phân quyền.
- **#7** đặt cọc yêu cầu thu đủ khoản cọc: hợp lý nhưng chưa có quy tắc gốc; thêm vào docs/03 như một quy tắc mới.

---

## E. Cái nên hoãn, không nên chốt bây giờ

- Chính sách đóng kỳ, Approval, thuế: Giai đoạn 2, đã chốt ở docs/10.
- Thứ tự cột mặc định của danh sách doanh thu và các bộ lọc: nên chốt sau khi người dùng thật xem prototype.
- Hoàn tiền tín dụng (luồng đầy đủ): cần màn riêng, chưa thiết kế.

## F. Việc kế tiếp sau khi duyệt

1. Sửa `EC-REV-08`, `TC-REV-10`, OpenAPI theo C1.
2. Gửi Q11, Q20 và C1 cho kế toán (kèm canvas 6 và canvas 3).
3. Làm bảng ánh xạ component ↔ màn P0 (A5).
4. Làm Permission Matrix (Q34).
5. Bắt đầu khung backend và lát cắt dọc đầu tiên.
