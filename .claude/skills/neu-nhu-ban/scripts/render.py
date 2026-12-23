#!/usr/bin/env python3
"""Dựng out/video.mp4 từ project.json + build/timing.json + images/ (hoặc clips/)."""
import argparse, json, math, os, random, subprocess, wave
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import SKILL, load, shots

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


def camera(motion, t, dur):
    """Trả về (zoom, lệch x, lệch y) theo tỉ lệ khung; zoom >= 1."""
    u = min(1.0, t / max(dur, 0.1))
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
    caps = [(text_layer(t, min(H // 17, W // 13), "white", W * 0.92), a - tm["start"]) for t, a in chunks(tm["words"])] \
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
            img.paste(cur, ((W - cur.width) // 2, int(H * (0.72 if tall else 0.88)) - cur.height // 2), cur)
        enc.stdin.write(img.tobytes())
    enc.stdin.close()
    if reader:
        reader.stdout.close()
        reader.wait()
    if enc.wait():
        raise RuntimeError(f"ffmpeg lỗi ở shot {shot['id']}")
    return out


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
    t = np.arange(int(sr * 0.35)) / sr  # whoosh
    noise = np.convolve(rnd.standard_normal(len(t)), np.ones(12) / 12, "same")
    return 0.55 * noise * np.sin(np.pi * t / t[-1]) ** 2


def bed_music(path, sr=48000, bpm=96):
    """Nhạc nền tự tổng hợp (không vướng bản quyền): vòng Đô - Son - La thứ - Fa, lặp được."""
    beat = 60 / bpm
    chords = [(261.63, 329.63, 392.00), (196.00, 246.94, 293.66), (220.00, 261.63, 329.63), (174.61, 220.00, 261.63)]
    out = np.zeros(int(sr * beat * 16))

    def note(freq, start, length, vol, decay):
        t = np.arange(int(sr * length)) / sr
        env = np.minimum(1, t / 0.01) * np.exp(-t * decay) * np.minimum(1, (length - t) / 0.05)
        wav = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)
        a = int(start * sr)
        out[a:a + len(t)] += (vol * env * wav)[:len(out) - a]

    for bar, c in enumerate(chords):
        t0 = bar * 4 * beat
        note(c[0] / 2, t0, 2 * beat, 0.22, 1.5)
        note(c[0] / 2, t0 + 2 * beat, 2 * beat, 0.18, 1.5)
        for f in c:
            note(f, t0, 4 * beat, 0.05, 0.4)
        for i in range(8):
            note(c[(0, 1, 2, 1)[i % 4]] * 2, t0 + i * beat / 2, beat / 2, 0.10, 7)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(sr)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())


def mix(d, p, timing):
    build, sr = d / "build", 48000
    with wave.open(str(build / "voice.wav")) as w:
        voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    track = voice.copy()
    by_id = {s["id"]: s for s in shots(p)}
    for tm in timing:
        name = by_id[tm["id"]].get("sfx")
        if name:
            e = effect(name) * 0.6
            a = int(tm["start"] * sr)
            n = min(len(e), len(track) - a)
            track[a:a + n] += e[:n]
    with wave.open(str(build / "dry.wav"), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(sr)
        w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes())
    music = None
    if p.get("music") == "auto":
        music = build / "music.wav"
        bed_music(music)
    elif p.get("music"):
        music = d / p["music"]
    out = build / "mix.wav"
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(build / "dry.wav")]
    if music:   # nhạc tự hạ xuống khi có giọng đọc
        cmd += ["-stream_loop", "-1", "-i", str(music), "-filter_complex",
                "[0]asplit[v][k];[1]volume=0.25[m];[m][k]sidechaincompress=threshold=0.03:ratio=6:release=400[duck];"
                "[v][duck]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11"]
    else:
        cmd += ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11"]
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
        jobs.append((d, s, tm, n, size, a.placeholder, p.get("captions", True),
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
