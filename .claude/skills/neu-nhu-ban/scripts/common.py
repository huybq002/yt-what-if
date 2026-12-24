import json, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
MOTIONS = ("zoom_in", "zoom_out", "pan_left", "pan_right", "punch", "shake")
CAM_XUC = ("vui", "tò mò", "căng", "buồn", "ấm", "im")   # nhạc nền, xem nhac.py
SFX = ("pop", "whoosh", "ding", "boom")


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
            if s.get("motion", "zoom_in") not in MOTIONS:
                sys.exit(f"LỖI: {s['id']}: motion phải là một trong {MOTIONS}")
            if s.get("sfx") and s["sfx"] not in SFX:
                sys.exit(f"LỖI: {s['id']}: sfx phải là một trong {SFX}")
    return d, p


def shots(p):
    return [s for scene in p["scenes"] for s in scene["shots"]]
