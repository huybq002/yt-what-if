# Kiểu kênh TOI (mặc định cho video mới)

Phân tích từ "Et Si Tu Pouvais Parler aux Animaux ?" (20:17, 4,8 triệu lượt xem lúc xem) và 36 khung hình của 12 video.
Học cách làm; **truyện, nhân vật phụ, tên, thumbnail phải là của mình**. Nhân vật chính luôn là cậu **đầu giọt nước,
áo mưa vàng** (`HERO3`), không dùng cậu đầu tròn áo hoodie xanh của họ.

## Hình
- **Nền 3D, nhân vật 2D.** Nền khối tròn, ánh sáng và bóng đổ thật, KHÔNG viền. Nhân vật phẳng, viền tím than
  `#210055` dày. Cận cảnh thì phông mờ.
- **Mặt:** mắt đặc màu tím than, mí ngang che nửa mắt, mày dày, miệng nhỏ. Mặt "tỉnh bơ" là mặc định; mắt mở to có
  đốm sáng chỉ dùng khi ngạc nhiên hoặc xúc động. Cái hài nằm ở mặt tỉnh trước chuyện vô lý.
- **Không phụ đề, không chữ bật** (`"captions":false`, không `lb`). Chữ chỉ có trên đồ vật trong cảnh.
- Mỗi nơi một tông: nhà ấm cam/xanh ngọc, đêm xanh tím với một ngọn đèn cam, ngoài trời xanh lá và nắng.
- Cỡ cảnh: phần lớn từ ngực trở lên hoặc hai người; toàn cảnh khi đổi nơi. Ai nói thì cắt sang người đó.

## Lời
- **Đối thoại là chính.** Người kể chỉ nối việc bằng một câu ngắn; nhân vật nói gần như liên tục.
- Nhịp nhanh: khoảng 220 từ tiếng Pháp mỗi phút, trung bình 2,4 giây một câu. Tiếng Việt nhắm 3,5-4 tiếng mỗi
  giây (giọng khoảng +30%), shot trung bình 2 giây.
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

- **Dùng bối cảnh có sẵn trước** (`scripts/sets.js`): 'phòng ngủ', 'phòng ngủ đêm', 'phố', 'lớp học' (`board:'chữ bảng'`),
  'sân trường'. Bối cảnh mới phải dày như vậy: tường hai tầng màu có nẹp, sàn ván, ít nhất 12 món đồ, tranh có hình,
  cây hoặc hoa. Đồ có sẵn: `tree bush flowers fence lampPost plant pic shelf chair books lamp house cloud`.
  Hoa văn: `TEX.wood grass noise paper dots tiles brick stripe rug text draw`.
- Ánh sáng: `sun`, `soft` (độ mềm bóng), `gobo:[[x,y,z,cỡ]]` (bóng tán lá), `points` (đèn), `bloom`, `vig`, `grade`.
  Đêm: đèn cam giữa phòng xanh tím.
- Nền cất ở `build/plates`; sửa nhân vật hay lời thì không vẽ lại nền.
- `stage()` vẽ nền một lần cho mỗi góc máy. **Tham số của nó không được phụ thuộc `t`**, nếu không khung nào cũng
  vẽ lại. Dùng lại cùng góc máy cho cảnh đối đáp để nhanh hơn. `dof` .02-.05 toàn cảnh, .07-.09 cận mặt.
  `cast:[[x,z,cao]]` tạo bóng đổ dưới chân nhân vật.
- `act(v,[x,z,y],o)`: `id` trùng `who` thì miệng tự mấp máy theo lời. `expr`: idle open smug shock angry det sad cry
  happy smile doubt sleep touched. `arms` (một tên hoặc [trái, phải]): down hip up hold wave point shrug chin desk
  head cross. `turn` -1..1 quay mặt, `back:true` quay lưng, `h` chiều cao, `walk:t*8`.
- Nhân vật phụ: `hair` + `hairStyle` (bowl bun spiky long bald), `glasses`, `stache`, `top` (shirt apron stripe).
- `hold`: giây im lặng sau câu, để miếng hài kịp ngấm.
- Vẽ bằng CPU nên chậm hơn kiểu cũ; xem thử bằng `--stills <id...>` từng nhóm cảnh trước khi vẽ hết.
- Vật trong nền không che được nhân vật (nhân vật luôn ở lớp trên): đừng đặt nhân vật sau bàn.
