#!/usr/bin/env python3
"""Tính tỉ lệ tương phản WCAG 2.x và ghi vào docs/ux/09-Foundation-Errata-and-Addendum.md
giữa hai marker <!-- AUDIT:CURRENT:BEGIN/END --> và <!-- AUDIT:PROPOSED:BEGIN/END -->.
Chạy từ gốc repo: python3 tools/gen_foundation_audit.py"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parent.parent / "docs/ux/09-Foundation-Errata-and-Addendum.md"

def lin(c):
    c /= 255
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
def lum(h):
    h = h.lstrip("#"); r, g, b = (int(h[i:i+2], 16) for i in (0, 2, 4))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True); return (x + 0.05) / (y + 0.05)

T, U = ("chữ", 4.5), ("thành phần UI/đồ họa", 3.0)
W = "#FFFFFF"
# (id, mô tả, fg, bg, loại, ghi chú)
CURRENT = [
 ("C-01","Chữ nút chính (trắng trên brand-600)",W,"#6554D9",T,""),
 ("C-02","Link (brand-700 trên trắng)","#5142B8",W,T,""),
 ("C-03","Chữ phụ (neutral-600 trên trắng)","#475569",W,T,""),
 ("C-04","Chữ tertiary (neutral-500 trên trắng)","#64748B",W,T,""),
 ("C-05","Chữ tertiary trên neutral-100 (header bảng, vùng muted)","#64748B","#F1F5F9",T,""),
 ("C-06","Placeholder (neutral-400 trên trắng)","#94A3B8",W,T,""),
 ("C-07","Viền input (neutral-300 trên trắng)","#CBD5E1",W,U,"WCAG 1.4.11"),
 ("C-08","Viền card (neutral-200 trên trắng)","#E2E8F0",W,("trang trí, không bắt buộc",1.0),""),
 ("C-09","Chữ trắng trên nền success-500",W,"#16A36A",T,""),
 ("C-10","Chữ success-600 trên trắng","#13845A",W,T,"financial-positive"),
 ("C-11","Chữ success-600 trên success-50 (nền nhạt)","#13845A","#ECFDF3",T,"financial-positive trong badge/hàng nền nhạt"),
 ("C-12","Chữ warning-500 trên trắng","#DFA000",W,T,""),
 ("C-13","Icon warning-500 trên trắng","#DFA000",W,U,""),
 ("C-14","Chữ warning-600 trên warning-50","#B7791F","#FFFAEB",T,""),
 ("C-15","Badge warning (warning-700 trên warning-50)","#925F14","#FFFAEB",T,"status-warning"),
 ("C-16","Badge success (success-700 trên success-50)","#116B4A","#ECFDF3",T,"status-success"),
 ("C-17","Badge danger (danger-700 trên danger-50)","#912018","#FEF3F2",T,"status-danger"),
 ("C-18","Badge info (info-700 trên info-50)","#175CD3","#EFF8FF",T,"status-info"),
 ("C-19","Chữ danger-600 trên trắng","#B42318",W,T,"financial-negative"),
 ("C-20","Chữ info-600 trên trắng","#1570EF",W,T,"financial-forecast"),
 ("C-21","Vòng focus (brand-600 trên trắng)","#6554D9",W,U,""),
 ("C-22","Chữ trên hàng hover/selected neutral-200 (neutral-500)","#64748B","#E2E8F0",T,""),
 ("C-23","Chart series 1","#6554D9",W,U,"9.3 của 04"),
 ("C-24","Chart series 2","#2498A5",W,U,""),
 ("C-25","Chart series 3","#3984D6",W,U,""),
 ("C-26","Chart series 4","#D69E36",W,U,""),
 ("C-27","Chart series 5","#D97757",W,U,""),
 ("C-28","Chart series 6","#7C8CA5",W,U,""),
 ("C-29","Chart series 7","#8A6BC1",W,U,""),
 ("C-30","Chart series 8","#4E9B76",W,U,""),
]
PROPOSED = [
 ("P-01","Placeholder = neutral-500 trên trắng (thay neutral-400)","#64748B",W,T,"E-01"),
 ("P-02","Placeholder = neutral-500 trên neutral-50","#64748B","#F8FAFC",T,"E-01"),
 ("P-03","Viền input = neutral-450 (#8190A6) trên trắng","#8190A6",W,U,"E-02"),
 ("P-04","Viền input = neutral-450 trên neutral-50","#8190A6","#F8FAFC",U,"E-02"),
 ("P-05","Chữ tertiary trên vùng muted = neutral-600","#475569","#F1F5F9",T,"E-03"),
 ("P-06","Chữ success-700 trên success-50 (financial-positive trên nền nhạt)","#116B4A","#ECFDF3",T,"E-04"),
 ("P-07","Chữ trắng trên nền success-600 (nút/badge đặc)",W,"#13845A",T,"E-05"),
 ("P-08","Chữ warning-700 trên trắng (thay warning-500)","#925F14",W,T,"E-06"),
 ("P-09","Icon warning-600 trên trắng (thay warning-500)","#B7791F",W,U,"E-06"),
 ("P-10","Chữ warning-700 trên warning-50","#925F14","#FFFAEB",T,"E-06"),
 ("P-11","Chữ neutral-900 trên nền warning-500 (badge/banner đặc)","#0F172A","#DFA000",T,"E-06"),
 ("P-12","Chữ neutral-700 trên neutral-200 (hàng selected/hover)","#334155","#E2E8F0",T,"E-03"),
 ("P-13","Chart series 4 mới #B7791F","#B7791F",W,U,"E-07"),
]
def rows(items):
    out = ["| ID | Cặp màu | Foreground | Background | Tỉ lệ | Ngưỡng | Kết quả |", "| --- | --- | --- | --- | --- | --- | --- |"]
    for i, d, f, b, (kind, thr), note in items:
        r = ratio(f, b)
        res = "Đạt" if r >= thr else "**Trượt**"
        n = f" ({note})" if note else ""
        out.append(f"| {i} | {d}{n} | `{f}` | `{b}` | {r:.2f} | {thr:g}:1 {kind} | {res} |")
    return out

txt = P.read_text(encoding="utf-8")
def put(tag, lines):
    global txt
    pat = re.compile(rf"(<!-- AUDIT:{tag}:BEGIN -->\n).*?(<!-- AUDIT:{tag}:END -->)", re.S)
    assert pat.search(txt), tag
    txt = pat.sub(lambda m: m.group(1) + "\n".join(lines) + "\n" + m.group(2), txt)
put("CURRENT", rows(CURRENT)); put("PROPOSED", rows(PROPOSED))
P.write_text(txt, encoding="utf-8")
nf = sum(1 for x in CURRENT if ratio(x[2], x[3]) < x[4][1])
npf = sum(1 for x in PROPOSED if ratio(x[2], x[3]) < x[4][1])
print(f"hiện tại: {len(CURRENT)} cặp, {nf} trượt | đề xuất: {len(PROPOSED)} cặp, {npf} trượt")
print("trượt hiện tại:", [x[0] for x in CURRENT if ratio(x[2], x[3]) < x[4][1]])
