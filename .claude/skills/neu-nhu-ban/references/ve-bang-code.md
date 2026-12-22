# Vẽ cảnh bằng code

Canvas 1920×1080. `scripts/engine.js` có sẵn nhân vật, bối cảnh, đạo cụ, hiệu ứng và máy quay. Dự án chỉ viết
`scenes.js`. Không khai báo lại tên đã có trong engine (lỗi "already declared").

```js
Object.assign(HERO, {head:'drop', coat:'#ffcc1a', shade:'#eaa200', shoes:'sneaker'});  // nhân vật chính
Object.assign(SCENES, {
  s1a: { focus:[960,600], zoom:1, hit:0,          // tùy chọn
         draw(t, d) {                               // t = giây trong shot, d = độ dài shot
           bgStreet(t);
           hero(960, 990, .8, {t, expr:'happy', arms:'wave'});
         } },
});
```
Máy quay tự chạy theo `motion` của shot: phóng quanh điểm `focus`; `shake` bắt đầu rung từ giây `hit`.
Hành động theo thời gian dùng `lerp(a,b,ease((t-bắt_đầu)/thời_lượng))`. Mốc theo tỉ lệ `d` (vd `d*.5`) vì độ dài
shot do giọng đọc quyết định.

## Vùng an toàn
- Chân nhân vật y ≤ 1000; mặt và vật chính trong x 220-1700, y 180-880 (máy quay phóng sẽ cắt mép).
- Phụ đề nằm quanh y 950, `label` quanh y 180: đừng đặt mặt ở đó.
- Cận cảnh người lớn: `adult(960,1460,1.8,{noShadow:true,...})`.

## Nhân vật
- `hero(x,y,s,o)` nhân vật chính; `kid(x,y,s,o)` nhân vật phụ nhỏ. `(x,y)` là giữa hai bàn chân, cao ~620·s.
  o: `t, expr, arms, walk, shoes, head, coat, shade, pants, hair, hairStyle, tilt, rot, squash, flip, noShadow`.
  `arms`: down up out hold face point phone wave. `shoes`: sneaker iron boot bare.
  `head`: drop round square cat. `hairStyle`: spiky long bob buns (có `hair` thì đầu tròn).
- `adult(x,y,s,{...GRANDPA|GRANDMA|DAD|MOM, t, expr, arms})`, cao ~600·s. `arms`: down hold shh cross up out.
- `expr`: idle happy laugh shock sad cry pain angry det smug sleep love.

Nhân vật phụ cần khác nhân vật chính ở tóc và màu áo. Nhân vật chính đổi truyện thì đổi `head` và `coat`.

## Bối cảnh
`bgSky(t,màu_trên,màu_dưới)` · `bgStreet(t)` · `bgSchool(t,{hole,name})` · `bgRoom(t,{night})` ·
`bgCity(t,{night})` · `bgForest(t)` · `bgClassroom(t)` · `bgWater(t)` · `bgBurst(t,a,b,tia,cx,cy)` (cú sốc, cận cảnh).
Rời: `house tree cloud bird ground flowers`.

## Đạo cụ, cảm xúc, hiệu ứng
`gift` · `bed(x,y,t,{expr})` (người nằm chỉ vẽ đầu trên gối, đừng xoay cả thân) · `phone(x,y,s,vẽ_màn_hình)` ·
`turtle` · `sign(x,y,chữ)` (biển cấm) · `clockFace(x,y,r,t,tốc_độ)` · `coin` · `shoe`
`emote(x,y,'?'|'!'|'…'|'heart'|'idea',t)`: thay lời thoại.
`cracks dust burst rings spark sparkles zzz flash tint glow`.

Thiếu đạo cụ thì vẽ trong `scenes.js` bằng `el rr poly line limb text at(x,y,s,fn,góc)`. Viền dùng `INK`, chi tiết
thêm một mảng bóng đậm hơn cùng màu, mảng trắng nhỏ làm bóng kính. Đạo cụ dùng lại nhiều lần thì viết thành hàm
đầu file.

## Lỗi hay gặp
- Chân hoặc đầu bị cắt khi zoom: xem vùng an toàn.
- Lớp mờ hoặc ánh kính che mất mắt: giữ độ trong suốt ≤ 0,4.
- Nhiều nhân vật sát nhau che nhau: cách tâm ≥ 320·s.
- Ảnh tĩnh chụp ở 70% shot: hành động chính phải hiện rõ trước mốc đó.

## Video dài: lời và hình chung một chỗ
```js
chapter('c1','Móc câu');                       // một chương = một lần đọc giọng
shot('Sáng nay, bạn mở mắt ra và thấy mây.',   // lời kể = phụ đề
  (t,d)=>{bgSky(t); hero(960,990,1.2,{t,expr:'shock'})},
  {m:'zoom_out', fx:'ding', lb:'NHÃN', f:[960,600], z:1.1, hit:.4});   // tùy chọn
```
Id tự đánh theo thứ tự (`c1_01`, `c1_02`...), nên chèn câu làm id phía sau dồn lại; dùng `--changed` để vẽ đúng.
