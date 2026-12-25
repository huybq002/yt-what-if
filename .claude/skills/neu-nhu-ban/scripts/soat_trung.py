#!/usr/bin/env python3
"""Soát ý tưởng có bị trùng trên YouTube không, trước khi viết kịch bản. Không cần khóa API.
  python soat_trung.py "what if you could rewind 60 seconds" "câu tìm khác" ...
Mỗi ý tưởng tìm 2-3 cách nói khác nhau (tên hay đặt nhất, vật mang phép, tình huống). Đọc kết quả bằng mắt."""
import json, re, subprocess, sys, time, urllib.parse


def chu(x):
    x = x or {}
    return x.get("simpleText") or "".join(r.get("text", "") for r in x.get("runs", []))


def tim(cau):
    url = "https://www.youtube.com/results?hl=en&gl=US&search_query=" + urllib.parse.quote(cau)
    trang = subprocess.run(["curl", "-s", "-m", "25", "-A", "Mozilla/5.0", "-H", "Accept-Language: en", url],
                           capture_output=True, text=True).stdout
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", trang, re.S)
    if not m:
        sys.exit("LỖI: không đọc được YouTube (mạng chặn hoặc trang đổi). Tìm tay trên youtube.com, đừng coi là không trùng.")
    ra = []

    def di(o):
        if isinstance(o, list):
            for v in o:
                di(v)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k == "videoRenderer":
                    mo_ta = " ".join(chu(s.get("snippetText")) for s in v.get("detailedMetadataSnippets", []))
                    ra.append([chu(v.get("title")), chu(v.get("ownerText")), chu(v.get("lengthText")),
                               chu(v.get("shortViewCountText")), chu(v.get("publishedTimeText")), mo_ta[:120]])
                elif k == "shortsLockupViewModel":
                    ra.append([v.get("accessibilityText", "")[:110], "short"])
                else:
                    di(v)
    di(json.loads(m[1]))
    return ra


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for cau in sys.argv[1:]:
        print("\n##", cau)
        for r in tim(cau)[:14]:
            print(" · ".join(x.replace("\n", " ") for x in r if x))
        time.sleep(2)
