# Đạo diễn: viết cảnh bằng `canh()`

**Mọi video mới đều viết cảnh bằng `canh()`.** Bạn chỉ chọn ở đâu, cỡ nào, ai, mặt và tay gì. Engine tự lo chỗ đứng,
góc máy, độ nghiêng, xóa phông, tiền cảnh, ánh sáng, bóng, không khí và cử động nối. Đừng tự đặt máy quay bằng
`stage()` trừ khi `canh()` thật sự không làm được cảnh đó (tối đa vài cảnh một video).

```js
shot('Ai lấy bánh của mẹ?', canh('bếp','cận',{me_oi:['doubt/hip','@2:angry/point']}), {who:'me_oi', hold:.3});
//    lời                        nơi    cỡ     ai: [nhịp 1, nhịp 2 (đổi lúc đọc chữ thứ 2)]   ai nói
```

## Trước khi viết cảnh: nghĩ như đạo diễn
Viết một dòng cho mỗi đoạn 8-15 cảnh, rồi mới viết `canh()`:
1. **Ai muốn gì, ai cản?** Cảnh nào không đổi được cán cân đó thì bỏ.
2. **Khung nào là khung đắt nhất?** Mỗi đoạn chỉ một: cận `mắt`, hoặc người bé tí giữa phòng rộng. Các cảnh khác dọn đường cho nó, đừng dùng cỡ đó sớm hơn.
3. **Im lặng đặt ở đâu?** Ngay sau câu làm đau. Ít nhất một cảnh giữ từ 3 giây trong mỗi 45 giây.
4. **Đồ vật nào kể thay lời?** Cái cột buồm gãy nói nhiều hơn "bạn rất buồn".

Khoảng cách nói thay tình cảm: hai người thân nhau thì chung khung (`hai`), giận nhau thì tách khung (`cận` đối `cận`), làm lành thì về chung khung.
Máy chỉ động khi có lý do: đẩy vào = nhận ra; kéo ra = bị bỏ lại; `hút` = thế giới sụp, một lần mỗi phim; `cầm tay` = giằng co; `tĩnh` = để diễn xuất tự nói.

## Chọn
- **Nơi** (thêm sáu nơi ở mục dưới)**:** phòng ngủ · bếp · phòng khách · lớp học · sân trường · phố · công viên · cửa hàng. Thêm ` đêm` vào sau
  tên nào cũng được ('phố đêm').
- **Cỡ:** `cận` (mặt) · `trung` (ngực trở lên) · `hai` (từ 2 người) · `nhóm` (3-4 người) · `toàn` (cả người, đổi nơi) ·
  `qua vai` (người nghe trước, người nói sau) · `mắt` (cận sát đôi mắt, cho lúc không lời) ·
  `sâu` (người khai trước đứng gần máy, người khai sau ở xa: rình, giấu, bị bỏ lại) · `vật` (một đồ vật, cần `{vat:'thư',chu:'chữ trên đồ'}`).
- **Người:** me (nhân vật chính) · me_oi · bo · ong · ba · thay · co · ban1 · ban2 · ban3 · be · chu · cong_an.
  Người riêng của truyện: `vai('bac_tam',{coat:'#c0562f',hair:'#d9d3e6',hairStyle:'cap',cap:'#3f78d8',top:'vest',h:2,tall:60})`
  đặt đầu `scenes.js`. Tóc: bowl bun spiky long bald part curly cap pony. Áo: shirt apron stripe plaid dots vest.
  Thêm được `glasses`, `stache`, `tie` (màu), `dui:1` (quần đùi), `motchan:-1` hoặc `1` (mất dép chân trái/phải, còn tất trắng).
- **Nhịp** `'mặt/tay'`, hoặc `'mặt/tay trái+tay phải/hướng'` (hướng -1..1):
  - mặt: open · ngơ · dịu · cười · smile · happy · tự hào · lo · nghẹn · sad · cry · khóc cười · touched · hờn · tức · angry · det · hoảng · shock · mệt · sleep ·
    idle, smug, doubt, lim (bốn mặt lim dim này cộng lại tối đa 30%). Mặt phải đổi theo chuyện: `['ngơ/down','nghẹn/down']` chứ không giữ một mặt.
  - tay: down hip up hold wave point shrug chin desk head cross tai (điện thoại áp tai, "down+tai") om (ôm người đứng bên trái, "om+hold")
  - `'@4:shock/up'` đổi đúng lúc đọc chữ thứ 4. Đặt vào chữ gây cười.
