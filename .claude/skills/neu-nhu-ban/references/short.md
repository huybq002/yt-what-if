# Short kèm mỗi video dài

Mỗi video dài có thêm **một short 20-30 giây** để dẫn người xem sang video dài. Giao cùng lúc, không đợi người
dùng nhắc. Short có **ảnh bìa riêng**: viết `SCENES.thumb` trong `short/scenes.js` rồi chạy `make_clips.js <dự án>/short --thumb`.

## Kịch bản
- Khoảng 65-78 tiếng (giọng +8% đọc chừng 2,8 tiếng mỗi giây), 8-10 shot, shot nào cũng ≤ 3,5 giây.
- Viết mới cho short, không cắt đoạn đầu video dài: câu đầu là móc câu mạnh nhất, nhìn hình là hiểu.
- **Không lộ cú lật hay kết.** Chỉ dựng luật của thế giới, mối xung đột, rồi để ngỏ một câu hỏi.
- Câu cuối bảo người xem bấm sang video bên dưới. Câu hỏi áp chót nên nối được về câu đầu vì short tự lặp.

## Dựng
Thư mục `<dự án>/short/`, `project.json`:

```json
{"title":"...","voice":"vi-VN-NamMinhNeural","rate":"+8%","captions":true,"music":"auto",
 "format":"short","base":"../scenes.js","scenes":[]}
```

`short/scenes.js` mượn nhân vật và đạo cụ của video dài (nhờ `base`), chỉ viết cảnh mới. Tên hàm, tên biến mới
không được trùng với tên trong `scenes.js` của video dài:

```js
chapter('s','Short');   // id khác mọi chương của video dài
shot('Bạn còn đúng một chữ.',(t,d)=>{night(t);me(960,1150,1.2,{t})},{m:'punch',fx:'boom',f:[960,640],z:1.35});
```

Video kiểu TOI: `project.json` của short thêm `"look":"stage"`, `"captions":false` và chép `voices`, `tts`, `lang`, `tuoi`; cảnh viết bằng
`canh()` như video dài, chủ yếu `cận`, `trung`, `qua vai` vì khung đứng hẹp; không cần `f`, `z`.

Kiểu cũ: khung đứng 1080×1920 nhìn vào thế giới vẽ 1920×1080: `f` là điểm giữa khung, `z` là độ phóng. Với `z:1.35`
thấy rộng 800, cao 1420 quanh `f`. Giữ nhân vật, con số, bong bóng trong bề ngang đó. Phụ đề nằm ở 72% chiều
cao (dưới đó bị giao diện YouTube che), nên đừng đặt chữ cần đọc ở khoảng ấy.

Chạy y như video dài: `make_clips.js <dự án>/short --sync`, `voice.py`, `--stills`, `make_clips.js`,
`render.py`, `qa.py` (báo lỗi nếu không nằm trong 20-30 giây).

## Tài liệu đăng: `short/dang-video.md`
Viết khác tài liệu của video dài, không chép lại:
- Tiêu đề ngắn (dưới 60 ký tự), góc khác tiêu đề video dài, có `#Shorts`.
- Mô tả 1-2 câu, không kể lại mô tả dài, không lộ cú lật; 3-5 hashtag.
- Bình luận ghim mời xem video dài.
- Nhắc đặt **Video liên quan** trong YouTube Studio là video dài (đăng video dài trước, short sau). Đây là chỗ
  tạo liên kết bấm được; link dán trong mô tả short không bấm được.
- Không chương. Ảnh bìa khác ảnh bìa video dài.

## Hai lỗi hay gặp trong khung dọc
- Đồ vật là mấu chốt câu chuyện (lon nước, cái khăn...) phải thấy ngay khi lướt qua: khi nhân vật cầm nó, thêm
  `itemCo:2.1`. Cỡ mặc định bị bàn tay và phụ đề che mất.
- Đừng dùng tay `point` ở cỡ `cận`: khung dọc hẹp, bàn tay bị cắt ở mép. Dùng `hip`, `chin` hoặc `hold`.
- Lớp phủ kín màn hình tự vẽ (tối, đỏ, chớp) phải tô rộng `g.fillRect(-900,-1100,3720,3600)`: khung dọc cao hơn 1080, tô vừa khung ngang thì lộ một vệt sáng ở đáy.
