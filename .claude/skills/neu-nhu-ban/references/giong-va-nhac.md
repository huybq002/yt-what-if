# Giọng đọc và nhạc nền

## Giọng: `"tts"` trong project.json
| tts | Dùng khi | Cần |
|---|---|---|
| `kokoro` (mẫu `--en` dùng sẵn) | **video tiếng Anh đăng kiếm tiền, miễn phí** | `pip install kokoro-onnx`; lần đầu tự tải khoảng 350 MB |
| `qwen` | **người kể chuyện tiếng Anh**, diễn cảm, miễn phí | `pip install qwen-tts`; lần đầu tải khoảng 5 GB, cần 8 GB RAM |
| `qwen-viet` | **tiếng Việt diễn cảm** (giận, nghẹn, thì thầm); quyền thương mại chưa rõ | `pip install qwen-tts vieneu faster-whisper`; tự tải khoảng 4,5 GB |
| `vieneu` | **tiếng Việt, miễn phí, mã nguồn mở**, tự nhiên, ít diễn hơn | `pip install vieneu faster-whisper` |
| `edge` | nghe thử, làm nháp | không cần gì |
| `azure`, `elevenlabs` | người dùng muốn trả tiền để có giọng khác | key trong biến môi trường (xem dưới) |

**Mặc định của người dùng: miễn phí và mã nguồn mở.** Đừng đề nghị dịch vụ trả phí trừ khi họ hỏi.

### Kokoro
- Model và bộ giọng Kokoro-82M: giấy phép **Apache 2.0**, trang gốc nói rõ dùng được cho sản phẩm thương mại
  (huggingface.co/hexgrad/Kokoro-82M). Chạy trên máy, không key, không giới hạn số chữ. Bản ONNX: onnx-community, Apache 2.0.
- Giọng nên dùng (hạng do tác giả model chấm): nữ `af_heart` (A), `af_bella` (A-), `bf_emma` (B-, Anh), `af_nicole` (B-, thì
  thầm); nam `am_michael`, `am_puck`, `am_fenrir` (C+), `bm_george`, `bm_fable` (C, Anh). Tránh các giọng hạng D, F.
- Chỉnh được `rate` hoặc `speed`; `pitch` không có tác dụng. Muốn khác nhau thì chọn giọng khác.
- Câu một, hai chữ đứng riêng dễ kém tự nhiên: viết câu thoại từ 3 chữ trở lên khi được, hoặc cho người dùng nghe câu đó.
- Chưa có tiếng Việt: dùng `qwen-viet` hoặc `vieneu`.

### Tiếng Việt diễn cảm: qwen-viet và vieneu
Mỗi người nói chọn nguồn riêng, trộn được trong một video. `nguoi_ke` là người kể:
```json
"tts": "vieneu", "voice": "Alnilam",
"voices": {"nguoi_ke": {"tts": "qwen-viet", "voice": "Alnilam", "kieu": "nói giọng ông già, khàn", "cam": "hóm", "cao": 215, "speed": 1.1},
           "ong": {"voice": "Thiền Tâm Đức", "speed": 1.02},
           "me":  {"voice": "Trúc Ly", "speed": 0.94},
           "ban1":{"voice": "Hải Đăng", "cung": 3}}
```
- `kieu`: chất giọng cố định (chỉ qwen-viet). `cam`: cảm xúc mặc định. `speed`: tốc độ. `cung`: nâng/hạ giọng theo nửa cung (trẻ con +2 đến +3).
  `cao`: độ cao thường ngày của giọng (Hz), để qwen-viet không đọc lần cao lần thấp như hai người.
- **Cảm xúc từng câu:** `shot('...',canh(...),{who:'me',cam:'nghẹn'})`, hoặc gom ở cuối `scenes.js`:
  `camxuc({'nghẹn':'c5_28 c7_05','gọi':'c6_09 c6_10'})`. Có: `vui hóm tò mò căng sợ giận buồn nghẹn ấm khẽ gọi`.
  qwen-viet diễn theo chỉ dẫn; vieneu chỉ đổi tốc độ, độ cao, độ to nên khác biệt nhẹ hơn.
