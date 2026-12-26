"""Bảy nguồn giọng đọc, cùng một cách gọi: doc(nguồn, lời, giọng, file_mp3) -> [(chữ, giây đầu, giây cuối)].

  kokoro      miễn phí, mã nguồn mở (Apache 2.0), chạy ngay trên máy, không key: dùng được cho video kiếm tiền.
              Tiếng Anh. Lần đầu tải model khoảng 350 MB về ~/.cache/neu-nhu-ban.
  qwen        tiếng Anh, miễn phí, mã nguồn mở (Apache 2.0), chạy trên máy, không key. Diễn cảm, nhận chỉ dẫn cách kể ("style").
              Chậm (khoảng 5 giây máy cho 1 giây tiếng) và nặng: lần đầu tải khoảng 5 GB, cần 8 GB RAM trống.
  qwen-viet   tiếng Việt, miễn phí, chạy trên máy, DIỄN CẢM theo "cam" của từng cảnh. Quyền thương mại chưa rõ (xem giong-va-nhac.md).
  vieneu      tiếng Việt, miễn phí, mã nguồn mở (Apache 2.0), chạy trên máy, đọc tự nhiên. Hai nguồn tiếng Việt nằm ở tts_viet.py.
  edge        miễn phí, không cần key, KHÔNG chính thức: chỉ để nghe thử, đừng dùng cho video kiếm tiền.
  azure       cùng tên giọng với edge, gói trả phí (S0). Biến môi trường AZURE_SPEECH_KEY, AZURE_SPEECH_REGION.
  elevenlabs  "voice" là voice_id. Biến môi trường ELEVENLABS_API_KEY.
Key chỉ nằm trong biến môi trường, không ghi vào project.json."""
import asyncio, base64, difflib, hashlib, json, os, re, ssl, subprocess, threading, urllib.error, urllib.request
from pathlib import Path
from urllib.parse import quote, urlsplit
from xml.sax.saxutils import escape, quoteattr

import certifi
if os.environ.get("SSL_CERT_FILE"):          # máy chạy sau proxy có CA riêng
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]

NGUON = ("kokoro", "qwen", "qwen-viet", "vieneu", "edge", "azure", "elevenlabs")
TREN_MAY = ("qwen-viet", "vieneu")      # tự kiểm từng câu, không cần gọi thử trước
# giọng thay thế cùng tiếng, cùng giới khi một giọng hỏng 
THAY = [["Ryan", "Aiden"], ["am_michael", "am_puck", "am_fenrir", "bm_george", "bm_fable"],
        ["af_heart", "af_bella", "bf_emma", "af_nicole", "af_sarah", "af_kore"],
        ["en-US-GuyNeural", "en-US-BrianNeural", "en-US-AndrewNeural", "en-US-ChristopherNeural", "en-US-EricNeural"],
        ["en-US-AvaNeural", "en-US-JennyNeural", "en-US-EmmaNeural", "en-US-AriaNeural", "en-US-MichelleNeural"],
        ["en-US-AnaNeural"],
        ["en-GB-RyanNeural", "en-GB-ThomasNeural"], ["en-GB-SoniaNeural", "en-GB-LibbyNeural"],
        ["vi-VN-NamMinhNeural"], ["vi-VN-HoaiMyNeural"],
        ["fr-FR-HenriNeural"], ["fr-FR-DeniseNeural", "fr-FR-EloiseNeural"]]


class LoiCauHinh(Exception):
    """Thiếu key, sai key, sai tên giọng: thử lại cũng vô ích."""


def goi_y(giong):
    """Các giọng khác cùng nhóm với giọng bị hỏng."""
    return next(([v for v in nhom if v != giong] for nhom in THAY if giong in nhom), [])


