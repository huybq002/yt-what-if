"""Phụ đề nhiều thứ tiếng để tải lên YouTube và mốc chương, theo giờ đọc thật (chạy sau voice.py).
   python3 phu_de.py <dự án>   -> out/phu-de-<tiếng>.srt cho tiếng gốc và mỗi file dich/<tiếng>.json
   dich/<tiếng>.json: {"a_01": "câu dịch", ...}, đủ mọi shot."""
import json, math, sys
from pathlib import Path

DONG, NHANH = 42, 21   # ký tự mỗi dòng; ký tự mỗi giây, hơn nữa là đọc không kịp


def gio(s):
    ms = round(s * 1000)
    return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"


def ngat(t):
    """Dài hơn một dòng thì chia hai dòng cân nhau."""
    if len(t) <= DONG:
        return t
    w = t.split(' ')
    return min((' '.join(w[:i]) + '\n' + ' '.join(w[i:]) for i in range(1, len(w))),
               key=lambda x: max(map(len, x.split('\n'))))


d = Path(sys.argv[1])
p = json.loads((d / 'project.json').read_text())
tm = {x['id']: x for x in json.loads((d / 'build/timing.json').read_text())}
shots = [s for c in p['scenes'] for s in c['shots'] if s['text'].strip()]   # cảnh không lời thì không có phụ đề
ban = {p.get('lang', 'vi'): {s['id']: s['text'] for s in shots}}
for f in sorted((d / 'dich').glob('*.json')):
    ban[f.stem] = json.loads(f.read_text())
loi = 0
for tieng, cau in ban.items():
    thieu = [s['id'] for s in shots if not cau.get(s['id'], '').strip()]
    thua = [k for k in cau if k not in tm]
    if thieu or thua:
        print(f"LỖI {tieng}: thiếu {thieu} thừa {thua}"); loi = 1; continue
    dau = [tm[s['id']]['words'][0][1] if tm[s['id']]['words'] else tm[s['id']]['start'] for s in shots]
    het, ra = tm[shots[-1]['id']]['end'], []
    for i, s in enumerate(shots):
        x, t = tm[s['id']], cau[s['id']].strip()
        noi = x['words'][-1][2] if x['words'] else x['end']
        tran = dau[i + 1] - .04 if i + 1 < len(shots) else het
        cuoi = min(max(noi + .25, dau[i] + max(.8, len(t) / 16)), tran)   # giữ lâu hơn nếu câu dịch dài
        if len(t) / (cuoi - dau[i]) > NHANH:
            print(f"CẢNH BÁO {tieng} {s['id']}: {len(t)/(cuoi-dau[i]):.0f} ký tự/giây, rút gọn: {t}")
        khoi = ngat(t)
        if max(map(len, khoi.split('\n'))) > DONG:
            print(f"CẢNH BÁO {tieng} {s['id']}: dòng dài hơn {DONG} ký tự: {t}")
        ra.append(f"{i+1}\n{gio(dau[i])} --> {gio(cuoi)}\n{khoi}\n")
    out = d / 'out' / f"phu-de-{tieng}.srt"
    out.parent.mkdir(exist_ok=True)
    out.write_text('\n'.join(ra), encoding='utf-8')
    print('XONG:', out, len(ra), 'câu')
moc = [(math.ceil(tm[c['shots'][0]['id']]['start'] - .05), c.get('title', c.get('id'))) for c in p['scenes']] + [(int(max(x['end'] for x in tm.values())), '')]
for (t, ten), (sau, _) in zip(moc, moc[1:]):     # YouTube bỏ cả danh sách nếu có chương ngắn hơn 10 giây
    print(f"{t//60}:{t%60:02d}", ten) if sau - t >= 10 or t == 0 else print(f"(bỏ khỏi mô tả, ngắn hơn 10 giây: {ten})")
sys.exit(loi)
