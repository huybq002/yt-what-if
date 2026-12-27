# Kiểu phim (`"kieu":"phim"` trong project.json)

Mặc định cho kênh tiếng Anh dài kỳ. Người dùng yêu cầu ngày 25/12/2026: các cảnh phải giống một bộ phim, không phải văn kể chuyện.
Phép thử: **tắt tiếng vẫn hiểu chuyện gì đang xảy ra**. Câu nào chỉ tả lại hình thì xóa.

## Viết kịch bản quay, không viết truyện
Ghi `kich-ban.md` theo cảnh: `NGOÀI TRỜI / TRONG NHÀ, NƠI, THỜI GIAN`, tiếng nền, rồi từng cảnh quay một dòng:
`- giây · cỡ, máy quay · việc xảy ra`, dòng dưới là lời thoại nếu có.

| Lời kể | Đổi thành |
|---|---|
| "Nhà cậu ấy rất vắng." | Bàn ăn chỉ có một cái đĩa, một cái ghế |
| "Bạn ghét nói chuyện buồn." | Mẹ hỏi. Bạn chộp cặp sách, bỏ đi làm bài tập. |
| "Ba ngày trôi qua." | Kim đồng hồ quay, hoặc cùng góc máy mà đổi ánh sáng |
| "Cậu ấy đang giấu một điều." | Ánh mắt lảng đi, câu trả lời chậm một nhịp |
| Đọc nhật ký, kể quá khứ | Hồi tưởng diễn ra trước mắt |

- Người dẫn tối đa 10% số câu có lời, tốt nhất chỉ ở mở đầu. Nhân vật không nói ra cảm xúc của mình; họ nói chuyện khác.
- Ít nhất 25% cảnh không lời: phản ứng, bàn tay, đồ vật, khoảng trống. Sau câu quan trọng luôn có cảnh mặt người nghe.
- Mỗi cảnh lớn: toàn (đang ở đâu) → trung, qua vai (nói chuyện) → cận (lúc đổi) → vật (chi tiết) → toàn (kết quả).
- Mỗi hình đủ lâu để người xem hiểu: trung bình 3 đến 4,5 giây (người dùng chê bản 2,4 giây là khó hiểu).
- Vào cảnh muộn, ra cảnh sớm. Cắt vào lúc có hành động hoặc ánh mắt. Hình quan trọng quay lại lần hai với nghĩa khác.

## Lệnh
```js
shot('', canh(...), {im:2.2, m:'day', amb:'tulanh+dongho*0.7', fx:'ghe@0+phui@0.5s'});   // cảnh không lời, dài 2,2 giây
shot("That was me.", canh(...), {who:"ban1", cho:.5, hold:.6});   // lặng nửa giây rồi mới nói
```
- `im`: số giây, bắt buộc khi không có lời. Nhịp tư thế chia đều theo thời gian, hoặc dùng giây `t` trong hàm tự vẽ.
- `cho`: khoảng lặng trước khi nói. `hold`: khoảng lặng sau khi nói.
- `m`: không ghi là đứng yên (`dung`). `day` đẩy vào chậm (nhận ra, căng). `lui` lùi ra chậm (cô đơn, kết). `punch`, `shake` khi va chạm.
  Máy động tối đa 40% số cảnh. `canh()` tự giữ máy thẳng; muốn nghiêng vì bất an thì thêm `{nghieng:4}`.
- `amb`, cộng nhiều tiếng được: `phong` phòng trống · `tulanh` · `dongho` · `pho` ban ngày có chim · `de` dế đêm · `tiec` tiếng người · `mua` · `hutbui` · `dongco` trong xe buýt · `xebuyt` đứng cạnh xe · `san` sân trường · `lop` lớp học · `banhrang` ai đó đánh răng.
  **Cảnh nào cũng phải có tiếng nền**; đổi nơi thì đổi tiếng.
