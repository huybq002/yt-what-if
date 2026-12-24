"""Giọng Việt diễn cảm, chạy trên máy: qwen-viet (diễn theo chỉ dẫn cảm xúc) và vieneu (tự nhiên, ít diễn hơn).
Mỗi câu đọc vài lần, cho Whisper nghe lại rồi giữ lần đúng nhất; mốc từng chữ cũng lấy từ lần nghe lại đó.
Cần: pip install qwen-tts vieneu faster-whisper. Máy không GPU: khoảng 6 giây máy cho 1 giây giọng qwen, vieneu nhanh hơn thật."""
import difflib, json, os, re, subprocess, threading, unicodedata
from pathlib import Path

CHO = Path.home() / ".cache" / "neu-nhu-ban"
QWEN = ("ShiniChien/Qwen3-TTS-12Hz-1.7B-Vietnamese", "59bffd579f797c244a23a99f1e3c69c9893a0ffb", "checkpoint-epoch-4")
# cảm xúc: (chỉ dẫn cho qwen, tốc độ, nửa cung, dB). vieneu không nhận chỉ dẫn nên chỉ dùng ba số sau
CAM = {"vui": ("vui vẻ, hớn hở", 1.05, 1, 1), "hóm": ("trìu mến, hóm hỉnh", 1.02, .4, 0), "tò mò": ("tò mò, ngạc nhiên", 1.02, .8, 0),
       "căng": ("căng thẳng, hồi hộp", 1.05, 0, 0), "sợ": ("hoảng hốt, lo lắng", 1.09, 1.4, 2), "giận": ("giận dữ, ấm ức", 1.06, .8, 2),
       "buồn": ("buồn, chậm rãi, nhỏ nhẹ", .93, -.7, -1.5), "nghẹn": ("nghẹn ngào, sắp khóc", .91, -.3, -2),
       "ấm": ("trìu mến, xúc động, nhẹ nhàng", .96, 0, -.5), "khẽ": ("thì thầm, rất khẽ", .95, -.4, -4), "gọi": ("gọi thật to", 1, 1.8, 3)}
LUONG = os.cpu_count() or 4      # voice.py --phan chia nhân CPU cho từng phần
_khoa, _co = threading.Lock(), {}


def _mot_lan(ten, tao):
    if ten not in _co:
        _co[ten] = tao()
    return _co[ten]


def _tai_qwen():
    import torch
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(LUONG)
    d = CHO / "qwen-vi" / QWEN[2]
    if not (d / "speech_tokenizer" / "model.safetensors").exists():
        from huggingface_hub import snapshot_download
        print("Tải Qwen3-TTS tiếng Việt, khoảng 4,5 GB (chỉ lần đầu)...", flush=True)
        snapshot_download(QWEN[0], revision=QWEN[1], allow_patterns=f"{QWEN[2]}/*", local_dir=CHO / "qwen-vi")
    may = "cuda:0" if torch.cuda.is_available() else "cpu"
    return Qwen3TTSModel.from_pretrained(str(d), device_map=may, dtype=torch.bfloat16, attn_implementation="sdpa")


def _tai_vieneu():
    from vieneu import Vieneu
    return Vieneu()


def _tai_tai():
    from faster_whisper import WhisperModel
    return WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=LUONG)


def _chuan(s):
    """'Bước 13.' -> ['bước', 'mười', 'ba']: máy nghe hay viết số bằng chữ số."""
    from sea_g2p import Normalizer
    return re.findall(r"\w+", _mot_lan("chuan", Normalizer).normalize(s).lower())


def _tron(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower().replace("đ", "d")) if not unicodedata.combining(c))


def khop(loi, nghe, dai):
    """Gán giờ cho từng chữ của lời, theo [(chữ máy nghe, đầu, cuối)]. Chữ nghe sai thì chia đều khoảng trống giữa hai chữ đúng."""
    chu = re.findall(r"\w+(?:-\w+)*", loi)
    a = [(k, _tron(x)) for k, c in enumerate(chu) for x in _chuan(c)]
    b = []
    for w, t0, t1 in nghe:
        n = _chuan(w)
        b += [(_tron(x), t0 + (t1 - t0) * i / len(n), t0 + (t1 - t0) * (i + 1) / len(n)) for i, x in enumerate(n)]
    moc = {}
    for i, j, n in difflib.SequenceMatcher(None, [x for _, x in a], [x[0] for x in b], autojunk=False).get_matching_blocks():
        for h in range(n):
            k, (_, t0, t1) = a[i + h][0], b[j + h]
            moc[k] = (min(moc[k][0], t0), max(moc[k][1], t1)) if k in moc else (t0, t1)
    dau, cuoi = dai
    out, k = [], 0
    while k < len(chu):
        if k in moc:
            t0 = max(moc[k][0], out[-1][2] if out else dau)
            out.append((chu[k], t0, max(t0, moc[k][1])))
            k += 1
            continue
        m = k
        while m < len(chu) and m not in moc:
            m += 1
        t0, t1 = out[-1][2] if out else dau, moc[m][0] if m < len(chu) else cuoi
        t1, tong, truoc = max(t0, t1), sum(len(c) for c in chu[k:m]), 0
        for c in chu[k:m]:
            out.append((c, t0 + (t1 - t0) * truoc / tong, t0 + (t1 - t0) * (truoc + len(c)) / tong))
            truoc += len(c)
        k = m
    out[0] = (out[0][0], dau, out[0][2])
    out[-1] = (out[-1][0], min(out[-1][1], cuoi), cuoi)      # hết tiếng thật mới hết chữ cuối, không cắt đuôi
    return out


