#!/usr/bin/env python3
"""Sinh docs/07-Traceability-Matrix.md từ các tài liệu trong docs/.

Chạy từ gốc repo:  python3 tools/gen_traceability.py
Chỉ dùng thư viện chuẩn. Mọi con số trong ma trận được tính từ ID có trong tài liệu,
trừ các bảng đánh dấu "đặt tay" (ánh xạ module, tiêu chí nghiệm thu, xung đột ưu tiên).
"""
import re, sys, pathlib
from collections import defaultdict, Counter, OrderedDict

ROOT = pathlib.Path(__file__).resolve().parent.parent
D = ROOT / "docs"

# ---------------------------------------------------------------- đọc nguồn
def read(p): return (D / p).read_text(encoding="utf-8")

BR_LINES = read("source/Business-Rules-and-Financial-Scenarios.txt").splitlines()
PRD_LINES = read("source/PRD-Business-Financial-OS.txt").splitlines()
SRS = read("01-SRS.md").splitlines()
STORY_LINES = read("03-User-Stories-and-Acceptance-Criteria.md").splitlines()
TEST_TEXT = read("04-Test-Scenarios.md")
TEST_LINES = TEST_TEXT.splitlines()
UX7 = read("ux/07-Screen-Inventory-and-Page-Requirements.txt")

TOK = re.compile(r"(?<![A-Za-z0-9-])((?:BR|[A-Z]{2,5})-(?:S)?\d{1,3})\b")
RANGE = re.compile(r"(?<![A-Za-z0-9-])([A-Z]{2,5})-(S?)(\d{1,3})\s+đến\s+(?:\1-)?(S?)(\d{1,3})\b")

def cells(line):
    return [c.strip() for c in line.strip().strip("|").split(" | ")]

def expand_refs(text):
    """Trả về (tập token ID, danh sách tham chiếu mục dạng chữ)."""
    ids = set()
    for m in RANGE.finditer(text):
        pre, s1, a, s2, b = m.groups()
        a, b = int(a), int(b)
        for n in range(a, b + 1):
            ids.add(f"{pre}-{s1}{n:03d}")
    for t in TOK.findall(text):
        pre, num = t.split("-", 1)
        if num.startswith("S"):
            ids.add(f"{pre}-S{int(num[1:]):02d}")
        else:
            ids.add(f"{pre}-{int(num):03d}")
    return ids

# ---------------------------------------------------------------- rule universe
class Rule:
    def __init__(self, key, rid, kind, text, src, line):
        self.key, self.rid, self.kind, self.text, self.src, self.line = key, rid, kind, text, src, line
        self.frs, self.stories, self.tests = set(), set(), set()

RULES = OrderedDict()
INV_SPLIT_LINE = 1000  # INV-001..010 ở mục 9 (dòng <1000) là quy tắc tồn kho; mục 26 là invariant

def add_rule(key, rid, kind, text, src, line):
    RULES[key] = Rule(key, rid, kind, text, src, line)

for i, l in enumerate(BR_LINES, 1):
    m = re.match(r"^\s*([A-Z]{2,5}-S?\d{1,3}):\s*(.*)", l)
    if not m: continue
    rid, text = m.groups()
    pre, num = rid.split("-", 1)
    scen = num.startswith("S")
    if pre == "INV" and not scen:
        key = "INV-I" + num if i > INV_SPLIT_LINE else "INV-R" + num   # I = Invariant, R = Rule tồn kho
        kind = "invariant" if i > INV_SPLIT_LINE else "rule"
    else:
        key, kind = rid, ("scenario" if scen else "rule")
    add_rule(key, rid, kind, text, "Business Rules", i)

for i, l in enumerate(PRD_LINES, 1):
    m = re.match(r"^(BR-\d+):\s*(.*)", l)
    if m:
        add_rule(m.group(1), m.group(1), "prd", m.group(2), "PRD", i)

def resolve(tok, ctx):
    """Chuyển token tham chiếu thành key trong RULES. ctx: 'inv' (ngữ cảnh invariant) hoặc 'invrule' (tồn kho)."""
    if tok.startswith("INV-") and not tok.startswith("INV-S"):
        n = tok.split("-")[1]
        if int(n) > 10: return "INV-I" + n, False
        return ("INV-I" + n if ctx == "inv" else "INV-R" + n), True   # True = có thể nhập nhằng
    return tok, False

AMBIGUOUS = []  # (loại, id nguồn, token)

