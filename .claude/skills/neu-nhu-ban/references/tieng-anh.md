# Video tiếng Anh cho khán giả quốc tế

Dùng khi người dùng muốn kênh nước ngoài. Tạo dự án: `python scripts/new_project.py <dự_án> --en`.
Luật hình, nhịp, `canh()` giữ nguyên theo `kieu-toi.md` và `dao-dien.md`; tên bối cảnh, cỡ cảnh, nét mặt trong code vẫn
viết như cũ. Chỉ lời đọc, tên chương và chữ trên đồ vật là tiếng Anh.

## project.json
- `"lang":"en"`: biển hiệu trong bối cảnh thành tiếng Anh. Đổi tên riêng cho truyện ở đầu `scenes.js`:
  `bien({truong:'MAPLE HIGH',cuahang:'JOE\'S MART'})`.
- `"tuoi":"teen"`: `me`, `ban1`, `ban2`, `ban3` thành khoảng 16 tuổi (chân dài, gần bằng người lớn).
- `"nhan_vat":"anime"`: nhân vật chính của kênh tiếng Anh, người kiểu anime, tóc xanh đêm có lọn xanh ngọc, áo khoác đỏ chữ "?". Vai phụ có `hair` tự thành anime (xem dao-dien.md, "Dàn anime"). Lời gọi cậu bằng dấu hỏi
  ("You, with the question mark."), không nhắc áo mưa. Vai phụ không mặc áo đỏ để khỏi lẫn.
- Giọng: xem bảng dưới. Mỗi người nói một giọng khác nhau, đừng để hai người trong cùng cảnh trùng giọng.

| Vai | Giọng (kokoro và qwen, miễn phí, đăng kiếm tiền được) |
|---|---|
| Người kể | **qwen, giọng diễn cảm** (người dùng chọn nhóm giọng này sau khi nghe 32 mẫu, thay cho `am_michael`): `Ryan` kể khô |
| me, 16 tuổi | `am_puck` |
| Mẹ, cô giáo | `af_bella`, `bf_emma` |
| Bố, thầy, ông | `bm_george`, `am_fenrir` |
| Bạn gái | `af_heart`, `af_sarah` |

Trừ người kể, các giọng còn lại chọn theo mô tả và hạng chất lượng, chưa ai nghe duyệt: nhờ người dùng nghe rồi mới chốt.
Không giao `Ryan` cho nhân vật khác. Cách khai người kể: mục Qwen trong `giong-va-nhac.md`.

## Lời
- Viết thẳng bằng tiếng Anh, **không dịch từ bản tiếng Việt**. Dùng từ rút gọn (don't, you're), câu 4-10 từ.
- Người kể xưng "you", thì hiện tại: "You press the watch."
- Nhịp khoảng 2,5-3,2 từ mỗi giây trong câu; video 10 phút khoảng 1.300-1.600 từ kể cả chỗ lặng.
- Miếng hài: câu ngắn, từ gây cười đặt cuối câu, rồi `hold:.3-.6`.
- Bối cảnh Mỹ chung chung: high school, locker, dollar, feet/miles. Không nhắc Tết, học sinh giỏi, đồng tiền Việt.
- Câu rất ngắn của kokoro dễ nghe nhầm ("Not fine! The sign!" thành "Not find the sign"): để giọng cậu chính (`am_puck`) ở `+3%`
  và viết đủ câu, từ rõ âm ("You are not fine! Look up!"). Số quan trọng nên nằm trong câu, không đứng một mình.
- Đừng viết "Hm", "Mm", "Shh": máy đọc thành từng chữ cái. Dùng "Huh", "Oh", "Well".
- Số viết thành chữ: "fifty-six", "sixty seconds". Tên riêng dễ đọc: Max, Lily, Mr. Bell.
- Tránh tên thương hiệu, bài hát, nhân vật có bản quyền.

## Tiêu đề
**What If You Could [power]?** · **In This City, [normal thing] Is Illegal** · **Your [family member] Has Been Secretly
[doing X] for [N] Years**. Dưới 60 ký tự, viết hoa chữ đầu, không hứa điều truyện không có.

## Khán giả: tuổi teen và người lớn, không phải trẻ em
YouTube xem xét nhân vật hoạt hình, đề tài và người xem thật để coi một video có phải "made for kids" không
(support.google.com/youtube/answer/9528076). Video cho trẻ em bị hạn chế quảng cáo cá nhân hóa. Ghi "13+" trong mô tả
không đủ; nội dung phải thật sự dành cho người lớn hơn:

- Nhân vật chính từ 16 tuổi. Không có mẫu giáo, tiểu học, đồ chơi, bài hát thiếu nhi, giọng trẻ con dẫn chuyện.
- Xung đột của tuổi teen: danh tiếng, tiền, tình bạn, gia đình, tương lai, lựa chọn đạo đức. Hài khô, tỉnh bơ.
- Vẫn giữ sạch: không máu me, chửi thề, tình dục, để không mất quảng cáo.
- Tiêu đề, thumbnail, tên kênh không dùng "kids", "baby", "for children", "cartoon for kids".
- Khi đăng, người dùng phải tự chọn mục khán giả **đúng với nội dung thật**. Nếu video thật sự nhắm vào trẻ em thì phải
  khai là made for kids; không hướng dẫn cách né.

Kênh tiếng Anh nên tách khỏi kênh tiếng Việt. Tài liệu đăng (tiêu đề, mô tả, chương, bình luận ghim) viết tiếng Anh,
kèm bản dịch tiếng Việt ngắn để người dùng duyệt.

## Phụ đề Anh, Việt, Pháp (bắt buộc, cả video dài và short)
Lời đã chốt và đọc xong thì dịch, viết `<dự_án>/dich/vi.json` và `dich/fr.json`: `{"a_01": "câu dịch", ...}`, đủ mọi shot.
Short có `short/dich/` riêng. Chạy `python scripts/phu_de.py <dự_án>`: thiếu câu là `LỖI`; `CẢNH BÁO` ký tự/giây là
khán giả đọc không kịp, rút gọn câu dịch rồi chạy lại cho đến khi hết (tiếng Pháp dài hơn tiếng Anh, thường phải cắt bớt).
- Dịch ý và nhịp hài, không dịch từng chữ. Câu lặp lại trong phim (câu cài cắm) phải dịch **y hệt nhau** mọi lần.
- Tiếng Việt: người kể gọi "bạn"; mẹ con xưng "mẹ/con"; bạn học "tớ/cậu"; học trò với thầy có "ạ". Tiếng Pháp: "tu", với thầy
  và khách lạ là "vous/monsieur"; khoảng trắng không ngắt trước `? ! :`.
- `dang-video.md` có thêm tiêu đề, mô tả, tên chương bằng tiếng Việt và tiếng Pháp để dán vào mục Phụ đề của YouTube Studio.
