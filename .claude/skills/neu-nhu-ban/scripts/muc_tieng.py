"""Độ to của hiệu ứng âm thanh, tính theo giọng đọc (dùng chung cho render.py và lay_tieng.py).

Đo bằng trọng số K (BS.1770): tiếng chói ở dải cao bị tính là to hơn, nên tự bị hạ nhiều hơn."""
import numpy as np

SR = 48000
CHUAN = -24.0      # mức giọng đọc (dB, trọng số K) mà các tiếng được cân theo
DINH = -14.0       # không tiếng nào có đỉnh cao hơn mức này (dBFS) khi giọng ở mức CHUAN
# thấp hơn giọng đọc bao nhiêu dB
DUOI_GIONG = {"ngay": 6, "phi": 10, "onho": 7, "oto": 7, "reo": 8, "nuotto": 7, "gay": 8, "vo": 8, "phut": 9, "maykhau": 10,
              "boom": 6, "sapcua": 6, "sam": 6, "song": 8, "tim": 9,
              "ga": 8, "gacuc": 11, "hore": 9, "hatxi": 8, "phao": 9,
              "tach": 12, "cop": 12, "let": 12, "whoosh": 12, "ding": 11}
MAC_DINH, NEN = 10, 20     # tiếng còn lại; tiếng nền


def _k(x):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    z = np.exp(-2j * np.pi * f / SR)
    h = lambda b, a: (b[0] + b[1] * z + b[2] * z * z) / (1 + a[0] * z + a[1] * z * z)
    H = h((1.53512485958697, -2.69169618940638, 1.19839281085285), (-1.69065929318241, 0.73248077421585)) * h((1, -2, 1), (-1.99004745483398, 0.99007225036621))
    return np.fft.irfft(np.fft.rfft(x) * H, len(x))


def _khung(x, giay=0.2):
    k = int(giay * SR)
    y = np.pad(x, (0, (-len(x)) % k)).reshape(-1, k)
    return 10 * np.log10((y ** 2).mean(1) + 1e-12)


def to_nhat(x):
    """Đoạn 0,2 giây to nhất (dB, trọng số K)."""
    return float(_khung(_k(x)).max())


def muc_giong(voice):
    """Mức lời đọc: trung vị các đoạn 0,2 giây có tiếng nói."""
    k = _khung(_k(voice))
    k = k[k > -45]
    return float(np.median(k)) if len(k) else CHUAN


def can(x, name, nen=False):
    """Đưa một tiếng về đúng mức của nó."""
    g = 10 ** ((CHUAN - (NEN if nen else DUOI_GIONG.get(name, MAC_DINH)) - to_nhat(x)) / 20)
    return (x * min(g, 10 ** (DINH / 20) / (np.abs(x).max() + 1e-12))).astype(np.float32)