def kiem_tra_key(nguon):
    if nguon not in NGUON:
        raise LoiCauHinh(f"\"tts\" phải là một trong {NGUON}, đang là {nguon!r}")
    can = {"azure": ("AZURE_SPEECH_KEY", "AZURE_SPEECH_REGION"), "elevenlabs": ("ELEVENLABS_API_KEY",)}.get(nguon, ())
    thieu = [k for k in can if not os.environ.get(k)]
    if thieu:
        raise LoiCauHinh(f"tts \"{nguon}\" cần biến môi trường {', '.join(thieu)}. Đừng ghi key vào project.json.")
    if nguon == "kokoro":
        try:
            import kokoro_onnx  # noqa: F401
        except ImportError:
            raise LoiCauHinh("thiếu thư viện: pip install kokoro-onnx")
    if nguon == "qwen":
        try:
            import qwen_tts  # noqa: F401
        except ImportError:
            raise LoiCauHinh("thiếu thư viện: pip install qwen-tts")
    if nguon in TREN_MAY:
        from importlib.util import find_spec
        thieu = [t for m, t in (({"qwen-viet": "qwen_tts", "vieneu": "vieneu"}[nguon], {"qwen-viet": "qwen-tts", "vieneu": "vieneu"}[nguon]),
                                ("faster_whisper", "faster-whisper"), ("sea_g2p", "sea-g2p")) if not find_spec(m)]
        if thieu:
            raise LoiCauHinh(f"thiếu thư viện: pip install {' '.join(thieu)}")
    if nguon == "azure":
        try:
            import azure.cognitiveservices.speech  # noqa: F401
        except ImportError:
            raise LoiCauHinh("thiếu thư viện: pip install azure-cognitiveservices-speech")


def doc(nguon, loi, giong, mp3):
    if nguon in TREN_MAY:
        import tts_viet
        return tts_viet.doc(nguon, loi, giong, mp3)
    return {"kokoro": _kokoro, "qwen": _qwen, "edge": _edge, "azure": _azure, "elevenlabs": _elevenlabs}[nguon](loi, giong, mp3)


# ---------- kokoro ----------
MAY = Path.home() / ".cache" / "neu-nhu-ban" / "kokoro"
TEP = {"model.onnx": ("https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/"
                      "dd4401a9add81ac692d20e240d22ec9dda82cc29/onnx/model.onnx",
                      "651ea8291843a92276a4a003581a215cb07d15e47dde6fcfb1b768f9a1682054"),
       "voices.bin": ("https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
                      "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d")}
_khoa, _may = threading.Lock(), None


def _tai(ten):
    """Tải một lần, đúng mã băm mới dùng."""
    dich, (url, ma) = MAY / ten, TEP[ten]
    if dich.exists():
        return str(dich)
    MAY.mkdir(parents=True, exist_ok=True)
    print(f"Tải {ten} của Kokoro (chỉ lần đầu)...", flush=True)
    tam, bam = dich.with_suffix(f".{os.getpid()}.tam"), hashlib.sha256()
    try:
        with urllib.request.urlopen(url, timeout=60, context=ssl.create_default_context(cafile=certifi.where())) as r, \
                open(tam, "wb") as f:
            while khoi := r.read(1 << 20):
                f.write(khoi)
                bam.update(khoi)
        if bam.hexdigest() != ma:
            raise RuntimeError(f"{ten} tải về sai mã băm")
        tam.replace(dich)
    finally:
        tam.unlink(missing_ok=True)
    return str(dich)


def _engine():
    global _may
    if not _may:
        from kokoro_onnx import Kokoro
        _may = Kokoro(_tai("model.onnx"), _tai("voices.bin"))
        _may.has_timings = True   # bản model này trả mốc thời gian ở đầu ra thứ hai, tên là "durations"
    return _may


