#!/usr/bin/env python3
"""
Query all installed VOICEVOX speakers on http://127.0.0.1:50021/speakers,
reuse existing .opus demo files for the 16 already-generated speakers,
generate short .opus samples ONLY for speakers never generated before
into public/audio/tmp/voicevox-model-samples/,
and save metadata to public/audio/tmp/voicevox-model-samples/speakers.json.

Usage:
  podman start voicevox && python3 scripts/generate-voicevox-samples.py && podman stop voicevox
"""

import json
import os
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "tmp", "voicevox-model-samples")
os.makedirs(OUT_DIR, exist_ok=True)
BASE_URL = "http://127.0.0.1:50021"

SAMPLE_TEXT = "こんにちは。日本語の会話練習へようこそ。今日も一緒に頑張りましょう。"

# Already generated in earlier textbook demos — reuse without regenerating
EXISTING_DEMOS = {
    2: "/audio/tmp/mnn2-voice-demos/akiko-nakamura-voicevox.opus",
    3: "/audio/tmp/mnn3-voice-demos/linlin-voicevox.opus",
    8: "/audio/tmp/mnn2-voice-demos/akemi-watanabe-voicevox.opus",
    11: "/audio/tmp/mnn2-voice-demos/yasuo-suzuki-voicevox.opus",
    12: "/audio/tmp/mnn2-voice-demos/toru-takahashi-voicevox.opus",
    13: "/audio/tmp/mnn2-voice-demos/hiroshi-ogawa-voicevox.opus",
    14: "/audio/tmp/mnn2-voice-demos/klara-schmidt-voicevox.opus",
    16: "/audio/tmp/mnn2-voice-demos/sachiko-ogawa-voicevox.opus",
    20: "/audio/tmp/mnn2-voice-demos/yone-ogawa-voicevox.opus",
    21: "/audio/tmp/mnn1-fallback-demos/ichiro-yamada-voicevox.opus",
    30: "/audio/tmp/mnn2-voice-demos/tour-guide-voicevox.opus",
    51: "/audio/tmp/mnn1-fallback-demos/karl-schmidt-voicevox.opus",
    52: "/audio/tmp/mnn1-fallback-demos/prof-john-watt-voicevox.opus",
    53: "/audio/tmp/mnn2-voice-demos/university-staff-voicevox.opus",
    100: "/audio/tmp/mnn1-fallback-demos/gupta-voicevox.opus",
    109: "/audio/tmp/mnn1-fallback-demos/yoshiko-matsumoto-voicevox.opus",
}


def synth_opus(text: str, speaker_id: int, out_opus: str) -> bool:
    if os.path.exists(out_opus) and os.path.getsize(out_opus) > 400:
        return True
    q_url = f"{BASE_URL}/audio_query?text={urllib.parse.quote(text)}&speaker={speaker_id}"
    req1 = urllib.request.Request(q_url, method="POST")
    with urllib.request.urlopen(req1, timeout=20) as r1:
        q = json.loads(r1.read().decode("utf-8"))
    s_url = f"{BASE_URL}/synthesis?speaker={speaker_id}"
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
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True,
        )
        return os.path.exists(out_opus) and os.path.getsize(out_opus) > 400
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)


def wait_for_speakers(timeout_sec: int = 35):
    deadline = time.time() + timeout_sec
    last_err = None
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(f"{BASE_URL}/speakers", timeout=10) as r:
                return json.loads(r.read().decode("utf-8"))
        except (ConnectionError, urllib.error.URLError, TimeoutError) as e:
            last_err = e
            time.sleep(1.5)
    raise RuntimeError(f"VOICEVOX server at {BASE_URL} did not become ready within {timeout_sec}s: {last_err}")


def main():
    print(f"Waiting for VOICEVOX at {BASE_URL}...")
    speakers = wait_for_speakers()

    manifest = []
    reused = 0
    generated = 0

    for sp in speakers:
        name = sp.get("name", "Unknown")
        styles = sp.get("styles", [])
        if not styles:
            continue
        chosen = styles[0]
        for st in styles:
            sn = (st.get("name") or "").lower()
            if sn in ("normal", "ノーマル", "ふつう", "standard", "通常"):
                chosen = st
                break
        style_id = chosen["id"]
        style_name = chosen["name"]

        existing_url = EXISTING_DEMOS.get(style_id)
        if existing_url and os.path.exists(os.path.join("public", existing_url.lstrip("/"))):
            audio_url = existing_url
            reused += 1
            print(f"  [REUSE] {style_id}: {name} -> {audio_url}")
        else:
            out_opus = os.path.join(OUT_DIR, f"{style_id}.opus")
            audio_url = f"/audio/tmp/voicevox-model-samples/{style_id}.opus"
            ok = synth_opus(SAMPLE_TEXT, style_id, out_opus)
            if ok:
                generated += 1
                print(f"  [NEW]   {style_id}: {name} -> {audio_url}")
            else:
                print(f"  [FAIL]  {style_id}: {name}")
                continue

        manifest.append({
            "id": f"{style_id}: {name}",
            "label": f"{style_id}: {name} ({style_name})",
            "styleId": style_id,
            "name": name,
            "styleName": style_name,
            "demoUrl": audio_url,
        })

    manifest_path = os.path.join(OUT_DIR, "speakers.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"\nDone: {len(manifest)} VOICEVOX speakers saved to {manifest_path} (reused={reused}, new={generated})")


if __name__ == "__main__":
    main()
