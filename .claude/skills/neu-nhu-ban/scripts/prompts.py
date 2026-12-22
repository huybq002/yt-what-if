#!/usr/bin/env python3
"""Xuất prompts.csv: mỗi shot một prompt, tự ghép mô tả nhân vật và phong cách."""
import csv, sys

from common import load, shots

d, p = load(sys.argv[1])
with open(d / "prompts.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["file", "prompt"])
    for s in shots(p):
        who = "; ".join(p["characters"][c] for c in s.get("characters", []))
        w.writerow([f"images/{s['id']}.png", ". ".join(x for x in (s.get("image", ""), who, p.get("style", "")) if x)])
(d / "images").mkdir(exist_ok=True)
print(f"XONG: {d / 'prompts.csv'} ({len(shots(p))} prompt)")