def moc_chu(loi, am_tung_chu, am):
    """Ghép chữ với âm vị đã đọc. Khi đọc liền, hai chữ có thể dính nhau ("of the") nên phải so chuỗi, không đếm dấu cách.
    am: [(âm vị, đầu, cuối)] của cả câu."""
    tach = [(k, c) for k, a in enumerate(am_tung_chu) for c in a if c.isalpha()]
    noi = [x for x in am if x[0].isalpha()]
    moc = {}
    for i, j, n in difflib.SequenceMatcher(None, [c for _, c in tach], [x[0] for x in noi], autojunk=False).get_matching_blocks():
        for h in range(n):
            k, (_, a, b) = tach[i + h][0], noi[j + h]
            moc[k] = (min(moc[k][0], a), max(moc[k][1], b)) if k in moc else (a, b)
    out, truoc = [], noi[0][1]
    for k, chu in enumerate(loi):
        a, b = moc.get(k, (truoc, truoc))      # chữ không khớp âm nào: nằm ngay sau chữ trước
        a = max(a, truoc)
        out.append((chu, a, max(a, b)))
        truoc = out[-1][2]
    out[-1] = (out[-1][0], out[-1][1], max(out[-1][2], noi[-1][2]))
    return out


def _ghi(x, sr, mp3, nhanh=1.0):
    import numpy as np
    x = x * min(.09 / max(1e-4, float(np.sqrt((x[abs(x) > .01] ** 2).mean()))), .95 / float(abs(x).max()))   # các giọng to bằng nhau
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    *(["-af", f"atempo={nhanh:.3f}"] if nhanh != 1 else []), "-b:a", "128k", str(mp3)],
                   input=x.astype("<f4").tobytes(), check=True)


def _kokoro(loi, giong, mp3):
    import numpy as np
    ten = giong["voice"]
    with _khoa:                                # model đã tự dùng hết nhân CPU
        k = _engine()
        if ten not in k.voices:
            raise LoiCauHinh("kokoro không có giọng này; giọng Anh có tên dạng am_michael, af_heart")
        ngon = "en-gb" if ten[0] == "b" else "en-us"
        if ten[0] not in "ab":
            raise LoiCauHinh("mới hỗ trợ giọng tiếng Anh của kokoro (tên bắt đầu bằng a hoặc b)")
        chu = re.findall(r"\w+(?:['’]\w+)*", loi)
        speed = float(giong.get("speed") or 1 + float(giong["rate"].rstrip("%")) / 100)
        x, sr, am = k.create_timed(loi.strip(), ten, min(1.6, max(.6, speed)), ngon)
        am_chu = [k.tokenizer.phonemize(c, ngon) for c in chu]
    _ghi(x, sr, mp3)
    return moc_chu(chu, am_chu, [(t.phoneme, t.start, t.end) for t in am])


# ---------- qwen ----------
QWEN = ("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", "0c0e3051f131929182e2c023b9537f8b1c68adfe")
DO_CHU = ("facebook/wav2vec2-base-960h", "22aad52d435eb6dbaf354bdad9b0da84ce7d6156")   # Apache 2.0, chỉ để dò mốc từng chữ
_qw = None


def _qwen_may():
    global _qw
    if not _qw:
        import torch
        from huggingface_hub import snapshot_download
        from qwen_tts import Qwen3TTSModel
        from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
        kho = MAY.parent
        if not (kho / "qwen" / "config.json").exists():
            print("Tải Qwen3-TTS (khoảng 5 GB, chỉ lần đầu)...", flush=True)
        a = snapshot_download(QWEN[0], revision=QWEN[1], local_dir=kho / "qwen")
        b = snapshot_download(DO_CHU[0], revision=DO_CHU[1], local_dir=kho / "do-chu", ignore_patterns=["*.h5", "*.bin", "*.msgpack"])
        gpu = torch.cuda.is_available()
        _qw = (Qwen3TTSModel.from_pretrained(a, device_map="cuda:0" if gpu else "cpu", dtype=torch.bfloat16),
               Wav2Vec2Processor.from_pretrained(b), Wav2Vec2ForCTC.from_pretrained(b).eval())
    return _qw