- Chọn cảm xúc theo **điều người nói đang giấu**, không theo dấu câu. Đa số câu kể để mặc định; dành `nghẹn`, `gọi`, `khẽ` cho vài câu đắt.
  Hai câu liền nhau của cùng người mà khác `cam` sẽ được đọc riêng.
- Giọng người dùng đã chọn bằng tai: người kể Alnilam, ông Thiền Tâm Đức, bé gái Trúc Ly. Truyện mới có vai khác thì gửi file nghe thử
  có đọc số từng giọng cho họ chọn, đừng tự khẳng định giọng hay.
- Máy tự nghe lại từng câu (Whisper), đọc tối đa 4-5 lần, giữ lần đúng nhất. Dòng `NGHE LẠI CHƯA KHỚP` là câu cần xem: thường chỉ là
  tiếng tượng thanh ngắn ("Tách."), còn lại thì đổi `hat` (số bất kỳ) của người nói hoặc viết lại câu.
- Không GPU thì chậm: video 10 phút mất khoảng 1,5-2 giờ. Chạy nền hai nửa cùng lúc (cần 12 GB RAM):
  `voice.py <dự_án> --phan 0/2` và `--phan 1/2`, xong chạy lại không có `--phan` để ghép. Đứt giữa chừng thì chạy lại, câu đã đọc còn giữ.
  Câu bị báo `NGHE LẠI CHƯA KHỚP` hoặc nghe chưa ưng: `voice.py <dự_án> --lai c1_05 c2_30` đọc lại riêng các câu đó bằng lần đọc mới.
- **Bản quyền.** VieNeu v3 Turbo: Apache 2.0, tác giả ghi tự luyện từ đầu. Qwen3-TTS gốc: Apache 2.0 nhưng **không có tiếng Việt**; bản tiếng
  Việt ở đây do cộng đồng luyện (ShiniChien, ghi Apache 2.0 và "distillation"), tên giọng trùng tên giọng Gemini của Google nên nguồn dữ
  liệu chưa rõ. Nói điều này với người dùng trước khi họ đăng kiếm tiền; muốn chắc hơn thì đổi người kể sang vieneu.

### Tiếng Anh: qwen (Qwen3-TTS, Apache 2.0)
Người dùng yêu cầu ngày 26/12/2026: **mọi giọng của kênh tiếng Anh dùng Qwen3-TTS**, không dùng kokoro nữa. Người kể dùng giọng có sẵn; nhân vật dùng giọng riêng (mục dưới). `nguoi_ke` là người kể:

```json
"tts":"qwen","voice":"Ryan",
"voices":{"nguoi_ke":{"tts":"qwen","voice":"Ryan","rate":"+8%",
  "style":"Dry, deadpan storyteller of a comedy cartoon. Quick pace, understated, amused."}, 
  "me":{"tts":"qwen","voice":"rieng","mau":"../giong/me.wav","mau_loi":"What? No. No, no, no."}}
```

- Giọng gốc tiếng Anh: `Ryan`, `Aiden`. `style` là chỉ dẫn cách kể, viết bằng tiếng Anh. Giữ một `style` cho cả phim để giọng đều.
  Riêng câu quyết định của truyện thì thay bằng chỉ dẫn của câu đó: `shot('...',...,{who:'max',cam:'Soft, a small brave smile.'})`.
- Chậm: khoảng 5 giây máy cho mỗi giây tiếng trên máy 4 nhân không có GPU. Chạy nền, câu đã đọc không đọc lại.
- Model sinh ngẫu nhiên nên đôi khi đọc sai lời. Máy tự dò từng chữ (wav2vec2, Apache 2.0) và đọc lại tối đa bốn lần. Muốn bản
  đọc khác của một giọng: thêm `"seed":8`.
- Thư viện nặng (torch); nếu xung đột thì cài vào venv riêng và chạy `voice.py` bằng python của venv đó.

### Giọng riêng cho từng nhân vật (Qwen3-TTS, Apache 2.0)
1. Tả giọng trong một tệp json rồi chạy `python scripts/thiet_ke_giong.py vai.json <thư mục>`: mỗi vai ra hai bản. Tả bằng tiếng Anh: giới, tuổi, giọng vùng,
   chất tiếng, tính cách, tốc độ. `loi` là hai ba câu thoại thật của vai đó, có cả câu bình thường lẫn câu cảm xúc.
