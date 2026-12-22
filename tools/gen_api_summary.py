#!/usr/bin/env python3
"""Sinh docs/api/endpoints.md từ docs/api/openapi.yaml (tránh lệch giữa bảng và hợp đồng)."""
import yaml, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
d = yaml.safe_load((ROOT / "docs/api/openapi.yaml").read_text(encoding="utf-8"))
rows = []
for path, item in d["paths"].items():
    shared = [p.get("$ref", "") for p in item.get("parameters", [])]
    for m in ("get", "post", "put", "patch", "delete"):
        if m not in item: continue
        op = item[m]
        params = shared + [p.get("$ref", "") for p in op.get("parameters", [])]
        idem = "có" if any("IdempotencyKey" in x for x in params) else "—"
        body = op.get("requestBody", {}).get("content", {}).get("application/json", {}).get("schema", {}).get("$ref", "")
        ver = "có" if body.split("/")[-1] in ("VersionedCommand", "ReverseCommand") or m in ("put", "patch") else "—"
        rows.append((op["tags"][0], m.upper(), path.replace("/v1/businesses/{businessId}", "…"), op["operationId"], op.get("x-permission", "—"), idem, ver, op.get("summary", "")))
out = ["# Danh sách endpoint (tự sinh)", "",
       "> Tự sinh bởi `tools/gen_api_summary.py` từ `openapi.yaml`. Không sửa tay. `…` = `/v1/businesses/{businessId}`.", "",
       "| Nhóm | Method | Đường dẫn | operationId | Quyền (tạm) | Idempotency-Key | `version` | Mô tả |", "| --- | --- | --- | --- | --- | --- | --- | --- |"]
for r in rows:
    out.append("| " + " | ".join(str(x).replace("|", "\\|") for x in r) + " |")
out += ["", f"Tổng: {len(rows)} thao tác, {len(d['paths'])} đường dẫn, {len(d['components']['schemas'])} schema.", ""]
(ROOT / "docs/api/endpoints.md").write_text("\n".join(out), encoding="utf-8")
print(len(rows), "operations")
