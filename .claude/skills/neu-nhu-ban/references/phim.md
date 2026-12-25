# Kiểu phim (`"kieu":"phim"` trong project.json)

Mặc định cho kênh tiếng Anh dài kỳ. Người dùng yêu cầu ngày 25/12/2026: các cảnh phải giống một bộ phim, không phải văn kể chuyện.
Phép thử: **tắt tiếng vẫn hiểu chuyện gì đang xảy ra**. Câu nào chỉ tả lại hình thì xóa.

## Viết kịch bản quay, không viết truyện
Ghi `kich-ban.md` theo cảnh: `NGOÀI TRỜI / TRONG NHÀ, NƠI, THỜI GIAN`, tiếng nền, rồi từng cảnh quay một dòng:
`- giây · cỡ, máy quay · việc xảy ra`, dòng dưới là lời thoại nếu có.

| Lời kể | Đổi thành |
|---|---|
| "Nhà cậu ấy rất vắng." | Bàn ăn một đĩa, một nĩa, một ghế. Kéo ghế thứ hai ra, phủi bụi |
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

## Cảnh cận đồ vật, bàn tay
`canh()` không có cảnh tay cầm đồ. Tự vẽ bằng `stage()` xóa phông mạnh (`dof:.12, roll:0`) rồi vẽ đồ to ở giữa. Gắn `f.canh={ten,co:'vật',ids:[],nhip:2,mat:''}`
để máy soát được. Bàn tay: vẽ mọi ngón cùng một nét viền dày trước, rồi tô da đè lên, để không có nét ở gốc ngón.

## Soát
`make_clips.js` báo lỗi khi người dẫn quá 10%, cảnh không lời dưới 25%, máy động quá 40%, cảnh dài quá 8 giây.
Sau đó tự xem một lần không tiếng: chỗ nào không hiểu thì thêm hình, đừng thêm lời kể.
