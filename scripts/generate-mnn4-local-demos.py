#!/usr/bin/env python3
"""
Generate AivisSpeech & VOICEVOX demo clips for MNN 4 new characters and side roles
into public/audio/tmp/mnn4-voice-demos/.
Run one container at a time to keep RAM usage low:
  podman start voicevox && python3 scripts/generate-mnn4-local-demos.py --voicevox && podman stop voicevox
  podman start aivisspeech && python3 scripts/generate-mnn4-local-demos.py --aivis && podman stop aivisspeech
"""

import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "tmp", "mnn4-voice-demos")
os.makedirs(OUT_DIR, exist_ok=True)

ROLES = [
    ("ilwan", "はじめまして。「オスマン絨毯」のイルワンです。よろしくお願いいたします。", 2029042368, 11),
    ("jean", "主人公は星野鉄郎。彼が謎の美女メーテルと宇宙の旅に出るっていう話なんだ。", 1878365376, 12),
    ("ogawa-student", "ジャンさんが日本に留学しようと思ったのは日本のアニメがきっかけだったんだって？", 1670137089, 13),
    ("yamaguchi", "司会の山口です。今日は皆さんのさくら大学演劇部への入部を歓迎したいと思います。", 1236214272, 8),
    ("zhang", "その通りですね。とにかく希望する人は全員保育所に入れるようにするべきですよ。", 1670137088, 16),
    ("yuta", "あのね、あした豆まきするんだ。お父さんが鬼になるんだよ。", 1431611904, 3),
    ("miranda", "よくいらっしゃいました。お久しぶりですね。どうぞおかけください。", 888753763, 20),
    ("aoki", "まあ、事故っていうか……。ハンドル切り損ねて、ひっくり返っちゃったんだ。", 1878365376, 12),
    ("minami", "はい。部長の南です。皆さん、入学おめでとうございます。", 5306848, 53),
    ("furuta", "古田です。僕は現在4年生ですが、実は大学7年目です。", 2029042368, 11),
    ("mayolan", "工学部のマヨランです。ちょっと自慢話になりますが、高専時代にロボコンで優勝しました。", 1878365376, 12),
    ("matsushita", "経済学部の松下です。僕は小学校から高校まで野球部にいました。", 1670137089, 11),
    ("anne", "医学部のアンヌです。私は高校で落語のサークルに入っていました。", 1236214272, 2),
    ("gagamaru", "努力すれば努力しただけ報いられる世界だと思っています。", 5306848, 13),
    ("interviewer", "ジャンさんはなぜ当社を志望されたのですか。", 2029042368, 53),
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
        print("=== Generating VOICEVOX MNN4 Demos ===")
        for slug, text, _, vv_id in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-voicevox.opus")
            try:
                ok = synth_vv_or_aivis("http://127.0.0.1:50021", text, vv_id, out)
                print(f"  {slug}-voicevox.opus: {'OK' if ok else 'FAIL'}")
            except Exception as e:
                print(f"  {slug}-voicevox.opus: ERR ({e})")

    if do_aivis:
        print("=== Generating AivisSpeech MNN4 Demos ===")
        for slug, text, aivis_id, _ in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-aivis.opus")
            try:
                ok = synth_vv_or_aivis("http://127.0.0.1:10101", text, aivis_id, out)
                print(f"  {slug}-aivis.opus: {'OK' if ok else 'FAIL'}")
            except Exception as e:
                print(f"  {slug}-aivis.opus: ERR ({e})")


if __name__ == "__main__":
    main()
