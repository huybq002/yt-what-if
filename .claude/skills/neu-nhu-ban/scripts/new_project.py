#!/usr/bin/env python3
"""Tạo thư mục dự án mới từ truyện mẫu (không ghi đè file đã có). --en: truyện mẫu tiếng Anh cho
kênh quốc tế. --cu: kiểu nền phẳng cũ."""
import shutil, sys
from pathlib import Path

from common import SKILL

cu, en = "--cu" in sys.argv, "--en" in sys.argv
ten = "example" if cu else "en" if en else "toi"
d = Path([a for a in sys.argv[1:] if not a.startswith("--")][0]).resolve()
d.mkdir(parents=True, exist_ok=True)
for src, dst in ((f"project.{ten}.json", "project.json"), (f"scenes.{ten}.js", "scenes.js")):
    if (d / dst).exists():
        print(f"Giữ nguyên {dst} đã có")
    else:
        shutil.copy(SKILL / "assets" / src, d / dst)
        print(f"Đã tạo {dst}")
