#!/usr/bin/env python3
"""Đọc từng scene, gán mốc giờ cho từng shot -> build/voice.wav, build/timing.json.
Nguồn giọng ở "tts" trong project.json (hoặc riêng từng người trong "voices"): kokoro, qwen (tiếng Anh) | qwen-viet, vieneu (tiếng Việt)
| edge (mặc định, nghe thử) | azure | elevenlabs. Xem tts.py. Người kể: "voices":{"nguoi_ke":{...}}.
  python voice.py <dự án>         đọc (chỉ đọc lại câu đã đổi)
  python voice.py <dự án> --thu   thử từng giọng, báo giọng hỏng và gợi ý giọng thay
  python voice.py <dự án> --phan 0/2   chỉ đọc nửa đầu số câu (chạy 0/2 và 1/2 cùng lúc cho nhanh), xong chạy lại không có --phan
  python voice.py <dự án> --lai c1_05 c2_30   đọc lại các câu nghe chưa ưng bằng lần đọc mới (giọng máy: qwen-viet, vieneu)"""
import hashlib, json, random, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

import tts
from common import load, shots

GAP = 0.25  # nghỉ giữa hai scene (giây)


def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", str(path)]))


def voice_of(p, who):
    return {"voice": p["voice"], "rate": p.get("rate", "+0%"), "pitch": "+0Hz", **p.get("voices", {}).get(who or "nguoi_ke", {})}


def nguon_cua(p, voice):
    """Mỗi giọng có thể ghi "tts" riêng; không ghi thì theo "tts" chung."""
    return voice.get("tts", p.get("tts", "edge"))


def cache_key(nguon, voice, text):
    pitch = "" if voice["pitch"] == "+0Hz" else f"|{voice['pitch']}"
    khac = {k: v for k, v in voice.items() if k not in ("voice", "rate", "pitch", "tts")}
    khac = "" if nguon == "edge" else f"|{nguon}|{json.dumps(khac, sort_keys=True)}"   # edge giữ key cũ, không đọc lại
    return hashlib.sha1(f"{voice['voice']}|{voice['rate']}|{text}{pitch}{khac}".encode()).hexdigest()


def probe(d, p, voices):
    """Thử mỗi giọng một câu ngắn trước khi đọc cả bài. Trả về các giọng hỏng."""
    thu = d / "build" / "thu.mp3"

    def one(item):
        i, v = item
        loi = "Thử giọng đọc một hai ba." if v["voice"].startswith("vi-") else "Testing, one two three."
        for lan in range(3):
            try:
                if tts.doc(nguon_cua(p, v), loi, v, thu.with_name(f"thu{i}.mp3")):
                    return None
                err = "không có mốc chữ"
            except tts.LoiCauHinh as e:
                return v["voice"], str(e)
            except Exception as e:
                err = f"{type(e).__name__}: {str(e)[:90]}"
            time.sleep(1 + lan)
        return v["voice"], err
    with ThreadPoolExecutor(3) as ex:
        bad = [x for x in ex.map(one, enumerate(voices)) if x]
    for f in thu.parent.glob("thu*.mp3"):
        f.unlink()
    return bad


def report(bad, tong):
    if len(bad) == tong and tong > 1 and len({e[:60] for _, e in bad}) == 1:   # hỏng hết cùng một kiểu: không phải do giọng
        return print(f"LỖI: cả {tong} giọng đều không đọc được, do key, gói dịch vụ hoặc mạng: {bad[0][1]}", file=sys.stderr)
    for name, err in bad:
        thay = tts.goi_y(name)
        print(f"LỖI: giọng {name} không đọc được ({err})."
              + (f" Đổi trong project.json sang: {', '.join(thay)}" if thay else " Kiểm tra lại tên giọng."), file=sys.stderr)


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
            cam = s.get("cam")
            if s.get("im"):   # cảnh không lời: chỉ có tiếng động
                out.append({"id": f"{scene['id']}_{s['id']}", "scene": scene["id"], "who": who, "cam": cam, "im": s["im"], "shots": [s]})
                continue
            if not last or last.get("im") or s.get("cho") or last["who"] != who or last["shots"][-1].get("hold") or last["cam"] != cam:
                last = {"id": f"{scene['id']}_{s['id']}", "scene": scene["id"], "who": who, "cam": cam, "shots": []}
                out.append(last)
            last["shots"].append(s)
    return out


def read_one(job):
    nguon, scene_id, text, voice, mp3, cache, key = job
    cache.unlink(missing_ok=True)   # đứt giữa chừng thì mp3 dở, không được dùng lại
    for attempt in range(5):
        try:
            words = tts.doc(nguon, text, voice, mp3)
            break
        except tts.LoiCauHinh:
            raise
        except Exception as e:
            if attempt == 4:
                raise RuntimeError(f"{scene_id}: giọng {voice['voice']} hỏng sau 5 lần ({type(e).__name__})") from e
            print(f"Thử lại giọng đọc {voice['voice']} ({type(e).__name__})", file=sys.stderr)
            time.sleep(2 * attempt)
    cache.write_text(json.dumps({"key": key, "words": words}, ensure_ascii=False), encoding="utf-8")


