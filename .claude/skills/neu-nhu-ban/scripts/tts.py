"""Bốn nguồn giọng đọc, cùng một cách gọi: doc(nguồn, lời, giọng, file_mp3) -> [(chữ, giây đầu, giây cuối)].

  kokoro      miễn phí, mã nguồn mở (Apache 2.0), chạy ngay trên máy, không key: dùng được cho video kiếm tiền.
              Tiếng Anh. Lần đầu tải model khoảng 350 MB về ~/.cache/neu-nhu-ban.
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

NGUON = ("kokoro", "edge", "azure", "elevenlabs")
# giọng thay thế cùng tiếng, cùng giới khi một giọng hỏng 
THAY = [["am_michael", "am_puck", "am_fenrir", "bm_george", "bm_fable"],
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
    can = {"kokoro": (), "edge": (), "azure": ("AZURE_SPEECH_KEY", "AZURE_SPEECH_REGION"), "elevenlabs": ("ELEVENLABS_API_KEY",)}[nguon]
    thieu = [k for k in can if not os.environ.get(k)]
    if thieu:
        raise LoiCauHinh(f"tts \"{nguon}\" cần biến môi trường {', '.join(thieu)}. Đừng ghi key vào project.json.")
    if nguon == "kokoro":
        try:
            import kokoro_onnx  # noqa: F401
        except ImportError:
            raise LoiCauHinh("thiếu thư viện: pip install kokoro-onnx")
    if nguon == "azure":
        try:
            import azure.cognitiveservices.speech  # noqa: F401
        except ImportError:
            raise LoiCauHinh("thiếu thư viện: pip install azure-cognitiveservices-speech")


def doc(nguon, loi, giong, mp3):
    return {"kokoro": _kokoro, "edge": _edge, "azure": _azure, "elevenlabs": _elevenlabs}[nguon](loi, giong, mp3)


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
    x = x * min(.09 / max(1e-4, float(np.sqrt((x[abs(x) > .01] ** 2).mean()))), .95 / float(abs(x).max()))   # các giọng to bằng nhau
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "128k", str(mp3)],
                   input=x.astype("<f4").tobytes(), check=True)
    return moc_chu(chu, am_chu, [(t.phoneme, t.start, t.end) for t in am])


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