- **Nhìn ai:** nhân vật tự nhìn người đang nói hoặc nhìn nhau. Muốn khác: `{me:{nhip:[...],nhin:'tàu gỗ'}}` (tên đồ, id người, `'máy'`, hoặc `[x,y]` từ -1 đến 1, y dương là xuống).
- **Đi thật:** `di:[dx,dz,từ giây,đến giây,{chay:1}]`, bước chân khớp quãng đường. `dz` âm là đi vào sâu, quay lưng.
- **Máy quay:** để trống thì engine tự chọn theo mặt và cỡ. Đặt tay: `{mq:'đẩy'}` · tĩnh · kéo · lượn · lia trái · lia phải · cần lên · cần xuống · dồn · hút · cầm tay.
- **Màu cảm xúc từng cảnh:** tự theo `nhac`; đặt tay `shot(...,{mau:'buồn'})`: vui · tò mò · căng · buồn · ấm · lạnh · ký ức · nguy · trắng · mộng · trong.
- **Thế giới mất màu (luật của truyện):** `canh(...,{bac:1})` bạc hẳn; số nhỏ hơn (`bac:.75`) chỉ phai, vẫn đọc được màu.
  Cái gì phải giữ màu thì ghi `mau:true` trên nhân vật hoặc đồ trong `dat`; thứ vẽ trong `sau`/`them` không bị bạc.
  Bạc lâu quá nửa phim thì xám: bạc hẳn đúng lúc mất màu, sau đó dùng mức phai.
- **Đồ dính trên đầu** (tem trán, bút cài tóc): `tren:(t,turn)=>{...}` vẽ bằng `g`, gốc giữa mặt.
- **Cầm đồ:** `{me:{nhip:['open/hold'],item:'điện thoại'}}`. Đồ: điện thoại, thư, tờ giấy, sách, cốc, đèn pin,
  chìa khóa, bánh, quà, hộp, ô, đồng hồ. Đồ khác: `ITEM['mây']=()=>{...}` vẽ quanh gốc (0,0), cao khoảng 100, viền `ink(8)`.
- **Tùy chọn cuối:** `{ban:1}` ngồi sau bàn ăn · `{dung:{board:'2 + 2 = ?'}}` chữ bảng lớp ·
  `{tien:false}` bỏ vật mờ ở góc · `{goc:1}` đứng chỗ khác trong phòng (0,1,2) ·
  `{them:(v,t,d)=>{...}}` vẽ thêm hiệu ứng bằng `g` trên khung 1920×1080. Người đi vào khung: `{bo:{nhip:[...],vao:1}}`
  (1 từ phải, -1 từ trái). Người đứng im như tượng (thời gian dừng): `{me_oi:{nhip:['open/wave'],dong:true}}`.
  Chạy tại chỗ, người chúi về trước: `{me:{nhip:['det/hold'],chay:1}}` (-1 là chạy sang trái).

## Hình phải vẽ điều lời đang kể
Lời nhắc xe buýt thì phải thấy xe buýt; "bạn kéo" thì phải thấy kéo. `make_clips.js` đối chiếu lời với đồ vật, dáng người trong cảnh (bảng `TUVAT` cuối
`scripts/daocu.js`, `daocu2.js`, thêm từ mới vào đó) và báo `LỖI`. Vẽ bằng `them` thì khai `{co:['cặp','~ôm']}`; cố ý không cho thấy thì `shot(...,{mien:1})`.
Cũng báo lỗi khi quá 45% số cảnh chỉ có một người đứng nói.

