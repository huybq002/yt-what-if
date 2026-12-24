import json, re, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
MOTIONS = ("zoom_in", "zoom_out", "pan_left", "pan_right", "punch", "shake")
SFX = ("pop", "whoosh", "ding", "boom", "huyt1", "huyt2", "huyt3", "huyt4", "cop", "let", "tach", "ket", "sam")
SFX_PART = re.compile(r"(\w+)(?:@(sau)?(\d+(?:\.\d+)?)(s?))?(?:\*(\d*\.?\d+))?")   # "huyt1@4+cop@1.2s*0.5+let@sau0.2"


def sfx_ok(text):
    parts = [SFX_PART.fullmatch(x) for x in text.replace(" ", "").split("+")]
    return all(m and m[1] in SFX for m in parts)


def load(project_dir):
    d = Path(project_dir).resolve()
    p = json.loads((d / "project.json").read_text(encoding="utf-8"))
    seen = set()
    for scene in p["scenes"]:
        for s in scene["shots"]:
            if s["id"] in seen:
                sys.exit(f"LỖI: trùng id shot '{s['id']}'")
            seen.add(s["id"])
            if s.get("motion", "zoom_in") not in MOTIONS:
                sys.exit(f"LỖI: {s['id']}: motion phải là một trong {MOTIONS}")
            if s.get("sfx") and not sfx_ok(s["sfx"]):
                sys.exit(f"LỖI: {s['id']}: sfx {s['sfx']} sai; tiếng có sẵn: {SFX}, cách viết xem dao-dien.md")
    return d, p


def shots(p):
    return [s for scene in p["scenes"] for s in scene["shots"]]
