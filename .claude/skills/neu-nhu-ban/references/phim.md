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
- `amb`, cộng nhiều tiếng được: `phong` phòng trống · `tulanh` · `dongho` · `pho` ban ngày có chim · `de` dế đêm · `tiec` tiếng người · `mua` · `hutbui` · `dongco`.
  **Cảnh nào cũng phải có tiếng nền**; đổi nơi thì đổi tiếng.
- `fx` thêm: `cua` cửa · `ghe` kéo ghế · `phui` phủi bụi · `cach` tiếng cạch · `tink` kim loại nhỏ rơi · `cuoivit` tiếng cười quàng quạc.
- Nhạc để `nhac:'im'` làm mặc định, chỉ cho vào ở chỗ cảm xúc đổi.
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

Ngồi bệt nhìn thẳng: `{sit:1,y:-.45}` rồi vẽ hai đầu gối và bàn chân ở `them`. Trong phim, đối đáp cận mặt qua lại giữa hai người được phép cùng cỡ liên tiếp.
Phim dài: vẽ từng chương một (`make_clips.js <dự án> --changed <id...>`), lần đầu 10 phút phim mất khoảng nửa giờ đến một giờ; hỏng giữa chừng thì chạy lại, nền đã vẽ được giữ.
Short của tập nên trỏ `base` vào tệp dùng chung của series, không trỏ vào `scenes.js` của tập (`base` không lồng nhau).

## Soát
`make_clips.js` báo lỗi khi người dẫn quá 10%, cảnh không lời dưới 25%, máy động quá 40%, cảnh dài quá 8 giây.
Sau đó tự xem một lần không tiếng: chỗ nào không hiểu thì thêm hình, đừng thêm lời kể.
