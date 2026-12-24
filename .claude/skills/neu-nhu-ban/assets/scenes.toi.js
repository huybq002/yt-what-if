// Truyện mẫu ngắn: mỗi dòng = một câu + một cảnh. Đọc references/dao-dien.md trước khi viết.
chapter('a','Tiệm lạ');
shot('Nếu như bạn thuê được một con mưa?',canh('phố','toàn',{me:['idle/down','open/point','smug/hip']}),{m:'zoom_in',fx:'whoosh'});
shot('Chú ơi, ở đây bán gì ạ?',canh('cửa hàng','hai',{me:['open/hold','@5:doubt/hip'],chu:['idle/cross','doubt/hip']}),{who:'me'});
shot('Không bán. Cho thuê thôi.',canh('cửa hàng','cận',{chu:['idle/down','@3:smug/point']}),{who:'chu',hold:.3});
shot('Thuê cái gì ạ?',canh('cửa hàng','qua vai',{chu:'idle/down',me:['doubt/chin','open/hold']}),{who:'me'});
shot('Mưa.',canh('cửa hàng','trung',{chu:['det/hip','smug/hold']}),{who:'chu',hold:.5,m:'punch',fx:'boom'});
shot('Mưa to hay mưa nhỏ ạ?',canh('cửa hàng','cận',{me:['shock/up','@4:smile/chin']}),{who:'me'});
shot('Nhỏ thì mười nghìn. To thì mẹ cháu phải ký giấy.',canh('cửa hàng','hai',{me:['open/down','shock/hold'],chu:['idle/hip','@5:det/point']}),{who:'chu'});
chapter('b','Về nhà');
shot('Tối hôm đó, trong bếp nhà bạn có mây.',canh('bếp đêm','toàn',{me:['happy/hold','smug/hip'],me_oi:['idle/down','shock/up']}),{fx:'whoosh'});
shot('Con lại mang cái gì về đấy?',canh('bếp đêm','cận',{me_oi:['doubt/hip','@4:angry/point']}),{who:'me_oi'});
shot('Con thuê ạ. Mai con trả.',canh('bếp đêm','trung',{me:['smile/hold','@4:happy/wave']}),{who:'me',hold:.4});
shot('Trong giấy có một dòng rất nhỏ.',canh('bếp đêm','vật',{},{vat:'tờ giấy',chu:'MƯA\nKHÔNG\nTRẢ LẠI'}),{fx:'ding',hold:.4});
shot('Mẹ ơi. Mẹ có thích tắm mưa không?',canh('bếp đêm','hai',{me:['open/down','@3:smile/shrug'],me_oi:['idle/cross','shock/head']}),{who:'me',hold:.6});