- **Dáng:** `{me:{nhip:['det/voi+cheo'],dang:'kéo',ve:-1,keo:1}}`. Có: ngồi · ngồi xổm · quỳ · cúi · kéo · đẩy · ngã · nằm · nhảy · gục · nấp · lao.
  `ve`: 1 quay phải, -1 quay trái (kéo vật ở bên trái thì `ve:-1`). `keo:1` nhấp nhô theo sức. `khoc:1` nấc.
- **Tay thêm:** `voi+cheo` hai tay với sang trái, `cheo+voi` sang phải · `gang` hai bàn tay cách một gang · `chap` chập lại (vỗ: `['x/gang','@9:x/chap']`)
  · `mat` che mắt · `dang` dang tay · `giau` giấu sau lưng · `gay` chống gậy · `ngoay` ngoáy mũi.
- **Đồ đặt trong cảnh:** `{dat:[['mèo',dx,z,{y:2.2,h:.6,lat:1,rot:.2,im:1,roi:t=>({dx,dy,rot})}]]}`; dx tính từ tâm khung, mét; `im:1` đứng im; `roi` cho chuyển động.
  Có: xe buýt (toe) · biển bến xe · cột · mái bến xe · vũng nước · mèo · chim · ốc sên · muỗi · dép · dép len · huy chương · răng · chuối · bóng · cục tẩy ·
  cặp (mau) · bánh sinh nhật (chu) · gậy · ô mở · ô ngửa · lá · ghế dài · khung cửa · bục · khăn đan (chu 0..1) · khăn dài (dai) · khăn cổ · giày tuột dây ·
  giày nút lệch · hai giày buộc nhau · ngủ (trum). Thêm món mới: `dodac('tên', cao, mét, (o,t)=>{ khoi(đường, màu) })`.
  Đồ của truyện "vay ngày mai": hộp bánh quy (chu mở|rỗng, `tay:1` tay thò ra, `ra:t=>0..1`) · nắp hộp · tay thò (mọc ở bất cứ đâu: `ra`, `rot`, `ban`,
  `giu:'bánh mì'`) · bánh mì (chu nóng|nửa) · khăn đắp (trong) · tờ lịch (chu `'CHỦ NHẬT|27'` thì đỏ) · lịch bloc · diều (nhen, giay, duoi) · cuộn dây ·
  xe bánh mì (người lái đứng ở dx-.8, tay `lái1+lái2` xem scenes) · hải đăng (sang, lech, vo) · que kem · đĩa trứng cháy · bát cơm · gối · quyển vở ·
  xe giấy bạc · chồng ghế. `ngủ` nhận `ai:'bo'`, `them:{...}` để người khác nằm ngủ.
- **Bố ôm con:** bố `dang:'ngồi'`, tay `om+hold`, `dx:.34`; con đứng `dang:'ôm'`, tay `ẩn`, `dx:-.4`, `tilt:.08`. Con cũng ngồi hoặc với tay thì mặt bị tay bố che, bàn tay con thò ra dưới người bố.
- **Tay dài vươn xa:** `vuonTay(x0,y0,x1,y1,màu,bề rộng,u 0..1,'fist'|'open',độ cong)` gọi trong `them`, tọa độ lấy từ `v.at(x,y,z)`.
- **Cận bàn tay** (cỡ `vật`): tay chộp · hai sẹo · kéo bánh (chu đứt) · thò hộp (chu sâu) · thước tay (chu 1|2|3) · lật ngày (chu đỏ) · giữ lịch (chu lắc|cù) ·
  mặt sau (chu lời viết) · xấp lịch · xé lịch (chu `'THỨ BẢY|12>THỨ HAI|14'`) · cứa nắp · dưới khăn (chu nhãn) · nắm tay bố · hai tay run · ngoắc ngón út · mượn tay bà · tay đập cột · cổ tay áo cộc · buộc dây giày · trang sổ · trang vạch.
