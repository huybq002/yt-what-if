---
name: neu-nhu-ban
description: Dựng video kể chuyện hoạt hình vẽ bằng code, kiểu "Nếu như bạn..." / "Et si tu..." - ngôi thứ hai, nền 3D, nhân vật riêng có cử động, đối thoại nhiều giọng, hiệu ứng âm thanh, nhạc nền, ra file MP4 1920x1080 kèm một short dọc 20-30 giây, không cần công cụ tạo ảnh. Dùng skill này khi người dùng muốn làm video kể chuyện giả định, siêu năng lực, "thành phố có luật kỳ lạ", muốn video theo kiểu vẽ của "Đôi giày của ông", muốn làm video kiểu kênh TOI / @toi-histoire, hoặc đưa một ý tưởng / kịch bản và muốn thành video hoạt hình ngang, kể cả khi không nhắc tên skill.
---

# Nếu Như Bạn

Video kể chuyện ngôi thứ hai, ngang 1920×1080. Người xem là nhân vật chính.
**Hình vẽ bằng code** (nền 3D, nhân vật 2D viền đậm): mỗi shot là một hàm JavaScript, nhân vật giống hệt nhau ở mọi
cảnh và cử động được, không tốn tiền tạo ảnh.

Cần: Python 3, `pip install edge-tts kokoro-onnx pillow numpy certifi`, ffmpeg, Node.js và Playwright
(`npm install playwright && npx playwright install chromium`; máy đã có Chromium thì không cài lại, hoặc đặt
`CHROME_PATH`). Giọng Việt diễn cảm thì thêm `pip install qwen-tts vieneu faster-whisper librosa` (xem `references/giong-va-nhac.md`).

**Nội dung phải là của mình.** Kênh tham khảo chỉ dùng để học cấu trúc và nhịp. Đặt nhân vật, tên, cốt truyện,
thumbnail riêng.

**Kiểu mặc định: đọc `references/kieu-toi.md` trước khi viết lời, `references/dao-dien.md` trước khi viết cảnh.** Nền 3D, nhân vật 2D viền tím than, đối thoại
nhiều giọng, nhịp nhanh, không phụ đề. Nhân vật chính chọn bằng `"nhan_vat"` trong `project.json`,
mỗi kênh một người: `"giot"` (mặc định) đầu giọt nước, áo mưa vàng; `"anime"` **kênh tiếng Anh**, người kiểu anime, tóc xanh đêm có lọn xanh ngọc, áo khoác đỏ chữ "?", cả dàn vai phụ tự thành anime. (`"hoi"` là mẫu cũ, giống kênh @MikoIf nên không dùng nữa.)
**Phim dài kỳ tiếng Anh: dựng kiểu phim, đọc `references/phim.md`** (`"kieu":"phim"`): kể bằng hình và diễn, người dẫn tối đa 10%, có cảnh im lặng.
**Video tiếng Anh hoặc kênh quốc tế: đọc thêm `references/tieng-anh.md`.** Kiểu cũ (nền phẳng, một người
kể, có phụ đề) vẫn chạy cho video cũ: `project.json` không có `"look":"stage"`.

## Quy trình
Dừng cho người dùng duyệt sau bước 2, 3 và 6: sửa kịch bản và ảnh tĩnh rẻ hơn dựng lại video.

1. **Hỏi cho đủ:** chủ đề (hoặc để mình đề xuất), ngôn ngữ (mặc định tiếng Việt), độ dài.
2. **Đóng gói trước:** đọc `references/kich-ban.md`. **Soát trùng từng ý tưởng bằng `python scripts/soat_trung.py`** (mục Soát trùng), bỏ ý
   đã có kênh khác làm. Đưa 3 ý tưởng còn lại kèm tiêu đề và mô tả thumbnail.
3. **Kịch bản:** viết theo `references/kich-ban.md`, đưa người dùng duyệt.
4. **Tạo dự án:** `python scripts/new_project.py <dự_án>` chép truyện mẫu 12 cảnh (`project.json` + `scenes.js`);
   thêm `--en` cho video tiếng Anh.
   Viết lời và cảnh chung trong `scenes.js` bằng `chapter()`, `shot()`, `canh()`; khai giọng từng người ở `voices`, cảm xúc từng câu ở `cam`
   trong `project.json`; rồi `node scripts/make_clips.js <dự_án> --sync`.
   Chọn nhạc cho từng chương (`{nhac:'tò mò'}`) theo `references/giong-va-nhac.md`.
5. **Giọng đọc:** `python scripts/voice.py <dự_án>` (thử giọng trước: thêm `--thu`). Ghi mốc giờ từng shot vào `build/timing.json`.
6. **Soát hình:** theo mục Soát của `references/dao-dien.md` (kiểu cũ: `references/ve-bang-code.md`). Chụp thử:
   `node scripts/make_clips.js <dự_án> --stills` → `out/stills_*.jpg`. **Mở xem từng trang** và sửa cho đến khi
   không còn đầu/chân bị cắt, chữ đè mặt, nhân vật bị che.
