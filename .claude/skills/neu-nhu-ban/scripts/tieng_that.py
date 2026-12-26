"""Tiếng động và tiếng nền THU THẬT (assets/tieng, assets/nen), đều là CC0 lấy từ Freesound qua bộ FSD50K. Nguồn từng tệp: assets/tieng/NGUON.md.
Mỗi tiếng có vài bản (let_go_1, let_go_2...) dùng xoay vòng để không nghe lặp. Không có tệp thì render.py dùng tiếng tổng hợp cũ."""
import subprocess
from functools import lru_cache

import numpy as np

from common import SKILL

SR = 48000
KHO, NEN = SKILL / "assets" / "tieng", SKILL / "assets" / "nen"
# độ to của từng tiếng nền (dB so với đỉnh, lời thoại khoảng -21): số sau dấu * trong amb chỉnh thêm
MUC = {"phong": -56, "tulanh": -48, "dongho": -50, "pho": -46, "de": -50, "tiec": -39, "san": -43, "lop": -46, "dongco": -37,
       "xebuyt": -38, "hutbui": -35, "banhrang": -46, "mua": -44}


@lru_cache(None)
def _doc(f):
    return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]), np.float32)


@lru_cache(None)
def _ban(ten):
    return sorted(KHO.glob(f"{ten}_[0-9]*.ogg"))


def ten_that(ten, ngoai_troi=False, chay=False):
    """'let' (bước chân) tự đổi theo nơi: sàn gỗ hay vỉa hè, đi hay chạy."""
    if ten in ("let", "cop"):
        return ("chay" if chay else "buoc") + ("_duong" if ngoai_troi else "_go")
    return ten


def tieng(ten, lan=0):
    """Bản thứ `lan` của một tiếng, lệch cao độ rất nhẹ cho tự nhiên. None nếu không có tệp."""
    ban = _ban(ten)
    if not ban:
        return None
    x = _doc(ban[lan % len(ban)])
    k = 1 + .025 * ((lan * 7) % 5 - 2) / 2
    return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x).astype(np.float32)


def nen(ten):
    f = NEN / f"{ten}.ogg"
    if not f.exists():
        return None
    x = _doc(f)
    return x * 10 ** (MUC.get(ten, -48) / 20) / max(1e-6, float(np.sqrt((x ** 2).mean())))
