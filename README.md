# yt-what-if

Skill `neu-nhu-ban` cho Claude Code: dựng video kể chuyện giả định "Nếu như bạn..." bằng hoạt hình vẽ bằng code
(1920×1080, một người kể chuyện, phụ đề, hiệu ứng âm thanh, nhạc nền), không cần công cụ tạo ảnh.

## Dùng với Claude Code

Mở Claude Code trong thư mục repo này, skill tự được nhận. Ví dụ:

> Làm video "Nếu mỗi ngày bạn được quay lại năm phút thì sao?", tiếng Việt, khoảng 10 phút.

> Make an English video "What If You Could Rewind 60 Seconds?", about 10 minutes.

Muốn dùng ở mọi dự án: chép `.claude/skills/neu-nhu-ban` vào `~/.claude/skills/`.

## Cài đặt

Cần Python 3, Node.js, ffmpeg và Playwright.

```bash
pip install -r requirements.txt
```

```bash
npm install playwright && npx playwright install chromium
```

## Chạy tay

```bash
K=.claude/skills/neu-nhu-ban/scripts
```

```bash
python3 $K/new_project.py du-an/thu                      # tạo dự án từ truyện mẫu 50 giây
python3 $K/voice.py du-an/thu                            # giọng đọc (cần mạng)
node    $K/make_clips.js du-an/thu                       # vẽ từng cảnh
python3 $K/render.py du-an/thu                           # ra du-an/thu/out/video.mp4
python3 $K/qa.py du-an/thu                               # kiểm tra tự động
```

## Video tiếng Anh

```bash
python3 $K/new_project.py du-an/rewind --en
```

Mẫu có sẵn biển hiệu tiếng Anh, nhân vật 16 tuổi và bộ giọng Mỹ. Cách viết: `references/tieng-anh.md` trong skill.

## Giọng đọc để đăng kiếm tiền

Video tiếng Anh (`--en`) dùng sẵn **Kokoro**: miễn phí, mã nguồn mở (Apache 2.0), chạy trên máy, không cần key. Lần đầu máy tự
tải khoảng 350 MB:

```bash
pip install kokoro-onnx
```

Người kể trong mẫu tiếng Anh có thể dùng **Qwen3-TTS** (Apache 2.0, diễn cảm hơn nhưng nặng, lần đầu tải khoảng 5 GB):

```bash
pip install qwen-tts
```

Tiếng Việt đọc diễn cảm (giận, nghẹn, thì thầm, gọi to) bằng **qwen-viet** và **VieNeu**, chạy trên máy, không cần key:

```bash
pip install qwen-tts vieneu faster-whisper librosa
```

VieNeu ghi giấy phép Apache 2.0. Bản Qwen tiếng Việt do cộng đồng luyện, quyền dùng để kiếm tiền chưa rõ, xem
`.claude/skills/neu-nhu-ban/references/giong-va-nhac.md`.

Giọng `edge` là đường không chính thức, chỉ nên nghe thử. Azure và ElevenLabs vẫn có sẵn nếu sau này
muốn trả phí, xem `references/giong-va-nhac.md`.

Thử từng giọng trước khi đọc cả bài:

```bash
python3 $K/voice.py du-an/thu --thu
```

Nhạc nền chọn theo cảm xúc từng chương, xem `references/giong-va-nhac.md`.

## Video dài đầu tiên

`du-an/neu-nhu-chieu-cao/`: "Nếu mỗi sáng bạn được chọn chiều cao của mình?" (10 phút 26 giây, 203 cảnh).
Lời và hình nằm trong `scenes.js`. Dựng lại:

```bash
P=du-an/neu-nhu-chieu-cao
```

```bash
node    $K/make_clips.js $P --sync
python3 $K/voice.py $P
node    $K/make_clips.js $P --changed
node    $K/make_clips.js $P --thumb
python3 $K/render.py $P
```

Tiêu đề, mô tả và mốc chương để đăng nằm trong `dang-video.md`. File video không lưu trong repo.
