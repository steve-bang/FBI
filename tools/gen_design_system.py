#!/usr/bin/env python3
"""Sinh token (css/json), kiểm tra contrast và Component Registry cho docs/design-system.
Nguồn token: docs/ux/09 §8 (baseline) + docs/ux/11 §2.2 (motion bổ sung, đề xuất).
Chạy: python3 tools/gen_design_system.py
"""
import re, json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
UX = ROOT / "docs/ux"
OUT = ROOT / "docs/design-system"
(OUT / "tokens").mkdir(parents=True, exist_ok=True)

# ---------- 1. Trích khối CSS baseline từ ux/09 §8 ----------
md09 = (next(UX.glob("09-*.md"))).read_text(encoding="utf-8")
sec8 = md09.split("## 8. CSS token baseline")[1].split("## 9.")[0]
css = re.search(r"```css\n(.*?)```", sec8, re.S).group(1)

# ---------- 2. Token motion bổ sung từ ux/11 §2.2 ----------
md11 = (next(UX.glob("11-*.md"))).read_text(encoding="utf-8")
sec22 = md11.split("### 2.2")[1].split("## 3.")[0]
extra = re.findall(r"\| `([a-z-]+)` \| `?([^`|]+?)`?(?: \([^|]*\))? \|", sec22)
extra = [(k, v.strip()) for k, v in extra if k.startswith(("ease-", "duration-", "delay-"))]
extra_css = "\n  /* ---------- Motion bổ sung (ux/11 §2.2, ĐỀ XUẤT) ---------- */\n" + "\n".join(
    f"  --{k}: {v};" for k, v in extra)
css_full = css.rstrip()
assert css_full.endswith("}")
css_full = css_full[:-1].rstrip() + "\n" + extra_css + "\n}\n"
header = ("/* TỰ SINH bởi tools/gen_design_system.py từ docs/ux/09 §8 và docs/ux/11 §2.2.\n"
          " * KHÔNG sửa tay. Sửa nguồn rồi chạy lại script.\n"
          " * Trạng thái: errata ux/09 là ĐỀ XUẤT, chưa duyệt. */\n")
reduce_motion = """
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-fast: 0ms; --duration-normal: 0ms; --duration-moderate: 0ms; --duration-slow: 0ms;
    --duration-highlight: 0ms;
  }
}
"""
(OUT / "tokens/tokens.css").write_text(header + css_full + reduce_motion, encoding="utf-8")

# ---------- 3. Phân giải biến ----------
decl = dict(re.findall(r"--([a-z0-9-]+):\s*([^;]+);", css_full))
for k, v in extra:
    decl[k] = v
def resolve(v):
    m = re.fullmatch(r"var\(--([a-z0-9-]+)\)", v.strip())
    return resolve(decl[m.group(1)]) if m else v.strip()
def tier(k):
    if k.startswith("primitive-"): return "primitive"
    if k.startswith(("color-", "status-", "icon-", "financial-", "chart-")): return "semantic"
    return "scale"
tokens = {k: {"value": v.strip(), "resolved": resolve(v), "tier": tier(k)} for k, v in decl.items()}
(OUT / "tokens/tokens.json").write_text(
    json.dumps({"_status": "proposed (ux/09 errata chưa duyệt)", "_source": ["docs/ux/09 §8", "docs/ux/11 §2.2"],
                "tokens": tokens}, ensure_ascii=False, indent=2), encoding="utf-8")

# ---------- 4. Contrast ----------
def lum(h):
    h = h.lstrip("#"); r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def cr(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + 0.05) / (lb + 0.05)