- `vatCo:3` thu nhỏ đồ ở cỡ `vật` (mặc định 5.2); short dọc cần 3 đến 3.6 cho đồ ngang.
- **Cỡ `cảnh`:** tự chọn khung, dùng cho hành động và cảnh không người: `canh('phố','cảnh',{me:{...,dx:-.7}},{V:2.6,x:0,cy:1.2,dat:[...]})`; `V` = chiều cao khung
  tính bằng mét (1 = cận đồ vật, 2,5 = hai người, 4 trở lên = toàn cảnh). `may:'cao'` nhìn từ trên xuống, `may:'thấp'` ngước lên. Người quay lưng: `back:true`.
- **Cảnh không lời:** `shot('',canh(...),{dai:1.6,fx:'vo@0.4s'})`. Dành cho cú vỗ tay, cú ngã, ánh mắt, lúc nhận ra. Đừng để người kể đọc tiếng động.
- **Nơi thêm:** nhà nhỏ (một phòng: bàn, lịch tường, khung diều, tủ, cửa; `dung:{lich:'THỨ HAI|7',dieu:0,hop:0}`) · bệnh viện · bến sông · đồi gió · phố sớm (bình minh; `roll:-13` thành dốc) · thềm nhà · bến xe · trong xe · sân nhà · cánh đồng (màu ảnh cũ) · hành lang; thêm ` bão` cho phố, bến xe, thềm nhà, hoặc `baoto('tên')`.
- Áo: `sleeve:'dài'` trùm tay, `sleeve:'cộc'` cộc tới khuỷu. `sun:1` răng sún. `extra:()=>{...}` vẽ thêm lên người (huy chương, khăn cổ).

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

## Bộ đồ "con thú", nhà bay, bãi biển (`daocu2.js`)

- **Con thú lông tím**: `['cục lông',dx,z,{h:.4,mat,mieng,...}]` (h .24 bằng quả trứng, .4 vừa, .7 to), `['thú to',...]` (h 3 đến 6).
  `mat`: mở, to, lim, ngủ, vui, lỗi, đau, ngấn, no. `mieng`: kín, há, nhai, ngậm, o, cười. `nhin:[x,y]`, `cang:0..1` (phồng căng),
  `bit:'khăn'|'băng'|'nồi'`, `mau:'#7fd0a8'` cho con khác. Mọi giá trị viết được `t=>...`.
- **Nhà bay**: `['nhà bay',dx,-.3,{y,h,bong:0,mat,mieng,cang,lac,nha:{sang:1,me:1}}]` là con thú cõng nhà; `['nhà lẻ',...]` chỉ có nhà.
  Đặt trong `'mái phố đêm'`, thêm `MAIPHO(tốc độ,số cửa sổ sáng 0..1,cao,cỡ)` phía trước.
- **Cửa sổ nhìn từ ngoài**: `dat:[['trong nhà',0,-.6,{h:3.4,bong:0}],['tường cửa sổ',0,.45,{h:3.4,bong:0,mau}]]`, người đứng giữa với `dy:.4,noContact:true`.
- Vẽ đè, để trong `them`: `CHUBAY(chữ,A,B,s,n,cỡ)` câu nói bay từ A tới B rồi bị nuốt lúc n; `BONG(x,y,r,'DÒNG|DÒNG',s,n,{tu,trang})`
  bong bóng nổ thành chữ lúc n; `DENPIN(x,y,r,a)` chỉ thấy trong vệt đèn; `SONG(z,bờ)` sóng bò lên cát; `DAYPHOI(A,B,k)` dây phơi;
  `DOROI(n,tốc)` quần áo rơi; `HATSANG(n,s)` hạt sáng. A, B là điểm màn hình hoặc `v=>v.at(x,y,z)`.
- **Bối cảnh**: `nhà may` (`dung:{may:1|'phủ'|0}`), `ngõ nhỏ` (`dung:{bac:5,nghieng:.035,nha:0,ho:.2}`), `mái phố`, `gầm nhà`,
  `hội trường` (`dung:{chu:'NGÀY HỘI TRANH',ghe:[x]}`), `bãi biển`, `bãi biển sớm`. Cái nào cũng có bản ` đêm`.
