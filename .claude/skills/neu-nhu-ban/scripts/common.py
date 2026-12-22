import json, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
MOTIONS = ("zoom_in", "zoom_out", "pan_left", "pan_right", "punch", "shake")
SFX = ("pop", "whoosh", "ding", "boom")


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
            if s.get("sfx") and s["sfx"] not in SFX:
                sys.exit(f"LỖI: {s['id']}: sfx phải là một trong {SFX}")
    return d, p


def shots(p):
    return [s for scene in p["scenes"] for s in scene["shots"]]
