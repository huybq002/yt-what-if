"""Nhạc nền theo cảm xúc (không vướng bản quyền), viết mới theo thời lượng nên không lặp vòng ngắn.
Máy có fluidsynth thì chơi bằng nhạc cụ thu mẫu (nhac_that.py), không thì tự tổng hợp như dưới đây.

Trong scenes.js:  chapter('a','Tên',{nhac:'tò mò'})   và  shot('...',canh(...),{nhac:'căng'})  đổi từ cảnh đó trở đi.
Cảm xúc: vui · tò mò · căng · buồn · ấm · im (không nhạc)."""
import subprocess, wave, zlib

import numpy as np

import nhac_that

SR = 48000
# gốc (nốt MIDI), thang, vòng hợp âm (bậc) cho đoạn A và B, nhịp mỗi phút, nhạc cụ
MOOD = {
    "vui":   dict(goc=60, thang="truong", A=[0, 4, 5, 3], B=[3, 4, 2, 5], bpm=112, trong=1.0, day=.5, gay=1.0, dem=.6, sang=.35),
    "tò mò": dict(goc=57, thang="dorian", A=[0, 3, 0, 6], B=[2, 3, 6, 4], bpm=92, trong=.45, day=.6, gay=.8, dem=.35, sang=.25),
    "căng":  dict(goc=50, thang="thu", A=[0, 0, 5, 6], B=[3, 5, 0, 4], bpm=126, trong=.9, day=1.0, gay=.45, dem=1.0, sang=.12),
    "buồn":  dict(goc=57, thang="thu", A=[0, 5, 2, 6], B=[3, 0, 5, 4], bpm=66, trong=0, day=1.0, gay=.6, dem=.3, sang=.2),
    "ấm":    dict(goc=55, thang="truong", A=[0, 3, 5, 4], B=[3, 0, 1, 4], bpm=76, trong=0, day=.9, gay=.75, dem=.45, sang=.3),
}
THANG = {"truong": [0, 2, 4, 5, 7, 9, 11], "thu": [0, 2, 3, 5, 7, 8, 10], "dorian": [0, 2, 3, 5, 7, 9, 10]}
MUC = 0.095      # độ lớn (RMS) chung của mọi bản nhạc trước khi trộn
CHUYEN = 1.2     # giây chuyển dần giữa hai cảm xúc


def _hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def _them(out, a, x):
    a = int(a)
    if 0 <= a < len(out):
        x = x[:len(out) - a]
        out[a:a + len(x)] += x


def _gay(f, dai, sang):
    """Tiếng gảy: nhiều họa âm, họa âm cao tắt trước."""
    t = np.arange(int(SR * dai)) / SR
    x = sum(sang ** (k - 1) * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3.2 + 2.4 * k)) for k in range(1, 6) if f * k < 9000)
    return x * np.minimum(1, t / .004) * np.minimum(1, (dai - t) / .03)


def _nen(f, dai):
    """Tiếng nền ngân dài, hai dây hơi lệch nhau cho dày."""
    t = np.arange(int(SR * dai)) / SR
    x = sum(np.sin(2 * np.pi * f * q * t) + .3 * np.sin(4 * np.pi * f * q * t) for q in (.997, 1.003))
    return x * np.minimum(1, t / .5) * np.minimum(1, (dai - t) / .6).clip(0) * .5


def _trong(loai, rnd):
    if loai == "kick":
        t = np.arange(int(SR * .22)) / SR
        return np.sin(2 * np.pi * (48 * t + 5 * (1 - np.exp(-t * 32)))) * np.exp(-t * 17)
    t = np.arange(int(SR * (.05 if loai == "hat" else .13))) / SR
    n = np.convolve(np.diff(rnd.standard_normal(len(t) + 1)), np.hanning(7) / 3.5, "same") * 2   # bớt gắt
    return n * np.exp(-t * (75 if loai == "hat" else 30)) * (.18 if loai == "hat" else .3)


