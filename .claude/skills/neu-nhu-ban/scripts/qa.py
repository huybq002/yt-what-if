#!/usr/bin/env python3
"""Kiểm tra nhịp, chuyển động, ảnh, âm lượng; xuất out/contact.jpg."""
import json, math, re, shutil, subprocess, sys

from common import load, shots

d, p = load(sys.argv[1])
timing = json.loads((d / "build" / "timing.json").read_text(encoding="utf-8"))
video = d / "out" / "video.mp4"
errors, warns = [], []
lens = [t["end"] - t["start"] for t in timing]
PHIM = p.get("kieu") == "phim"
TB, MAX = (3.2, 8) if PHIM else (2.8, 4.5) if p.get("look") == "stage" else (5.5, 8)   # cùng ngưỡng với make_clips.js
if sum(lens) / len(lens) > TB:
    errors.append(f"shot trung bình {sum(lens)/len(lens):.1f}s > {TB}s: tách câu thành nhiều shot")
for t, n in zip(timing, lens):
    if n > MAX:
        errors.append(f"{t['id']} dài {n:.1f}s > {MAX}s")
    elif t["start"] < 30 and n > 3.5 and not PHIM:
        warns.append(f"{t['id']} trong 30s đầu dài {n:.1f}s > 3,5s")
motions = [s.get("motion", "zoom_in") for s in shots(p)]
for i in range(2, len(motions)):
    if motions[i] != "dung" and motions[i] == motions[i - 1] == motions[i - 2]:
        errors.append(f"{timing[i]['id']}: ba shot liền cùng motion {motions[i]}")
info = json.loads((d / "out" / "render.json").read_text())
if info["placeholder"]:
    errors.append(f"{len(info['placeholder'])} shot còn dùng ảnh giả")
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(video), "-vn", "-af", "ebur128", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
if abs(lufs + 14) > 2:
    errors.append(f"âm lượng {lufs} LUFS, cần khoảng -14")
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                     "-of", "csv=p=0", str(video)]))
if abs(dur - timing[-1]["end"]) > 0.5:
    errors.append(f"hình/tiếng lệch: video {dur:.1f}s, lời {timing[-1]['end']:.1f}s")
nguon = d / "build" / "tts.json"
nguon = json.loads(nguon.read_text())["tts"] if nguon.exists() else "edge"
if "qwen-viet" in nguon:
    warns.append("giọng qwen-viet là bản cộng đồng, quyền thương mại chưa rõ: nói với người dùng trước khi đăng kiếm tiền")
if "edge" in nguon:
    warns.append('giọng đọc từ edge (không chính thức): chỉ để nghe thử, chưa nên đăng kiếm tiền. '
                 'Tiếng Anh thì đổi "tts" sang kokoro (miễn phí, mã nguồn mở)')
if p.get("music") == "auto" or isinstance(p.get("music"), dict):
    thieu = [c["id"] for c in p["scenes"] if not c.get("nhac")]
    if p.get("look") == "stage" and thieu:
        warns.append(f"chương {', '.join(thieu)} chưa chọn nhạc ({{nhac:'...'}}), đang đoán theo vị trí trong truyện")
if p.get("lang") == "en":
    viet = [s["id"] for s in shots(p) if re.search("[ăâđêôơưĂÂĐÊÔƠƯ\u1ea0-\u1ef9]", s["text"] + s.get("label", ""))]
    if viet:
        errors.append(f"video tiếng Anh mà lời còn tiếng Việt: {', '.join(viet[:8])}")
    nho = [s["id"] for s in shots(p) if re.search(
        r"\b(you|you're|i|i'm|me)\b[^.?!]{0,20}\b(five|six|seven|eight|nine|ten|eleven|twelve)( years? old|-year-old)|"
        r"\b(kindergarten|preschool|(first|second|third|fourth|fifth)[- ]grade(r)?|elementary school)\b", s["text"], re.I)]
    if nho:
        warns.append(f"{', '.join(nho[:8])}: nhân vật nghe như dưới 13 tuổi, dễ bị coi là nội dung cho trẻ em; xem references/tieng-anh.md")
tall = p.get("format") == "short"
if tall and not 20 <= dur <= 30:
    errors.append(f"short dài {dur:.1f}s, cần 20-30s")
# contact sheet: đúng một khung cho mỗi shot (ở 70% thời lượng), 18 shot một trang
tmp = d / "build" / "contact"
shutil.rmtree(tmp, ignore_errors=True)
tmp.mkdir(parents=True)
for i, t in enumerate(timing):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t['start'] + (t['end'] - t['start']) * 0.7:.3f}",
                    "-i", str(video), "-frames:v", "1", "-vf", "scale=270:480" if tall else "scale=480:270", str(tmp / f"{i:04d}.jpg")], check=True)
for old in (d / "out").glob("contact*.jpg"):
    old.unlink()
for page in range(math.ceil(len(timing) / 18)):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-start_number", str(page * 18), "-i", str(tmp / "%04d.jpg"),
                    "-vf", "tile=6x3" if tall else "tile=3x6", "-frames:v", "1", "-update", "1",
                    str(d / "out" / f"contact_{page + 1}.jpg")], check=True)
for w in warns:
    print("CẢNH BÁO:", w)
for e in errors:
    print("LỖI:", e)
print(f"{dur:.1f}s · {len(timing)} shot · TB {sum(lens)/len(lens):.1f}s · {lufs} LUFS · "
      f"{len(errors)} lỗi, {len(warns)} cảnh báo · xem {d/'out'}/contact_*.jpg")
sys.exit(1 if errors else 0)
