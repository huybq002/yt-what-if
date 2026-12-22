# Ảnh AI (chỉ khi người dùng muốn thay cách vẽ bằng code) và thumbnail

## Bảng nhân vật (làm trước mọi thứ)
Thiết kế nhân vật chính RIÊNG: một đặc điểm đầu dễ nhận, một món đồ màu chủ đạo, mặt ít nét để biểu cảm mạnh.
Ví dụ: cậu đầu giọt nước, áo mưa vàng. Tạo một ảnh bảng mẫu (chính diện, nghiêng, 6 biểu cảm), đính kèm vào mọi
lần tạo ảnh. Mô tả chữ của nhân vật trong `characters` phải lặp nguyên văn ở mọi prompt (prompts.py tự ghép).

## Phong cách (đưa vào `style`)
"2D cartoon anime style, thick dark outlines, glossy cel shading, very saturated colors, bright daylight, 16:9,
expressive faces, detailed background, no text, no watermark"
Không để AI vẽ chữ; chữ do render.py thêm.

## Màu
Một màu cho nhân vật chính (không xuất hiện nhiều ở nền), nền trời xanh và ấm vàng cam, đỏ/xanh lá cho đối lập.
Cảnh buồn hạ sáng và lạnh đi, cao trào tương phản mạnh.

## Đa dạng khung hình
Xoay vòng: toàn cảnh · trung cảnh · cận mặt · cận đồ vật · qua vai · từ trên · từ dưới. Ảnh phải cho thấy hành
động, không phải nhân vật đứng nhìn. Chừa trống phía dưới khoảng 18% cho phụ đề.

## Chuyển động (`motion`)
zoom_in (nhấn cảm xúc) · zoom_out (mở bối cảnh) · pan_left / pan_right (đi theo) · punch (cú sốc) ·
shake (va đập). `sfx`: pop, whoosh, ding, boom. `label`: chữ to 1-4 từ, dùng cho con số hoặc nhãn.

## Thumbnail
1280×720. Một nhân vật biểu cảm phóng đại + một vật thể vô lý, to. Chữ tối đa 4 từ, trắng/vàng viền dày.
Mũi tên hoặc so sánh hai vế khi cần. Thu nhỏ còn 160×90 vẫn phải hiểu. Làm 3 bản để thử.

Với cách vẽ bằng code: viết `SCENES.thumb={draw(t,d){...}}` trong `scenes.js`, chữ vẽ bằng `text()`, rồi
`node scripts/make_clips.js <dự_án> --thumb` để ra `out/thumbnail.jpg` 1280×720.
