"""Nhạc nền chơi bằng nhạc cụ thu mẫu (FluidR3 GM, giấy phép MIT) qua fluidsynth. Giai điệu viết riêng, không vướng bản quyền.
Cài: apt-get install fluidsynth fluid-soundfont-gm. Máy không có thì nhac.py dùng tiếng tổng hợp (nghe giả hơn)."""
import shutil, struct, subprocess, tempfile, zlib
from pathlib import Path

import numpy as np

SR = 48000
SF2 = next((p for p in map(Path, ("/usr/share/sounds/sf2/FluidR3_GM.sf2", "/usr/share/soundfonts/FluidR3_GM.sf2")) if p.exists()), None)
CO = bool(SF2 and shutil.which("fluidsynth"))
TRUONG, THU, DORIAN = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 9, 10]
# giai điệu chủ đề (bậc trong thang, số phách): mọi cảm xúc đều hát lại câu này nên phim có chung một "giọng nhạc"
CHU_DE = [[(0, 1), (2, .5), (4, .5), (5, 1), (4, 1), (3, .5), (2, .5), (1, 1), (4, 2)],
          [(0, 1), (2, .5), (4, .5), (7, 1), (5, 1), (4, 1), (2, 1), (0, 2)],
          [(5, 1.5), (4, .5), (3, 1), (2, 1), (3, .5), (2, .5), (1, 1), (1, 2)],
          [(4, 1), (5, .5), (4, .5), (2, 1), (1, 1), (1, .5), (2, .5), (0, 3)]]
HOP = [[0, 3, 0, 4], [0, 5, 3, 4], [3, 0, 1, 4], [0, 3, 4, 0]]      # vòng hợp âm cho từng câu 4 ô (mỗi câu nhạc hai ô, hát hai lần có biến tấu)


class Ban:
    """Gom nốt rồi ghi thành MIDI. kênh -> nhạc cụ GM."""
    def __init__(s, bpm, rnd):
        s.b, s.rnd, s.n, s.k = 60 / bpm, rnd, [], {}

    def cu(s, kenh, nhac_cu, to=100, trai_phai=64):
        s.k[kenh] = (nhac_cu, to, trai_phai)

    def no(s, kenh, phach, not_, dai, luc):
        t = max(0, phach * s.b + float(s.rnd.normal(0, .006)))
        s.n.append((t, max(.05, dai * s.b), kenh, int(not_), int(np.clip(luc + s.rnd.normal(0, 4), 12, 120))))

    def thu(s, giay):
        ev = [(0, 0, bytes([0xB0 | k, c, v])) for k, (p, to, lr) in s.k.items() for c, v in ((7, to), (10, lr), (91, 46))]
        ev += [(0, 1, bytes([0xC0 | k, p])) for k, (p, _, _) in s.k.items()]
        for t, d, k, m, v in s.n:
            if t < giay:
                ev += [(t, 3, bytes([0x90 | k, m, v])), (t + d, 2, bytes([0x80 | k, m, 0]))]
        ev.sort(key=lambda e: (e[0], e[1]))
        out, truoc = b"", 0
        for t, _, d in ev:
            tick = round(t * 960)          # 480 tick một phách ở 120 bpm: 960 tick mỗi giây
            q, truoc = tick - truoc, tick
            v = [q & 127]
            while q := q >> 7:
                v.append(q & 127 | 128)
            out += bytes(v[::-1]) + d
        out += b"\0\xff\x2f\0"
        with tempfile.TemporaryDirectory() as th:
            mid, wav = Path(th, "a.mid"), Path(th, "a.wav")
            mid.write_bytes(b"MThd" + struct.pack(">IHHH", 6, 0, 1, 480) + b"MTrk" + struct.pack(">I", len(out)) + out)
            subprocess.run(["fluidsynth", "-ni", "-q", "-g", ".7", "-r", str(SR), "-F", str(wav), str(SF2), str(mid)], check=True,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(wav), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"])
        x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
        n = int(giay * SR)
        return np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]


