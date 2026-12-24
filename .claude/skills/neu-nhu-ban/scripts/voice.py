#!/usr/bin/env python3
"""Đọc từng scene bằng Edge TTS, gán mốc giờ cho từng shot -> build/voice.wav, build/timing.json."""
import asyncio, hashlib, json, os, subprocess, sys, time

import certifi
if os.environ.get("SSL_CERT_FILE"):          # máy chạy sau proxy có CA riêng
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts

from common import load, shots

GAP = 0.25  # nghỉ giữa hai scene (giây)


def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", str(path)]))


async def speak(text, voice, rate, pitch, mp3):
    words = []
    com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary",
                               proxy=os.environ.get("HTTPS_PROXY"))
    stream = com.stream()
    with open(mp3, "wb") as f:
        while True:
            try:   # mạng chậm thì cứ chờ; im lặng quá 60 giây mới coi là treo
                m = await asyncio.wait_for(stream.__anext__(), 60)
            except StopAsyncIteration:
                break
            if m["type"] == "audio":
                f.write(m["data"])
            elif m["type"] == "WordBoundary":
                words.append((m["text"], m["offset"] / 1e7, (m["offset"] + m["duration"]) / 1e7))
    return words


def units(p):
    """Không khai báo "voices": mỗi chương đọc một lần. Có "voices": tách theo người nói."""
    if not p.get("voices"):
        return p["scenes"]
    out = []
    for scene in p["scenes"]:
        for s in scene["shots"]:
            who = s.get("who")
            if who and who not in p["voices"]:
                sys.exit(f"LỖI: {s['id']}: chưa khai báo giọng '{who}' trong \"voices\"")
            last = out[-1] if out and out[-1]["scene"] == scene["id"] else None
            if not last or last["who"] != who or last["shots"][-1].get("hold"):
                last = {"id": f"{scene['id']}_{s['id']}", "scene": scene["id"], "who": who, "shots": []}
                out.append(last)
            last["shots"].append(s)
    return out


def main(project_dir):
    d, p = load(project_dir)
    build = d / "build"
    build.mkdir(exist_ok=True)
    timing, wavs, t0 = [], [], 0.0
    for scene in units(p):
        text, spans = "", []
        for s in scene["shots"]:
            start = len(text)
            text += s["text"].strip() + " "
            spans.append((start, len(text)))
        mp3 = build / f"{scene['id']}.mp3"
        cache = build / f"{scene['id']}.words.json"   # lời không đổi thì không đọc lại
        voice = {"voice": p["voice"], "rate": p.get("rate", "+0%"), "pitch": "+0Hz",
                 **p.get("voices", {}).get(scene.get("who") or "", {})}
        pitch = "" if voice["pitch"] == "+0Hz" else f"|{voice['pitch']}"
        key = hashlib.sha1(f"{voice['voice']}|{voice['rate']}|{text}{pitch}".encode()).hexdigest()
        saved = json.loads(cache.read_text(encoding="utf-8")) if cache.exists() and mp3.exists() else {}
        if saved.get("key") == key:
            words = saved["words"]
        else:
            cache.unlink(missing_ok=True)   # đứt giữa chừng thì mp3 dở, không được dùng lại
            for attempt in range(6):
                try:
                    words = asyncio.run(speak(text, voice["voice"], voice["rate"], voice["pitch"], mp3))
                    break
                except Exception as e:
                    if attempt == 5:
                        raise
                    print(f"Thử lại giọng đọc ({type(e).__name__})", file=sys.stderr)
                    time.sleep(2 * attempt)
            cache.write_text(json.dumps({"key": key, "words": words}, ensure_ascii=False), encoding="utf-8")
        wav = build / f"{scene['id']}.wav"
        length = duration(mp3) + GAP
        if "who" in scene:   # đối thoại: cắt khoảng lặng cuối câu, chờ thêm "hold" giây nếu cần nhịp
            length = words[-1][2] + 0.16 + scene["shots"][-1].get("hold", 0)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(mp3), "-af", "apad", "-t", f"{length:.3f}",
                        "-ar", "48000", "-ac", "1", str(wav)], check=True)
        length = duration(wav)
        wavs.append(wav)
        placed, cursor = [[] for _ in spans], 0
        for w, a, b in words:
            i = text.lower().find(w.lower(), cursor)
            if i >= 0:
                cursor = i + len(w)
            else:
                i = cursor
            k = next((n for n, (x, y) in enumerate(spans) if x <= i < y), len(spans) - 1)
            placed[k].append([w, round(t0 + a, 3), round(t0 + b, 3)])
        empty = [s["id"] for s, ws in zip(scene["shots"], placed) if not ws]
        if empty:
            sys.exit(f"LỖI: không gán được mốc giờ cho shot {empty}; viết số thành chữ rồi chạy lại.")
        starts = [t0] + [ws[0][1] for ws in placed[1:]]
        ends = starts[1:] + [t0 + length]
        for s, a, b, ws in zip(scene["shots"], starts, ends, placed):
            timing.append({"id": s["id"], "start": round(a, 3), "end": round(b, 3), "words": ws})
        t0 += length
    lst = build / "voices.txt"
    lst.write_text("".join(f"file '{w.name}'\n" for w in wavs))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
                    "-c", "copy", str(build / "voice.wav")], check=True)
    (build / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"XONG: {len(shots(p))} shot, {t0/60:.1f} phút, trung bình {t0/len(timing):.1f} giây/shot")


if __name__ == "__main__":
    main(sys.argv[1])