2. Đổi sang mp3, gửi người dùng nghe chọn. Bạn không nghe được nên đừng tự khen giọng nào hay.
3. Chép bản được chọn vào thư mục `giong/` của series, khai `mau` (đường dẫn tính từ dự án) và `mau_loi` (đúng từng chữ trong tệp). Mọi tập dùng
   chung tệp này nên giọng nhân vật không đổi. Không dùng giọng người thật làm mẫu.
- Máy tự xử lý hai lỗi đã gặp: câu trùng với câu trong mẫu bị câm (cắt thẳng từ mẫu), câu một hai chữ như "No." bị câm (đọc kèm câu đệm rồi cắt).
- Hai model cùng mở cần khoảng 8 GB RAM. Đừng chạy hai `voice.py` hoặc `voice.py` cùng lúc với vẽ hình trên máy 16 GB.

### Edge
**Đường không chính thức**: không tìm thấy văn bản nào của Microsoft cho phép dùng cho video kiếm tiền. `qa.py` cảnh báo khi
video còn dùng edge.

### Azure, ElevenLabs
`AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` (và `pip install azure-cognitiveservices-speech`), hoặc `ELEVENLABS_API_KEY`.
Gói miễn phí có thể không kèm quyền thương mại; nhờ người dùng đọc điều khoản.

- Azure dùng **cùng tên giọng** với edge: làm nháp bằng edge, chốt xong chỉ đổi `"tts":"azure"` và chạy lại `voice.py`.
  Độ dài câu có thể lệch chút ít nên chạy tiếp `make_clips.js --changed`. Thêm được `"style":"sad"` cho giọng có hỗ trợ.
- ElevenLabs: `voice` là voice_id (mở trang Voices, chọn giọng, copy ID). `rate` tự đổi thành `speed` (0,7-1,2);
  `pitch` không có tác dụng. Thêm được `stability` (thấp = diễn cảm hơn), `similarity`, `style_strength`, `model`.
- **Key chỉ để trong biến môi trường.** Không ghi vào `project.json`, không dán vào chat, không commit.
- `python scripts/voice.py <dự_án> --thu` thử từng giọng trong vài giây. Giọng hỏng thì báo tên và gợi ý giọng thay.
  `voice.py` cũng tự thử trước khi đọc cả bài, và chỉ đọc lại câu đã đổi.

## Nhạc: chọn cảm xúc
```js
chapter('a','The watch',{nhac:'tò mò'});                          // cả chương
shot('You hugged her once.',canh(...),{nhac:'căng'});             // đổi từ cảnh này tới hết chương
```
**vui** (khoe tài, đi chơi) · **tò mò** (mở truyện, phát hiện, manh mối) · **căng** (nguy hiểm, bị lộ) · **buồn** (mất mát) ·
**ấm** (gia đình, kết) · **im** (lặng hẳn, để dành cho cú lật).

- Đổi cảm xúc theo chuyện, mỗi đoạn nên dài từ 15 giây; đổi liên tục nghe vụn. Video 10 phút thường 6-10 lần đổi.
- Trước cú lật lớn, dùng `im` cho 1-2 cảnh rồi mới vào `buồn` hoặc `ấm`.
- Chương không ghi `nhac` thì máy đoán theo vị trí và `qa.py` nhắc.
- `"music":"auto"`: giai điệu viết riêng (`nhac_that.py`), chơi bằng nhạc cụ thu mẫu FluidR3 (giấy phép MIT), nên không vướng bản quyền. Mọi cảm xúc hát lại
  cùng một câu chủ đề để phim có chung một "giọng nhạc". Cần `apt-get install fluidsynth fluid-soundfont-gm`; thiếu thì máy dùng tiếng tổng hợp, nghe giả hơn hẳn. Có nhạc thật được cấp phép thì thay từng cảm xúc, phần thiếu vẫn tự tổng hợp:
  `"music":{"vui":"nhac/fun.mp3","căng":"nhac/tense.mp3"}`. `"music":"nhac.mp3"` là một bản cho cả video, `null` là không nhạc.
- Nhạc tự hạ khi có lời. Bạn không nghe được: nhờ người dùng nghe trước khi nói nhạc đã ổn.
