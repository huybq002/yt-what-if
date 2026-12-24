#!/usr/bin/env python3
"""Tạo thư mục dự án mới từ truyện mẫu (không ghi đè file đã có). --cu: kiểu nền phẳng cũ."""
import shutil, sys
from pathlib import Path

from common import SKILL

cu = "--cu" in sys.argv
d = Path([a for a in sys.argv[1:] if a != "--cu"][0]).resolve()
d.mkdir(parents=True, exist_ok=True)
for src, dst in (("project.example.json" if cu else "project.toi.json", "project.json"),
                 ("scenes.example.js" if cu else "scenes.toi.js", "scenes.js")):
    if (d / dst).exists():
        print(f"Giữ nguyên {dst} đã có")
    else:
        shutil.copy(SKILL / "assets" / src, d / dst)
        print(f"Đã tạo {dst}")
