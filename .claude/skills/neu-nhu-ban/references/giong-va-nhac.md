# Giọng đọc và nhạc nền

## Giọng: `"tts"` trong project.json
| tts | Dùng khi | Cần |
|---|---|---|
| `edge` (mặc định) | nghe thử, làm nháp | không cần gì |
| `azure` | video đăng kiếm tiền | `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `pip install azure-cognitiveservices-speech` |
| `elevenlabs` | video đăng kiếm tiền, giọng diễn cảm hơn | `ELEVENLABS_API_KEY` |

**Edge là đường không chính thức**: Microsoft không có văn bản nào cho phép dùng cho video kiếm tiền. `qa.py` cảnh báo khi
video còn dùng edge. Trước khi đăng, đổi sang azure hoặc elevenlabs **bản trả phí** (gói miễn phí có thể không kèm quyền
thương mại; nhờ người dùng đọc điều khoản của gói họ mua).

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
- `"music":"auto"` là nhạc tự tổng hợp, không vướng bản quyền, viết mới theo độ dài nên không lặp vòng ngắn. Chất tiếng đơn
  giản. Có nhạc thật được cấp phép thì thay từng cảm xúc, phần thiếu vẫn tự tổng hợp:
  `"music":{"vui":"nhac/fun.mp3","căng":"nhac/tense.mp3"}`. `"music":"nhac.mp3"` là một bản cho cả video, `null` là không nhạc.
- Nhạc tự hạ khi có lời. Bạn không nghe được: nhờ người dùng nghe trước khi nói nhạc đã ổn.
