"""Phụ đề để tải lên YouTube và mốc chương, lấy từ lời và giờ đọc thật.
   python3 phu_de.py <dự án>   -> out/phu-de-<lang>.srt, in mốc chương ra màn hình (chạy sau voice.py)"""
import json, math, sys
from pathlib import Path


def gio(s):
    ms = round(s * 1000)
    return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"


d = Path(sys.argv[1])
p = json.loads((d / 'project.json').read_text())
tm = {x['id']: x for x in json.loads((d / 'build/timing.json').read_text())}
cues = []
for c in p['scenes']:
    for s in c['shots']:
        x = tm[s['id']]
        w = x['words']
        a = w[0][1] if w else x['start']
        b = max(w[-1][2] + .25 if w else x['end'], a + .7)   # câu một tiếng vẫn kịp đọc
        cues.append([a, b, s['text']])
for a, b in zip(cues, cues[1:]):
    a[1] = min(a[1], b[0] - .01)
out = d / 'out' / f"phu-de-{p.get('lang', 'vi')}.srt"
out.write_text('\n'.join(f"{i}\n{gio(a)} --> {gio(b)}\n{t}\n" for i, (a, b, t) in enumerate(cues, 1)))
print('XONG:', out, len(cues), 'câu')
for c in p['scenes']:
    t = math.ceil(tm[c['shots'][0]['id']]['start'] - .05)
    print(f"{t//60}:{t%60:02d}", c.get('title', c.get('id')))
