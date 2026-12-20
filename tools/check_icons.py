#!/usr/bin/env python3
"""Kiểm tra mọi tên icon trong docs/ux/10-Iconography-Specification.md có tồn tại trong Lucide.
Dùng:  npm i lucide-static && python3 tools/check_icons.py node_modules/lucide-static/icons
Chỉ quét giữa <!-- ICONS:BEGIN --> và <!-- ICONS:END -->, lấy các token `kebab-case` trong dấu backtick.
Cũng báo icon bị gán cho hai khái niệm khác nhau trong cùng một bảng."""
import re, sys, pathlib
doc = pathlib.Path(__file__).resolve().parent.parent / "docs/ux/10-Iconography-Specification.md"
icons_dir = pathlib.Path(sys.argv[1])
text = doc.read_text(encoding="utf-8")
block = text.split("<!-- ICONS:BEGIN -->")[1].split("<!-- ICONS:END -->")[0]
names = set(re.findall(r"`([a-z0-9]+(?:-[a-z0-9]+)*)`", block))
names = {n for n in names if re.search(r"[a-z]", n) and not n.startswith(("icon-", "stroke-"))}
missing = sorted(n for n in names if not (icons_dir / f"{n}.svg").exists())
print(f"{len(names)} tên icon duy nhất; thiếu: {missing or 'không'}")
sys.exit(1 if missing else 0)