R = lambda k: tokens[k]["resolved"]
pairs = [  # (fg, bg, ngưỡng, nhãn)
 ("color-text-primary","color-surface-default",4.5,"Chữ chính / card"),
 ("color-text-secondary","color-surface-default",4.5,"Chữ phụ / card"),
 ("color-text-tertiary","color-surface-default",4.5,"Chữ tertiary / card"),
 ("color-text-tertiary","color-background-primary",4.5,"Chữ tertiary / nền app"),
 ("color-text-tertiary","color-surface-hover",4.5,"Chữ tertiary / hover (E-03: KHÔNG dùng)"),
 ("color-text-placeholder","color-surface-default",4.5,"Placeholder / input"),
 ("color-text-link","color-surface-default",4.5,"Link / card"),
 ("color-text-inverse","color-action-primary",4.5,"Chữ trên nút primary"),
 ("color-text-inverse","color-action-destructive",4.5,"Chữ trên nút destructive"),
 ("color-text-inverse","color-action-success-solid",4.5,"Chữ trên nút success"),
 ("color-border-input","color-surface-default",3.0,"Viền input (UI 3:1)"),
 ("color-border-focus","color-surface-default",3.0,"Focus ring"),
 ("status-success-fg","status-success-bg",4.5,"Badge success"),
 ("status-warning-fg","status-warning-bg",4.5,"Badge warning"),
 ("status-danger-fg","status-danger-bg",4.5,"Badge danger"),
 ("status-info-fg","status-info-bg",4.5,"Badge info"),
 ("status-neutral-fg","status-neutral-bg",4.5,"Badge neutral"),
 ("status-brand-fg","status-brand-bg",4.5,"Badge brand"),
 ("financial-positive","color-surface-default",4.5,"Số dương / card"),
 ("financial-positive","status-success-bg",4.5,"Số dương / nền nhạt (E-04: dùng -on-tint)"),
 ("financial-positive-on-tint","status-success-bg",4.5,"Số dương on-tint"),
 ("financial-negative","color-surface-default",4.5,"Số âm / card"),
 ("icon-warning","color-surface-default",3.0,"Icon warning"),
 ("icon-success","color-surface-default",3.0,"Icon success"),
 ("icon-danger","color-surface-default",3.0,"Icon danger"),
 ("icon-info","color-surface-default",3.0,"Icon info"),
]
rows, fails = [], []
for fg, bg, th, label in pairs:
    r = cr(R(fg), R(bg)); ok = r >= th
    rows.append((label, fg, bg, R(fg), R(bg), r, th, ok))
    if not ok and "KHÔNG dùng" not in label and "E-04" not in label: fails.append(label)
for i in range(1, 9):
    r = cr(R(f"chart-{i}"), R("color-surface-default"))
    rows.append((f"Chart series {i} / card", f"chart-{i}", "color-surface-default", R(f"chart-{i}"), "#FFFFFF", r, 3.0, r >= 3.0))
    if r < 3.0: fails.append(f"chart-{i}")
lines = ["# Contrast report (tự sinh)", "",
 "> Tự sinh bởi `tools/gen_design_system.py`. Tính theo công thức WCAG 2.x. Ngưỡng: chữ 4,5:1; thành phần UI/đồ họa 3:1.", "",
 "| Cặp | Chữ/Icon | Nền | Hex | Tỉ lệ | Ngưỡng | Kết quả |", "| --- | --- | --- | --- | --- | --- | --- |"]
for label, fg, bg, hf, hb, r, th, ok in rows:
    lines.append(f"| {label} | `{fg}` | `{bg}` | {hf} / {hb} | {r:.2f}:1 | {th}:1 | {'Đạt' if ok else ('Không đạt (cố ý: cặp bị cấm)' if ('KHÔNG dùng' in label or 'E-04' in label) else '**Không đạt**')} |")
lines += ["", f"Tổng: {len(rows)} cặp; {sum(1 for r in rows if r[7])} đạt; {len(fails)} không đạt ngoài ý muốn. Hai cặp ghi \"cố ý\" là cặp bị cấm dùng, giữ trong bảng để chứng minh lý do (E-03, E-04).", ""]
if fails: lines += ["Không đạt: " + "; ".join(fails), ""]
(OUT / "contrast-report.md").write_text("\n".join(lines), encoding="utf-8")

