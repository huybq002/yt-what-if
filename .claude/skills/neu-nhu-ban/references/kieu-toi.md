# Kiểu kênh TOI (mặc định cho video mới)

Phân tích từ "Et Si Tu Pouvais Parler aux Animaux ?" (20:17, 4,8 triệu lượt xem lúc xem) và 36 khung hình của 12 video.
Học cách làm; **truyện, nhân vật phụ, tên, thumbnail phải là của mình**. Nhân vật chính luôn là cậu **đầu giọt nước,
áo mưa vàng** (`HERO3`), không dùng cậu đầu tròn áo hoodie xanh của họ.

## Hình
- **Nền 3D, nhân vật 2D.** Nền khối tròn, ánh sáng và bóng đổ thật, KHÔNG viền. Nhân vật phẳng, viền tím than
  `#210055` dày. Cận cảnh thì phông mờ.
- **Khớp liền mạch:** không để lộ nét ở khuỷu tay, đầu gối, cổ tay, gốc ngón tay hay vai. Vẽ tay chân bằng `limb()`
  (một ống cong liền), không ghép hai đoạn có viền riêng.
- **Mặt:** mắt đặc màu tím than, mí ngang che nửa mắt, mày dày, miệng nhỏ. Mặt "tỉnh bơ" để dành cho miếng hài
  (tối đa 30% số mặt); còn lại mắt mở, có đốm sáng, nhìn vào người hoặc vật cụ thể. Xem danh sách mặt ở `dao-dien.md`.
- **Không phụ đề, không chữ bật** (`"captions":false`, không `lb`). Chữ chỉ có trên đồ vật trong cảnh.
- **Bảng màu `trong sáng` là mặc định cho kênh Việt** (người dùng chọn): xanh trời nhạt, trắng, vàng tươi; đêm trong nhà vẫn sáng đèn, không tối góc.
  Đổi cả phim bằng `"bang_mau"` trong project.json: `trong sáng` · `nắng ấm` · `phấn dịu` · `gốc` (xanh tím đậm của TOI, chỉ để dựng lại phim cũ).
  Đừng tự đặt `vig`, `sunColor` tối lại. Màu đồ vật viết như thường, bảng màu tự chỉnh.
- **Phố Việt:** `b.house()` tự thành nhà mái bằng, ban công hoa giấy, cửa sắt, mái tôn, bồn nước (`{au:1}` để giữ nhà mái dốc). Thêm `b.cotDien(x,z)`,
  `b.traDa(x,z)`, `b.gheNhua(x,z,màu)`.
- Cỡ cảnh: phần lớn từ ngực trở lên hoặc hai người; toàn cảnh khi đổi nơi. Ai nói thì cắt sang người đó.

## Lời
- **Đối thoại là chính.** Người kể chỉ nối việc bằng một câu ngắn; nhân vật nói gần như liên tục.
- Tiếng Việt nhắm 3,5-4 tiếng mỗi giây. Shot trung bình 2-2,8 giây nhưng dài ngắn chênh nhau rõ (xem Số cảnh ở `dao-dien.md`).
- **Vào thẳng:** câu đầu là tiêu đề, ngay sau đó là cảnh đầu tiên. Không giới thiệu.
- **Mỗi 10-15 giây một miếng hài:** câu hỏi nghiêm túc → câu đáp tỉnh bơ, đúng logic của người đáp
  ("Đừng tắt." / "Sợ tối à?" / "Không..."). Miếng hài phải lộ tính cách hoặc sự thật về người nghe.
- **Miếng hài là manh mối.** Trong video mẫu, câu đùa của chim bồ câu ở 2:23 và bậc thềm hay hụt chân hóa ra là bằng
  chứng của bí mật ở 17:30. Cài ít nhất 3 câu đùa như vậy rồi trả lại ở cuối.
- **Khung 20 phút:** phát hiện (0-2:20) → khoe ở trường (đến 5:15) → đi chơi, mở rộng (đến 8:00) → giúp người lạ
  (đến 11:40) → lắng xuống, tình thân (đến 13:45) → nguy hiểm thật, mọi nhân vật phụ quay lại cứu (đến 17:00) →
  lộ bí mật (đến 18:20) → kết bằng một cử chỉ nhỏ, rồi một câu nói thẳng tình cảm. Video 10 phút chia đôi các mốc.
- Lời mời đăng ký là một miếng hài trong truyện (khoảng 2:25), không dừng truyện để xin.

## Dựng
`project.json`: `"look":"stage"`, `"captions":false`, và giọng cho từng người:

```json
"voice":"vi-VN-NamMinhNeural","rate":"+34%",
"voices":{"me":{"voice":"vi-VN-HoaiMyNeural","rate":"+30%","pitch":"+38Hz"},
          "thay":{"voice":"vi-VN-NamMinhNeural","rate":"+18%","pitch":"-38Hz"}}
```

Lời không có `who` là người kể. Edge chỉ có hai giọng Việt; phân vai bằng cao độ và tốc độ.