7. **Xuất clip:** `node scripts/make_clips.js <dự_án>` (vẽ lại riêng vài shot: thêm id vào sau).
8. **Dựng:** `python scripts/render.py <dự_án>` → `out/video.mp4`. `--draft` để xem nhanh ở 540p.
   **Không tạo bản video 720p** (kể cả bản xem thử), rất tốn tài nguyên. Gửi thẳng `out/video.mp4` 1080p.
9. **Kiểm tra:** `python scripts/qa.py <dự_án>`. Sửa hết `LỖI`, mở `out/contact_*.jpg`, và nhờ người dùng nghe
   thử (bạn không nghe được âm thanh, nên đừng khẳng định giọng hay nhạc đã ổn).
   Còn cảnh báo giọng edge thì nói rõ với người dùng: chưa nên đăng kiếm tiền; video tiếng Anh thì đổi sang `kokoro` (miễn phí).
10. **Thumbnail và đăng:** theo `references/hinh-anh.md`. Kèm tiêu đề, mô tả, chương.
    Phụ đề để tải lên YouTube: `python scripts/phu_de.py <dự_án>` → `out/phu-de-<tiếng>.srt`, và in mốc chương
    (chương nào có tên lộ kết thì đổi tên khi chép vào mô tả). **Video tiếng Anh bắt buộc có 3 thứ tiếng Anh, Việt, Pháp**,
    cả video dài lẫn short: cách dịch ở `references/tieng-anh.md`.
11. **Short kéo người xem (bắt buộc với mỗi video dài):** theo `references/short.md`. Giao cùng video dài:
    short dọc 20-30 giây, thumbnail và tài liệu đăng riêng của nó.

Sửa lời hoặc sửa cảnh: chạy lại `--sync` (nếu dùng `shot()`), `voice.py`, rồi `make_clips.js <dự_án> --changed`
và dựng. `voice.py` chỉ đọc lại chương có lời đổi; `--changed` chỉ vẽ cảnh mới, đã sửa hoặc đổi độ dài. Sửa hàm
dùng chung (đạo cụ, `engine.js`) thì vẽ lại tất cả hoặc nêu `<id...>`. render.py từ chối clip lệch giọng đọc.

**Lời và cảnh viết chung.** Trong `scenes.js` dùng `chapter(id, tên)` và
`shot('lời kể', (t,d)=>{...}, {m, fx, lb, f, z, hit})`, rồi `node scripts/make_clips.js <dự_án> --sync` để ghi
`project.json` trước bước 5. Đạo cụ và cảnh lặp lại viết thành hàm.
Đo trên máy 4 nhân: video 50 giây mất khoảng một phút rưỡi cho bước 7-8; video 10 phút mất dưới 10 phút vẽ clip
cộng 5 phút dựng. `voice.py` in `Thử lại giọng đọc` là bình thường, nó tự thử lại. Giọng đọc tùy mạng. Chạy nền cả ba bước.

## project.json
`voice` (vd `vi-VN-NamMinhNeural`, `vi-VN-HoaiMyNeural`, `fr-FR-HenriNeural`), `rate`, `captions`,
`music` (`"auto"` = nhạc tự tổng hợp theo cảm xúc, đường dẫn file = nhạc của người dùng, `null` = không),
`tts` (tiếng Anh: `kokoro`, `qwen`, miễn phí · tiếng Việt: `qwen-viet` diễn cảm, `vieneu` mã nguồn mở · `edge` nghe thử · `azure` · `elevenlabs`), `lang` (`vi` · `en`), `tuoi` (`teen` = nhóm bạn 16 tuổi).
Giọng và nhạc: `references/giong-va-nhac.md`.
Tiếng động đặt đúng chữ, tiếng mưa nền, tắt nhạc: xem mục "Âm thanh" trong `references/dao-dien.md`.

Mỗi shot: `id`, `text`, `image`, `motion` (zoom_in zoom_out pan_left pan_right punch shake), `sfx`
(pop whoosh ding boom, tùy chọn), `label` (1-4 từ bật to, tùy chọn). Số trong lời đọc viết thành chữ.

## Ngưỡng tự kiểm
- Shot trung bình ≤ 2,8 giây, không shot nào quá 4,5 giây (kiểu cũ: 5,5 và 8).
- Không quá hai shot liền cùng `motion`.
- Mỗi shot có ít nhất một thứ chuyển động ngoài máy quay (nhân vật, đạo cụ, hiệu ứng).
- Cứ 3-4 shot đổi cỡ cảnh: toàn, trung, cận mặt, cận đồ vật.
- Âm lượng khoảng -14 LUFS.

## Giới hạn, nói thật với người dùng
Nhân vật là hình 2D, ít chi tiết hơn tranh AI bóng bẩy của các kênh lớn. Điểm mạnh là đồng nhất, có cử động, miễn phí.
Không hứa lượt xem hay "đẹp hơn kênh đối thủ". Video 15 phút cần khoảng 250-300 hàm cảnh, nên làm theo từng
phần (mỗi phần 2-3 phút, xem stills rồi mới làm tiếp) và dùng lại hàm cảnh bằng tham số.

Nếu người dùng muốn dùng ảnh AI thay cho vẽ: `python scripts/prompts.py <dự_án>`, lưu ảnh vào `images/<id>.png`,
xem `references/hinh-anh.md`, rồi chạy từ bước 8 (xóa `scenes.js`).