# ---------------------------------------------------------------- FR
FRS = OrderedDict()  # id -> dict
cur_sec = ""
for l in SRS:
    m = re.match(r"^## (\d+)\. (.*)", l)
    if m: cur_sec = f"{m.group(1)}. {m.group(2)}"
    m = re.match(r"^\| (FR-[A-Z]+-\d+) \| (.*) \| (P\d[^|]*?) \|$", l)
    if m:
        FRS[m.group(1)] = dict(text=m.group(2), prio=m.group(3), sec=cur_sec, line=None)
        continue
    m = re.match(r"^- (FR-[A-Z]+-\d+): (.*)", l)
    if m:
        FRS[m.group(1)] = dict(text=m.group(2), prio="P0", sec=cur_sec, line=None)
SEC_RE_NUM = lambda s: int(s.split(".")[0])

# ---------------------------------------------------------------- stories
STORIES = OrderedDict()
for l in STORY_LINES:
    if l.startswith("| US-"):
        c = cells(l)
        sid, story, ac, ref, prio = c[0], c[1], c[2], c[3], c[4]
        epic = int(sid.split("-")[1])
        STORIES[sid] = dict(epic=epic, story=story, ref=ref, prio=prio)

# ---------------------------------------------------------------- tests
TESTS = OrderedDict()
for l in TEST_LINES:
    if l.startswith("| TC-"):
        c = cells(l)
        tid = c[0]
        group = tid.split("-")[1]
        TESTS[tid] = dict(group=group, prio=c[1], title=c[2], ref=c[-1])
for m in re.finditer(r"Test case (TC-RPT-\d+) \((P\d)\): ([^\n]*)", TEST_TEXT):
    tid, prio, body = m.groups()
    TESTS[tid] = dict(group="RPT", prio=prio, title=body[:70], ref="CAL-003" if tid.endswith("02") else "")

# ---------------------------------------------------------------- screens
SCREENS = []
for m in re.finditer(r"^(SCR-[A-Z]+-\d+)\t([^\t]+)\t([^\t]+)\t(P\d)", UX7, re.M):
    SCREENS.append(m.groups())

# ---------------------------------------------------------------- liên kết
for sid, s in STORIES.items():
    ids = expand_refs(s["ref"])
    for t in ids:
        key, amb = resolve(t, "invrule" if s["epic"] == 6 else "inv")
        if amb: AMBIGUOUS.append(("Story", sid, t, key))
        if key in RULES: RULES[key].stories.add(sid)
        else: s.setdefault("unknown", set()).add(t)
for tid, t in TESTS.items():
    ids = expand_refs(t["ref"])
    for tk in ids:
        key, amb = resolve(tk, "inv" if t["group"] == "INVT" else "invrule")
        if amb: AMBIGUOUS.append(("Test", tid, tk, key))
        if key in RULES: RULES[key].tests.add(tid)
        else: t.setdefault("unknown", set()).add(tk)
FR_REFS = {}
for fid, f in FRS.items():
    ids = expand_refs(f["text"])
    keys = set()
    for tk in ids:
        if tk.startswith("FR-"): continue
        # FR có "INV-xxx" thường là invariant hoặc tồn kho tuỳ module; module 9 -> quy tắc tồn kho
        ctx = "invrule" if SEC_RE_NUM(f["sec"]) == 9 else "inv"
        key, amb = resolve(tk, ctx)
        if amb: AMBIGUOUS.append(("FR", fid, tk, key))
        if key in RULES:
            RULES[key].frs.add(fid); keys.add(key)
    FR_REFS[fid] = keys

# ---------------------------------------------------------------- hằng số đặt tay
MODULES = [  # (mã, tên SRS, mục SRS, epic, nhóm test, tiền tố rule)
    ("CFG",  "Configuration & Hierarchical Inheritance + Organization", [3, 4], 1, ["CFG"]),
    ("ACC",  "Financial Accounts & Internal Transfer", [5], 2, ["CASH"]),
    ("REV",  "Revenue", [6], 3, ["REV"]),
    ("EXP",  "Expense & Cost Management", [7], 4, ["EXP"]),
    ("PAY",  "Payments, Receivables, Payables", [8], 5, ["AR", "AP"]),
    ("INV",  "Inventory & COGS", [9], 6, ["INV"]),
    ("TAX",  "Tax & Fee", [10], 7, ["TAX", "FEE"]),
    ("AST",  "Assets, Liabilities, Equity", [11], 8, ["FIN"]),
    ("RPT",  "Dashboard, Reports & Analytics", [14], 9, ["RPT"]),
    ("BUD",  "Budget & Forecast", [12], 10, ["BUD"]),
    ("PER",  "Period Closing, Audit, Workflow", [13], 11, ["PER"]),
    ("IMP",  "Import/Export, Mobile Web, NFR", [15], 12, []),
]
EPIC_NAME = {1: "Configuration, Business Setup, Organization", 2: "Financial Accounts & Transfer",
             3: "Revenue & Adjustments", 4: "Expense, Cost Behavior", 5: "Payments, Receivables, Payables",
             6: "Inventory & COGS", 7: "Tax & Fee", 8: "Assets, Liabilities, Equity",
             9: "Dashboard, P&L, Cash Flow, Reports", 10: "Budget & Forecast",
             11: "Audit, Approval, Period Closing", 12: "Import/Export, Permissions, Mobile Web"}