- **Đồ**: bi, máy khâu (`chay:1`), vải phủ (`chu:'máy'|'ghế'|'tụt'`), nến, vỏ ốc, đĩa cá (`chu:'cả con'|'thân'|'đầu'`), đầu cá, thân cá,
  đĩa trứng, tờ biển, phong bì, tranh ngựa, tranh trên giá (`chu:'khoai'|'bờm'`), bậc gạch, thang, chăn vo, chăn gấp, khay cháo, nắp nồi.
- **Cận đồ** (`cỡ 'vật'`, `vat:`): tay vỗ (`chu:'mẹ'`), khe sàn (`'lông'`), mắt thú, khâu tay, túi áo (`'ngủ'|'ốc'|'nhìn'`), cặp căng (`'mắt'`),
  gỡ ván, dây sắp đứt, chân sóng (`'rụt'`), bàn chải khô. Tiếng khớp tay vỗ: `vonhe@0.25s+vonhe@0.95s+vonhe@1.35s`.
- Tên hằng trong `scenes.js` không được trùng tên engine đang dùng (`H`, `B`, `PH`, `TG`, `TEX`, `SETS`, `DO`, `ITEM`...): báo
  "already been declared" thì đổi tên.
- Người treo dây, bay: `dang:'nhảy',noContact:true,dy`. Đồ đặt trên bàn (`y:.76`) chỉ lọt khung khi `V` từ 1.9, `cy` khoảng 1.33.

## Số cảnh
Khoảng 24-30 cảnh cho mỗi phút, tính cả `hold`, và **không đều nhau**: cảnh cao trào 0,7-1,3 giây, cảnh nói 1,5-2,5 giây, cảnh lắng 3-5 giây.
Một cảnh diễn từ 3 nhịp được dài tới 7 giây: đôi khi giữ máy để nhân vật đổi mặt hay hơn cắt.
Đừng ở một nơi quá 12 cảnh liền.

## Công thức cho một đoạn 8-10 cảnh
1. `toàn`: đang ở đâu, có ai. 2. `hai`: câu hỏi. 3. `cận`: câu đáp tỉnh bơ, `hold:.3-.6`. 4. `qua vai`: người kia
phản ứng. 5. `trung`: đẩy chuyện đi tiếp. 6. `vật`: manh mối. 7. `cận`: mặt đổi từ idle sang shock. 8. `hai`: chốt.
- Ai nói thì thấy người đó. Quay người nghe chỉ khi mặt họ mới là miếng hài.
- Cảnh trên 1,3 giây: hai hoặc ba nhịp. Mặt khởi đầu nhẹ (ngơ, open, dịu), mặt mạnh (shock, tức, cry) để dành cho nhịp sau.
- Người thứ hai trong khung cũng phải có nhịp riêng, trái với người nói.
- Đoạn cao trào: cảnh ngắn dần, `cận` và `trung` xen nhau. Đoạn lắng: `hold` dài, bản ` đêm`, ít người.

## Soát, bắt buộc
Bộ soát chặn các bệnh làm phim nhạt: nhịp cắt đều đều, 50 giây không có chỗ lắng, thiếu cảnh rộng (7%), thiếu cảnh hai người (28%), thiếu cận mặt (12%),
mặt lim dim quá 30%, mặt cười quá 30%, tay chắp ngực quá 30%, cảnh không lời dưới 10%. Sửa cảnh cho đạt, đừng nới số.
`make_clips.js <dự án> --stills` in `Soát cảnh: ... lỗi`. Có `LỖI` thì sửa, **đừng dùng `--force`**. Sau khi có giọng đọc
chạy `--stills` lần nữa vì khi đó mới soát được độ dài. Rồi mở **từng** trang `out/stills_*.jpg` và hỏi cho mỗi ảnh:
1. Mặt có rõ không, có tay, đồ hay cây che mắt không? 2. Có đầu ai bị cắt không? 3. Nhìn ảnh không nghe lời có đoán
được chuyện gì không? 4. Có giống ảnh ngay trước không? Ảnh nào sai thì sửa cảnh đó rồi chụp lại riêng nó
(`--stills <id>`). Chụp mà không mở xem thì chưa tính là đã soát.

