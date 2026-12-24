# Đạo diễn: viết cảnh bằng `canh()`

**Mọi video mới đều viết cảnh bằng `canh()`.** Bạn chỉ chọn ở đâu, cỡ nào, ai, mặt và tay gì. Engine tự lo chỗ đứng,
góc máy, độ nghiêng, xóa phông, tiền cảnh, ánh sáng, bóng, không khí và cử động nối. Đừng tự đặt máy quay bằng
`stage()` trừ khi `canh()` thật sự không làm được cảnh đó (tối đa vài cảnh một video).

```js
shot('Ai lấy bánh của mẹ?', canh('bếp','cận',{me_oi:['doubt/hip','@2:angry/point']}), {who:'me_oi', hold:.3});
//    lời                        nơi    cỡ     ai: [nhịp 1, nhịp 2 (đổi lúc đọc chữ thứ 2)]   ai nói
```

## Chọn
- **Nơi:** phòng ngủ · bếp · phòng khách · lớp học · sân trường · phố · công viên · cửa hàng. Thêm ` đêm` vào sau
  tên nào cũng được ('phố đêm').
- **Cỡ:** `cận` (mặt) · `trung` (ngực trở lên) · `hai` (từ 2 người) · `nhóm` (3-4 người) · `toàn` (cả người, đổi nơi) ·
  `qua vai` (người nghe trước, người nói sau) · `vật` (một đồ vật, cần `{vat:'thư',chu:'chữ trên đồ'}`).
- **Người:** me (nhân vật chính) · me_oi · bo · ong · ba · thay · co · ban1 · ban2 · ban3 · be · chu · cong_an.
  Người riêng của truyện: `vai('bac_tam',{coat:'#c0562f',hair:'#d9d3e6',hairStyle:'cap',cap:'#3f78d8',top:'vest',h:2,tall:60})`
  đặt đầu `scenes.js`. Tóc: bowl bun spiky long bald part curly cap pony. Áo: shirt apron stripe plaid dots vest.
  Thêm được `glasses`, `stache`, `tie` (màu).
- **Nhịp** `'mặt/tay'`, hoặc `'mặt/tay trái+tay phải/hướng'` (hướng -1..1):
  - mặt: idle (tỉnh bơ, mặc định) open smug shock angry det sad cry happy smile doubt sleep touched
  - tay: down hip up hold wave point shrug chin desk head cross tai (điện thoại áp tai, "down+tai") om (ôm người đứng bên trái, "om+hold")
  - `'@4:shock/up'` đổi đúng lúc đọc chữ thứ 4. Đặt vào chữ gây cười.
- **Cầm đồ:** `{me:{nhip:['open/hold'],item:'điện thoại'}}`. Đồ: điện thoại, thư, tờ giấy, sách, cốc, đèn pin,
  chìa khóa, bánh, quà, hộp, ô, đồng hồ. Đồ khác: `ITEM['mây']=()=>{...}` vẽ quanh gốc (0,0), cao khoảng 100, viền `ink(8)`.
- **Tùy chọn cuối:** `{ban:1}` ngồi sau bàn ăn · `{dung:{board:'2 + 2 = ?'}}` chữ bảng lớp ·
  `{tien:false}` bỏ vật mờ ở góc · `{goc:1}` đứng chỗ khác trong phòng (0,1,2) ·
  `{them:(v,t,d)=>{...}}` vẽ thêm hiệu ứng bằng `g` trên khung 1920×1080. Người đi vào khung: `{bo:{nhip:[...],vao:1}}`
  (1 từ phải, -1 từ trái).

## Đồ vật xuyên truyện và hiệu ứng khớp chữ
Viết một hàm vẽ rồi gọi qua `them` ở mọi cảnh có nó. `moc(4)` là giây đọc tới chữ thứ 4:

```js
const den=(n,x=1700)=>({them:(v,t,d)=>{const sang=t>=moc(n),k=sang?1+.3*Math.exp(-6*(t-moc(n))):1;
  if(sang){g.save();g.globalCompositeOperation='screen';const q=g.createRadialGradient(x,220,20,x,220,900);q.addColorStop(0,'rgba(255,215,90,.8)');q.addColorStop(1,'rgba(255,200,60,0)');g.fillStyle=q;g.fillRect(0,0,1920,1080);g.restore()}
  g.save();g.translate(x,220);g.scale(k,k);g.beginPath();g.arc(0,0,60,0,TAU);g.fillStyle=sang?'#ffe45c':'#c9d6ee';g.fill();ink(10);g.restore()}});
shot('Con ngoan lắm.',canh('bếp','cận',{me:['smile/hip','@2:shock/up']},den(2)),{who:'me',hold:.4});
```

- Đồ quan trọng phải **to** (cao từ 180 điểm) và cách mép khung ít nhất 200 điểm vì máy quay còn phóng vào.
- Luôn `g.beginPath()` trước khi vẽ và `ink()` **sau** khi tô. `ink()` gọi trước sẽ tô viền hình cũ.
- `--changed` thấy lời gọi `shot()` đổi, nhưng không thấy hàm dùng chung như `den` đổi: khi đó vẽ lại hết hoặc nêu id.

## Số cảnh
Khoảng 33-36 cảnh cho mỗi phút, tính cả `hold`. Video 10 phút: 330-360 cảnh, viết từng chương.
Đừng ở một nơi quá 12 cảnh liền.

## Công thức cho một đoạn 8-10 cảnh
1. `toàn`: đang ở đâu, có ai. 2. `hai`: câu hỏi. 3. `cận`: câu đáp tỉnh bơ, `hold:.3-.6`. 4. `qua vai`: người kia
phản ứng. 5. `trung`: đẩy chuyện đi tiếp. 6. `vật`: manh mối. 7. `cận`: mặt đổi từ idle sang shock. 8. `hai`: chốt.
- Ai nói thì thấy người đó. Quay người nghe chỉ khi mặt họ mới là miếng hài.
- Cảnh trên 1,3 giây: hai hoặc ba nhịp. Mặt khởi đầu là idle hoặc doubt, mặt mạnh (shock, angry, cry) để dành cho nhịp sau.
- Người thứ hai trong khung cũng phải có nhịp riêng, trái với người nói.
- Đoạn cao trào: cảnh ngắn dần, `cận` và `trung` xen nhau. Đoạn lắng: `hold` dài, bản ` đêm`, ít người.

## Soát, bắt buộc
`make_clips.js <dự án> --stills` in `Soát cảnh: ... lỗi`. Có `LỖI` thì sửa, **đừng dùng `--force`**. Sau khi có giọng đọc
chạy `--stills` lần nữa vì khi đó mới soát được độ dài. Rồi mở **từng** trang `out/stills_*.jpg` và hỏi cho mỗi ảnh:
1. Mặt có rõ không, có tay, đồ hay cây che mắt không? 2. Có đầu ai bị cắt không? 3. Nhìn ảnh không nghe lời có đoán
được chuyện gì không? 4. Có giống ảnh ngay trước không? Ảnh nào sai thì sửa cảnh đó rồi chụp lại riêng nó
(`--stills <id>`). Chụp mà không mở xem thì chưa tính là đã soát.