# ---------- 5. Component Registry ----------
C = [ # (tên, nguồn đặc tả, trạng thái, ưu tiên, ghi chú)
 ("Button","ux/05 §12","Approved","P0",""),
 ("IconButton","ux/05 §13","Approved","P0","`aria-label` bắt buộc"),
 ("Input / Textarea","ux/05 §14","Approved","P0",""),
 ("NumberInput","ux/05 §14","Approved","P0",""),
 ("CurrencyInput","ux/05 §14","Approved + mở rộng ở ux/14 P-5","P0","Chuỗi decimal; dán, giới hạn chữ số: xem G-5"),
 ("FormField","ux/05 §15","Approved","P0",""),
 ("Select","ux/05 §16","Approved","P0","Giới hạn danh sách lớn: ux/12 C6"),
 ("Combobox","ux/05 §16 + ux/12 C4/C6","Approved + Proposed","P1","Chế độ multiple thay MultiSelect"),
 ("Checkbox / RadioGroup / Switch","ux/05 §17","Approved","P0",""),
 ("DatePicker / DateRangePicker","ux/05 §18","Approved","P1","Preset kỳ: ux/13, ux/16"),
 ("Card","ux/05 §19","Approved","P0",""),
 ("Badge","ux/05 §20","Approved","P0",""),
 ("FinancialStatusBadge","ux/05 §20.2 + ux/12 C1","Approved + Proposed","P0","Ba trục trạng thái (ux/14 P-1)"),
 ("DataTable","ux/05 §21 + ux/06 Phase 3","Approved","P0","Server-side phân trang/lọc"),
 ("Pagination","ux/06 Phase 2","Approved (liệt kê)","P1","Chưa có mục đặc tả riêng ở ux/05"),
 ("Dialog","ux/05 §22","Approved","P0",""),
 ("Drawer","ux/05 §22","Approved","P1","P0 cho form SCR-SET-007/013, SCR-INV-005 (ux/18)"),
 ("Popover","ux/05 §22","Approved","P1",""),
 ("Tooltip","ux/05 §23","Approved","P0",""),
 ("Alert","ux/05 §23 + ux/12 C2","Approved + Proposed","P0",""),
 ("Toast","ux/05 §23","Approved","P1",""),
 ("EmptyState / Skeleton / LoadingState / ErrorState","ux/05 §24","Approved","P0",""),
 ("Breadcrumb","ux/05 §25","Approved","P1",""),
 ("Sidebar / Topbar / BottomNav","ux/05 §25 + ux/08","Approved","P0","Application Shell"),
 ("FilterBar","ux/05 §28","Approved","P0",""),
 ("FinancialAmount","ux/05 §26.1 + ux/12 C5","Approved + Proposed","P0","Dấu và hướng"),
 ("KPICard","ux/05 §26.3","Approved","P0",""),
 ("AccountBalanceCard","ux/05 §26.4 + ux/12 C3","Approved + Proposed","P0","Ba loại số dư"),
 ("ChartContainer (line/area/bar/stacked/donut)","ux/05 §27","Approved","P0","Màu: chart-1..8 (E-07)"),
 ("Sparkline","ux/05 §27 (liệt kê)","Approved (liệt kê)","P1","Chưa có đặc tả riêng"),
 ("SearchInput","ux/12 A1","Proposed","P0",""),
 ("DropdownMenu","ux/12 A2","Proposed","P0",""),
 ("Tabs","ux/12 A3","Proposed","P0",""),
 ("Separator","ux/12 A4","Proposed","P0",""),
 ("CommandPalette","ux/12 A5","Proposed","P1",""),
 ("AuditLogTable","ux/12 A6","Proposed","P1",""),
 ("ConfigurationSourceBadge","ux/12 A7","Proposed","P1","Dùng ở SCR-SET-007/013, SCR-OV-001"),
 ("InheritanceTree","ux/12 A8","Proposed","P1",""),
 ("ApprovalStatus","ux/12 A9","Proposed","P1","Phụ thuộc Q03"),
 ("BudgetProgress","ux/12 A10","Proposed","P1",""),
 ("FileUpload / AttachmentList","ux/12 B1","Proposed","P0",""),
 ("PaymentAllocation","ux/12 B2","Proposed","P0",""),
 ("Stepper","ux/12 B3","Proposed","P1",""),
 ("SegmentedControl","ux/12 B4","Proposed","P0",""),
 ("Collapsible","ux/12 B5","Proposed","P1",""),
 ("ImpactPreview","ux/14 P-5, ux/04 §12.2","Chỉ mô tả trong pattern","P0","Gap G-1"),
 ("AgingBar","ux/15 F-6/F-7","Chưa có đặc tả","P0","Gap G-2"),
 ("HierarchicalTable (TreeTable)","ux/16 (ghi chú)","Chưa có đặc tả","P0","Gap G-3"),
 ("WaterfallChart","ux/16 R-7; ux/05 §27 liệt kê tên","Chưa có đặc tả","P0","Gap G-4"),
 ("FinancialJournalDrawer","ux/14, ux/16","Chưa có đặc tả","P0","Gap G-6 (dựng từ Drawer + DataTable)"),
]
screens = {}
for f in sorted(UX.glob("1[3-8]-*.md")):
    screens[f.name[:2]] = f.read_text(encoding="utf-8")