QWEN_NHAI = ("Qwen/Qwen3-TTS-12Hz-1.7B-Base", "fd4b254389122332181a7c3db7f27e918eec64e3")   # Apache 2.0: nói bằng giọng trong tệp mẫu
QWEN_TK = ("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", "5ecdb67327fd37bb2e042aab12ff7391903235d3")   # Apache 2.0: dựng giọng từ lời tả (thiet_ke_giong.py)
_nhai, _mau = None, {}


def may_qwen(kho, ten):
    """Tải (lần đầu) và mở một model Qwen3-TTS."""
    import torch
    from huggingface_hub import snapshot_download
    from qwen_tts import Qwen3TTSModel
    a = snapshot_download(kho[0], revision=kho[1], local_dir=MAY.parent / ten)
    return Qwen3TTSModel.from_pretrained(a, device_map="cuda:0" if torch.cuda.is_available() else "cpu", dtype=torch.bfloat16)


def _doc_theo_mau(loi, giong, toi_da):
    """Giọng riêng của nhân vật: "mau" là tệp tiếng mẫu, "mau_loi" là lời trong tệp đó."""
    global _nhai
    tep = Path(giong.get("_goc", "."), giong["mau"]).resolve()
    if not tep.exists():
        raise LoiCauHinh(f"không thấy tệp giọng mẫu {tep}")
    if not _nhai:
        _nhai = may_qwen(QWEN_NHAI, "qwen-nhai")
    if tep not in _mau:
        _mau[tep] = _nhai.create_voice_clone_prompt(ref_audio=str(tep), ref_text=giong["mau_loi"])
    return _nhai.generate_voice_clone(text=loi.strip(), language="English", voice_clone_prompt=_mau[tep], max_new_tokens=toi_da)


def _co_san(loi, giong, proc, may):
    """Câu đã nằm sẵn trong tệp mẫu: cắt ra dùng luôn. (Bắt model đọc lại đúng câu của mẫu thì nó tưởng đã đọc xong, trả về im lặng.)"""
    import soundfile as sf
    tu = lambda t: re.findall(r"\w+(?:['’]\w+)*", t.lower())
    cau, can = [tu(c) for c in re.split(r"(?<=[.!?])\s+", giong["mau_loi"].strip())], tu(loi)
    for i in range(len(cau)):
        for j in range(i + 1, len(cau) + 1):
            if sum(cau[i:j], []) == can:
                x, sr = sf.read(Path(giong.get("_goc", "."), giong["mau"]), dtype="float32")
                a = sum(map(len, cau[:i]))
                moc = _do_moc(x, sr, re.findall(r"\w+(?:['’]\w+)*", giong["mau_loi"]), proc, may)[0]
                def lang(p, q, sau):      # chỗ im nhất giữa hai câu, để không cắt vào đầu hay đuôi chữ
                    h = sr // 100
                    e = [float((x[k:k + h] ** 2).mean()) for k in range(int(p * sr), max(int(p * sr) + 1, int(q * sr)), h)]
                    im = [v <= min(e) * 4 + 1e-6 for v in e] + [False]
                    doan, k0 = [], None                 # các quãng im liền nhau, lấy quãng dài nhất
                    for k, v in enumerate(im):
                        if v and k0 is None:
                            k0 = k
                        if not v and k0 is not None:
                            doan.append((k - k0, k0, k))
                            k0 = None
                    _, k0, k1 = max(doan)
                    return p + (k1 - 1 if sau else k0) / 100
                z = a + len(can)
                dau = lang(moc[a - 1][2], moc[a][1], True) if a else 0
                cuoi = lang(moc[z - 1][2] + .05, moc[z][1], False) + .03 if z < len(moc) else len(x) / sr
                if not a:
                    dau = max(0, next(k for k, v in enumerate(abs(x)) if v > .004) / sr - .03)
                y = x[int(dau * sr):int(cuoi * sr)].copy()
                h, nen = int(.02 * sr), float((y ** 2).mean()) ** .5
                if max(float((q ** 2).mean()) ** .5 for q in ([y[:h]] if a else []) + ([y[-h:]] if z < len(moc) else [])) > .15 * nen if a or z < len(moc) else False:
                    return None        # hai câu dính liền, cắt sẽ nghe cụt: để model đọc
                y[-int(.03 * sr):] *= __import__("numpy").linspace(1, 0, int(.03 * sr))
                return y, sr, [(c, p - dau, q - dau) for c, p, q in moc[a:a + len(can)]]


