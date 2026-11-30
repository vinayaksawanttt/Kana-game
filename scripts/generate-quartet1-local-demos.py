#!/usr/bin/env python3
"""
Generate AivisSpeech & VOICEVOX demo clips for QUARTET I characters
into public/audio/tmp/quartet1-voice-demos/.
Run one container at a time to keep RAM usage low:
  podman start voicevox && python3 scripts/generate-quartet1-local-demos.py --voicevox && podman stop voicevox
  podman start aivisspeech && python3 scripts/generate-quartet1-local-demos.py --aivis && podman stop aivisspeech
"""

import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "tmp", "quartet1-voice-demos")
os.makedirs(OUT_DIR, exist_ok=True)

# (slug, demo_line, aivis_speaker_id, voicevox_speaker_id)
ROLES = [
    ("george", "ジョージ・テイラーって言います。ジョージって呼んでください。アメリカのシアトル出身です。", 1878365376, 12),
    ("ken", "こちらこそ、よろしく。本田研です。偶然だね。何かあったら、いつでも僕に聞いて。", 1670137089, 13),
    ("meiling", "おはよう。今日も朝からむし暑いね。ところで、先生に推薦状をお願いしたいんです。", 1236214272, 8),
    ("prof-nakamura", "はい、何ですか。インターンシップに参加するんですね。わかりました、書いてあげますよ。", 2029042368, 53),
    ("eri", "ちゃんこなべって、何が入っているんですか。じゃあ、私、まずはウーロン茶にします。", 1670137088, 2),
    ("izakaya-staff", "お電話ありがとうございます。居酒屋「花火」です。ご予約の変更ですね、かしこまりました。", 5306848, 11),
    ("nguyen", "どうしたの？日本の大学の授業に慣れるまでは、みんな苦労するんだよ。", 1878365376, 11),
    ("sarah", "メイリン、今ちょっといい？来週、初めて京都に行くんだけど、おすすめを教えてほしいな。", 888753763, 20),
    ("station-attendant", "区役所方面なら、北口改札ですね。改札を出てまっすぐ行くと、左手に大きな通りが見えます。", 2029042368, 52),
    ("passerby", "ああ、それなら、この先の交差点を右に曲がって、二つ目の角のところです。", 1431611904, 16),
    ("dorm-caretaker", "ちょっと、グエンさん。もう9時半ですよ。ゴミは8時半までに出すことになっていますよね。", 5306848, 53),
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
            ["ffmpeg", "-y", "-i", tmp_wav, "-c:a", "libopus", "-b:a", "32k", out_opus],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True,
        )
        return os.path.exists(out_opus) and os.path.getsize(out_opus) > 400
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)


def main():
    args = set(sys.argv[1:])
    do_aivis = "--aivis" in args or not args
    do_vv = "--voicevox" in args or not args

    if do_aivis:
        print("=== Generating AivisSpeech demos (127.0.0.1:10101) ===")
        for slug, line, aivis_id, _ in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-aivis.opus")
            try:
                ok = synth_vv_or_aivis("http://127.0.0.1:10101", line, aivis_id, out)
                print(f"  {slug}-aivis ({aivis_id}): {'OK' if ok else 'FAIL'}")
            except Exception as e:
                print(f"  {slug}-aivis ({aivis_id}): FAIL ({e})")

    if do_vv:
        print("=== Generating VOICEVOX demos (127.0.0.1:50021) ===")
        for slug, line, _, vv_id in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-voicevox.opus")
            try:
                ok = synth_vv_or_aivis("http://127.0.0.1:50021", line, vv_id, out)
                print(f"  {slug}-voicevox ({vv_id}): {'OK' if ok else 'FAIL'}")
            except Exception as e:
                print(f"  {slug}-voicevox ({vv_id}): FAIL ({e})")


if __name__ == "__main__":
    main()
