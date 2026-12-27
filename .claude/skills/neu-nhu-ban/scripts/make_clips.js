// Vẽ từng shot từ <dự án>/scenes.js thành clips/<id>.mp4 đúng độ dài giọng đọc.
//   node make_clips.js <dự án>                  vẽ tất cả (chạy sau voice.py)
//   node make_clips.js <dự án> s1a s2b          vẽ lại vài shot
//   node make_clips.js <dự án> --changed        chỉ vẽ cảnh mới, đã sửa hoặc đổi độ dài
//   node make_clips.js <dự án> --stills         chỉ chụp 1 khung mỗi shot -> out/stills_*.jpg
//   node make_clips.js <dự án> --sync           ghi shot() trong scenes.js vào project.json
//   node make_clips.js <dự án> --thumb          SCENES.thumb -> out/thumbnail.jpg
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const { createRequire } = require('module');
const crypto = require('crypto');

function loadPlaywright() {
  try { return require('playwright'); } catch (e) {}
  try { return createRequire(path.join(process.cwd(), 'x.js'))('playwright'); } catch (e) {}
  console.error('LỖI: thiếu Playwright. Chạy: npm install playwright && npx playwright install chromium');
  process.exit(1);
}

(async () => {
  const args = process.argv.slice(2);
  const stills = args.includes('--stills'), sync = args.includes('--sync'), thumb = args.includes('--thumb'), changed = args.includes('--changed');
  const [project, ...only] = args.filter(a => !a.startsWith('--'));
  if (!project) { console.error('Dùng: node make_clips.js <dự án> [--stills] [id...]'); process.exit(1); }
  const dir = path.resolve(project);
  const p = JSON.parse(fs.readFileSync(path.join(dir, 'project.json'), 'utf8'));
  const shots = p.scenes.flatMap(s => s.shots);
  const tall = p.format === 'short';   // short dọc 1080x1920
  const stage3d = p.look === 'stage';   // bối cảnh 3D + con rối 2D (stage.js, puppet.js)
  const [cw, ch] = tall ? [1080, 1920] : [1920, 1080];
  const timingFile = path.join(dir, 'build', 'timing.json');
  const timing = fs.existsSync(timingFile) ? JSON.parse(fs.readFileSync(timingFile, 'utf8')) : null;
  if (!timing && !stills && !sync && !thumb) { console.error('LỖI: chưa có build/timing.json, chạy voice.py trước'); process.exit(1); }
  const frames = id => {
    const tm = timing && timing.find(x => x.id === id);
    if (!tm && !stills) throw new Error(`${id} không có trong timing.json, chạy lại voice.py`);
    return tm ? Math.round(tm.end * 30) - Math.round(tm.start * 30) : 90;
  };

  const b = await loadPlaywright().chromium.launch(
    { ...(process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH }),
      ...(stage3d && { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }) });
  const font = fs.readFileSync(path.join(__dirname, '..', 'assets', 'BeVietnamPro-ExtraBold.ttf')).toString('base64');
  const bang = p.bang_mau || 'trong sáng';   // màu mặc định của kênh Việt; "gốc" = màu cũ đậm
  async function newPage() {
    const pg = await b.newPage();
    const errors = [];
    pg.on('pageerror', e => errors.push(e.message));
    await pg.setContent(`<style>@font-face{font-family:BVP;src:url(data:font/ttf;base64,${font})}</style><canvas id="c" width="${cw}" height="${ch}"></canvas>`);
    await pg.evaluate(() => document.fonts.load('40px BVP'));
    await pg.evaluate(([l, t]) => { window.LANG = l; window.TUOI = t; }, [p.lang || 'vi', p.tuoi || '']);
    await pg.addScriptTag({ path: path.join(__dirname, 'engine.js') });
    if (stage3d) for (const f of ['../assets/three.min.js', 'stage.js', 'mayquay.js', 'puppet.js', 'daocu.js', 'daocu2.js', 'sets.js', 'director.js'])
      await pg.addScriptTag({ path: path.join(__dirname, f) });
    if (stage3d && bang !== 'gốc') await pg.evaluate(m => bangMau(m), bang);   // bảng màu cả phim, xem BANGMAU trong stage.js
    await pg.evaluate(([w, n]) => { window.WORDS = w; window.PLATE_N = n; },
      [Object.fromEntries((timing || []).map(x => [x.id, x.words.map(([w, a, b]) => [a - x.start, b - x.start, w])])), stills ? 5 : 18]);
    if (p.base) {   // mượn đạo cụ, nhân vật và cảnh của video dài; chương của nó không tính vào dự án này
      await pg.addScriptTag({ path: path.resolve(dir, p.base) });
      await pg.evaluate(() => { CHAPTERS.length = 0; });
    }
    await pg.addScriptTag({ path: path.join(dir, 'scenes.js') });
    if (errors.length) throw new Error('scenes.js lỗi: ' + errors.join('; '));
    return pg;
  }
  const first = await newPage();
  if (sync) {   // scenes.js dùng chapter()/shot() -> ghi lời, motion, sfx vào project.json
    const chapters = await first.evaluate(() => CHAPTERS.map(c => ({ ...c, shots: c.shots.map(s => ({ ...s, ...(SCENES[s.id].draw.canh && !s.motion && { motion: 'auto' }) })) })));   // canh(): máy quay do director.js tự lái
    if (!chapters.length) throw new Error('scenes.js không dùng chapter()/shot(), không có gì để đồng bộ');
    const cycle = ['zoom_in', 'zoom_out', 'zoom_in', 'pan_right', 'zoom_out', 'pan_left'];
    const all = chapters.flatMap(c => c.shots);
    all.forEach((s, i) => { s.motion = s.motion || cycle[i % cycle.length]; });
    for (let i = 2; i < all.length; i++)
      if (all[i].motion !== 'auto' && all[i].motion === all[i - 1].motion && all[i].motion === all[i - 2].motion)
        all[i - 1].motion = all[i].motion === 'zoom_out' ? 'zoom_in' : 'zoom_out';
    p.scenes = chapters;
    fs.writeFileSync(path.join(dir, 'project.json'), JSON.stringify(p, null, 1));
    console.log(`XONG: ${chapters.length} chương, ${all.length} shot -> project.json`);
    return b.close();
  }
  const have = await first.evaluate(() => Object.keys(SCENES));
  if (thumb) {   // cảnh SCENES.thumb -> out/thumbnail.jpg 1280x720
    if (!have.includes('thumb')) throw new Error('scenes.js chưa có SCENES.thumb');
    const url = await first.evaluate(() => frame('thumb', 'zoom_in', 0, 1));
    fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
    const out = path.join(dir, 'out', 'thumbnail.jpg');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', '-', '-vf', "scale='if(gt(ih,iw),1080,1280)':'if(gt(ih,iw),1920,720)'", '-q:v', '2', out],
      { input: Buffer.from(url.split(',')[1], 'base64') });
    console.log(`XONG: ${out}`);
    return b.close();
  }
  if (stage3d) {   // luật dựng cảnh, tự soát để ai viết cảnh cũng ra cùng một chất lượng
    const info = await first.evaluate(() => Object.fromEntries(Object.entries(SCENES).filter(([, c]) => c.draw.canh).map(([id, c]) => [id, { ...c.draw.canh, who: c.who, mien: c.mien }])));
    const err = [], warn = [], q = shots.map(s => ({ id: s.id, text: s.text, giay: timing ? frames(s.id) / 30 : 0, ...info[s.id] }));
    if (Object.keys(info).length) {
      for (let i = 2; i < q.length; i++) {
        if (q[i].co && q[i].co === q[i - 1].co && q[i].co === q[i - 2].co) err.push(`${q[i].id}: ba cảnh liền cùng cỡ "${q[i].co}", đổi một cảnh sang cỡ khác`);
        if (q[i].mat && q[i].mat === q[i - 1].mat && q[i].mat === q[i - 2].mat) err.push(`${q[i].id}: ba cảnh liền cùng nét mặt "${q[i].mat}"`);
      }
      const im = q.filter(s => s.co && s.co !== 'vật' && s.giay > 1.3 && s.nhip < 2), dai = q.filter(s => s.co && s.co !== 'vật' && s.giay > 1.3);
      if (dai.length > 4 && im.length > dai.length * .25) err.push(`${im.length}/${dai.length} cảnh trên 1,3 giây chỉ có một nhịp tư thế (tối đa 25%): ${im.slice(0, 12).map(s => s.id).join(' ')}`);
      for (const s of q) if (s.who && s.ids && s.co !== 'vật' && !s.ids.includes(s.who)) warn.push(`${s.id}: "${s.who}" đang nói mà không có trong hình (chỉ nên khi cố ý quay người nghe)`);
      for (const s of q) if (s.giay > (s.nhip >= 3 || !(s.text || '').trim() ? 7 : 4.8)) err.push(`${s.id}: dài ${s.giay.toFixed(1)} giây; tách câu, hoặc diễn từ 3 nhịp trong một cảnh (tối đa 7 giây)`);
      let day = 0; for (let i = 0; i < q.length; i++) { day = i && q[i].ten && q[i].ten === q[i - 1].ten ? day + 1 : 1; if (day === 13) warn.push(`${q[i].id}: 13 cảnh liền ở "${q[i].ten}", cho nhân vật đi chỗ khác, thêm {goc:1} hoặc xen cảnh nơi khác`); }
      const tu = q.filter(s => !s.co).length; if (tu > q.length * .2) warn.push(`${tu}/${q.length} cảnh không dùng canh()`);
      const tb = q.reduce((a, s) => a + s.giay, 0) / q.length; if (timing && tb > 3.3) err.push(`cảnh trung bình ${tb.toFixed(1)} giây, cần tối đa 3,3`);
      /* con mắt đạo diễn: nhịp có nhanh có chậm, có xa có gần, có diễn hai người, mặt có đổi */
      if (timing && !tall && q.length > 12) {
        const lech = Math.sqrt(q.reduce((a, s) => a + (s.giay - tb) ** 2, 0) / q.length) / tb; if (lech < .32) err.push(`nhịp cắt đều đều (lệch ${lech.toFixed(2)}, cần từ 0,32): cho cảnh cao trào ngắn dưới 1,3 giây, cảnh lắng giữ 3 đến 5 giây`);
        let cho = 0; for (const s of q) { cho += s.giay; if (s.giay >= 3) cho = 0; else if (cho > 50) { err.push(`${s.id}: 50 giây liền không có cảnh nào giữ từ 3 giây, người xem không kịp cảm; thêm một cảnh lắng`); cho = 0; } }
      }
      if (q.length > 20) {
        const c = q.filter(s => s.co && s.co !== 'vật'), pt = (n, m) => Math.round(n / Math.max(1, m) * 100), kieu = (ten, f, min, sua) => { const k = pt(c.filter(f).length, c.length); if (k < min) err.push(`${ten} chỉ ${k}%, cần từ ${min}%: ${sua}`); };
        kieu('cảnh rộng (thấy cả nơi chốn)', s => s.V >= 2.9, 7, "dùng 'toàn' hoặc {V:3.2} lúc đổi nơi, lúc nhân vật cô đơn");
        kieu('cảnh có từ hai người', s => (s.ids || []).length > 1, 28, "dùng 'hai', 'sâu', 'qua vai' để thấy họ phản ứng với nhau");
        kieu('cảnh sát mặt', s => ['cận', 'mắt'].includes(s.co), 12, "dành cho lúc nhân vật quyết định hoặc đau");
        const mat = c.flatMap(s => s.mats || []), tay = c.flatMap(s => s.tays || []), lim = pt(mat.filter(m => ['idle', 'smug', 'doubt', 'lim', 'mệt'].includes(m)).length, mat.length), cuoi = pt(mat.filter(m => ['smile', 'happy', 'cười'].includes(m)).length, mat.length), hold = pt(tay.filter(x => x === 'hold' || x === 'hold,hold').length, tay.length);
        if (lim > 30) err.push(`mặt lim dim (idle, smug, doubt) ${lim}%, tối đa 30%: đổi sang ngơ, lo, dịu, tự hào, hờn...`);
        if (cuoi > 30) err.push(`mặt cười ${cuoi}%, tối đa 30%`);
        if (hold > 30) err.push(`tay chắp trước ngực (hold) ${hold}%, tối đa 30%: cho tay làm việc thật (cầm, chỉ, chống hông, giấu sau lưng)`);
        const cau = q.filter(s => !(s.text || '').trim()).length; if (pt(cau, q.length) < 10) err.push(`cảnh không lời chỉ ${pt(cau, q.length)}%, cần từ 10%: để hình tự kể`);
      }
      const loi = q.filter(s => (s.text || '').trim()), noi = loi.filter(s => s.who).length / Math.max(1, loi.length); if (noi < .5) err.push(`lời nhân vật chỉ ${Math.round(noi * 100)}% số câu, cần từ 50%`);
      const gan = q.filter(s => ['cận', 'mắt', 'trung', 'qua vai', 'sâu'].includes(s.co) || s.gan).length / q.length; if (q.length > 8 && gan < .35) err.push(`cảnh gần (cận, trung, qua vai) chỉ ${Math.round(gan * 100)}%, cần từ 35%`);
      const noiChon = new Set(q.map(s => s.ten).filter(Boolean)).size; if (q.length > 60 && noiChon < 4) err.push(`chỉ có ${noiChon} bối cảnh, video dài cần ít nhất 4`);
      // hình phải vẽ điều lời đang kể: lời nhắc đồ vật, con vật, hành động nào thì cảnh đó (hoặc 2 cảnh trước, 1 cảnh sau) phải có
      const tv = await first.evaluate(() => typeof TUVAT === 'undefined' ? [] : TUVAT.map(([r, ...n]) => [r.source, r.flags, n]));
      q.forEach((s, i) => { if (s.mien) return; const gan2 = q.slice(Math.max(0, i - 2), i + 2).flatMap(x => x.nhan || []);
        for (const [src, fl, n] of tv) { const m = new RegExp(src, fl).exec(s.text || ''); if (!m || n.some(x => gan2.includes(x))) continue;
          if (s.who && n[0][0] === '~') continue; (s.who ? warn : err).push(`${s.id}: lời nhắc "${m[0]}" mà hình không có (${n.join(' / ')}): "${s.text}"`); } });
      const don = q.filter(s => s.don); if (q.length > 20 && don.length > q.length * .45) err.push(`${don.length}/${q.length} cảnh chỉ có một người đứng nói (tối đa 45%): thêm dáng, đồ vật, người thứ hai: ${don.slice(0, 14).map(s => s.id).join(' ')}`);
      for (const w of warn) console.log('CẢNH BÁO:', w);
      for (const e of err) console.log('LỖI:', e);
      console.log(`Soát cảnh: ${err.length} lỗi, ${warn.length} cảnh báo`);
      if (err.length && !stills && !args.includes('--force')) throw new Error('sửa các lỗi trên rồi chạy lại (chạy --stills để xem hình)');
    }
  }
  const missing = shots.filter(s => !have.includes(s.id)).map(s => s.id);
  if (missing.length) throw new Error('scenes.js thiếu cảnh cho shot: ' + missing.join(', '));

  let queue = shots.filter(s => !only.length || only.includes(s.id));
  // dấu vân tay từng clip (hàm vẽ + máy quay) để --changed biết cảnh nào đã đổi
  const goc = fs.readFileSync(path.join(dir, 'scenes.js'), 'utf8').split('\n');   // kèm nguyên văn lệnh shot(): bắt được cả tham số của hàm tạo hiệu ứng
  const dong = await first.evaluate(() => Object.fromEntries(Object.entries(SCENES).map(([id, c]) => [id, c.draw.canh ? c.dong : 0])));
  const moi = Object.values(dong).filter(Boolean).sort((a, b) => a - b);
  const nguon = id => dong[id] ? goc.slice(dong[id] - 1, Math.min(moi.find(x => x > dong[id]) ?? goc.length + 1, dong[id] + 40) - 1).filter(l => !/^\s*(\/\/|chapter\()/.test(l)).join('\n') : '';
  const code = await first.evaluate(() => Object.fromEntries(Object.entries(SCENES).map(
    ([id, c]) => [id, [String(c.draw), c.focus, c.zoom, c.hit, ...(c.who ? [c.who] : [])].join('|')])));
  const bien = await first.evaluate(() => JSON.stringify(BIEN));   // chữ biển hiệu đổi thì vẽ lại clip và nền
  const mark = s => crypto.createHash('sha1').update(code[s.id] + nguon(s.id) + '|' + (s.motion || 'zoom_in') + bien + bang).digest('hex');
  const markFile = s => path.join(dir, 'clips', `${s.id}.json`);
  if (changed && !stills) {
    queue = queue.filter(s => {
      if (!fs.existsSync(path.join(dir, 'clips', `${s.id}.mp4`)) || !fs.existsSync(markFile(s))) return true;
      const old = JSON.parse(fs.readFileSync(markFile(s), 'utf8'));
      return old.key !== mark(s) || Math.abs(old.frames - frames(s.id)) > 2;
    });
    console.log(`${queue.length}/${shots.length} cảnh cần vẽ lại (sửa hàm dùng chung hoặc engine.js thì bỏ --changed)`);
  }
  // nền 3D vẽ một lần cho mỗi góc máy rồi cất ở build/plates; sửa nhân vật không phải vẽ lại nền
  const plateDir = path.join(dir, 'build', 'plates'), busy = new Map();
  const setsCode = stage3d ? ['stage.js', 'sets.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('') : '';
  if (stage3d) fs.mkdirSync(plateDir, { recursive: true });
  async function plates(pg, s, n) {
    if (!stage3d) return;
    const need = await pg.evaluate(([id, m, d]) => { window.PLATE_ASK = []; try { frame(id, m, d * 0.5, d); } finally { const q = window.PLATE_ASK; window.PLATE_ASK = null; return q; } },
      [s.id, s.motion || 'zoom_in', n / 30]);
    for (const [key, code] of need) {
      const file = path.join(plateDir, crypto.createHash('sha1').update([key, code, setsCode, bien, tall, stills ? 5 : 18].join('|')).digest('hex') + '.jpg');
      if (busy.has(file)) await busy.get(file);
      if (!fs.existsSync(file)) {
        let free; busy.set(file, new Promise(r => { free = r; }));
        try {
          const urls = await pg.evaluate(k => { stage(...JSON.parse(k)); const q = PLATES.get(k); return [q.toDataURL('image/jpeg', 0.96), q.z.toDataURL('image/png'), ...q.fronts.map(f => f.toDataURL('image/webp', 0.95))]; }, key);
          fs.writeFileSync(`${file}.z.png`, Buffer.from(urls[1].split(',')[1], 'base64'));   // độ sâu, để máy quay di chuyển thật
          urls.slice(2).forEach((u, i) => fs.writeFileSync(`${file}.${i}.webp`, Buffer.from(u.split(',')[1], 'base64')));
          fs.writeFileSync(file, Buffer.from(urls[0].split(',')[1], 'base64'));   // ghi sau cùng: có tệp này nghĩa là đủ lớp
        } finally { free(); busy.delete(file); }
      }
      const near = JSON.parse(key)[1].near, layers = [file, `${file}.z.png`, ...(near === undefined ? [] : [].concat(near)).map((_, i) => `${file}.${i}.webp`)];
      await pg.evaluate(async ([k, all]) => { if (PLATES.has(k)) return;
        const [c, z, ...fronts] = await Promise.all(all.map(async u => { const im = new Image(); im.src = u; await im.decode();
          const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c; })); c.fronts = fronts; c.z = z;
        PLATES.set(k, c); if (PLATES.size > 4) { const o = PLATES.keys().next().value; boNen(PLATES.get(o)); PLATES.delete(o); } }, [key, layers.map((f, i) => `data:image/${['jpeg', 'png'][i] || 'webp'};base64,` + fs.readFileSync(f).toString('base64'))]);
    }
  }
  const draw = (pg, s, i, n) => pg.evaluate(a => frame(...a), [s.id, s.motion || 'zoom_in', i / 30, n / 30])
    .catch(e => { throw new Error(`shot ${s.id}: ${e.message.split('\n')[0]}`); })
    .then(url => Buffer.from(url.split(',')[1], 'base64'));

  if (stills) {
    const out = path.join(dir, 'build', 'stills');
    fs.rmSync(out, { recursive: true, force: true });
    fs.mkdirSync(out, { recursive: true });
    fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
    let next = 0;
    await Promise.all([...Array(Math.min(4, os.cpus().length, queue.length)).keys()].map(async w => {
      const pg = w ? await newPage() : first;
      for (let k; (k = next++) < queue.length;) {
        const n = frames(queue[k].id);
        await plates(pg, queue[k], n);
        fs.writeFileSync(path.join(out, String(k).padStart(4, '0') + '.jpg'), await draw(pg, queue[k], Math.floor(n * 0.7), n));
      }
    }));
    for (let page = 0; page * 18 < queue.length; page++) {
      const sheet = path.join(dir, 'out', `stills_${page + 1}.jpg`);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-start_number', String(page * 18), '-i', path.join(out, '%04d.jpg'),
        '-vf', tall ? 'scale=270:480,tile=6x3' : 'scale=480:270,tile=3x6', '-frames:v', '1', '-update', '1', sheet]);
      console.log('XONG:', sheet, `(shot ${queue[page * 18].id} → ${queue[Math.min(queue.length, page * 18 + 18) - 1].id}, trái sang phải, trên xuống)`);
    }
  } else {
    fs.mkdirSync(path.join(dir, 'clips'), { recursive: true });
    const total = queue.length;
    const workers = Math.min(4, os.cpus().length, total);   // 0 khi không có gì đổi
    await Promise.all([...Array(workers).keys()].map(async w => {
      const pg = w ? await newPage() : first;
      for (let s; (s = queue.shift());) {
        const n = frames(s.id), out = path.join(dir, 'clips', `${s.id}.mp4`);
        fs.rmSync(markFile(s), { force: true });
        await plates(pg, s, n);
        const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264',
          '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
        const closed = new Promise(r => ff.on('close', r));
        for (let i = 0; i < n; i++) {
          if (!ff.stdin.write(await draw(pg, s, i, n))) await new Promise(r => ff.stdin.once('drain', r));
        }
        ff.stdin.end();
        if (await closed) throw new Error(`ffmpeg lỗi ở shot ${s.id}`);
        fs.writeFileSync(markFile(s), JSON.stringify({ key: mark(s), frames: n }));
      }
    }));
    console.log(`XONG: ${total} clip trong ${path.join(dir, 'clips')}`);
  }
  await b.close();
})().catch(e => { console.error('LỖI:', e.message); process.exit(1); });