def _cat_lang(x, sr, nghi=.34):
    """Bỏ lặng hai đầu, rút khoảng nghỉ dài ở giữa còn `nghi` giây."""
    import numpy as np
    b = int(sr * .01)
    e = np.sqrt((x[:len(x) // b * b].reshape(-1, b) ** 2).mean(1))
    on = np.flatnonzero(e > max(.012 * e.max(), 1e-4) * 1.6)
    if not len(on):
        raise RuntimeError("câu đọc ra toàn im lặng")
    giu = [x[max(0, on[0] * b - b):on[0] * b]]
    for i, k in enumerate(on):
        trong = (k - on[i - 1] - 1) if i else 0
        if trong > 0:
            n = min(trong, int(nghi * 100))
            giu.append(x[(on[i - 1] + 1) * b:(on[i - 1] + 1 + n) * b])
        giu.append(x[k * b:(k + 1) * b])
    return np.concatenate(giu)


def _cao(x, sr):
    import librosa, numpy as np
    y = librosa.resample(x, orig_sr=sr, target_sr=16000)
    f, e = librosa.yin(y, fmin=60, fmax=500, sr=16000), librosa.feature.rms(y=y)[0]
    n = min(len(f), len(e))
    return float(np.median(f[:n][e[:n] > .25 * e.max()]))


def _nghe(x, sr):
    import librosa
    y = librosa.resample(x, orig_sr=sr, target_sr=16000)
    doan, _ = _mot_lan("tai", _tai_tai).transcribe(y, language="vi", word_timestamps=True, condition_on_previous_text=False)
    return [(w.word, float(w.start), float(w.end)) for s in doan for w in s.words]


def _doc_qwen(loi, giong, lan):
    import torch
    from tts import LoiCauHinh
    m, cam = _mot_lan("qwen", _tai_qwen), giong.get("cam", "")
    chi_dan = ", ".join(x for x in (giong.get("kieu"), CAM[cam][0] if cam in CAM else cam) if x) or "trung tính"
    if giong["voice"].lower() not in m.model.get_supported_speakers():
        raise LoiCauHinh(f"qwen-viet không có giọng này; có: {', '.join(m.model.get_supported_speakers())}")
    torch.manual_seed(giong.get("hat", 11) + lan)
    w, sr = m.generate_custom_voice(text=loi.strip(), language="Vietnamese", speaker=giong["voice"], instruct=chi_dan, non_streaming_mode=True,
                                    temperature=.75, subtalker_temperature=.75, max_new_tokens=int(12 * (1.6 + .5 * len(loi.split()))))
    return w[0].astype("float32"), sr


def _doc_vieneu(loi, giong, lan):
    from tts import LoiCauHinh
    m = _mot_lan("vieneu", _tai_vieneu)
    co = [v for _, v in m.list_preset_voices()]
    if giong["voice"] not in co:
        raise LoiCauHinh(f"vieneu không có giọng này; có: {', '.join(co)}")
    return m.infer(loi.strip(), voice=giong["voice"], temperature=.9 if lan < 3 else .7).astype("float32"), 48000


def doc(nguon, loi, giong, mp3):
    import numpy as np
    doc1, lan_max = {"qwen-viet": (_doc_qwen, 4), "vieneu": (_doc_vieneu, 5)}[nguon]
    muon, tot, lai = " ".join(_chuan(loi)), None, giong.get("lai")      # --lai: nhiều lần hơn, đòi khớp hơn
    with _khoa:                            # model tự dùng hết nhân CPU
        for lan in range(lan_max * (2 if lai else 1)):
            x, sr = doc1(loi, giong, lan)
            try:
                x = _cat_lang(x, sr)
            except RuntimeError:
                continue
            nghe = _nghe(x, sr)
            ra = " ".join(_chuan(" ".join(w for w, _, _ in nghe))) if nghe else ""
            diem = difflib.SequenceMatcher(None, muon, ra, autojunk=False).ratio()
            phat = 0
            if giong.get("cao"):           # cùng một người thì đừng lần cao lần thấp
                phat = max(0, abs(12 * np.log2(_cao(x, sr) / giong["cao"])) - 4) * .05
            if not tot or diem - phat > tot[0]:
                tot = (diem - phat, x, sr, nghe, ra, diem)
            if diem - phat >= (.98 if lai else .93 if len(muon) > 9 else .75):
                break
    if not tot:
        raise RuntimeError("đọc mấy lần đều im lặng")
    _, x, sr, nghe, ra, diem = tot
    if diem < .8:
        print(f"NGHE LẠI CHƯA KHỚP {diem:.2f}: {loi.strip()!r} -> máy nghe {ra!r}", flush=True)
    _, nhanh, cung, db = CAM.get(giong.get("cam", ""), ("", 1, 0, 0))
    if nguon == "qwen-viet":                    # qwen đã tự diễn, chỉ chỉnh độ to
        nhanh, cung = 1, 0
    nhanh *= float(giong.get("speed", 1))
    cung += float(giong.get("cung", 0))
    e = np.abs(x)
    x = x * min(.09 / max(1e-4, float(np.sqrt((x[e > .02 * e.max()] ** 2).mean()))) * 10 ** (db / 20), .95 / float(e.max()))
    loc = f"rubberband=tempo={nhanh:.3f}:pitch={2 ** (cung / 12):.4f},alimiter=limit=0.95:level=0"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", loc, "-ar", "48000",
                    "-b:a", "192k", str(mp3)], input=x.astype("<f4").tobytes(), check=True)
    return [(w, a / nhanh, b / nhanh) for w, a, b in khop(loi, nghe, (0.01, len(x) / sr))]