def can_chu(logp, ma, trong=0):
    """Căn chuỗi ký tự 'ma' vào bảng log xác suất [khung, ký tự] (CTC Viterbi). Trả về khung đầu, khung cuối và điểm từng ký tự."""
    import numpy as np
    T, S = len(logp), [trong] + [x for m in ma for x in (m, trong)]
    n, S = len(S), np.array(S)
    d, lui = np.full(n, -1e9), np.zeros((T, n), np.int8)
    d[0], d[1] = logp[0, S[0]], logp[0, S[1]]
    nhay = np.array([i >= 2 and S[i] != trong and S[i] != S[i - 2] for i in range(n)])
    for t in range(1, T):
        c = np.stack([d, np.r_[-1e9, d[:-1]], np.where(nhay, np.r_[-1e9, -1e9, d[:-2]], -1e9)])
        lui[t] = c.argmax(0)
        d = c.max(0) + logp[t, S]
    i, duong = (n - 1 if d[-1] >= d[-2] else n - 2), []
    for t in range(T - 1, -1, -1):
        duong.append((t, i))
        i -= int(lui[t, i])
    out = [[None, None, []] for _ in ma]
    for t, i in reversed(duong):
        if i % 2:
            o = out[i // 2]
            o[0] = t if o[0] is None else o[0]
            o[1] = t + 1
            o[2].append(float(logp[t, S[i]]))
    return out


def _do_moc(x, sr, chu, proc, may):
    """Mốc từng chữ trong tiếng đã đọc, kèm điểm khớp (gần 0 là khớp, dưới -2 là đọc sai lời)."""
    import numpy as np, torch, torchaudio
    y = torchaudio.functional.resample(torch.tensor(x, dtype=torch.float32), sr, 16000)
    y = (y - y.mean()) / (y.std() + 1e-6)
    with torch.no_grad():
        logp = torch.log_softmax(may(y[None]).logits[0], -1).numpy()
    v = proc.tokenizer.get_vocab()
    ma, thuoc = [], []
    for k, c in enumerate(chu):
        if k:
            ma.append(v["|"]); thuoc.append(-1)
        for q in c.upper().replace("’", "'"):
            if q in v:
                ma.append(v[q]); thuoc.append(k)
    if 2 * len(ma) > 2 * len(logp):
        raise RuntimeError("tiếng đọc quá ngắn so với lời")
    o, giay = can_chu(logp, ma, v["<pad>"]), len(x) / sr / len(logp)
    moc, diem = [], []
    for k, c in enumerate(chu):
        q = [z for z, m in zip(o, thuoc) if m == k and z[0] is not None]
        if not q:
            raise LoiCauHinh(f"không dò được chữ {c!r}; viết số thành chữ")
        moc.append((c, max(0, q[0][0] * giay - .03), q[-1][1] * giay + .04))
        diem += [np.mean(z[2]) for z in q]
    return moc, float(np.mean(diem))


DEM = " And that is all I have to say."


def _qwen(loi, giong, mp3):
    import numpy as np, torch
    chu = re.findall(r"\w+(?:['’]\w+)*", loi)
    nhanh = float(giong.get("speed") or 1 + float(giong["rate"].rstrip("%")) / 100)
    with _khoa:
        tts, proc, may = _qwen_may()
        if not giong.get("mau") and giong["voice"].lower() not in [s.lower() for s in tts.get_supported_speakers()]:
            raise LoiCauHinh("qwen không có giọng này; giọng tiếng Anh là Ryan, Aiden")
        tot = None
        san = _co_san(loi, giong, proc, may) if giong.get("mau") else None
        if san:
            tot = (0, *san)
        ngan = len(chu) <= 2 and giong.get("mau")
        for hat in range(0 if san else 7 if ngan else 4):   # model sinh ngẫu nhiên: nghe lại bằng máy, sai lời hoặc ngập ngừng thì đọc lại
            torch.manual_seed(int(giong.get("seed", 7)) + hat)
            dem = DEM if ngan and hat > 1 else ""       # câu một hai chữ hay bị câm hoặc kéo dài: đọc kèm một câu đệm rồi cắt bỏ
            x, sr = _doc_theo_mau(loi + dem, giong, 60 + 12 * (len(chu) + 9 * bool(dem))) if giong.get("mau") else tts.generate_custom_voice(text=loi.strip(), language="English", speaker=giong["voice"], instruct=giong.get("style", ""),
                                              max_new_tokens=60 + 12 * len(chu))
            x = np.asarray(x[0], np.float32)
            to = np.flatnonzero(abs(x) > .01)
            if not len(to):
                continue
            x = x[max(0, to[0] - sr // 20):to[-1] + sr // 5]
            try:
                moc, diem = _do_moc(x, sr, chu + dem.replace(".", "").split(), proc, may)
                if dem:
                    cat = (moc[len(chu) - 1][2] + moc[len(chu)][1]) / 2
                    if moc[len(chu)][1] - moc[len(chu) - 1][2] < .08:   # dính liền, cắt sẽ nghe cụt
                        continue
                    moc, x = moc[:len(chu)], x[:int(min(cat, moc[len(chu) - 1][2] + .3) * sr)].copy()
                    x[-sr // 40:] *= np.linspace(1, 0, sr // 40)
            except RuntimeError:
                continue
            lang = max([b[1] - a[2] for a, b in zip(moc, moc[1:])] + [moc[0][1], len(x) / sr - moc[-1][2]])
            diem -= max(0, lang - 1.0) * 2   # khoảng lặng dài hoặc đọc thêm chữ lạ
            if tot is None or diem > tot[0]:
                tot = (diem, x, sr, moc)
            if diem > -.8:
                break
    if tot is None or tot[0] < -2.5:
        raise RuntimeError("đọc sai lời")
    diem, x, sr, moc = tot
    _ghi(x, sr, mp3, nhanh)
    return [(c, a / nhanh, b / nhanh) for c, a, b in moc]


# ---------- edge ----------
def _edge(loi, giong, mp3):
    import edge_tts

    async def chay():
        words = []
        stream = edge_tts.Communicate(loi, giong["voice"], rate=giong["rate"], pitch=giong["pitch"],
                                      boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY")).stream()
        with open(mp3, "wb") as f:
            while True:
                try:   # mạng chậm thì cứ chờ; im lặng quá 60 giây mới coi là treo
                    m = await asyncio.wait_for(stream.__anext__(), 60)
                except StopAsyncIteration:
                    return words
                if m["type"] == "audio":
                    f.write(m["data"])
                elif m["type"] == "WordBoundary":
                    words.append((m["text"], m["offset"] / 1e7, (m["offset"] + m["duration"]) / 1e7))
    return asyncio.run(chay())


# ---------- azure ----------
def ssml(loi, giong):
    lang = "-".join(giong["voice"].split("-")[:2])
    kieu = giong.get("style")   # vd "cheerful", "sad"; chỉ một số giọng có
    than = f'<prosody rate={quoteattr(giong["rate"])} pitch={quoteattr(giong["pitch"])}>{escape(loi)}</prosody>'
    if kieu:
        than = f"<mstts:express-as style={quoteattr(kieu)}>{than}</mstts:express-as>"
    return ('<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" '
            f'xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="{lang}">'
            f'<voice name={quoteattr(giong["voice"])}>{than}</voice></speak>')


def _azure(loi, giong, mp3):
    import azure.cognitiveservices.speech as sp
    cfg = sp.SpeechConfig(subscription=os.environ["AZURE_SPEECH_KEY"], region=os.environ["AZURE_SPEECH_REGION"])
    cfg.set_speech_synthesis_output_format(sp.SpeechSynthesisOutputFormat.Audio24Khz96KBitRateMonoMp3)
    proxy = urlsplit(os.environ.get("HTTPS_PROXY", ""))
    if proxy.hostname:
        cfg.set_proxy(proxy.hostname, proxy.port or 80, proxy.username, proxy.password)
    synth, words = sp.SpeechSynthesizer(speech_config=cfg, audio_config=None), []

    def moc(e):
        if e.boundary_type == sp.SpeechSynthesisBoundaryType.Word:
            a = e.audio_offset / 1e7
            words.append((e.text, a, a + e.duration.total_seconds()))
    synth.synthesis_word_boundary.connect(moc)
    kq = synth.speak_ssml_async(ssml(loi, giong)).get()
    if kq.reason != sp.ResultReason.SynthesizingAudioCompleted:
        ct = kq.cancellation_details
        cau_hinh = (sp.CancellationErrorCode.AuthenticationFailure, sp.CancellationErrorCode.BadRequest,
                    sp.CancellationErrorCode.Forbidden)
        raise (LoiCauHinh if ct.error_code in cau_hinh else RuntimeError)(f"Azure: {ct.error_details}")
    with open(mp3, "wb") as f:
        f.write(kq.audio_data)
    return words


# ---------- elevenlabs ----------
def toc_do(giong):
    """'speed' nếu có, không thì đổi từ 'rate' ("+12%" -> 1.12). Giới hạn 0,7-1,2."""
    s = giong.get("speed") or 1 + float(giong["rate"].rstrip("%")) / 100
    return round(min(1.2, max(0.7, float(s))), 2)


def gop_chu(ky_tu, dau, cuoi):
    """Mốc từng ký tự -> mốc từng chữ, bỏ dấu câu bao quanh."""
    words = []
    for m in re.finditer(r"\S+", "".join(ky_tu)):
        a, b = m.span()
        while a < b and not ky_tu[a].isalnum():
            a += 1
        while b > a and not ky_tu[b - 1].isalnum():
            b -= 1
        if a < b:
            words.append(("".join(ky_tu[a:b]), dau[a], cuoi[b - 1]))
    return words


def _elevenlabs(loi, giong, mp3):
    than = {"text": loi.strip(), "model_id": giong.get("model", "eleven_multilingual_v2"),
            "voice_settings": {"stability": giong.get("stability", .4), "similarity_boost": giong.get("similarity", .75),
                               "style": giong.get("style_strength", .3), "speed": toc_do(giong)}}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{quote(giong['voice'], safe='')}/with-timestamps?output_format=mp3_44100_128",
        json.dumps(than).encode(), {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120, context=ssl.create_default_context(cafile=certifi.where())) as r:
            kq = json.load(r)
    except urllib.error.HTTPError as e:
        chi_tiet = e.read().decode("utf-8", "replace")[:300]
        # 429 và 5xx là tạm thời; còn lại (key, gói, voice_id) thử lại vô ích
        raise (RuntimeError if e.code == 429 or e.code >= 500 else LoiCauHinh)(f"ElevenLabs {e.code}: {chi_tiet}")
    al = kq["alignment"]
    if not al:
        raise RuntimeError("ElevenLabs không trả mốc thời gian")
    with open(mp3, "wb") as f:
        f.write(base64.b64decode(kq["audio_base64"]))
    return gop_chu(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"])
