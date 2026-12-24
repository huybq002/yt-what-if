"""Ba nguồn giọng đọc, cùng một cách gọi: doc(nguồn, lời, giọng, file_mp3) -> [(chữ, giây đầu, giây cuối)].

  edge        miễn phí, không cần key, KHÔNG chính thức: chỉ để nghe thử, đừng dùng cho video kiếm tiền.
  azure       cùng tên giọng với edge, gói trả phí (S0). Biến môi trường AZURE_SPEECH_KEY, AZURE_SPEECH_REGION.
  elevenlabs  "voice" là voice_id. Biến môi trường ELEVENLABS_API_KEY.
Key chỉ nằm trong biến môi trường, không ghi vào project.json."""
import asyncio, base64, json, os, re, ssl, urllib.error, urllib.request
from urllib.parse import quote, urlsplit
from xml.sax.saxutils import escape, quoteattr

import certifi
if os.environ.get("SSL_CERT_FILE"):          # máy chạy sau proxy có CA riêng
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]

NGUON = ("edge", "azure", "elevenlabs")
# giọng thay thế cùng tiếng, cùng giới khi một giọng hỏng (dùng cho edge và azure)
THAY = [["en-US-GuyNeural", "en-US-BrianNeural", "en-US-AndrewNeural", "en-US-ChristopherNeural", "en-US-EricNeural"],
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
    can = {"edge": (), "azure": ("AZURE_SPEECH_KEY", "AZURE_SPEECH_REGION"), "elevenlabs": ("ELEVENLABS_API_KEY",)}[nguon]
    thieu = [k for k in can if not os.environ.get(k)]
    if thieu:
        raise LoiCauHinh(f"tts \"{nguon}\" cần biến môi trường {', '.join(thieu)}. Đừng ghi key vào project.json.")
    if nguon == "azure":
        try:
            import azure.cognitiveservices.speech  # noqa: F401
        except ImportError:
            raise LoiCauHinh("thiếu thư viện: pip install azure-cognitiveservices-speech")


def doc(nguon, loi, giong, mp3):
    return {"edge": _edge, "azure": _azure, "elevenlabs": _elevenlabs}[nguon](loi, giong, mp3)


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