SCREEN_EPIC = {  # đặt tay: màn hình -> epic (None = không thuộc epic nào)
 "SCR-OV-001": 9, "SCR-OV-002": 9, "SCR-OV-003": None,
 "SCR-REV-001": 3, "SCR-REV-002": 3, "SCR-REV-003": 3, "SCR-REV-004": 3, "SCR-REV-005": 3,
 "SCR-EXP-001": 4, "SCR-EXP-002": 4, "SCR-EXP-003": 4, "SCR-EXP-004": 4, "SCR-EXP-005": 4,
 "SCR-FIN-001": 2, "SCR-FIN-002": 2, "SCR-FIN-003": 5, "SCR-FIN-004": 5, "SCR-FIN-005": 5,
 "SCR-FIN-006": 5, "SCR-FIN-007": 5, "SCR-FIN-008": 5, "SCR-FIN-009": 5, "SCR-FIN-010": 2,
 "SCR-FIN-011": 2, "SCR-FIN-012": 8,
 "SCR-INV-001": 6, "SCR-INV-002": 6, "SCR-INV-003": 6, "SCR-INV-004": 6, "SCR-INV-005": 6,
 "SCR-PLN-001": 10, "SCR-PLN-002": 10, "SCR-PLN-003": 10, "SCR-PLN-004": 10, "SCR-PLN-005": 10,
 "SCR-RPT-001": 9, "SCR-RPT-002": 9, "SCR-RPT-003": 9, "SCR-RPT-004": 9, "SCR-RPT-005": 9,
 "SCR-RPT-006": 9, "SCR-RPT-007": 9, "SCR-RPT-008": 7, "SCR-RPT-009": 6, "SCR-RPT-010": 9,
 "SCR-ORG-001": 1, "SCR-ORG-002": 1, "SCR-ORG-003": 1, "SCR-ORG-004": 1, "SCR-ORG-005": 12,
 "SCR-APR-001": 11, "SCR-APR-002": 11, "SCR-APR-003": 11,
 "SCR-SET-001": 1, "SCR-SET-002": 1, "SCR-SET-003": 1, "SCR-SET-004": 2, "SCR-SET-005": 5,
 "SCR-SET-006": 7, "SCR-SET-007": 7, "SCR-SET-008": 6, "SCR-SET-009": 11, "SCR-SET-010": None,
 "SCR-SET-011": 11, "SCR-SET-012": 12, "SCR-SET-013": 7,
 "SCR-GLB-001": None, "SCR-GLB-002": None, "SCR-GLB-003": 12, "SCR-GLB-004": None,
 "SCR-GLB-005": 12, "SCR-GLB-006": None, "SCR-GLB-007": None,
}

