#!/usr/bin/env python3
"""Dựng out/video.mp4 từ project.json + build/timing.json + images/ (hoặc clips/)."""
import argparse, json, math, os, random, re, subprocess, wave
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

import nhac
import tieng_that
from common import SFX_PART, SKILL, load, shots

FPS = 30
FONT = str(SKILL / "assets" / "BeVietnamPro-ExtraBold.ttf")


def placeholder(shot, size):
    rnd = random.Random(shot["id"])
    img = Image.new("RGB", size, tuple(rnd.randint(40, 200) for _ in range(3)))
    d = ImageDraw.Draw(img)
    w, h = size
    for _ in range(14):
        x, y, r = rnd.randint(0, w), rnd.randint(0, h), rnd.randint(h // 20, h // 5)
        d.ellipse([x - r, y - r, x + r, y + r], fill=tuple(rnd.randint(60, 255) for _ in range(3)),
                  outline=(20, 20, 40), width=max(2, h // 160))
    d.text((w / 2, h / 2), f"ẢNH GIẢ {shot['id']}", font=ImageFont.truetype(FONT, h // 14),
           fill="white", anchor="mm", stroke_width=h // 150, stroke_fill="black")
    return img


def text_layer(text, size, fill, max_w):
    font = ImageFont.truetype(FONT, size)
    while font.getlength(text) > max_w and size > 12:
        size -= 2
        font = ImageFont.truetype(FONT, size)
    stroke = max(2, size // 9)
    box = font.getbbox(text, stroke_width=stroke)
    img = Image.new("RGBA", (box[2] - box[0] + 8, box[3] - box[1] + 8))
    ImageDraw.Draw(img).text((4 - box[0], 4 - box[1]), text, font=font, fill=fill,
                             stroke_width=stroke, stroke_fill=(15, 15, 30))
    return img


def chunks(words, n=4):
    k = math.ceil(len(words) / n)  # chia đều, tránh cụm cuối chỉ có một chữ
    for i in range(k):
        g = words[i * len(words) // k:(i + 1) * len(words) // k]
        yield " ".join(w[0] for w in g), g[0][1]


def phim_cau(text, words, dai=52):
    """Chia lời thành từng câu phụ đề, tối đa `dai` ký tự, giữ dấu câu."""
    tu, dong, i = text.split(), [], 0
    for w in tu:
        if not dong or len(dong[-1][0]) + len(w) + 1 > dai or dong[-1][0][-1] in ".?!" and len(dong[-1][0]) > dai * .45:
            dong.append([w, i])
        else:
            dong[-1][0] += " " + w
        i += 1
    n = len(words)
    return [(t, words[min(n - 1, round(k * n / len(tu)))][1]) for t, k in dong] if n else []


def camera(motion, t, dur):
    """Trả về (zoom, lệch x, lệch y) theo tỉ lệ khung; zoom >= 1."""
    u = min(1.0, t / max(dur, 0.1))
    if motion == "dung":
        return 1.04, 0, 0
    if motion == "day":
        return 1.03 + 0.11 * u * u * (3 - 2 * u), 0, 0
    if motion == "lui":
        return 1.14 - 0.11 * u * u * (3 - 2 * u), 0, 0
    if motion == "zoom_out":
        return 1.16 - 0.12 * u, 0, 0
    if motion in ("pan_left", "pan_right"):
        sign = -1 if motion == "pan_left" else 1
        return 1.14, sign * 0.055 * (2 * u - 1), 0
    if motion == "punch":
        return 1.03 + 0.14 * (1 - (1 - min(1, t / 0.22)) ** 3) + 0.03 * u, 0, 0
    if motion == "shake":
        a = 0.014 * math.exp(-4 * t)
        return 1.09, a * math.sin(61 * t), a * math.cos(47 * t)
    return 1.03 + 0.12 * u, 0, 0  # zoom_in


def render_shot(job):
    d, shot, tm, n_frames, size, ph, captions, out = job
    W, H = size
    tall = H > W
    clip = d / "clips" / f"{shot['id']}.mp4"
    reader = None
    if clip.exists():
        # clip vẽ bằng code: thiếu 1-2 khung thì giữ khung cuối; clip video ngoài: lặp lại cho đủ
        code = (d / "scenes.js").exists()
        loop, pad = ([], ",tpad=stop_mode=clone:stop_duration=1") if code else (["-stream_loop", "-1"], "")
        reader = subprocess.Popen(
            ["ffmpeg", "-v", "error", *loop, "-i", str(clip), "-vf",
             f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS}" + pad,
             "-frames:v", str(n_frames), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    else:
        path = next((d / "images" / f"{shot['id']}{e}" for e in (".png", ".jpg", ".jpeg", ".webp")
                     if (d / "images" / f"{shot['id']}{e}").exists()), None)
        if path:
            src = Image.open(path).convert("RGB")
        else:
            src = placeholder(shot, size)
        src = ImageOps.fit(src, (int(W * 1.25), int(H * 1.25)), Image.LANCZOS)
    label = text_layer(shot["label"], min(H // 8, W // 7), (255, 222, 40), W * 0.9) if shot.get("label") else None
    phim = shot.get("_phim")   # phụ đề như phim: cả câu, chữ nhỏ, đứng yên dưới đáy
    caps = [(text_layer(t, H // (32 if tall else 23) if phim else min(H // 17, W // 13), "white", W * 0.92), a - tm["start"])
            for t, a in (phim_cau(shot["text"], tm["words"]) if phim else chunks(tm["words"]))] \
        if captions else []
    enc = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
         "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", str(out)],
        stdin=subprocess.PIPE)
    dur = n_frames / FPS
    for i in range(n_frames):
        t = i / FPS
        if reader:
            raw = reader.stdout.read(W * H * 3)
            if len(raw) == W * H * 3:
                img = Image.frombytes("RGB", size, raw)
        else:
            z, dx, dy = camera(shot.get("motion", "zoom_in"), t, dur)
            sw, sh = src.size
            cw, ch = sw / z, sh / z
            x = (sw - cw) / 2 + dx * sw
            y = (sh - ch) / 2 + dy * sh
            x, y = min(max(x, 0), sw - cw), min(max(y, 0), sh - ch)
            img = src.transform(size, Image.AFFINE, (cw / W, 0, x, 0, ch / H, y), Image.BICUBIC)
        if label:
            k = min(1.0, t / 0.2)
            s = max(0.05, 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2)  # bật nảy
            lb = label.resize((max(1, int(label.width * s)), max(1, int(label.height * s))), Image.BILINEAR)
            img.paste(lb, ((W - lb.width) // 2, int(H * 0.17) - lb.height // 2), lb)
        cur = None
        for layer, a in caps:
            if t >= a - 0.02:
                cur = layer
        if cur:
            # short: giao diện YouTube che phần dưới, nên phụ đề đặt cao hơn
            img.paste(cur, ((W - cur.width) // 2, int(H * (0.72 if tall else 0.925 if phim else 0.88)) - cur.height // 2), cur)
        enc.stdin.write(img.tobytes())
    enc.stdin.close()
    if reader:
        reader.stdout.close()
        reader.wait()
    if enc.wait():
        raise RuntimeError(f"ffmpeg lỗi ở shot {shot['id']}")
    return out


HUYT = {"1": 1318.5, "2": 1568.0, "3": 1174.7, "4": 1046.5}   # mi - sol - rê, rồi đô khép câu


def effect(name, sr=48000):
    rnd = np.random.default_rng(1)
    if name == "pop":
        t = np.arange(int(sr * 0.09)) / sr
        return 0.5 * np.sin(2 * np.pi * (500 * t + 2500 * t * t)) * np.exp(-t * 40)
    if name == "ding":
        t = np.arange(int(sr * 0.7)) / sr
        return 0.25 * (np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2349 * t)) * np.exp(-t * 6)
    if name == "boom":
        t = np.arange(int(sr * 0.6)) / sr
        return 0.7 * np.sin(2 * np.pi * (85 * t - 40 * t * t)) * np.exp(-t * 6)
    if name.startswith("huyt") and name[4:] in HUYT:   # huýt sáo: lướt vào nốt, rung nhẹ, có hơi thở
        f, dur = HUYT[name[4:]], 0.62 if name == "huyt4" else 0.42
        t = np.arange(int(sr * dur)) / sr
        freq = f * (1 - 0.07 * np.exp(-t * 28)) * (1 + 0.008 * np.sin(2 * np.pi * 5.8 * t) * np.minimum(1, t / 0.2))
        ph = 2 * np.pi * np.cumsum(freq) / sr
        env = np.minimum(1, t / 0.035) * np.minimum(1, (dur - t) / 0.12)
        air = np.diff(rnd.standard_normal(len(t) + 1)) * 0.025
        return 0.55 * env * (np.sin(ph) + 0.07 * np.sin(2 * ph) + air)
    if name == "cop":     # gót giày nện xuống sàn
        t = np.arange(int(sr * 0.16)) / sr
        return 0.9 * np.sin(2 * np.pi * (150 * t - 180 * t * t)) * np.exp(-t * 32) + 0.15 * rnd.standard_normal(len(t)) * np.exp(-t * 130)
    if name == "let":     # dép lê quẹt sàn
        t = np.arange(int(sr * 0.3)) / sr
        return 0.5 * np.convolve(rnd.standard_normal(len(t)), np.ones(5) / 5, "same") * np.sin(np.pi * t / t[-1]) ** 1.5
    if name == "tach":    # công tắc, đèn pin
        t = np.arange(int(sr * 0.05)) / sr
        return 0.8 * rnd.standard_normal(len(t)) * np.exp(-t * 220) + 0.4 * np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 120)
    if name == "ket":     # giày cót két, cửa
        t = np.arange(int(sr * 0.24)) / sr
        ph = 2 * np.pi * np.cumsum(620 + 380 * np.sin(np.pi * t / t[-1])) / sr
        return 0.22 * np.sign(np.sin(ph)) * np.abs(np.sin(2 * np.pi * 38 * t)) * np.sin(np.pi * t / t[-1])
    if name == "sam":     # sấm xa
        t = np.arange(int(sr * 1.8)) / sr
        return 4.5 * np.convolve(rnd.standard_normal(len(t)), np.hanning(180) / 90, "same") * np.minimum(1, t / 0.08) * np.exp(-t * 2.2)
    if name == "chuongto" or name.startswith("chuong") and name[6:] in tuple("12345"):   # chuông đồng: 1 khẽ .. 5 rất to; chuongto: chuông trường thật
        k = 5 if name == "chuongto" else int(name[6:])
        f, dur = (330, 4.0) if name == "chuongto" else (1180 - 130 * k, .7 + .45 * k)
        t = np.arange(int(sr * dur)) / sr
        x = sum(a * np.sin(2 * np.pi * f * r * t * (1 + (i % 2) * .0011)) * np.exp(-t * q * 3.2 / dur)
                for i, (r, a, q) in enumerate([(.5, .35 * (k > 2), .8), (1, .8, 1), (1.19, .45, 1.3), (1.5, .3, 1.6), (2, .6, 1.8), (2.67, .3, 2.6), (3.01, .25, 3.2), (4.17, .16, 4.5)]))
        x += .3 * rnd.standard_normal(len(t)) * np.exp(-t * 300)
        return (.13 + .085 * k) * x * np.minimum(1, (dur - t) / .15)
    if name == "tink":    # mẩu kim loại nhỏ rơi xuống sàn, nảy hai lần
        x = np.zeros(int(sr * .7))
        for a, k in ((0, 1), (.13, .5), (.21, .28)):
            t = np.arange(int(sr * .3)) / sr
            x[int(a * sr):int(a * sr) + len(t)] += k * (np.sin(2 * np.pi * 4100 * t) + .6 * np.sin(2 * np.pi * 6350 * t)) * np.exp(-t * 26)
        return .3 * x
    if name == "cach":    # bấm ghim: hai nhịp
        t = np.arange(int(sr * .2)) / sr
        a = rnd.standard_normal(len(t))
        return .8 * a * np.exp(-t * 170) + np.where(t > .07, .9 * a * np.exp(-(t - .07) * 110) + .6 * np.sin(2 * np.pi * 190 * t) * np.exp(-(t - .07) * 40), 0)
    if name == "ghe":     # kéo ghế trên sàn gỗ
        t = np.arange(int(sr * .8)) / sr
        ph = 2 * np.pi * np.cumsum(150 + 30 * np.sin(2 * np.pi * 3 * t) + 14 * np.convolve(rnd.standard_normal(len(t)), np.ones(900) / 30, "same")) / sr
        return .22 * np.tanh(3 * np.sin(ph)) * (.6 + .4 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * t / t[-1]) ** .6
    if name == "cua":     # mở hoặc đóng cửa: chốt rồi cánh
        t = np.arange(int(sr * .5)) / sr
        a = np.convolve(rnd.standard_normal(len(t)), np.ones(24) / 10, "same")
        return .5 * a * np.exp(-t * 60) + np.where(t > .16, 1.0 * np.sin(2 * np.pi * 88 * t) * np.exp(-(t - .16) * 20) + .5 * a * np.exp(-(t - .16) * 34), 0)
    if name == "cuoivit":   # tiếng cười quàng quạc, tụt dần như vịt ngã cầu thang
        x, a = np.zeros(int(sr * 1.75)), .0
        for k in range(8):
            t = np.arange(int(sr * .15)) / sr
            f = (330 - 17 * k + 22 * (k % 2)) * (1 + .22 * np.exp(-t * 30) - .8 * t)
            saw = 2 * ((np.cumsum(f) / sr) % 1) - 1
            q = np.fft.rfft(saw * np.sin(np.pi * t / t[-1]) ** .5)
            fr = np.fft.rfftfreq(len(t), 1 / sr)
            q *= sum(g * np.exp(-((fr - c) / w) ** 2) for c, w, g in ((950, 170, 1), (1750, 240, .8), (2900, 380, .4))) + .04 * (fr < 700)
            y = np.fft.irfft(q, len(t))
            i = int(a * sr)
            x[i:i + len(t)] += y / np.abs(y).max() * (1 - .055 * k)
            a += .2 - .008 * k + .03 * (k % 3 == 2)
        return .42 * x
    if name == "phui":    # tay phủi vải, phủi bụi
        t = np.arange(int(sr * .55)) / sr
        a = rnd.standard_normal(len(t))
        return .5 * (a - np.convolve(a, np.ones(20) / 20, "same")) * np.abs(np.sin(2 * np.pi * 1.85 * t)) ** 2 * .5
    if name != "whoosh":
        raise SystemExit(f"LỖI: không có tiếng '{name}' (có: pop whoosh ding boom huyt1-4 cop let tach ket sam chuong1-5 chuongto tink cach ghe cua phui cuoivit)")
    t = np.arange(int(sr * 0.35)) / sr  # whoosh
    noise = np.convolve(rnd.standard_normal(len(t)), np.ones(12) / 12, "same")
    return 0.55 * noise * np.sin(np.pi * t / t[-1]) ** 2


def ramp(timing, value, n, sr, fade):
    """Mức âm lượng theo từng shot, chuyển mềm trong `fade` giây."""
    env = np.zeros(n, np.float32)
    for tm in timing:
        env[int(tm["start"] * sr):int(tm["end"] * sr)] = value(tm["id"])
    if timing:
        env[int(timing[-1]["end"] * sr):] = value(timing[-1]["id"])
    k = int(fade * sr)
    c = np.cumsum(np.concatenate([np.full(k, env[0]), env, np.full(k, env[-1])]), dtype=np.float64)
    return ((c[k:] - c[:-k]) / k)[k // 2:k // 2 + n].astype(np.float32)


def nen(name, sr=48000):
    """Một vòng 10 giây của từng tiếng nền."""
    rnd, n = np.random.default_rng(7), sr * 11
    x, t = rnd.standard_normal(n).astype(np.float32), np.arange(n) / sr
    tron = lambda a, k: np.convolve(a, np.ones(k) / k, "same")
    y = np.zeros(n, np.float32)

    def them(a, e):
        k = min(len(e), n - a)
        y[a:a + k] += e[:k]
    if name == "mua":
        for i in rnd.integers(0, n - 900, 700):   # giọt rơi gần
            q = np.arange(900) / sr
            y[i:i + 900] += rnd.uniform(.1, .5) * np.sin(2 * np.pi * rnd.uniform(1500, 4200) * q) * np.exp(-q * 260)
        y = (tron(x, 6) - tron(x, 90)) * .05 + y * .05
    elif name == "phong":     # phòng trống: hơi gió rất khẽ
        y = tron(tron(x, 60), 60) * .09
    elif name == "tulanh":    # tủ lạnh ù
        y = .012 * (np.sin(2 * np.pi * 60 * t) + .8 * np.sin(2 * np.pi * 120 * t) + .3 * np.sin(2 * np.pi * 240 * t)) * (1 + .15 * np.sin(2 * np.pi * .7 * t)) + tron(x, 40) * .02
    elif name == "dongho":    # tích tắc mỗi giây hai tiếng
        q = np.arange(int(.05 * sr)) / sr
        for k in range(22):
            them(int(k * .5 * sr), (.05 if k % 2 else .065) * np.sin(2 * np.pi * (2100 if k % 2 else 2600) * q) * np.exp(-q * 150))
    elif name == "pho":       # ngoài trời ban ngày: gió và chim
        y = tron(tron(x, 50), 50) * .1
        for k in range(9):
            a, f = int(rnd.uniform(0, 10) * sr), rnd.uniform(2800, 4200)
            for m in range(rnd.integers(2, 5)):
                q = np.arange(int(.09 * sr)) / sr
                them(a + int(m * .13 * sr), .018 * np.sin(2 * np.pi * (f * q + 5200 * q * q)) * np.sin(np.pi * q / q[-1]))
    elif name == "de":        # dế đêm
        y = .014 * np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 17 * t) > .1) * (np.sin(2 * np.pi * .8 * t) > -.2) + tron(tron(x, 60), 60) * .05
        y = tron(y, 3)
    elif name == "tiec":      # tiếng người xôn xao
        for f in (190, 260, 340, 470, 620, 900):
            e = np.abs(tron(rnd.standard_normal(n), 5200)) * 40
            y += .012 * e * tron(rnd.standard_normal(n), max(2, sr // f // 2)) * 4
    elif name == "hutbui":
        y = .05 * np.tanh(2 * np.sin(2 * np.pi * 118 * t)) * .5 + .03 * np.sin(2 * np.pi * 354 * t) + (tron(x, 4) - tron(x, 40)) * .11
    elif name == "dongco":    # xe buýt nổ máy
        y = .1 * np.tanh(3 * np.sin(2 * np.pi * 46 * t) * (1 + .3 * np.sin(2 * np.pi * 11.5 * t))) * .6 + tron(x, 30) * .1
    y = np.asarray(y, np.float32)
    w = np.linspace(0, 1, sr, dtype=np.float32)   # nối vòng không nghe thấy mối
    return np.concatenate([y[:sr] * w ** .5 + y[-sr:] * (1 - w) ** .5, y[sr:-sr]])


def nen_cua(s):
    """amb:'phong+dongho*0.5' -> {'phong': 1, 'dongho': .5}"""
    return {a.split("*")[0]: float((a.split("*") + [1])[1]) for a in filter(None, (s.get("amb") or "").replace(" ", "").split("+"))}


def ambience(timing, by_id, n, sr):
    """Tiếng nền của từng shot (số sau dấu * là độ to), hai tai lệch pha cho rộng. Shot liền nhau cùng nền thì nối thành một dải."""
    doc = {i: nen_cua(s) for i, s in by_id.items()}
    out = np.zeros((n, 2), np.float32)
    for ten in sorted({k for v in doc.values() for k in v}):
        env = ramp(timing, lambda i: doc[i].get(ten, 0), n, sr, 0.8 if ten == "mua" else 0.3)
        x = tieng_that.nen(ten)
        x = nen(ten, sr) if x is None else x
        y = np.roll(x, len(x) * 2 // 5)
        for k, z in enumerate((x, y)):
            out[:, k] += np.resize(.8 * z + .45 * (y if k == 0 else x), n) * env
    return out


NGOAI_TROI = {"pho", "de", "san", "tiec", "dongco", "mua"}   # nền ngoài trời: bước chân đổi sang vỉa hè, không vang phòng
# độ to của tiếng thu thật so với lời thoại; số sau dấu * trong sfx nhân thêm
TO = {"buoc_go": .15, "buoc_duong": .14, "chay_go": .19, "chay_duong": .18, "phui": .18, "lat": .22, "viet": .18, "nia": .13, "tach": .22, "dia": .19,
      "ket": .2, "ghe": .22, "ding": .18, "tink": .3, "chuongto": .2, "chuong": .24, "chuongcua": .28, "cuoito": .22, "xehoi": .24, "bat": .24, "whoosh": .22,
      "cach": .4, "boom": .42, "gay": .32, "cuoivit": .36, "cua": .28, "dongcua": .3, "sach": .24, "anh": .26, "cuahoi": .28, "gach": .26, "catbanh": .18}


def vang(x, sr, giay=.38):
    """Độ vang của một căn phòng nhỏ có đồ đạc, hai tai khác nhau."""
    rnd, n = np.random.default_rng(3), int(giay * sr)
    t = np.arange(n) / sr
    size, out = 1 << 17, np.zeros((len(x), 2), np.float32)
    for k in range(2):
        h = np.convolve(rnd.standard_normal(n), np.ones(9) / 9, "same") * np.exp(-6.9 * t / giay) * np.minimum(1, t / .006)
        h /= np.sqrt((h ** 2).sum())
        H, b = np.fft.rfft(h, size), size - n
        y = np.zeros(len(x) + size, np.float32)
        for i in range(0, len(x), b):
            if np.any(x[i:i + b]):
                y[i:i + size] += np.fft.irfft(np.fft.rfft(x[i:i + b], size) * H, size)
        out[:, k] = y[:len(x)]
    return out


def mix(d, p, timing):
    build, sr = d / "build", 48000
    with wave.open(str(build / "voice.wav")) as w:
        voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    track, trong_nha = np.zeros_like(voice), np.zeros_like(voice)
    by_id, lan, phim = {s["id"]: s for s in shots(p)}, {}, p.get("kieu") == "phim"
    for tm in timing:
        s = by_id[tm["id"]]
        ngoai, can = bool(NGOAI_TROI & set(nen_cua(s))), []
        for part in filter(None, (s.get("sfx") or "").replace(" ", "").split("+")):   # "huyt1@4+cop@1.2s*0.5"
            m = SFX_PART.fullmatch(part)
            if not m:
                raise SystemExit(f"LỖI: không đọc được tiếng '{part}' ở {tm['id']}")
            at = 0.0
            ws = tm.get("words", [])
            if m[2]:     # sau khi đọc hết câu
                at = (ws[-1][2] - tm["start"] if ws else 0) + float(m[3])
            elif m[4]:   # giây tính từ đầu shot
                at = float(m[3])
            elif m[3]:   # lúc đọc tới chữ thứ n
                k = int(float(m[3])) - 1
                at = 0 if k < 0 else ws[k][1] - tm["start"] if k < len(ws) else (tm["end"] - tm["start"]) * 0.45   # @0 = đầu shot
            can.append((at, m[1], float(m[5] or 1)))
        buoc = sorted(a for a, ten, _ in can if ten in ("let", "cop"))
        chay = len(buoc) > 2 and (buoc[-1] - buoc[0]) / (len(buoc) - 1) < .32
        for at, ten, to in can:
            that = tieng_that.ten_that(ten, ngoai, chay)
            e = tieng_that.tieng(that, lan.get(that, 0))
            lan[that] = lan.get(that, 0) + 1
            e = effect(ten) * (.22 if phim else .6) * to if e is None else e * TO.get(that, .25) / .7 * to
            a = int((tm["start"] + at) * sr)
            n = min(len(e), len(track) - a)
            track[a:a + n] += e[:n]
            if not ngoai:
                trong_nha[a:a + n] += e[:n] * .13
    if p.get("kieu") == "phim":     # lời thoại trong nhà cũng dính chút vang của phòng nên không bị "dán" lên cảnh
        ng = {i: bool(NGOAI_TROI & set(nen_cua(s))) for i, s in by_id.items()}
        trong_nha += voice * .045 * ramp(timing, lambda i: 0 if ng[i] or not by_id[i].get("amb") else 1, len(voice), sr, .1)
    track = (voice + track)[:, None] + vang(trong_nha, sr) + ambience(timing, by_id, len(voice), sr)
    with wave.open(str(build / "dry.wav"), "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(sr)
        w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes())
    music = None
    if p.get("music") == "auto" or isinstance(p.get("music"), dict):   # theo cảm xúc từng đoạn, xem nhac.py
        music, rieng = build / "music.wav", p["music"] if isinstance(p["music"], dict) else None
        nhac.ghep(music, nhac.doan_nhac(p, timing), rieng, d)
    elif p.get("music"):
        music = d / p["music"]
    if music and any("music" in s for s in by_id.values()):   # mu:0 tắt nhạc, mu:.5 nhạc nhỏ; chuyển mềm 1,5 giây
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(music), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"],
                             check=True, capture_output=True).stdout
        full = np.resize(np.frombuffer(raw, np.float32).reshape(-1, 2), (len(track), 2)) * ramp(timing, lambda i: float(by_id[i].get("music", 1)), len(track), sr, 1.5)[:, None]
        music = build / "music_full.wav"
        with wave.open(str(music), "wb") as w:
            w.setnchannels(2), w.setsampwidth(2), w.setframerate(sr)
            w.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes())
    out = build / "mix.wav"
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(build / "dry.wav")]
    # phim: một mức cố định cho cả bài, đoạn lặng được phép nhỏ. loudnorm tự kéo đoạn lặng lên nên tiếng động lấn lời thoại.
    can = "acompressor=threshold=0.12:ratio=2:attack=8:release=160:makeup=1" if phim else "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.8dB,alimiter=limit=0.84:level=0,aresample=48000"
    if music:   # nhạc tự hạ xuống khi có giọng đọc
        cmd += ["-stream_loop", "-1", "-i", str(music), "-filter_complex",
                "[0]asplit[v][k];[1]volume=" + ("0.42" if phim else "0.25") + "[m];[m][k]sidechaincompress=threshold=0.045:ratio=3.5:attack=60:release=700[duck];"
                "[v][duck]amix=inputs=2:duration=first:normalize=0," + can]
    else:
        cmd += ["-af", can]
    if phim:
        tho = build / "mix_tho.wav"
        subprocess.run(cmd + ["-ar", "48000", "-ac", "2", "-c:a", "pcm_f32le", str(tho)], check=True)
        do = lambda f: float(re.findall(r"I:\s*(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
        tang = -14 - do(tho)
        for _ in range(2):      # bộ chặn đỉnh ăn mất một ít độ to nên đo lại rồi bù
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tho), "-af", f"volume={tang:.2f}dB,alimiter=limit=0.84:level=0:attack=3:release=80", "-ar", "48000", "-ac", "2", str(out)], check=True)
            tang += -14 - do(out)
        tho.unlink()
        return out
    subprocess.run(cmd + ["-ar", "48000", "-ac", "2", str(out)], check=True)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--draft", action="store_true", help="960x540 để xem thử")
    ap.add_argument("--placeholder", action="store_true", help="cho phép thiếu ảnh")
    ap.add_argument("--jobs", type=int, default=os.cpu_count())
    a = ap.parse_args()
    d, p = load(a.project)
    timing = json.loads((d / "build" / "timing.json").read_text(encoding="utf-8"))
    if [t["id"] for t in timing] != [s["id"] for s in shots(p)]:
        raise SystemExit("LỖI: project.json đã đổi, chạy lại voice.py")
    missing = [s["id"] for s in shots(p) if not (d / "clips" / f"{s['id']}.mp4").exists()
               and not any((d / "images" / f"{s['id']}{e}").exists() for e in (".png", ".jpg", ".jpeg", ".webp"))]
    if missing and not a.placeholder:
        raise SystemExit(f"LỖI: thiếu {len(missing)} ảnh ({', '.join(missing[:8])}...). Dùng --placeholder để thử.")
    scenes = d / "scenes.js"
    if scenes.exists():   # clip vẽ bằng code phải đúng số khung theo giọng đọc hiện tại
        stale, older = [], 0
        for s, tm in zip(shots(p), timing):
            clip = d / "clips" / f"{s['id']}.mp4"
            if not clip.exists():
                continue
            got = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                           "stream=nb_frames", "-of", "csv=p=0", str(clip)], text=True).strip()
            if abs(int(got) - (round(tm["end"] * FPS) - round(tm["start"] * FPS))) > 2:   # lệch làm tròn
                stale.append(s["id"])
            older += clip.stat().st_mtime < scenes.stat().st_mtime
        if stale:
            raise SystemExit(f"LỖI: {len(stale)} clip lệch giọng đọc ({', '.join(stale[:8])}...), chạy make_clips.js --changed")
        if older:
            print(f"CẢNH BÁO: {older} clip vẽ trước lần sửa scenes.js cuối; vẽ lại nếu cảnh đó có đổi")
    size = (960, 540) if a.draft else (1920, 1080)
    if p.get("format") == "short":
        size = size[::-1]
    (d / "build" / "shots").mkdir(parents=True, exist_ok=True)
    (d / "out").mkdir(exist_ok=True)
    jobs = []
    for s, tm in zip(shots(p), timing):
        n = round(tm["end"] * FPS) - round(tm["start"] * FPS)  # không trôi tiếng
        jobs.append((d, {**s, "_phim": p.get("kieu") == "phim"}, tm, n, size, a.placeholder, p.get("captions", True),
                     d / "build" / "shots" / f"{s['id']}.mp4"))
    with ProcessPoolExecutor(a.jobs) as ex:
        clips = list(ex.map(render_shot, jobs))
    lst = d / "build" / "shots.txt"
    lst.write_text("".join(f"file 'shots/{c.name}'\n" for c in clips))
    out = d / "out" / "video.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
                    "-i", str(mix(d, p, timing)), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", str(out)], check=True)
    (d / "out" / "render.json").write_text(json.dumps({"placeholder": missing, "size": size}))
    print(f"XONG: {out}" + (f"  (CÒN {len(missing)} ẢNH GIẢ, chưa phải bản giao)" if missing else ""))


if __name__ == "__main__":
    main()
