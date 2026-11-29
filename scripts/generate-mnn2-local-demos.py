#!/usr/bin/env python3
"""
Generate AivisSpeech & VOICEVOX demo clips for MNN 2 new characters into public/audio/tmp/mnn2-voice-demos/.
Run one container at a time to keep RAM usage low:
  podman start voicevox && python3 scripts/generate-mnn2-local-demos.py --voicevox && podman stop voicevox
  podman start aivisspeech && python3 scripts/generate-mnn2-local-demos.py --aivis && podman stop aivisspeech
"""

import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "tmp", "mnn2-voice-demos")
os.makedirs(OUT_DIR, exist_ok=True)

ROLES = [
    ("yasuo-suzuki", "鈴木康男です。IMCの社員です。どうぞよろしくお願いします。", 2029042368, 11),
    ("akiko-nakamura", "中村秋子です。IMCの営業課長をしています。", 1236214272, 2),
    ("hiroshi-ogawa", "小川博です。ミラーさんの隣に住んでいます。", 2051283136, 13),
    ("yone-ogawa", "小川よねです。毎朝、公園を散歩しているんですよ。", 888753763, 20),
    ("sachiko-ogawa", "小川幸子です。会社で働きながら、家のこともしています。", 1670137088, 16),
    ("klara-schmidt", "クララ・シュミットです。ドイツ語を教えています。", 888753763, 14),
    ("chiseko-ito", "ひまわり小学校の伊藤ちせ子です。ハンスくんの担任です。", 497929760, 16),
    ("akemi-watanabe", "パワー電気の渡辺あけみです。よろしくお願いします。", 1238228481, 8),
    ("toru-takahashi", "パワー電気の高橋透です。こちらこそ、よろしくお願いします。", 1099751712, 12),
    ("makiko-hayashi", "パワー電気の林真紀子です。どうぞよろしくお願いします。", 1431611904, 8),
    ("hans-schmidt", "ぼくはハンスです。12歳で、ひまわり小学校の6年生です。", 1878365376, 12),
    ("university-staff", "さくら大学の事務室です。何かお手伝いしましょうか。", 1310138976, 53),
    ("hairdresser", "いらっしゃいませ。きょうは、どのようにいたしましょうか。", 1238228481, 2),
    ("tour-guide", "みなさん、こちらへどうぞ。これから金閣寺をご案内します。", 1236214272, 30),
    ("university-president", "本日は、ご入学まことにおめでとうございます。", 5306848, 53),
    ("speaker-a", "すみませんが、ごみの出し方を教えていただけませんか。", 38453057, 11),
    ("speaker-b", "ええ、いいですよ。燃えるごみは月曜日と木曜日です。", 1431611904, 8),
]


def synth_vv_or_aivis(base_url, text, speaker_id, out_opus):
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
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", tmp_wav,
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-c:a", "libopus", "-b:a", "48k", out_opus,
            ],
            check=True,
        )
        return True
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)


def main():
    do_vv = "--voicevox" in sys.argv or ("--aivis" not in sys.argv)
    do_aivis = "--aivis" in sys.argv or ("--voicevox" not in sys.argv)

    if do_vv:
        print("=== Generating VOICEVOX MNN2 Demos ===")
        for slug, text, _, vv_id in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-voicevox.opus")
            try:
                ok = synth_vv_or_aivis("http://127.0.0.1:50021", text, vv_id, out)
                print(f"  {slug}-voicevox.opus: {'OK' if ok else 'FAIL'}")
            except Exception as e:
                print(f"  {slug}-voicevox.opus: ERR ({e})")

    if do_aivis:
        print("=== Generating AivisSpeech MNN2 Demos ===")
        for slug, text, aivis_id, _ in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-aivis.opus")
            try:
                ok = synth_vv_or_aivis("http://127.0.0.1:10101", text, aivis_id, out)
                print(f"  {slug}-aivis.opus: {'OK' if ok else 'FAIL'}")
            except Exception as e:
                print(f"  {slug}-aivis.opus: ERR ({e})")


if __name__ == "__main__":
    main()
