"""Lấy hiệu ứng âm thanh THẬT (bản thu CC0 trong bộ FSD50K) -> assets/sfx/. Chạy lại khi thêm hoặc đổi tiếng:

    python3 lay_tieng.py <thư mục tạm để tải> [tên tiếng ...]

Mỗi tiếng có thể có nhiều biến thể (ngay_1, ngay_2...), render.py dùng xoay vòng để đỡ lặp.
Chỉ thêm bản thu giấy phép CC0; kiểm tra trong metadata của FSD50K trước khi thêm."""
import subprocess
import sys
from pathlib import Path

import numpy as np

from muc_tieng import SR, can

GOC = "https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips"
RA = Path(__file__).resolve().parent.parent / "assets" / "sfx"
E = {"eval"}
# tên: [(tập, id, từ giây, đến giây), ...]
CHON = {
    "ngay": [("dev", 419783, 2.06, 3.05), ("dev", 419783, 5.34, 6.40), ("dev", 419783, 8.58, 9.42), ("dev", 419783, 14.10, 14.92)],
    "phi": [("dev", 376316, 8.90, 10.00), ("dev", 273979, 3.19, 3.90)],
    "pop": [("dev", 156907, 2.02, 2.18), ("dev", 156907, 0.14, 0.30), ("dev", 156907, 3.10, 3.27)],
    "whoosh": [("dev", 60028, 0.58, 1.04), ("dev", 60030, 0.03, 0.36), ("dev", 60019, 0.78, 1.14)],
    "ding": [("dev", 19460, 7.00, 7.85)],
    "boom": [("dev", 340611, 4.94, 5.40), ("dev", 340611, 4.07, 4.50)],
    "cop": [("dev", 51145, 0.00, 0.22), ("dev", 119132, 1.92, 2.22), ("dev", 119913, 3.57, 3.80)],
    "let": [("dev", 272550, 1.41, 1.66), ("dev", 272550, 3.42, 3.64), ("dev", 272550, 3.76, 3.96)],
    "tach": [("dev", 249931, 0.69, 0.82), ("dev", 249931, 1.04, 1.17)],
    "ket": [("dev", 260219, 4.72, 5.66), ("dev", 248258, 0.63, 1.05)],
    "vo": [("dev", 154399, 4.55, 4.90)],
    "sam": [("dev", 38246, 4.15, 6.10)],
    "nuot": [("dev", 418853, 1.89, 2.22)],
    "nuotto": [("eval", 383742, 5.72, 6.50)],
    "onho": [("dev", 178612, 0.11, 0.40), ("dev", 181951, 1.74, 2.21)],
    "oto": [("dev", 12730, 0.00, 0.98)],
    "vonhe": [("dev", 137084, 0.00, 0.16), ("dev", 137084, 0.27, 0.43)],
    "song": [("dev", 77467, 11.76, 14.30)],
    "maykhau": [("dev", 60640, 6.34, 7.60)],
    "gach": [("dev", 340611, 2.14, 2.46), ("dev", 340611, 3.10, 3.47)],
    "gay": [("dev", 354095, 0.04, 0.34), ("dev", 354099, 0.68, 0.92)],
    "sapcua": [("dev", 62327, 2.66, 3.40)],
    "ga": [("dev", 371216, 0.08, 1.90), ("dev", 245830, 2.18, 4.07)],
    "gacuc": [("dev", 233095, 0.28, 1.28)],
    "hore": [("dev", 182571, 0.35, 2.60), ("dev", 182572, 0.00, 2.40)],
    "hatxi": [("dev", 254884, 0.92, 1.82)],
    "phao": [("dev", 198329, 0.00, 3.40)],
}
NEN = {"mua": ("dev", 54964, 0.3, 12.8), "bien": ("dev", 77467, 0.2, 13.0), "gio": ("dev", 180328, 0.2, 8.8), "maykhau": ("dev", 60640, 1.0, 12.0)}


def tai(tam, tap, so):
    f = tam / f"{so}.wav"
    if not f.exists():
        subprocess.run(["curl", "-sfL", "--max-time", "120", "-o", str(f), f"{GOC}/{tap}/{so}.wav"], check=True)
    return f


def cat(f, a, b, loc):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", str(f), "-af", loc, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def mo_dong(x, vao=0.004, ra=0.3):
    """Mở êm, tắt dần ở cuối để không lộ chỗ cắt."""
    i, o = max(1, int(vao * SR)), max(1, int(len(x) * ra))
    x[:i] *= np.linspace(0, 1, i)
    x[-o:] *= np.linspace(1, 0, o) ** 1.5
    return x


def ghi(x, f):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-sample_fmt", "s16", str(f)],
                   check=True, input=x.astype(np.float32).tobytes())


def main():
    tam = Path(sys.argv[1])
    tam.mkdir(parents=True, exist_ok=True)
    RA.mkdir(parents=True, exist_ok=True)
    can_lay = sys.argv[2:] or [*CHON, "dantem"]
    # lọc ù thấp, cắt dải trên 9 kHz và hạ dải 3,5 kHz cho đỡ chói, giảm ồn nền nhẹ
    loc = "highpass=f=70,lowpass=f=9000,equalizer=f=3500:t=q:w=1:g=-3,afftdn=nr=8:nf=-45"
    for ten in can_lay:
        if ten == "dantem":   # máy dán tem: ghép cú cạch thật với tiếng gõ mộc cầm
            a = cat(tai(tam, "dev", 340611), 2.14, 2.46, loc)
            b = cat(tai(tam, "dev", 19460), 7.00, 7.50, loc)
            x = np.zeros(int(0.6 * SR), np.float32)
            x[:len(a)] += a / np.abs(a).max()
            x[int(0.07 * SR):int(0.07 * SR) + len(b)] += 0.5 * b / np.abs(b).max()
            ghi(can(mo_dong(x), ten), RA / "dantem_1.flac")
            continue
        for i, (tap, so, a, b) in enumerate(CHON.get(ten, []), 1):
            ghi(can(mo_dong(cat(tai(tam, tap, so), a, b, loc)), ten), RA / f"{ten}_{i}.flac")
    for ten, (tap, so, a, b) in NEN.items():
        if not sys.argv[2:] or ten in sys.argv[2:]:
            ghi(can(cat(tai(tam, tap, so), a, b, loc), ten, nen=True), RA / f"nen_{ten}.flac")
    print(len(list(RA.glob("*.flac"))), "tệp tiếng trong", RA)


if __name__ == "__main__":
    main()