UNIVERSAL = {"Button","IconButton","NumberInput","Card","Badge","FormField","Checkbox / RadioGroup / Switch","Select","Sidebar / Topbar / BottomNav"}
def used_in(name):
    keys = re.split(r" / | \(", name)[0].split(" / ")
    toks = set()
    for part in re.split(r" / ", name):
        toks.add(re.sub(r"\s*\(.*\)", "", part).split(" + ")[0].strip())
    toks |= {"TreeTable"} if "Hierarchical" in name else set()
    toks |= {"Waterfall"} if name == "WaterfallChart" else set()
    toks |= {"Journal Drawer", "Financial Journal"} if name == "FinancialJournalDrawer" else set()
    if name in UNIVERSAL: return "Mọi màn hình (nền tảng)"
    toks |= {"Impact Preview"} if name == "ImpactPreview" else set()
    toks = {t for t in toks if t}
    docs = sorted({d for d, t in screens.items() if any(re.search(r"\b" + re.escape(x) + r"\b", t) for x in toks)})
    return ", ".join("ux/" + d for d in docs) or "—"
reg = ["# Component Registry (tự sinh)", "",
 "> Tự sinh bởi `tools/gen_design_system.py`. Cột \"Dùng ở\" đếm theo tên component trong `ux/13`–`ux/18`.",
 "> **Approved** = có trong `ux/05` hoặc `ux/06`. **Proposed** = chỉ có trong addendum `ux/09`–`ux/12` (chưa duyệt). **Chưa có đặc tả** = màn hình cần nhưng chưa có tài liệu nào mô tả.", "",
 "| # | Component | Đặc tả | Trạng thái | Ưu tiên | Dùng ở | Ghi chú |", "| --- | --- | --- | --- | --- | --- | --- |"]
for i, (n, s, st, p, note) in enumerate(C, 1):
    reg.append(f"| {i} | {n} | {s} | {st} | {p} | {used_in(n)} | {note} |")
cnt = lambda pred: sum(1 for c in C if pred(c))
reg += ["", f"Tổng: {len(C)} mục. Approved {cnt(lambda c: c[2].startswith('Approved'))}, Proposed {cnt(lambda c: c[2]=='Proposed')}, chưa có đặc tả {cnt(lambda c: c[2].startswith(('Chưa','Chỉ')))}.", ""]
(OUT / "component-registry.md").write_text("\n".join(reg), encoding="utf-8")

print(f"tokens: {len(tokens)} | extra motion: {[k for k,_ in extra]}")
print(f"contrast: {len(rows)} pairs, fails: {fails}")
print(f"components: {len(C)}")