## Âm thanh
- `fx` nhận nhiều tiếng, mỗi tiếng đặt đúng chữ đang đọc hoặc đúng giây: `fx:'huyt1@4+huyt2@5+huyt3@6'` (chữ thứ 4, 5, 6),
  `fx:'cop@0.1s+let@0.45s*0.6'` (`*` là độ to). `huyt1@sau0.2` là 0,2 giây sau khi đọc hết câu
  (để tiếng không đè lời; hình dùng `sau(.2)`, và cho `hold` đủ dài để tiếng kêu hết). Số chữ phải khớp với `moc()` của hình, để tiếng và hình bật cùng lúc.
- Tiếng có sẵn: `pop whoosh ding boom`, `dantem` (máy dán tem), `colai` (vật co lại), `gay` (gỗ gãy), `sapcua` (sập cửa), `tim` (nhịp tim), `huyt1`-`huyt4` (huýt sáo, nốt 4 khép câu), `cop` (gót giày), `let` (dép lê),
  `ket` (giày cót két, bản lề), `tach` (công tắc, đèn pin), `vo` (vỗ tay), `sam` (sấm xa).
  `nuot`/`nuotto` (nuốt bé, nuốt to), `onho`/`oto` (ợ), `reo` (bụng réo), `lan` (bi lăn), `vonhe` (tay vỗ nhẹ),
  `phut` (bóng xì hơi), `song` (một con sóng), `maykhau` (máy khâu một hơi), `gach` (bậc gạch rơi), `ngay` (ngáy "khò"), `phi` (thở ra "phì"), `ga` (gà gáy), `gacuc` (gà cục tác), `hore` (đám đông reo hò),
  `hatxi` (hắt xì), `phao` (pháo hoa).
- **Tiếng thật trước, tự dựng sau.** Hiệu ứng lấy từ bản thu thật giấy phép CC0 trong `assets/sfx/` (nguồn ở `assets/sfx/NGUON.md`); chỉ tiếng chưa tìm được bản thu (`huyt1`-`huyt4`, `tim`, `colai`, `reo`, `lan`, `phut`) mới tự dựng.
  Cần tiếng mới: tìm bản thu CC0 (FSD50K) rồi thêm vào bảng `CHON` của `scripts/lay_tieng.py`; không có mới viết hàm trong `render.py` (`tu_dung`).
- **Độ to tự cân theo giọng đọc** (`scripts/muc_tieng.py`): tiếng động luôn thấp hơn lời 6–12 dB, tiếng nền 20 dB. Đừng viết `*` lớn hơn 1 trừ khi thật cần; không dùng tiếng chói hay tiếng to để câu chú ý.
- `amb:` tiếng nền: `mua`, `bien` (sóng), `gio` (gió trên cao), `maykhau` (máy khâu phòng bên). `amb:'mua'` hoặc `amb:'mua*0.5'`: nền cho shot đó; các shot mưa liền nhau tự nối thành một dải, vào ra mềm.
- Chọn nhạc theo cảm xúc bằng `nhac:'vui'`, `nhac:'im'` (xem giong-va-nhac.md). `mu:0` tắt nhạc nền ở shot đó, `mu:.4` nhạc nhỏ. Tắt nhạc trước đoạn đau nhất hoặc lúc cần nghe tiếng động, cho nhạc về khi
  chuyện nhẹ lại. Mỗi video nên có ít nhất một đoạn như vậy.
- Đồ vật hay âm thanh là linh hồn của truyện (tiếng huýt, tiếng bước chân) thì phải nghe thấy thật, không thay bằng `ding`.

## Nhân vật không được lẫn nhau
Hai người trong cùng một truyện phải khác nhau ít nhất hai thứ nhìn thấy ở cỡ 320 px: kiểu tóc, màu kính, ria, màu áo.
Kiểm bằng cảnh cận cạnh nhau. Trùng thì đổi bằng `vai('thay',{hairStyle:'part',...})` ở đầu scenes.js.
Ảnh bìa ban đêm: dùng bối cảnh riêng có `puppet:{}` để người sáng rõ trên nền tối; chữ có dấu (Ố, Ậ, Ă) phải cách mép trên
ít nhất 60 px.
