#!/usr/bin/env python3
"""
Query all installed AivisSpeech models on http://127.0.0.1:10101/speakers,
save metadata to public/audio/tmp/aivis-model-samples/speakers.json,
and generate one short sample .opus clip per speaker.
"""

import json
import os
import subprocess
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "tmp", "aivis-model-samples")
os.makedirs(OUT_DIR, exist_ok=True)
BASE_URL = "http://127.0.0.1:10101"

SAMPLE_TEXT = "こんにちは。日本語の会話練習へようこそ。今日も一緒に頑張りましょう。"


def main():
    with urllib.request.urlopen(f"{BASE_URL}/speakers", timeout=15) as r:
        speakers = json.loads(r.read().decode("utf-8"))

    manifest = []
    for sp in speakers:
        name = sp.get("name", "Unknown")
        uuid = sp.get("speaker_uuid", "")
        styles = sp.get("styles", [])
        if not styles:
            continue
        chosen = styles[0]
        for st in styles:
            sn = (st.get("name") or "").lower()
            if sn in ("normal", "ノーマル", "standard", "通常"):
                chosen = st
                break
        style_id = chosen["id"]
        style_name = chosen["name"]
        slug = uuid or f"sp-{style_id}"
        manifest.append({
            "name": name,
            "uuid": uuid,
            "slug": slug,
            "defaultStyleId": style_id,
            "defaultStyleName": style_name,
            "styles": [{"id": s["id"], "name": s["name"]} for s in styles],
            "audioUrl": f"/audio/tmp/aivis-model-samples/{slug}.opus",
        })

    with open(os.path.join(OUT_DIR, "speakers.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"Saved metadata for {len(manifest)} AivisSpeech speakers.")

    for item in manifest:
        name = item["name"]
        style_id = item["defaultStyleId"]
        style_name = item["defaultStyleName"]
        slug = item["slug"]
        out_opus = os.path.join(OUT_DIR, f"{slug}.opus")

        if not (os.path.exists(out_opus) and os.path.getsize(out_opus) > 400):
            try:
                q_url = f"{BASE_URL}/audio_query?text={urllib.parse.quote(SAMPLE_TEXT)}&speaker={style_id}"
                with urllib.request.urlopen(urllib.request.Request(q_url, method="POST"), timeout=20) as r1:
                    q = json.loads(r1.read().decode("utf-8"))
                s_url = f"{BASE_URL}/synthesis?speaker={style_id}"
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
                        [
                            "ffmpeg", "-y", "-loglevel", "error", "-i", tmp_wav,
                            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                            "-c:a", "libopus", "-b:a", "48k", out_opus,
                        ],
                        check=True,
                    )
                finally:
                    if os.path.exists(tmp_wav):
                        os.remove(tmp_wav)
            except Exception as e:
                print(f"ERR | {name} ({style_id}): {e}")
                continue

        print(f"OK | {name} | style={style_name} ({style_id}) | {slug}")


if __name__ == "__main__":
    main()