def viet(mood, giay, seed=0):
    rnd = np.random.default_rng([zlib.crc32(mood.encode()), seed])
    goc, thang, bpm = {"vui": (60, TRUONG, 112), "tò mò": (57, DORIAN, 96), "căng": (50, THU, 138), "buồn": (57, THU, 66), "ấm": (55, TRUONG, 82)}[mood]
    B = Ban(bpm, rnd)
    no = lambda bac, q=0: goc + 12 * (q + bac // 7) + thang[bac % 7]
    so_o = int(giay / (4 * B.b)) + 2
    hop = lambda o: HOP[(o // 4) % 4][o % 4]

    def hat(kenh, tu, q, luc, ngan=1.0, moi=2, cau=None):
        """Hát chủ đề: câu 2 ô, cứ `moi` câu thì nghỉ một câu cho lời thoại thở."""
        for c in range((so_o - tu) // 2 + 1):
            if moi and c % (moi + 1) == moi:
                continue
            p = (tu + 2 * c) * 4
            for bac, dai in CHU_DE[(cau if cau is not None else c) % 4]:
                if c >= 4 and rnd.random() < .18:      # lần sau có biến tấu nhẹ
                    bac += int(rnd.choice([-1, 1]))
                B.no(kenh, p, no(bac, q), dai * ngan, luc)
                p += dai
    if mood == "vui":            # nhí nhảnh: dây gảy đi rón rén, kèn cla-ri-nét hát, chuông điểm
        B.cu(0, 32, 88), B.cu(1, 45, 112, 50), B.cu(2, 71, 92, 74), B.cu(3, 13, 84, 84), B.cu(9, 40, 70)
        for o in range(so_o):
            h = hop(o)
            B.no(0, o * 4, no(h, -2), .7, 92), B.no(0, o * 4 + 2, no(h + 4, -2) - 12 * (h + 4 > 6), .7, 80)
            for p in (1, 3):
                for b in (h, h + 2, h + 4):
                    B.no(1, o * 4 + p, no(b), .4, 70)
            if o % 4 == 3:
                for i, b in enumerate((h + 4, h + 5, h + 6, h + 7)):
                    B.no(3, o * 4 + 2 + i * .5, no(b, 1), .4, 62)
            if o >= 2:
                for p in range(4):
                    B.no(9, o * 4 + p + .5, 42, .2, 34)
                B.no(9, o * 4 + 1, 37, .2, 36), B.no(9, o * 4 + 3, 37, .2, 36)
        hat(2, 0 if giay < 7 else 1 if giay < 14 else 2, 1, 80, .62)
    elif mood == "tò mò":        # rình mò: công-tra-bát gảy, kèn pha-gốt, đàn xê-lét-ta trả lời
        B.cu(0, 32, 76), B.cu(1, 70, 110, 54), B.cu(2, 8, 104, 86), B.cu(3, 45, 108, 72), B.cu(9, 40, 58)
        for o in range(so_o):
            h = hop(o) if o % 8 < 6 else [6, 4][o % 2]
            for p, b in ((0, h), (1.5, h + 2), (2, h + 4), (3.5, h + 2)):
                B.no(0, o * 4 + p, no(b, -2) if b < 5 else no(b - 7, -2), .45, 84 if p == 0 else 66)
            if o % 2:
                for i, b in enumerate((h + 4, h + 2, h)):
                    B.no(2, o * 4 + 2.5 + i * .5, no(b, 1), .9, 50)
            for p in (1, 3):
                B.no(3, o * 4 + p, no(h + 2), .3, 48)
                if o >= 2:
                    B.no(9, o * 4 + p, 42, .2, 32)
        hat(1, 1 if giay < 14 else 2, -1, 78, .55, moi=1)
    elif mood == "căng":         # chạy: dây kéo ngắn dồn dập, dây rung, trống định âm
        B.cu(0, 48, 96, 48), B.cu(1, 44, 72, 80), B.cu(2, 47, 100), B.cu(3, 60, 84, 70), B.cu(4, 45, 96, 60)
        for o in range(so_o):
            h = [0, 0, 5, 6, 3, 3, 4, 4][o % 8]
            for i in range(8):
                B.no(4, o * 4 + i * .5, no(h + (0, 0, 2, 0, 4, 0, 2, 0)[i], 0), .3, 84 if i % 4 == 0 else 62)
                B.no(0, o * 4 + i * .5, no(h, -1), .28, 66)
            for b in (h, h + 2, h + 4):
                B.no(1, o * 4, no(b, 1), 4, 46 + min(24, o * 3))
            B.no(2, o * 4, no(h, -1) - 12 * (no(h, -1) > 48), 1, 78)
            if o % 2:
                B.no(2, o * 4 + 3, no(h, -1) - 12 * (no(h, -1) > 48), .5, 60), B.no(2, o * 4 + 3.5, no(h, -1) - 12 * (no(h, -1) > 48), .5, 70)
        hat(3, 2, 0, 74, .95, moi=2)
    elif mood == "buồn":         # một mình: dương cầm thưa, dây ấm vào sau, xen-lô hát
        B.cu(0, 0, 100, 60), B.cu(1, 48, 66, 72), B.cu(2, 42, 84, 50)
        for o in range(so_o):
            h = [0, 5, 2, 6, 3, 0, 5, 4][o % 8]
            B.no(0, o * 4, no(h, -1), 3.8, 54)
            for i, b in enumerate((h + 4, h + 7, h + 9)):
                B.no(0, o * 4 + 1 + i, no(b, -1), 2.4, 40 - 2 * i)
            if o >= 2:
                for b in (h, h + 4, h + 9):
                    B.no(1, o * 4, no(b, -1), 4.1, 40 + min(16, o * 2))
        hat(0, 1, 1, 58, 1.1, moi=1)
        if so_o > 8:
            hat(2, 6, 0, 62, 1.05, moi=1)
    else:                        # ấm: ghi-ta gỗ rải, dương cầm hát, sáo và dây đỡ
        B.cu(0, 24, 100, 46), B.cu(1, 0, 88, 74), B.cu(2, 48, 60, 64), B.cu(3, 73, 72, 84), B.cu(4, 32, 88)
        for o in range(so_o):
            h = hop(o)
            for i, b in enumerate((h, h + 4, h + 7, h + 9, h + 7, h + 4, h + 9, h + 7)):
                B.no(0, o * 4 + i * .5, no(b, -1), 1.2, 66 if i == 0 else 48)
            B.no(4, o * 4, no(h, -2), 1.8, 66), B.no(4, o * 4 + 2.5, no(h, -2), 1, 52)
            if o >= 2:
                for b in (h + 2, h + 4, h + 7):
                    B.no(2, o * 4, no(b), 4.1, 40)
        hat(1, 1 if giay < 14 else 2, 1, 62, .95)
        if so_o > 10:
            hat(3, 8, 1, 56, .95, moi=1, cau=2)
    return B.thu(giay)