ACCEPT = [  # (#, tiêu chí BR mục 29, mục SRS, epic, test, ưu tiên theo BR mục 31/32)
 (1, "Tạo và quản lý nhiều Business", "4", "1", "TC-CFG-01", "P0 (Business Configuration)"),
 (2, "Business quản lý nhiều Store/Branch", "4", "1", "TC-CFG-01, TC-PER-09", "P1 (Branch/Department Dimensions)"),
 (3, "Cấu hình được kế thừa theo cấp", "3", "1", "TC-CFG-02, TC-INVT-14", "P0"),
 (4, "Override cấu hình trong phạm vi cho phép", "3", "1", "TC-CFG-03, TC-INVT-14", "P0"),
 (5, "Có version và lịch sử cấu hình", "3", "1, 11", "TC-CFG (nhóm), TC-INVT-15", "P0"),
 (6, "Ghi nhận được doanh thu và chi phí", "6, 7", "3, 4", "TC-REV, TC-EXP (nhóm)", "P0"),
 (7, "Phân biệt doanh thu và tiền thu", "6, 8", "3, 5", "TC-REV-01, TC-INVT-01", "P0"),
 (8, "Phân biệt chi phí và tiền chi", "7, 8", "4, 5", "TC-EXP (nhóm), TC-INVT-02", "P0"),
 (9, "Hỗ trợ công nợ phải thu và phải trả", "8", "5", "TC-AR, TC-AP (nhóm)", "P0"),
 (10, "Thanh toán một phần và nhiều lần", "8", "5", "TC-AR, TC-AP (nhóm)", "P0"),
 (11, "Nhiều tài khoản tài chính", "5", "2", "TC-CASH (nhóm)", "P0"),
 (12, "Không ghi nhận trùng doanh thu và chi phí", "2.3", "5", "TC-INVT-01, 02, 12", "P0"),
 (13, "Giá vốn cơ bản", "9", "6", "TC-INV (nhóm)", "P0 (Basic COGS)"),
 (14, "Chi phí cố định và biến đổi", "7", "4", "TC-EXP (nhóm)", "P0 (Cost Behavior)"),
 (15, "Theo dõi được thuế và phí", "10", "7", "TC-TAX, TC-FEE (nhóm)", "Thuế P1; Phí: BR P1, SRS P0"),
 (16, "Theo dõi tài sản và khoản vay cơ bản", "11", "8", "TC-FIN (nhóm)", "P1"),
 (17, "Có P&L và Cash Flow", "14", "9", "TC-RPT-01, TC-INVT-16", "P0"),
 (18, "Có Budget và Forecast cơ bản", "12", "10", "TC-BUD (nhóm)", "P1"),
 (19, "Có Audit Trail", "13", "11", "TC-PER (nhóm)", "P0"),
 (20, "Có Period Closing", "13", "11", "TC-PER (nhóm), TC-INVT-15", "P1"),
 (21, "Truy xuất báo cáo đến giao dịch nguồn", "14, 15.3", "9", "TC-RPT-02, TC-INVT-13", "P0"),
 (22, "Xuất được báo cáo", "15.1", "12", "TC-PER-10, TC-PER-15", "P1 (Import/Export)"),
 (23, "Cấu hình ngành nghề, không cần workflow riêng", "2.1 (nguyên tắc 14), 3", "1", "TC-CFG (nhóm)", "P0 (Universal Core)"),
]

# ---------------------------------------------------------------- tính toán
def srs_section_no(sec): return SEC_RE_NUM(sec) if sec else 0
def count(it, f): return sum(1 for x in it if f(x))

epic_stories = defaultdict(list)
for sid, s in STORIES.items(): epic_stories[s["epic"]].append(sid)
grp_tests = defaultdict(list)
for tid, t in TESTS.items(): grp_tests[t["group"]].append(tid)
sec_frs = defaultdict(list)
for fid, f in FRS.items(): sec_frs[srs_section_no(f["sec"])].append(fid)

def pc(lst, store, p): return count(lst, lambda i: store[i]["prio"] == p)

def trunc(s, n=78):
    s = s.replace("|", "\\|")
    return s if len(s) <= n else s[:n - 1].rstrip() + "…"

def lst(ids, limit=6):
    ids = sorted(ids)
    if not ids: return "—"
    if len(ids) <= limit: return ", ".join(ids)
    return ", ".join(ids[:limit]) + f" … (+{len(ids)-limit})"

def short(key):
    return key.replace("INV-I", "INV-").replace("INV-R", "INV-")

# ---------------------------------------------------------------- xuất
out = []
w = out.append

w("# Business Financial OS – Traceability Matrix\n")
w("> **Tài liệu sinh tự động** bởi `tools/gen_traceability.py` từ các tài liệu trong `docs/`. Không sửa tay phần ma trận; sửa tài liệu nguồn rồi chạy lại script. Các bảng đánh dấu *(đặt tay)* là ánh xạ do người soạn quyết định, cần chuyên gia xác nhận.\n")

w("## 1. Cách đọc và giới hạn\n")
w("Chuỗi truy vết: **Business Rule / Scenario (nguồn) → FR (SRS) → User Story → Test Case → Screen**.\n")
w("| Liên kết | Cách xác lập | Độ tin cậy |")
w("| --- | --- | --- |")
w("| Rule/Scenario ↔ User Story | Cột `Ref` của story (ID tường minh) | Cao, kiểm chứng được bằng script |")
w("| Rule/Scenario ↔ Test Case | Cột `Ref` của test case (ID tường minh) | Cao |")
w("| Rule ↔ FR | ID trong nội dung FR (nếu FR có nêu) | Một phần: nhiều FR không nêu ID |")
w("| FR ↔ Story/Test | Suy ra qua Rule dùng chung; nếu không có thì chỉ ở mức module | Thấp ở mức từng FR |")
w("| Module ↔ Epic ↔ Nhóm test | Bảng ánh xạ *(đặt tay)* theo `docs/04` mục 14 | Trung bình |")
w("| Screen ↔ Epic | Bảng ánh xạ *(đặt tay)* | Trung bình |")
w("\nChưa có liên kết trực tiếp **từng FR ↔ từng Story**. Đây là việc còn lại (xem mục 9).\n")