```js
setdef('bếp',b=>{b.floor(TEX.wood());b.wall(0,0,-2.6,14,4.4,TEX.dots('#7fb9c9','#93c8d6'));b.box(x,y,z,rộng,cao,sâu,màu)},
  {sun:[5,5,5],puppet:{side:'rgba(255,205,130,.2)'}});
shot('Ai đấy?',(t,d)=>{const v=stage('phòng ngủ',{pos:[.6,1.25,2.9],look:[.6,1,0],fov:34,dof:.09,cast:[[.6,0,1.5]]});
  act(v,[.6,0],{id:'me',t,expr:'shock',turn:.6,arms:['down','point']})},{who:'me',hold:.3});
```

- **Dùng bối cảnh có sẵn trước** (`scripts/sets.js`): 'phòng ngủ', 'bếp', 'phòng khách', 'phố', 'công viên',
  'cửa hàng', 'lớp học' (`board:'chữ bảng'`), 'sân trường', thêm ' đêm' cho bản ban đêm. Bối cảnh mới phải dày như vậy: tường hai tầng màu có nẹp, sàn ván, ít nhất 12 món đồ, tranh có hình,
  cây hoặc hoa. Đồ có sẵn: `tree bush flowers fence lampPost plant pic shelf chair books lamp house cloud`.
  Hoa văn: `TEX.wood grass noise paper dots tiles brick stripe rug text draw`.
- Ánh sáng: `sun`, `soft` (độ mềm bóng), `gobo:[[x,y,z,cỡ]]` (bóng tán lá), `points` (đèn), `bloom`, `vig`, `grade`.
  Đêm: đèn cam giữa phòng xanh tím.
- Nền cất ở `build/plates`; sửa nhân vật hay lời thì không vẽ lại nền.
- **Viết cảnh bằng `canh()` (`references/dao-dien.md`).** Phần dưới đây chỉ cần khi `canh()` không làm được.
- `stage()` vẽ nền một lần cho mỗi góc máy. **Tham số của nó không được phụ thuộc `t`**, nếu không khung nào cũng
  vẽ lại. Dùng lại cùng góc máy cho cảnh đối đáp để nhanh hơn. `dof` .02-.05 toàn cảnh, .07-.09 cận mặt.
  `cast:[[x,z,cao]]` tạo bóng đổ dưới chân nhân vật.
- `act(v,[x,z,y],o)`: `id` trùng `who` thì miệng tự mấp máy theo lời. `expr`: idle open smug shock angry det sad cry
  happy smile doubt sleep touched. `arms` (một tên hoặc [trái, phải]): down hip up hold wave point shrug chin desk
  head cross. `turn` -1..1 quay mặt, `back:true` quay lưng, `h` chiều cao, `walk:t*8`.
- Nhân vật phụ: `hair` + `hairStyle` (bowl bun spiky long bald), `glasses`, `stache`, `top` (shirt apron stripe).
- `hold`: giây im lặng sau câu, để miếng hài kịp ngấm.
- Vẽ bằng CPU nên chậm hơn kiểu cũ; xem thử bằng `--stills <id...>` từng nhóm cảnh trước khi vẽ hết.
- **Đồ vật che trước nhân vật:** thêm `near:z` vào `stage()`, vẽ người đứng sau, rồi gọi `v.front()`. Mọi vật nằm trọn
  phía trước mặt phẳng `z` được vẽ đè lên. Nhiều lớp: `near:[-.9,1.95]`, gọi `v.front(0)`, vẽ người giữa, `v.front(1)`.
  Ngồi bàn học: `stage('lớp học',{near:-.98,face:1,desks:[[0,-.6]],...})`, `act(v,[0,-1.2,.22],{noContact:true,arms:'desk'})`.
- **Tiền cảnh:** `props:[['plant',x,y,z,cỡ],['bush',x,z,cỡ],['fence',x0,x1,z]]` đặt thêm đồ sát máy quay (kèm `near`).
- **Góc máy:** đừng để mọi cảnh thẳng và ngang tầm mắt. Máy thấp (`pos` y .75-1.05), `roll` ±3..6 độ, `fov` 36-42 và đứng gần.
  Đổi hướng nghiêng giữa hai cảnh liền nhau. Cận mặt: đầu chiếm 60-80% chiều cao khung.
- **Mỗi cảnh trên 1 giây có ít nhất hai tư thế:** `act(v,p,{id,t,...beats(t,[[0,{expr:'idle',arms:'down'}],[d*.4,{expr:'shock',
  arms:'up',turn:.6}]])})`. Tay và đầu chuyển mượt, vọt nhẹ; các mục sau kế thừa mục trước. Đổi đúng chữ gây cười.
- Tay `up` che mắt khi chỉ giơ một tay ở toàn cảnh; dùng `hip`, `wave` hoặc giơ cả hai.
- Short dọc dùng được y nguyên `stage()`: nền tự vẽ thành dải đứng. Đặt nhân vật giữa khung (x gần `look` x).
