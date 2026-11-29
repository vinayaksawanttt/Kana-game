#!/usr/bin/env python3
"""
Generate AivisSpeech & VOICEVOX demo clips for MNN 3 new characters and side roles
into public/audio/tmp/mnn3-voice-demos/.
Run one container at a time to keep RAM usage low:
  podman start voicevox && python3 scripts/generate-mnn3-local-demos.py --voicevox && podman stop voicevox
  podman start aivisspeech && python3 scripts/generate-mnn3-local-demos.py --aivis && podman stop aivisspeech
"""

import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "tmp", "mnn3-voice-demos")
os.makedirs(OUT_DIR, exist_ok=True)

ROLES = [
    ("prof-mori", "森です。急ぎませんので、来週の水曜日ではどうですか。", 5306848, 53),
    ("hirota", "さくら大学の広田です。来週の国際交流会、楽しみにしています。", 1878365376, 12),
    ("sano", "佐野です。お役に立ててよかったです。いつでもいらしてくださいね。", 888753763, 20),
    ("nomura", "下の野村です。できれば十時ごろまでにしてもらえますか。", 1670137088, 16),
    ("ikeda", "ブラジルエアーの池田です。さくら駅で降りて、歩いて十分ぐらいですよ。", 2029042368, 11),
    ("linlin", "わたしはリンリンです。赤いセーターに水色のリュックを持っています。", 1431611904, 3),
    ("supermarket-clerk", "かしこまりました。それでは、日本語と中国語で放送いたします。", 1236214272, 30),
    ("electronics-clerk", "いらっしゃいませ。電子辞書をお探しですか。こちらが人気ですよ。", 1238228481, 8),
    ("caretaker", "おはよう。階段の前に置いてある自転車、ワットさんのでしょ？", 1310138976, 13),
    ("secretary", "はい、森研究室でございます。少々お待ちください。", 497929760, 2),
    ("answering-machine", "ただいま留守にしております。ピーという音のあとにメッセージをお話しください。", 1236214272, 30),
    ("passerby", "この道をまっすぐ行くと、左手に郵便局が見えますよ。", 1099751712, 11),
    ("section-chief", "そうですか。会社としても応援しますから、頑張ってくださいね。", 1236214272, 2),
    ("speaker-a", "すみません。このシャツなんですけど、同じ色でLサイズはありませんか。", 38453057, 11),
    ("speaker-b", "それも悪くないですけど、少しお金がかかりそうですね。", 1431611904, 8),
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
        print("=== Generating VOICEVOX MNN3 Demos ===")
        for slug, text, _, vv_id in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-voicevox.opus")
            try:
                ok = synth_vv_or_aivis("http://127.0.0.1:50021", text, vv_id, out)
                print(f"  {slug}-voicevox.opus: {'OK' if ok else 'FAIL'}")
            except Exception as e:
                print(f"  {slug}-voicevox.opus: ERR ({e})")

    if do_aivis:
        print("=== Generating AivisSpeech MNN3 Demos ===")
        for slug, text, aivis_id, _ in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-aivis.opus")
            try:
                ok = synth_vv_or_aivis("http://127.0.0.1:10101", text, aivis_id, out)
                print(f"  {slug}-aivis.opus: {'OK' if ok else 'FAIL'}")
            except Exception as e:
                print(f"  {slug}-aivis.opus: ERR ({e})")


if __name__ == "__main__":
    main()