def viet(mood, giay, seed=0):
    """Một bản nhạc dài đúng `giay`. Mỗi 8 ô nhịp có giai điệu và cách đệm mới; đoạn A trở lại nhưng biến tấu."""
    if nhac_that.CO:
        x = nhac_that.viet(mood, giay, seed)
        rms = np.sqrt(np.mean(x[np.abs(x).max(1) > 1e-3] ** 2)) if len(x) else 1
        return np.tanh(x / (rms or 1) * MUC * 1.2) / 1.2
    c, rnd = MOOD[mood], np.random.default_rng([zlib.crc32(mood.encode()), seed])
    n, beat = int(giay * SR), 60 / c["bpm"]
    out, thang, bar = np.zeros(n + SR), THANG[c["thang"]], 4 * beat

    def not_(bac, quang=0):
        return c["goc"] + 12 * (quang + bac // 7) + thang[bac % 7]
    cau = {}
    for i in range(int(giay / bar) + 1):
        doan, o = i // 8, i % 8
        kieu = "AABA"[doan % 4]
        goc = c[kieu][o % 4] if o < 6 or kieu == "A" else c["B"][(o + 1) % 4]
        t0, hop = i * bar * SR, [goc, goc + 2, goc + 4]
        # lớp nền, bè trầm
        for b in hop:
            _them(out, t0, .16 * c["day"] * _nen(_hz(not_(b)), bar + .5))
        for p in ((0, 1.5, 2, 3.5) if c["bpm"] > 105 else (0, 2)):
            _them(out, t0 + p * beat * SR, .42 * _gay(_hz(not_(goc, -2 if c["goc"] > 54 else -1)), beat * 1.6, .3))
        # đệm rải: thứ tự nốt đổi theo từng đoạn
        if doan not in cau:
            cau[doan] = (rnd.permutation([0, 1, 2, 1]), rnd.random(8) < c["dem"])
        thu_tu, co = cau[doan]
        for k in range(8):
            if co[k]:
                _them(out, t0 + k * beat / 2 * SR, .13 * _gay(_hz(not_(hop[thu_tu[k % 4]], 1)), beat * .9, c["sang"]))
        # giai điệu: câu 2 ô nhịp, có chỗ nghỉ; bỏ trống vài đoạn cho lời kể thở
        if o % 2 == 0 and not (doan % 4 == 2 and o < 4) and rnd.random() < .85:
            b, luc = goc + int(rnd.choice([0, 2, 4])), 0.0
            while luc < 6.5:
                dai = float(rnd.choice([.5, 1, 1, 1.5, 2]))
                if rnd.random() < .78:
                    _them(out, t0 + luc * beat * SR, .2 * c["gay"] * _gay(_hz(not_(b, 1)), beat * dai + .35, c["sang"]))
                b = int(np.clip(b + rnd.choice([-2, -1, -1, 1, 1, 2]), goc - 2, goc + 7))
                luc += dai
        # trống nhẹ, ô cuối đoạn có câu báo
        if c["trong"] and i >= 2:
            for k in range(8):
                if k in (0, 4) or (o == 7 and k == 7):
                    _them(out, t0 + k * beat / 2 * SR, .5 * c["trong"] * _trong("kick", rnd))
                if k in (2, 6) and mood != "tò mò":
                    _them(out, t0 + k * beat / 2 * SR, c["trong"] * .5 * _trong("snare", rnd))
                _them(out, t0 + k * beat / 2 * SR, c["trong"] * (.5 if k % 2 else .3) * _trong("hat", rnd))
    out = out[:n]
    rms = np.sqrt(np.mean(out ** 2)) or 1
    return np.tanh(out / rms * MUC * 1.6) / 1.6


def _tep(path, giay):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-stream_loop", "-1", "-i", str(path), "-t", f"{giay:.3f}",
                                   "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    x = np.frombuffer(raw, np.float32).astype(float)
    return x * MUC / (np.sqrt(np.mean(x ** 2)) or 1)


def mac_dinh(i, n):
    """Chương không ghi `nhac`: đoán theo khung truyện của kieu-toi.md."""
    u = (i + .5) / n
    return next(m for moc, m in ((.12, "tò mò"), (.5, "vui"), (.64, "tò mò"), (.72, "buồn"), (.9, "căng"), (2, "ấm")) if u < moc)


def doan_nhac(p, timing):
    """[(cảm xúc, giây đầu, giây cuối)], gộp các cảnh liền nhau cùng cảm xúc."""
    moc, out = {t["id"]: t for t in timing}, []
    for i, ch in enumerate(p["scenes"]):
        nay = ch.get("nhac") or mac_dinh(i, len(p["scenes"]))
        for s in ch["shots"]:
            nay, t = s.get("nhac", nay), moc[s["id"]]
            if out and out[-1][0] == nay:
                out[-1][2] = t["end"]
            else:
                out.append([nay, t["start"], t["end"]])
    return out


def ghep(path, doan, rieng=None, goc_dir=None):
    """Ghi file nhạc nền dài bằng cả video. rieng: {'vui': 'nhac/vui.mp3'} thay bản tự tổng hợp."""
    tong = doan[-1][2]
    out = np.zeros((int(tong * SR) + 1, 2))
    for i, (mood, a, b) in enumerate(doan):
        if mood == "im":
            continue
        vao = i == 0 or doan[i - 1][0] == "im"          # sau quãng lặng: nhạc vào đúng lúc đổi cảnh; trước quãng lặng: ngân ra rồi tắt
        ra = i + 1 == len(doan) or doan[i + 1][0] == "im"
        dau, cuoi = a if vao else max(0, a - CHUYEN / 2), min(tong, b + (1.4 if ra else CHUYEN / 2))
        x = _tep(goc_dir / rieng[mood], cuoi - dau) if rieng and mood in rieng else viet(mood, cuoi - dau, i)
        x = x if x.ndim == 2 else np.repeat(x[:, None], 2, 1)
        mep = lambda giay: np.sin(np.linspace(0, np.pi / 2, max(1, min(int(giay * SR), len(x) // 2))))[:, None]   # chuyển dần đều năng lượng
        u = mep(.04 if vao else CHUYEN)
        x[:len(u)] *= u
        u = mep(2.4 if ra else CHUYEN)
        x[len(x) - len(u):] *= u[::-1]
        _them(out, dau * SR, x)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
