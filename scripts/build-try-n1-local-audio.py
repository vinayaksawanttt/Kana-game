#!/usr/bin/env python3
"""
Synthesize VOICEVOX and AivisSpeech dialogue/listening lines for TRY! JLPT N1
into public/audio/books/dialogues/try-n1/.

Run one container at a time to avoid memory pressure:
  podman start voicevox && python3 scripts/build-try-n1-local-audio.py --voicevox && podman stop voicevox
  podman start aivisspeech && python3 scripts/build-try-n1-local-audio.py --aivis && podman stop aivisspeech
"""

import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "books", "dialogues", "try-n1")
os.makedirs(OUT_DIR, exist_ok=True)


def clean_spoken(raw: str) -> str:
    s = raw.replace("**", "").strip()
    s = re.sub(r"^[「『](.*)[」』]$", r"\1", s)
    return re.sub(r"\s+", " ", s).strip()


def synth(base_url: str, text: str, speaker_id: int, out_opus: str) -> None:
    if os.path.exists(out_opus) and os.path.getsize(out_opus) > 400:
        return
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
        subprocess.run(
            ["ffmpeg", "-y", "-i", tmp_wav, "-c:a", "libopus", "-b:a", "32k", out_opus],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "--both"
    target_engines = set()
    if mode in ("--voicevox", "--both"):
        target_engines.add("voicevox")
    if mode in ("--aivis", "--both"):
        target_engines.add("aivis")

    with open("scripts/lib/try-n1-voice-cast.json", encoding="utf-8") as f:
        cast = json.load(f)
    with open("public/data/v1/books/try-n1.json", encoding="utf-8") as f:
        book = json.load(f)

    ok = 0
    fail = 0
    for lesson in book.get("lessons", []):
        for scene in lesson.get("dialogues", []):
            for idx, line in enumerate(scene.get("lines", [])):
                spec = cast["speakers"].get(line["speaker"])
                if not spec or spec["engine"] not in target_engines:
                    continue
                base_url = "http://127.0.0.1:50021" if spec["engine"] == "voicevox" else "http://127.0.0.1:10101"
                out_opus = os.path.join(OUT_DIR, f"{scene['id']}-{idx}.opus")
                text = clean_spoken(line["ja"])
                try:
                    synth(base_url, text, int(spec["voice"]), out_opus)
                    ok += 1
                    print(f"[OK] {scene['id']}-{idx}.opus ({spec['engine']}: {line['speaker']})")
                except Exception as e:
                    fail += 1
                    print(f"[FAIL] {scene['id']}-{idx}.opus ({spec['engine']}: {line['speaker']}): {e}")

    print(f"\nLocal TRY! N1 synthesis complete: {ok} ok, {fail} failed.")


if __name__ == "__main__":
    main()
