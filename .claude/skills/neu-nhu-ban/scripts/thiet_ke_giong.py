#!/usr/bin/env python3
"""Dựng giọng riêng cho nhân vật từ lời tả (Qwen3-TTS VoiceDesign, Apache 2.0, chạy trên máy).
  python thiet_ke_giong.py <tệp.json> <thư mục ra> [--lan 2]
Tệp json: {"tyler": {"ta": "Male, 16, American. Soft-spoken, precise, deadpan...", "loi": "Hai ba câu thoại thật của nhân vật."}}
Ra <tên>_1.wav, <tên>_2.wav... Cho người dùng nghe chọn, rồi khai trong project.json:
  "tyler": {"tts": "qwen", "voice": "rieng", "mau": "../giong/tyler.wav", "mau_loi": "đúng lời trong tệp mẫu"}"""
import argparse, json
from pathlib import Path

import tts

ap = argparse.ArgumentParser()
ap.add_argument("tep"), ap.add_argument("ra"), ap.add_argument("--lan", type=int, default=2)
a = ap.parse_args()
import numpy as np, soundfile as sf, torch
may, ra = tts.may_qwen(tts.QWEN_TK, "qwen-thietke"), Path(a.ra)
ra.mkdir(parents=True, exist_ok=True)
for ten, x in json.loads(Path(a.tep).read_text(encoding="utf-8")).items():
    for k in range(a.lan):
        f = ra / f"{ten}_{k + 1}.wav"
        if f.exists():
            continue
        torch.manual_seed(11 + 30 * k)
        y, sr = may.generate_voice_design(text=x["loi"], instruct=x["ta"], language="English", max_new_tokens=60 + 14 * len(x["loi"].split()))
        sf.write(f, np.asarray(y[0], np.float32), sr)
        print(f, f"{len(y[0]) / sr:.1f}s", flush=True)