# ---- tổng hợp số liệu
n_story = len(STORIES); n_tc = len(TESTS); n_fr = len(FRS); n_scr = len(SCREENS)
w("## 2. Số liệu tổng hợp (tính từ tài liệu)\n")
w("| Hạng mục | Số lượng | Ghi chú |")
w("| --- | --- | --- |")
w(f"| Functional Requirement (FR) | {n_fr} | P0: {count(FRS.values(), lambda f: f['prio']=='P0')}, P1: {count(FRS.values(), lambda f: f['prio']=='P1')}, hỗn hợp (một FR có phần P0, phần P1): {count(FRS.values(), lambda f: f['prio'] not in ('P0','P1'))} |")
w(f"| User Story | {n_story} | P0: {pc(list(STORIES), STORIES, 'P0')}, P1: {pc(list(STORIES), STORIES, 'P1')} |")
w(f"| Test Case | {n_tc} | P0: {pc(list(TESTS), TESTS, 'P0')}, P1: {pc(list(TESTS), TESTS, 'P1')} (gồm TC-RPT-01, 02 viết dạng văn xuôi) |")
w(f"| Screen | {n_scr} | P0: {count(SCREENS, lambda s: s[3]=='P0')}, P1: {count(SCREENS, lambda s: s[3]=='P1')}, P2: {count(SCREENS, lambda s: s[3]=='P2')} |")
kinds = Counter(r.kind for r in RULES.values())
w(f"| Business Rule (tài liệu Business Rules) | {kinds['rule']} | Quy tắc có ID dạng `XXX-nnn` |")
w(f"| Financial Invariant (mục 26) | {kinds['invariant']} | INV-001..015 |")
w(f"| Scenario | {kinds['scenario']} | ID dạng `XXX-Snn` |")
w(f"| Business Rule (PRD) | {kinds['prd']} | BR-001..{kinds['prd']:03d} |")
w("")

def cov(kind):
    rs = [r for r in RULES.values() if r.kind == kind]
    a = count(rs, lambda r: r.stories); b = count(rs, lambda r: r.tests)
    c = count(rs, lambda r: r.frs); both = count(rs, lambda r: r.stories and r.tests)
    none = count(rs, lambda r: not (r.stories or r.tests or r.frs))
    return len(rs), a, b, c, both, none
w("### 2.1 Độ phủ theo loại nguồn\n")
w("| Loại | Tổng | Có Story | Có Test | Có FR nêu ID | Có cả Story và Test | Không có liên kết nào |")
w("| --- | --- | --- | --- | --- | --- | --- |")
for label, kind in [("Business Rule", "rule"), ("Financial Invariant", "invariant"), ("Scenario", "scenario"), ("PRD Business Rule (BR-xxx)", "prd")]:
    t, a, b, c, both, none = cov(kind)
    w(f"| {label} | {t} | {a} | {b} | {c} | {both} | {none} |")
w("")

# ---- module chain
w("## 3. Chuỗi module → epic → test → screen *(ánh xạ đặt tay, số liệu tính)*\n")
w("| Mục SRS / Module | FR (P0/P1/hỗn hợp) | Epic | Story (P0/P1) | Nhóm test | Test (P0/P1) | Screen (P0/P1/P2) |")
w("| --- | --- | --- | --- | --- | --- | --- |")
cover_rows = []
for code, name, secs, epic, groups in MODULES:
    frs = [f for s in secs for f in sec_frs.get(s, [])]
    sts = epic_stories.get(epic, [])
    tcs = [t for g in groups for t in grp_tests.get(g, [])]
    scr = [s for s in SCREENS if SCREEN_EPIC.get(s[0]) == epic]
    sp = Counter(s[3] for s in scr)
    w(f"| {', '.join(map(str, secs))}. {name} | {len(frs)} ({count(frs, lambda f: FRS[f]['prio']=='P0')}/{count(frs, lambda f: FRS[f]['prio']=='P1')}/{count(frs, lambda f: FRS[f]['prio'] not in ('P0','P1'))}) "
      f"| {epic} | {len(sts)} ({pc(sts, STORIES, 'P0')}/{pc(sts, STORIES, 'P1')}) "
      f"| {', '.join('TC-'+g for g in groups) or '—'} | {len(tcs)} ({pc(tcs, TESTS, 'P0')}/{pc(tcs, TESTS, 'P1')}) "
      f"| {len(scr)} ({sp['P0']}/{sp['P1']}/{sp['P2']}) |")
    cover_rows.append((epic, name, pc(sts, STORIES, 'P0'), sp['P0'], sp['P1'] + sp['P2'], len(scr)))
