#!/usr/bin/env python3
"""Tạo thư mục dự án mới từ truyện mẫu (không ghi đè file đã có)."""
import shutil, sys
from pathlib import Path

from common import SKILL

d = Path(sys.argv[1]).resolve()
d.mkdir(parents=True, exist_ok=True)
for src, dst in (("project.example.json", "project.json"), ("scenes.example.js", "scenes.js")):
    if (d / dst).exists():
        print(f"Giữ nguyên {dst} đã có")
    else:
        shutil.copy(SKILL / "assets" / src, d / dst)
        print(f"Đã tạo {dst}")