- `fx` thêm: `cua` cửa · `ghe` kéo ghế · `phui` phủi bụi · `cach` tiếng cạch · `tink` kim loại nhỏ rơi · `cuoivit` tiếng cười quàng quạc · `let` bước chân.
  Bản thu thật thêm: `dia` đặt đĩa · `nia` · `catbanh` · `sach` đặt vật xuống bàn · `lat` lật giấy · `viet` · `gach` · `anh` chụp ảnh · `gay` gãy · `dongcua` · `chuongcua` · `chuong` chuông nhỏ ·
  `bat` bắt bóng · `xehoi` ô tô chạy đi · `cuahoi` cửa xe buýt · `cuoito` cả nhóm cười. Danh sách và nguồn: `assets/tieng/NGUON.md` (tất cả CC0).
- **Bảng tiếng.** Dựng xong hình thì viết tiếng cả phim ở cuối `scenes.js`, đi từng cảnh và hỏi "vật nào chạm vật nào, giây thứ mấy":
  `amthanh({c1_01:{fx:BUOC(15,0,1.9), amb:'xebuyt+pho*0.5', nhac:'căng'}})`. `BUOC(k,từ,tới,to,nhỏ dần còn)` đặt bước chân đúng nhịp `walk:t*k`.
  Có người đi, đặt, mở, kéo, ngã mà không có tiếng là thiếu. Không có vật nào chạm nhau thì đừng thêm `pop`, `ding` cho vui: nghe thành trò chơi điện tử.
- Bước chân tự đổi: nền có `pho de san tiec dongco` là vỉa hè, còn lại là sàn gỗ; dày hơn 0,32 giây một bước là chạy. Trong nhà tự có độ vang của phòng.
- Nhạc vào theo từng cụm cảnh 10 đến 40 giây, ở chỗ cảm xúc đổi; tắt hẳn (`im`) ngay trước câu gây cười, cú va, tiếng động quan trọng. Phim 10 phút nên có nhạc ở khoảng một nửa thời lượng.
  Để trống hầu hết phim nghe như thiếu tiếng (người dùng đã chê bản đầu của tập 1).
- Phụ đề in trên phim tự thành cả câu, chữ nhỏ dưới đáy. `phu_de.py` bỏ qua cảnh không lời; `dich/*.json` chỉ dịch cảnh có lời.

## Ba hàm dựng cảnh
1. `canh(nơi, cỡ, người, ...)`: hai ba người đứng nói chuyện. Dùng nhiều nhất. Nhịp tư thế nhận thêm mốc giây: `'1.2s:shock/up/.4'`.
2. `QUAY(nơi, cỡ, {...})`: tự đặt máy và người, khi có người chạy, bay, ngồi, bị giật, hoặc máy đứng chỗ lạ.
```js
QUAY('phố','toàn',{may:[[0,1.4,6],[0,1.1,0],40,.03],           // máy, điểm nhìn, góc ống kính, độ xóa phông
  ng:[['me',-1,.5,['shock/up','1s:doubt/hip/.4'],{di:(t,d)=>({x:t*2,walk:t*12})}],   // id, x, z, nhịp, thêm
      ['ban1',1,.5,['idle/down/-.4'],{sit:1,y:.1,item:'sách',itemCo:1.3}]],
  props:[['table',0,.6,1.4,'#c9dde2']],near:.35,                // near: đồ đứng trước mặt người
  truoc:(v,t,d)=>{},them:(v,t,d)=>{},mau:'xưa'})                // vẽ sau lưng người, vẽ trước người, nhuộm hồi tưởng ('xưa' ấm, 'lạnh')
```
   `di` trả về độ lệch theo thời gian: `x y z rot walk back item an`. Người ngã, bay: `{bay:1}` cộng `rot` (-1.4 là nằm ngửa, đầu sang trái).
   Người cao thấp khác nhau thì để cách nhau ít nhất 1,1 (đầu to, dễ che nhau). Quay lưng (`back`) thì tay ôm trước ngực tự khuất.
3. `VATTO(nơi, (t,d,v)=>{...})`: cận đồ vật, bàn tay. Gốc (0,0) ở giữa khung. `tayCan(x,y,góc,'fist',id,3.2)` vẽ bàn tay có tay áo của nhân vật
   (góc 0 là ngón chỉ sang phải; `relax fist open point`). Bàn tay ngửa: `tayNgua(x,y,k,góc,id)`.