inv_t = grp_tests.get("INVT", [])
w(f"| 2. Financial Integrity Rules (xuyên module) | {len(sec_frs.get(2, []))} | mọi epic | — | TC-INVT | {len(inv_t)} ({pc(inv_t, TESTS, 'P0')}/{pc(inv_t, TESTS, 'P1')}) | — |")
unmapped = [s for s in SCREENS if SCREEN_EPIC.get(s[0]) is None]
w(f"| Màn hình không thuộc epic nào | — | — | — | — | — | {len(unmapped)} |")
w("")
w("Số FR theo mục lấy từ tiêu đề `## n.` trong `docs/01-SRS.md`; FR-INT (mục 2) được tính riêng. Nhóm test TC-CASH vừa phục vụ Epic 2 vừa có ca của Epic 5, giữ như trong `docs/04` mục 14.\n")

# ---- chi tiết theo rule
GROUPS = [("Configuration & Inheritance", ["CFG"]), ("General Financial Rules", ["FIN"]), ("Revenue", ["REV"]),
          ("Expense", ["EXP"]), ("Payment & Cash", ["PAY", "CASH"]), ("Receivable & Payable", ["AR", "AP"]),
          ("Inventory & COGS (mục 9, 20)", ["INV-R", "INV-S"]), ("Tax & Fee", ["TAX", "FEE"]),
          ("Asset, Liability, Equity", ["AST", "LIA", "EQU"]), ("Budget & Forecast", ["BUD"]),
          ("Period & Closing", ["PER"]), ("Calculation", ["CAL"]), ("Financial Invariants (mục 26)", ["INV-I"]),
          ("PRD Business Rules", ["BR"])]

def in_group(key, prefixes):
    for p in prefixes:
        if p in ("INV-R", "INV-I"):
            if key.startswith(p): return True
        elif p == "INV-S":
            if key.startswith("INV-S"): return True
        elif p == "FIN":
            if key.startswith("FIN-") : return True
        elif key.startswith(p + "-"):
            return True
    return False

w("## 4. Ma trận chi tiết theo Rule / Scenario\n")
w("Ký hiệu: `—` là chưa có liên kết tường minh. Mã INV được tách: `INV-R` = quy tắc tồn kho (mục 9), `INV-I` = invariant (mục 26), vì tài liệu gốc dùng trùng `INV-001..010` (xem mục 9).\n")
printed = set()
for gname, prefixes in GROUPS:
    rs = [r for r in RULES.values() if in_group(r.key, prefixes) and r.key not in printed]
    if not rs: continue
    for r in rs: printed.add(r.key)
    w(f"### 4.{[g[0] for g in GROUPS].index(gname)+1} {gname}\n")
    w("| ID | Nội dung | FR | Story | Test |")
    w("| --- | --- | --- | --- | --- |")
    for r in rs:
        label = r.key if not r.key.startswith("INV-") or r.key.startswith("INV-S") else r.key
        w(f"| {label} | {trunc(r.text)} | {lst(r.frs, 3)} | {lst(r.stories, 4)} | {lst(r.tests, 4)} |")
    w("")
rest = [r for r in RULES.values() if r.key not in printed]
if rest:
    w("### Chưa xếp nhóm\n"); w("| ID | Nội dung | FR | Story | Test |"); w("| --- | --- | --- | --- | --- |")
    for r in rest: w(f"| {r.key} | {trunc(r.text)} | {lst(r.frs,3)} | {lst(r.stories,4)} | {lst(r.tests,4)} |")
    w("")

# ---- khoảng trống
w("## 5. Khoảng trống truy vết\n")
def gap_list(title, pred, kinds):
    rs = [r for r in RULES.values() if r.kind in kinds and pred(r)]
    w(f"### {title} ({len(rs)})\n")
    if not rs: w("Không có.\n"); return
    byk = defaultdict(list)
    for r in rs: byk[r.key.split("-")[0] if not r.key.startswith("INV-") else r.key[:5]].append(r)
    for k, v in byk.items():
        w(f"- **{k}** ({len(v)}): " + ", ".join(short(x.key) if not x.key.startswith("INV-") else x.key for x in v))
    w("")
