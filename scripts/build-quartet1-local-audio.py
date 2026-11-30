#!/usr/bin/env python3
"""
Synthesize QUARTET I dialogue audio for local VOICEVOX and AivisSpeech speakers
into public/audio/books/dialogues/quartet-1/.

Usage (run one container at a time):
  podman start voicevox && python3 scripts/build-quartet1-local-audio.py --voicevox && podman stop voicevox
  podman start aivisspeech && python3 scripts/build-quartet1-local-audio.py --aivis && podman stop aivisspeech
"""

import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "books", "dialogues", "quartet-1")
os.makedirs(OUT_DIR, exist_ok=True)


def clean_spoken_text(raw: str) -> str:
    s = re.sub(r"[〈＜][^〉＞]*[〉＞]", "", raw)
    s = re.sub(r"[［\[][^\]］]*[］\]]", "", s)
    s = re.sub(r"\{([^|{}]+)\|([^{}]+)\}", r"\1", s)
    return re.sub(r"\s+", " ", s).strip()


def wait_for_engine(base_url: str, timeout_sec: int = 35):
    deadline = time.time() + timeout_sec
    last_err = None
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(f"{base_url}/speakers", timeout=10):
                return
        except (ConnectionError, urllib.error.URLError, TimeoutError) as e:
            last_err = e
            time.sleep(1.5)
    raise RuntimeError(f"Engine at {base_url} not ready within {timeout_sec}s: {last_err}")


def synth_line(base_url: str, text: str, speaker_id: int, out_opus: str, dereverb: bool = False) -> bool:
    if os.path.exists(out_opus) and os.path.getsize(out_opus) > 400:
        return True
    q_url = f"{base_url}/audio_query?text={urllib.parse.quote(text)}&speaker={speaker_id}"
    req1 = urllib.request.Request(q_url, method="POST")
    with urllib.request.urlopen(req1, timeout=20) as r1:
        q = json.loads(r1.read().decode("utf-8"))
    s_url = f"{base_url}/synthesis?speaker={speaker_id}"
    req2 = urllib.request.Request(
        s_url,
        data=json.dumps(q).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req2, timeout=45) as r2:
        wav = r2.read()
    tmp_wav = out_opus + ".tmp.wav"
    with open(tmp_wav, "wb") as f:
        f.write(wav)
    try:
        cmd = ["ffmpeg", "-y", "-i", tmp_wav]
        if dereverb:
            # Gentle dereverb / tail-echo reduction for Rotejin (管理人)
            cmd += ["-af", "highpass=f=110,lowpass=f=6800,afftdn=nf=-22:tn=1"]
        cmd += ["-c:a", "libopus", "-b:a", "32k", out_opus]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        return os.path.exists(out_opus) and os.path.getsize(out_opus) > 400
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)


def main():
    args = set(sys.argv[1:])
    do_vv = "--voicevox" in args or not args
    do_aivis = "--aivis" in args or not args

    with open("scripts/lib/quartet1-voice-cast.json", encoding="utf-8") as f:
        cast = json.load(f)["speakers"]
    with open("public/data/v1/books/quartet-1.json", encoding="utf-8") as f:
        book = json.load(f)

    targets = []
    for lesson in book["lessons"]:
        for scene in lesson.get("dialogues") or []:
            for idx, line in enumerate(scene["lines"]):
                cfg = cast.get(line["speakerJa"])
                if not cfg:
                    continue
                eng = cfg["engine"]
                if (eng == "voicevox" and do_vv) or (eng == "aivis" and do_aivis):
                    targets.append((eng, cfg["speakerId"], bool(cfg.get("dereverb")), scene["id"], idx, line["speakerJa"], clean_spoken_text(line["ja"])))

    if do_vv:
        print("Waiting for VOICEVOX at http://127.0.0.1:50021 ...")
        wait_for_engine("http://127.0.0.1:50021")
    if do_aivis:
        print("Waiting for AivisSpeech at http://127.0.0.1:10101 ...")
        wait_for_engine("http://127.0.0.1:10101")

    ok_count = 0
    for n, (eng, sp_id, dereverb, scene_id, idx, speaker_ja, text) in enumerate(targets, 1):
        base_url = "http://127.0.0.1:50021" if eng == "voicevox" else "http://127.0.0.1:10101"
        out_opus = os.path.join(OUT_DIR, f"{scene_id}-{idx}.opus")
        try:
            ok = synth_line(base_url, text, sp_id, out_opus, dereverb=dereverb)
            if ok:
                ok_count += 1
            print(f"[{n}/{len(targets)}] {scene_id}-{idx}.opus ({eng}:{sp_id} {speaker_ja}): {'OK' if ok else 'FAIL'}")
        except Exception as e:
            print(f"[{n}/{len(targets)}] {scene_id}-{idx}.opus ({eng}:{sp_id} {speaker_ja}): FAIL ({e})")

    print(f"\nDone: {ok_count}/{len(targets)} local clips ready in {OUT_DIR}")


if __name__ == "__main__":
    main()