Trong phim, đối đáp cận mặt qua lại giữa hai người được phép cùng cỡ liên tiếp.
Phim dài: vẽ từng chương một (`make_clips.js <dự án> --changed <id...>`), lần đầu 10 phút phim mất khoảng nửa giờ đến một giờ; hỏng giữa chừng thì chạy lại, nền đã vẽ được giữ.
Short của tập nên trỏ `base` vào tệp dùng chung của series, không trỏ vào `scenes.js` của tập (`base` không lồng nhau).

## Người và đồ vật phải đúng như ngoài đời
Máy tự lo, chỉ cần viết đúng:
- **Tay:** `hold` mà không có `item` thì tay tự buông, người đang nói thì đưa một tay. Đi thì đánh tay so le, `walk` + `up` là chạy (gập khuỷu, đổ người tới trước). Muốn giữ nguyên tư thế: `giuTay:1`.
- **Ngồi:** `{ngoi:1}` có ghế, đùi, bàn chân chạm sàn; `ghe:'#màu'` đổi màu, `ghe:false` khi bối cảnh có sẵn ghế, `caoGhe:.46` là mặt ghế. Ngồi bàn: `canh(...,{ban:1,ngoi:1})`; trong `QUAY` dùng `{ngoi:1,ban:1}` và bàn thấp `['table',x,z,rộng,null,.56]`. Ngồi bệt `{sit:1,y:-.45}` chỉ dùng khi chuyện cần (ngã bệt, ngồi dưới đất): dàn anime tự vẽ chân xếp bằng, `chan:false` để tắt.
- **Nhìn nhau:** không ghi hướng thì hai người tự quay về phía nhau. Chỉ ghi `/0` khi cố ý nhìn máy.
- **Nước mắt** chảy trên má.

Phải tự soát bằng mắt trên `--stills`, từng cảnh một:
1. Vật nào cũng có chỗ tựa hoặc có tay cầm. Kìm, kéo, sách không lơ lửng; tạp dề có móc; ống nước nối với máy.
2. Vật đang cầm thì cảnh sau vẫn còn, trừ khi đã thấy đặt xuống.
3. Nền dưới vật đúng nơi: ngoài đường là mặt đường, không phải sàn gỗ.
4. Ra vào bằng cửa, không xuyên tường hay nóc xe. Đi đâu thì quay mặt về hướng đó.
5. Mỗi cảnh lớn kết bằng một hình dẫn sang cảnh sau. Người xem phải biết: đang ở đâu, ngày nào, ai muốn gì, hạn đến bao giờ.

## Soát
`make_clips.js` báo lỗi khi người dẫn quá 10%, cảnh không lời dưới 25%, máy động quá 40%, cảnh dài quá 8 giây.
Sau đó tự xem một lần không tiếng: chỗ nào không hiểu thì thêm hình, đừng thêm lời kể.
- Không gọi `puppet()` bên trong một đồ vật `ITEM` (người vẽ lồng trong người làm hình đè lên mọi cảnh sau). Ảnh chân dung cầm trên tay phải vẽ bằng nét riêng.
- **Soát vật bằng mắt (qa.py không bắt được):** đồ cầm tay có chữ hay mặt người (thiệp, khung ảnh, bài kiểm tra) bị bàn tay vẽ đè; làm bản cầm riêng đẩy đồ lên (`g.translate(0,-60)`). Đồ đứng (chậu rửa, tủ) vẽ từ sàn `v.at(x,0,z)`, không để lơ lửng. Đồ nằm (nệm, bậc) vẽ ở `truoc`, người ngồi lên trên. Đồ mặc (tạp dề) không được che mặt. Xem hết các `out/contact_*.jpg` trước khi giao.
- **Soát chân ở từng cảnh** (người dùng đã báo mất chân ở tập 1): toàn thân phải thấy chân và giày; khung trung và cận cắt từ hông trở lên, không cắt ngang ống chân; đồ đạc không đứng che chân người đang nói.