gap_list("Scenario chưa có test case", lambda r: not r.tests, {"scenario"})
gap_list("Scenario chưa có user story", lambda r: not r.stories, {"scenario"})
gap_list("Business Rule / Invariant chưa có test case", lambda r: not r.tests, {"rule", "invariant"})
gap_list("Business Rule / Invariant chưa có user story", lambda r: not r.stories, {"rule", "invariant"})
w("> Rule không có liên kết tường minh **không có nghĩa** là chưa được phủ: một story/test có thể phủ rule đó mà không ghi `Ref`. Cần rà soát từng mục trước khi kết luận thiếu.\n")
prd_none = [r for r in RULES.values() if r.kind == "prd" and not (r.stories or r.tests or r.frs)]
w(f"### PRD Business Rule chưa được tham chiếu ở bất cứ đâu ({len(prd_none)}/{kinds['prd']})\n")
w(", ".join(r.key for r in prd_none) or "Không có.")
w("")
unk_s = sorted({(sid, t) for sid, s in STORIES.items() for t in s.get("unknown", [])})
unk_t = sorted({(tid, x) for tid, t in TESTS.items() for x in t.get("unknown", [])})
w("### Tham chiếu trỏ tới ID không tồn tại trong nguồn\n")
if unk_s or unk_t:
    for sid, t in unk_s: w(f"- {sid} → `{t}`")
    for tid, t in unk_t: w(f"- {tid} → `{t}`")
else:
    w("Không có.")
w("")

# ---- FR level
w("## 6. FR → Rule → Story → Test (chỉ các FR có nêu ID rule)\n")
with_ref = [f for f in FRS if FR_REFS.get(f)]
w(f"{len(with_ref)}/{n_fr} FR nêu ID rule tường minh; {n_fr-len(with_ref)} FR chỉ truy vết được ở mức module.\n")
w("| FR | Ưu tiên | Rule nêu trong FR | Story (qua rule) | Test (qua rule) |")
w("| --- | --- | --- | --- | --- |")
for f in with_ref:
    keys = FR_REFS[f]
    sts = set().union(*[RULES[k].stories for k in keys]) if keys else set()
    tcs = set().union(*[RULES[k].tests for k in keys]) if keys else set()
    w(f"| {f} | {FRS[f]['prio']} | {lst({short(k) for k in keys}, 5)} | {lst(sts, 4)} | {lst(tcs, 4)} |")
w("")
w("### FR không nêu ID rule (chỉ truy vết mức module)\n")
by_mod = defaultdict(list)
for f in FRS:
    if not FR_REFS.get(f): by_mod[FRS[f]["sec"]].append(f)
for sec, fs in by_mod.items():
    w(f"- **{sec}** ({len(fs)}): {', '.join(fs)}")
w("")

# ---- acceptance
w("## 7. Tiêu chí nghiệm thu (Business Rules mục 29) *(đặt tay)*\n")
w("| # | Tiêu chí | Mục SRS | Epic | Test chính | Ưu tiên theo Business Rules mục 31–32 |")
w("| --- | --- | --- | --- | --- | --- |")
for a in ACCEPT: w("| " + " | ".join(map(str, a)) + " |")
w("")
p1_acc = [a for a in ACCEPT if "P1" in a[5]]
w(f"{len(p1_acc)}/{len(ACCEPT)} tiêu chí nghiệm thu phụ thuộc module được xếp P1 ở mục 31–32. Xem vấn đề V1 ở mục 8.\n")

# ---- screens
w("## 8. Screen ↔ Epic và độ phủ ưu tiên\n")
w("### 8.1 Epic có story P0 nhưng không có screen P0 *(đặt tay)*\n")
w("| Epic | Story P0 | Screen P0 | Screen P1/P2 | Nhận xét |")
w("| --- | --- | --- | --- | --- |")
for epic, name, p0s, p0scr, other, tot in cover_rows:
    flag = "**Thiếu screen P0**" if p0s > 0 and p0scr == 0 else ""
    w(f"| {epic}. {EPIC_NAME[epic]} | {p0s} | {p0scr} | {other} | {flag} |")
w("")
w("### 8.2 Screen không gắn với epic nào\n")
w(", ".join(f"{s[0]} ({s[1]}, {s[3]})" for s in unmapped) or "Không có.")
w("")

