# Đạo diễn: viết cảnh bằng `canh()`

**Mọi video mới đều viết cảnh bằng `canh()`.** Bạn chỉ chọn ở đâu, cỡ nào, ai, mặt và tay gì. Engine tự lo chỗ đứng,
góc máy, độ nghiêng, xóa phông, tiền cảnh, ánh sáng, bóng, không khí và cử động nối. Đừng tự đặt máy quay bằng
`stage()` trừ khi `canh()` thật sự không làm được cảnh đó (tối đa vài cảnh một video).

```js
shot('Ai lấy bánh của mẹ?', canh('bếp','cận',{me_oi:['doubt/hip','@2:angry/point']}), {who:'me_oi', hold:.3});
//    lời                        nơi    cỡ     ai: [nhịp 1, nhịp 2 (đổi lúc đọc chữ thứ 2)]   ai nói
```

## Chọn
- **Nơi:** phòng ngủ · bếp · phòng khách · lớp học · sân trường · phố · công viên · cửa hàng · phòng kho (gạch, kệ thùng, chuông đồng). Thêm ` đêm` vào sau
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
  `{them:(v,t,d)=>{...}}` vẽ thêm hiệu ứng bằng `g` trên khung 1920×1080;
  `v.nguoi` cho biết từng người ở đâu trên khung (`[{id,dau:[x,y,điểm mỗi mét],chan:[x,y,..]}]`) để hiệu ứng bám theo, không đè mặt. Người đi vào khung: `{bo:{nhip:[...],vao:1}}`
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

## Âm thanh
- `fx` nhận nhiều tiếng, mỗi tiếng đặt đúng chữ đang đọc hoặc đúng giây: `fx:'huyt1@4+huyt2@5+huyt3@6'` (chữ thứ 4, 5, 6),
  `fx:'cop@0.1s+let@0.45s*0.6'` (`*` là độ to). `huyt1@sau0.2` là 0,2 giây sau khi đọc hết câu
  (để tiếng không đè lời; hình dùng `sau(.2)`, và cho `hold` đủ dài để tiếng kêu hết). Số chữ phải khớp với `moc()` của hình, để tiếng và hình bật cùng lúc.
- Tiếng có sẵn: `pop whoosh ding boom`, `huyt1`-`huyt4` (huýt sáo, nốt 4 khép câu), `cop` (gót giày), `let` (dép lê),
  `ket` (giày cót két, bản lề), `tach` (công tắc, đèn pin), `sam` (sấm xa),
  `chuong1`-`chuong5` (chuông đồng, 1 khẽ đến 5 rất to), `chuongto` (chuông trường, ngân 4 giây).
- `amb:'mua'` hoặc `amb:'mua*0.5'`: nền mưa cho shot đó; các shot mưa liền nhau tự nối thành một dải, vào ra mềm.
- Chọn nhạc theo cảm xúc bằng `nhac:'vui'`, `nhac:'im'` (xem giong-va-nhac.md). `mu:0` tắt nhạc nền ở shot đó, `mu:.4` nhạc nhỏ. Tắt nhạc trước đoạn đau nhất hoặc lúc cần nghe tiếng động, cho nhạc về khi
  chuyện nhẹ lại. Mỗi video nên có ít nhất một đoạn như vậy.
- Đồ vật hay âm thanh là linh hồn của truyện (tiếng huýt, tiếng bước chân) thì phải nghe thấy thật, không thay bằng `ding`.

## Dàn anime (`"nhan_vat":"anime"`)
Khai báo vai phụ như thường (`hair`, `hairStyle`, `glasses`, `stache`, `cap`), máy tự vẽ thành người anime. Không tự vẽ đầu trong scenes.js.
- `hairStyle` thành kiểu tóc: bowl mái dài · spiky dựng · curly xoăn · part rẽ ngôi · long dài sau lưng · pony đuôi ngựa · bun búi · bob ngắn ngang cằm · bald hói · cap đội mũ.
- Thêm khi cần: `skin` (người một nhà cùng màu da), `mat2` màu mắt, `gia:1` nếp nhăn cho người già, `nu:1` mi dài (long, pony, bun tự có), `phu` `'tai nghe'` · `'kẹp'` · `'băng'`.
- Lọn tóc xanh ngọc (`lon2`) chỉ dành cho nhân vật chính.
- Quần áo máy tự may theo `top`, chỉ khai `top`, `coat` (màu áo), `tie` (màu phụ), không tự vẽ áo trong scenes.js: shirt len cổ tim có sơ mi và cà vạt · vest khoác len cài cúc · plaid sơ mi kẻ · dots chấm bi · stripe kẻ ngang · apron tạp dề có dây đeo · bomber khoác bóng chày (`tayAo` màu tay, `chu` chữ ngực) · phao áo phao. Giày có màu sẵn, muốn khác thì khai `shoe`.
- Sửa quần áo thì sửa `animeThan`, `animeAo`, `animeTay`, `animeCo` trong puppet.js. Soát phóng to vai, nách, cổ tay ở các tay `hold`, `cross`, `chin`, `head`, `up`, `hip`: thân áo không được lòi ra ngoài tay áo, không có nét kẻ ở khuỷu và cổ tay.

## Nhân vật không được lẫn nhau
Hai người trong cùng một truyện phải khác nhau ít nhất hai thứ nhìn thấy ở cỡ 320 px: kiểu tóc, màu kính, ria, màu áo.
Kiểm bằng cảnh cận cạnh nhau. Trùng thì đổi bằng `vai('thay',{hairStyle:'part',...})` ở đầu scenes.js.
Ảnh bìa ban đêm: dùng bối cảnh riêng có `puppet:{}` để người sáng rõ trên nền tối; chữ có dấu (Ố, Ậ, Ă) phải cách mép trên
ít nhất 60 px.
