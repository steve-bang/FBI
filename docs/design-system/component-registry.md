# Component Registry (tự sinh)

> Tự sinh bởi `tools/gen_design_system.py`. Cột "Dùng ở" đếm theo tên component trong `ux/13`–`ux/18`.
> **Approved** = có trong `ux/05` hoặc `ux/06`. **Proposed** = chỉ có trong addendum `ux/09`–`ux/12` (chưa duyệt). **Chưa có đặc tả** = màn hình cần nhưng chưa có tài liệu nào mô tả.

| # | Component | Đặc tả | Trạng thái | Ưu tiên | Dùng ở | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Button | ux/05 §12 | Approved | P0 | Mọi màn hình (nền tảng) |  |
| 2 | IconButton | ux/05 §13 | Approved | P0 | Mọi màn hình (nền tảng) | `aria-label` bắt buộc |
| 3 | Input / Textarea | ux/05 §14 | Approved | P0 | ux/14 |  |
| 4 | NumberInput | ux/05 §14 | Approved | P0 | Mọi màn hình (nền tảng) |  |
| 5 | CurrencyInput | ux/05 §14 | Approved + mở rộng ở ux/14 P-5 | P0 | ux/14, ux/15, ux/18 | Chuỗi decimal; dán, giới hạn chữ số: xem G-5 |
| 6 | FormField | ux/05 §15 | Approved | P0 | Mọi màn hình (nền tảng) |  |
| 7 | Select | ux/05 §16 | Approved | P0 | Mọi màn hình (nền tảng) | Giới hạn danh sách lớn: ux/12 C6 |
| 8 | Combobox | ux/05 §16 + ux/12 C4/C6 | Approved + Proposed | P1 | ux/13, ux/14, ux/15, ux/16, ux/18 | Chế độ multiple thay MultiSelect |
| 9 | Checkbox / RadioGroup / Switch | ux/05 §17 | Approved | P0 | Mọi màn hình (nền tảng) |  |
| 10 | DatePicker / DateRangePicker | ux/05 §18 | Approved | P1 | ux/13, ux/14, ux/16, ux/18 | Preset kỳ: ux/13, ux/16 |
| 11 | Card | ux/05 §19 | Approved | P0 | Mọi màn hình (nền tảng) |  |
| 12 | Badge | ux/05 §20 | Approved | P0 | Mọi màn hình (nền tảng) |  |
| 13 | FinancialStatusBadge | ux/05 §20.2 + ux/12 C1 | Approved + Proposed | P0 | ux/13, ux/14, ux/15, ux/16 | Ba trục trạng thái (ux/14 P-1) |
| 14 | DataTable | ux/05 §21 + ux/06 Phase 3 | Approved | P0 | ux/13, ux/14, ux/16 | Server-side phân trang/lọc |
| 15 | Pagination | ux/06 Phase 2 | Approved (liệt kê) | P1 | ux/14 | Chưa có mục đặc tả riêng ở ux/05 |
| 16 | Dialog | ux/05 §22 | Approved | P0 | ux/14, ux/15 |  |
| 17 | Drawer | ux/05 §22 | Approved | P1 | ux/15, ux/16, ux/17, ux/18 | P0 cho form SCR-SET-007/013, SCR-INV-005 (ux/18) |
| 18 | Popover | ux/05 §22 | Approved | P1 | ux/13, ux/14 |  |
| 19 | Tooltip | ux/05 §23 | Approved | P0 | ux/13, ux/16 |  |
| 20 | Alert | ux/05 §23 + ux/12 C2 | Approved + Proposed | P0 | ux/13, ux/14, ux/15, ux/16 |  |
| 21 | Toast | ux/05 §23 | Approved | P1 | ux/13, ux/14, ux/16 |  |
| 22 | EmptyState / Skeleton / LoadingState / ErrorState | ux/05 §24 | Approved | P0 | ux/13, ux/14, ux/16 |  |
| 23 | Breadcrumb | ux/05 §25 | Approved | P1 | ux/13, ux/14, ux/16, ux/18 |  |
| 24 | Sidebar / Topbar / BottomNav | ux/05 §25 + ux/08 | Approved | P0 | Mọi màn hình (nền tảng) | Application Shell |
| 25 | FilterBar | ux/05 §28 | Approved | P0 | ux/13, ux/14, ux/16 |  |
| 26 | FinancialAmount | ux/05 §26.1 + ux/12 C5 | Approved + Proposed | P0 | ux/13, ux/14, ux/15, ux/16 | Dấu và hướng |
| 27 | KPICard | ux/05 §26.3 | Approved | P0 | ux/13, ux/14, ux/16 |  |
| 28 | AccountBalanceCard | ux/05 §26.4 + ux/12 C3 | Approved + Proposed | P0 | ux/15 | Ba loại số dư |
| 29 | ChartContainer (line/area/bar/stacked/donut) | ux/05 §27 | Approved | P0 | ux/13, ux/16 | Màu: chart-1..8 (E-07) |
| 30 | Sparkline | ux/05 §27 (liệt kê) | Approved (liệt kê) | P1 | ux/13 | Chưa có đặc tả riêng |
| 31 | SearchInput | ux/12 A1 | Proposed | P0 | ux/14, ux/16 |  |
| 32 | DropdownMenu | ux/12 A2 | Proposed | P0 | ux/13, ux/14, ux/16 |  |
| 33 | Tabs | ux/12 A3 | Proposed | P0 | ux/16, ux/18 |  |
| 34 | Separator | ux/12 A4 | Proposed | P0 | — |  |
| 35 | CommandPalette | ux/12 A5 | Proposed | P1 | — |  |
| 36 | AuditLogTable | ux/12 A6 | Proposed | P1 | ux/14 |  |
| 37 | ConfigurationSourceBadge | ux/12 A7 | Proposed | P1 | ux/13, ux/18 | Dùng ở SCR-SET-007/013, SCR-OV-001 |
| 38 | InheritanceTree | ux/12 A8 | Proposed | P1 | — |  |
| 39 | ApprovalStatus | ux/12 A9 | Proposed | P1 | ux/14 | Phụ thuộc Q03 |
| 40 | BudgetProgress | ux/12 A10 | Proposed | P1 | — |  |
| 41 | FileUpload / AttachmentList | ux/12 B1 | Proposed | P0 | ux/14, ux/15, ux/17, ux/18 |  |
| 42 | PaymentAllocation | ux/12 B2 | Proposed | P0 | ux/14, ux/15 |  |
| 43 | Stepper | ux/12 B3 | Proposed | P1 | — |  |
| 44 | SegmentedControl | ux/12 B4 | Proposed | P0 | ux/13, ux/14, ux/15, ux/16 |  |
| 45 | Collapsible | ux/12 B5 | Proposed | P1 | ux/13, ux/14, ux/16 |  |
| 46 | ImpactPreview | ux/14 P-5, ux/04 §12.2 | Chỉ mô tả trong pattern | P0 | ux/14, ux/15, ux/18 | Gap G-1 |
| 47 | AgingBar | ux/15 F-6/F-7 | Chưa có đặc tả | P0 | ux/15, ux/16 | Gap G-2 |
| 48 | HierarchicalTable (TreeTable) | ux/16 (ghi chú) | Chưa có đặc tả | P0 | ux/16 | Gap G-3 |
| 49 | WaterfallChart | ux/16 R-7; ux/05 §27 liệt kê tên | Chưa có đặc tả | P0 | ux/16 | Gap G-4 |
| 50 | FinancialJournalDrawer | ux/14, ux/16 | Chưa có đặc tả | P0 | ux/13, ux/14, ux/16, ux/17 | Gap G-6 (dựng từ Drawer + DataTable) |

Tổng: 50 mục. Approved 30, Proposed 15, chưa có đặc tả 5.