# ---- issues
w("## 9. Vấn đề phát hiện và việc cần quyết định\n")
amb = Counter((a[0], a[3]) for a in AMBIGUOUS)
w("| # | Vấn đề | Bằng chứng | Đề xuất |")
w("| --- | --- | --- | --- |")
w("| V1 | Tiêu chí nghiệm thu MVP (23 mục, BR mục 29) yêu cầu cả thuế/phí, tài sản/khoản vay, Budget/Forecast, Period Closing, xuất báo cáo, nhiều Store/Branch; nhưng các hạng mục này được xếp P1 ở BR mục 31–32. `docs/03` (Backlog tổng hợp) viết \"P0 đủ để MVP giải quyết bài toán cốt lõi; P1 mở rộng MVP\" | Mục 7 của tài liệu này | Chủ sản phẩm chốt: MVP = P0 hay P0+P1. Làm rõ \"cốt lõi\" so với \"nghiệm thu\" trong `docs/03`/`docs/01` cho khớp |")
w("| V2 | Fee Management: SRS 16.1 và Epic 7 (US-07-08..10) xếp P0; BR mục 32 xếp Fee Tracking P1; SCR-SET-007 P1. **Đã xử lý một phần:** `ux/17` Q09-A chọn P0, SCR-SET-007 đã nâng lên P0 (`docs/ux/18`). **Còn mở:** ghi phí trong Create Revenue và màn hình đối soát với sàn (US-07-09) chưa có Screen ID (`docs/ux/18` B.11) | `docs/01` mục 16.1, `docs/03` Epic 7, BR mục 32, `docs/ux/07`, `docs/ux/18` | Chốt D-B1: đăng ký màn hình đối soát sàn (P0) hoặc hạ phần đối soát về P1 |")
w("| V3 | Trùng mã `INV-001..010` trong tài liệu gốc: mục 9 (quy tắc tồn kho) và mục 26 (invariant) | BR dòng 587–605 và 1763–1791 | Đổi mã ở tài liệu gốc (ví dụ quy tắc tồn kho thành `ICG-001..010`), hoặc quy ước tiền tố. Ma trận này tách thành `INV-R`/`INV-I` theo ngữ cảnh |")
w(f"| V4 | Có {len(AMBIGUOUS)} tham chiếu `INV-0xx` (≤010) mà ngữ cảnh không phân biệt được rule hay invariant; script gán theo epic/nhóm test | Danh sách ở cuối mục này | Ghi rõ tiền tố khi sửa V3 |")
w("| V5 | COGS cơ bản là P0 (Epic 6: 8 story P0) nhưng mọi screen Inventory và SCR-RPT-009 là P1. **Đã xử lý:** `ux/17` Q10-A, đăng ký SCR-INV-005 Manual COGS (P0) trong `docs/ux/07` và đặc tả ở `docs/ux/18`. Các story nhập kho/tồn kho vẫn không có screen P0 | Mục 8.1, `docs/ux/18` | Xác nhận các story tồn kho (US-06-01/02/05/08) vẫn P0 hay hạ P1 |")
w("| V6 | Audit Trail là P0 (BR mục 31) nhưng screen xem Audit Log (SCR-SET-011) là P1; Event Workflow P0 nhưng Approval screens P1 | Mục 8.1, `docs/ux/07` | Xác nhận: ghi log P0 là bắt buộc, xem log có thể P1 |")
w("| V7 | Tính năng Notifications (SCR-GLB-002, SCR-SET-010), Global Search, Business Activity (SCR-OV-003) có trong UX nhưng không có FR/Story tương ứng | Mục 8.2 | Bổ sung FR/Story hoặc ghi nhận là yêu cầu UX không thuộc SRS |")
w("| V8 | FR chưa có liên kết tường minh tới Story (mục 6) | Mục 6 | Thêm cột `FR` vào bảng Story, hoặc cột `Story` vào SRS |")
w("")
if AMBIGUOUS:
    w("<details><summary>Tham chiếu INV nhập nhằng (V4)</summary>\n")
    for kind, src, tok, key in AMBIGUOUS:
        w(f"- {kind} {src}: `{tok}` → gán `{short(key)}` ({'tồn kho' if key.startswith('INV-R') else 'invariant'})")
    w("\n</details>\n")

# ---- tái tạo
w("## 10. Tái tạo tài liệu này\n")
w("```bash\npython3 tools/gen_traceability.py\n```\n")
w("Script đọc `docs/01-SRS.md`, `docs/03-…`, `docs/04-…`, `docs/ux/07-…` và hai tài liệu trong `docs/source/`; ghi đè `docs/07-Traceability-Matrix.md`.")

(D / "07-Traceability-Matrix.md").write_text("\n".join(out) + "\n", encoding="utf-8")
print("OK", n_fr, "FR;", n_story, "story;", n_tc, "test;", n_scr, "screen;", len(RULES), "rule-items;", len(AMBIGUOUS), "ambiguous")
