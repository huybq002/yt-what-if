import json, re, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
MOTIONS = ("zoom_in", "zoom_out", "pan_left", "pan_right", "punch", "shake", "dung", "day", "lui")
CAM_XUC = ("vui", "tò mò", "căng", "buồn", "ấm", "im")   # nhạc nền, xem nhac.py
CAM_DOC = ("vui", "hóm", "tò mò", "căng", "sợ", "giận", "buồn", "nghẹn", "ấm", "khẽ", "gọi")   # cách đọc, xem tts_viet.py
SFX = ("pop", "whoosh", "ding", "boom", "huyt1", "huyt2", "huyt3", "huyt4", "cop", "let", "tach", "ket", "sam", "chuong1", "chuong2", "chuong3", "chuong4", "chuong5", "chuongto", "tink", "cach", "ghe", "cua", "phui", "cuoivit",
       # chỉ có bản thu thật (tieng_that.py)
       "dia", "sach", "lat", "viet", "gach", "nia", "catbanh", "anh", "gay", "dongcua", "chuongcua", "chuong", "bat", "xehoi", "cuahoi", "cuoito")
NEN = ("mua", "phong", "tulanh", "dongho", "pho", "de", "tiec", "hutbui", "dongco", "xebuyt", "san", "lop", "banhrang")   # tiếng nền, "phong+dongho*0.5"
SFX_PART = re.compile(r"(\w+)(?:@(sau)?(\d+(?:\.\d+)?)(s?))?(?:\*(\d*\.?\d+))?")   # "huyt1@4+cop@1.2s*0.5+let@sau0.2"


def sfx_ok(text):
    parts = [SFX_PART.fullmatch(x) for x in text.replace(" ", "").split("+")]
    return all(m and m[1] in SFX for m in parts)


def load(project_dir):
    d = Path(project_dir).resolve()
    p = json.loads((d / "project.json").read_text(encoding="utf-8"))
    seen = set()
    if p.get("lang", "vi") not in ("vi", "en"):
        sys.exit('LỖI: "lang" phải là "vi" hoặc "en"')
    if isinstance(p.get("music"), dict):
        for k, f in p["music"].items():
            if k not in CAM_XUC or not (d / f).exists():
                sys.exit(f"LỖI: music['{k}']: cảm xúc phải là một trong {CAM_XUC} và file {f} phải có trong dự án")
    for scene in p["scenes"]:
        for s in [scene, *scene["shots"]]:
            if s.get("nhac") and s["nhac"] not in CAM_XUC:
                sys.exit(f"LỖI: {s['id']}: nhac phải là một trong {CAM_XUC}")
        for s in scene["shots"]:
            if s["id"] in seen:
                sys.exit(f"LỖI: trùng id shot '{s['id']}'")
            seen.add(s["id"])
            if not s["text"].strip() and not s.get("im"):
                sys.exit(f"LỖI: {s['id']}: không có lời thì phải ghi số giây im lặng, ví dụ {{im:2}}")
            for a in filter(None, (s.get("amb") or "").replace(" ", "").split("+")):
                if a.split("*")[0] not in NEN:
                    sys.exit(f"LỖI: {s['id']}: không có tiếng nền '{a}' (có: {' '.join(NEN)})")
            if s.get("motion", "zoom_in") not in MOTIONS:
                sys.exit(f"LỖI: {s['id']}: motion phải là một trong {MOTIONS}")
            if p.get("lang", "vi") == "vi" and s.get("cam") and s["cam"] not in CAM_DOC:   # tiếng Anh: cam là câu chỉ dẫn tự do
                sys.exit(f"LỖI: {s['id']}: cam phải là một trong {CAM_DOC}")
            if s.get("sfx") and not sfx_ok(s["sfx"]):
                sys.exit(f"LỖI: {s['id']}: sfx {s['sfx']} sai; tiếng có sẵn: {SFX}, cách viết xem dao-dien.md")
    return d, p


def shots(p):
    return [s for scene in p["scenes"] for s in scene["shots"]]