def main(project_dir, only_probe=False, phan=None, lai=()):
    d, p = load(project_dir)
    build = d / "build"
    build.mkdir(exist_ok=True)
    giongs = [voice_of(p, w) for w in dict.fromkeys([None, *(s.get("who") for s in shots(p))])]
    dung = sorted({nguon_cua(p, v) for v in giongs})
    try:
        for n in dung:
            tts.kiem_tra_key(n)
    except tts.LoiCauHinh as e:
        sys.exit(f"LỖI: {e}")
    items, jobs = [], []
    if la := set(lai) - {s["id"] for s in shots(p)}:
        sys.exit(f"LỖI: --lai không thấy shot {sorted(la)}")
    for scene in units(p):
        if scene.get("im"):
            items.append((scene, "", [], None, None))
            continue
        text, spans = "", []
        for s in scene["shots"]:
            start = len(text)
            text += s["text"].strip() + " "
            spans.append((start, len(text)))
        mp3, cache, voice = build / f"{scene['id']}.mp3", build / f"{scene['id']}.words.json", voice_of(p, scene.get("who"))
        nguon = nguon_cua(p, voice)
        if scene.get("cam") and nguon == "qwen":   # tiếng Anh: chỉ dẫn riêng cho câu này
            voice["style"] = scene["cam"]
        if scene.get("cam") and nguon in tts.TREN_MAY:
            voice["cam"] = scene["cam"]
        key = cache_key(nguon, voice, text)
        items.append((scene, text, spans, mp3, cache))
        if voice.get("mau"):
            voice["_goc"] = str(d)
        saved = json.loads(cache.read_text(encoding="utf-8")) if cache.exists() and mp3.exists() else {}
        if any(s["id"] in lai for s in scene["shots"]):
            voice = {**voice, "hat": random.randrange(10 ** 6), "lai": True}
            saved = {}
        if saved.get("key") != key:   # lời không đổi thì không đọc lại
            jobs.append((nguon, scene["id"], text, voice, mp3, cache, key))
    if only_probe:
        need = [{**v, "_goc": str(d)} for v in giongs]
    else:
        need = [j[3] for j in jobs if j[0] not in tts.TREN_MAY and not j[3].get("mau")]   # giọng theo mẫu: từng câu đã tự nghe lại
    need = list({(v["voice"], v.get("mau")): v for v in need}.values())
    bad = probe(d, p, need) if need else []
    if bad:
        report(bad, len(need))
        sys.exit(1)
    if only_probe:
        return print(f"XONG: {len(need)} giọng ({', '.join(dung)}) đều đọc được")
    if phan:
        jobs = jobs[phan[0]::phan[1]]
    if any(j[0] in tts.TREN_MAY for j in jobs):
        import tts_viet
        tts_viet.LUONG = max(1, tts_viet.LUONG // (phan[1] if phan else 1))
    try:
        with ThreadPoolExecutor(3) as ex:
            list(ex.map(read_one, jobs))
    except (tts.LoiCauHinh, RuntimeError) as e:
        sys.exit(f"LỖI: {e}. Các câu đã đọc được giữ lại; chạy --thu để biết giọng nào hỏng.")
    if phan:
        return print(f"XONG phần {phan[0]}/{phan[1]}: {len(jobs)} câu")
    (build / "tts.json").write_text(json.dumps({"tts": "edge" if "edge" in dung else ", ".join(dung)}))
    timing, wavs, t0 = [], [], 0.0
    for scene, text, spans, mp3, cache in items:
        if scene.get("im"):
            wav, s = build / f"{scene['id']}.wav", scene["shots"][0]
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", f"{scene['im']:.3f}", str(wav)], check=True)
            wavs.append(wav)
            timing.append({"id": s["id"], "start": round(t0, 3), "end": round(t0 + duration(wav), 3), "words": []})
            t0 += duration(wav)
            continue
        cho = scene["shots"][0].get("cho", 0)   # lặng một nhịp trước khi nói
        words = json.loads(cache.read_text(encoding="utf-8"))["words"]
        wav = build / f"{scene['id']}.wav"
        length = duration(mp3) + GAP
        if "who" in scene:   # đối thoại: cắt khoảng lặng cuối câu, chờ thêm "hold" giây nếu cần nhịp
            words = [[w, x + cho, y + cho] for w, x, y in words]
            length = words[-1][2] + 0.16 + scene["shots"][-1].get("hold", 0)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(mp3), "-af", (f"adelay={round(cho * 1000)}:all=1," if cho else "") + "apad", "-t", f"{length:.3f}",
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
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--thu", action="store_true")
    ap.add_argument("--phan", help="vd 0/2")
    ap.add_argument("--lai", nargs="+", default=[], metavar="SHOT")
    a = ap.parse_args()
    main(a.project, a.thu, tuple(map(int, a.phan.split("/"))) if a.phan else None, a.lai)
