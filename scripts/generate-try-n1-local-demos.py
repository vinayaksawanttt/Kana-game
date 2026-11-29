#!/usr/bin/env python3
"""
Generate AivisSpeech & VOICEVOX demo clips for TRY! JLPT N1 roles
into public/audio/tmp/try-n1-voice-demos/.
Run one container at a time to keep RAM usage low:
  podman start voicevox && python3 scripts/generate-try-n1-local-demos.py --voicevox && podman stop voicevox
  podman start aivisspeech && python3 scripts/generate-try-n1-local-demos.py --aivis && podman stop aivisspeech
"""

import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

OUT_DIR = os.path.join("public", "audio", "tmp", "try-n1-voice-demos")
os.makedirs(OUT_DIR, exist_ok=True)

# (slug, demoLine, aivisStyleId, voicevoxSpeakerId)
ROLES = [
    ("abe", "これでお別れだ。ロボットとはいえ、お前はいい相棒だったよ。", 1310138976, 13),
    ("detective", "本当に間が抜けているといおうか、無責任といおうか。自覚がないにもほどがありますよ。", 1628969216, 11),
    ("president", "やれやれ、こいつのおかげで、事件以来、電話は鳴りっぱなしだ。", 2029042368, 53),
    ("guard", "部長、オ疲レサマデス。命令ヲドウゾ。", 5306848, 21),
    ("employee-a", "将来を考えると俺も不安だけど、この不景気じゃ辞めるに辞められないよ。", 2031733024, 12),
    ("employee-b", "お前、注文にかこつけて、何聞いてんだよ。", 1937616896, 11),
    ("waitress", "オ客様、イラッシャイマセ。注文ヲ、ドウゾ。", 1388823424, 14),
    ("bucho", "本田君、子どものお遣いじゃああるまいし、カタログだけ置いて帰ってくる奴があるか。", 258599616, 13),
    ("honda", "こちらが赤字になろうがなるまいが、自分の会社さえよければいいんですよ。", 1368642336, 12),
    ("mayor", "さいわい市、市議会の皆様、市長の松本義男です。今から「産業医増員3ヵ年計画」についてお話しさせていただきます。", 562825248, 53),
    ("trainee", "皆様、本日はお忙しいところをお集まりいただき、誠にありがとうございます。", 808373280, 2),
    ("dr-mori", "「トリアージ」と言いますのは、患者の治療について優先順位を決めることです。", 391794336, 11),
    ("moderator", "本日は「トリアージ」について、救命救急がご専門の医師の森先生にお話を伺います。", 1929056672, 20),
    ("narrator", "18日、ドイツのミュンヘンで「オクトーバーフェスト」が開幕した。", 1138003200, 8),
    ("listening-m", "今晩は。今年も花火のシーズンになりました。今日は250年以上の歴史がある花火大会とあって、にぎわっています。", 1069147200, 13),
    ("listening-f", "花火に浴衣か。いいなあ、船から見る花火。一回は見てみたいな。", 1236214272, 16),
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
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)
    return True


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "--both"
    run_aivis = mode in ("--aivis", "--both")
    run_vv = mode in ("--voicevox", "--both")

    if run_aivis:
        print("=== Generating AivisSpeech TRY! N1 demos (127.0.0.1:10101) ===")
        for slug, line, aivis_id, _ in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-aivis.opus")
            try:
                synth_vv_or_aivis("http://127.0.0.1:10101", line, aivis_id, out)
                print(f"  [OK] {slug}-aivis.opus")
            except Exception as e:
                print(f"  [FAIL] {slug}-aivis.opus: {e}")

    if run_vv:
        print("=== Generating VOICEVOX TRY! N1 demos (127.0.0.1:50021) ===")
        for slug, line, _, vv_id in ROLES:
            out = os.path.join(OUT_DIR, f"{slug}-voicevox.opus")
            try:
                synth_vv_or_aivis("http://127.0.0.1:50021", line, vv_id, out)
                print(f"  [OK] {slug}-voicevox.opus")
            except Exception as e:
                print(f"  [FAIL] {slug}-voicevox.opus: {e}")


if __name__ == "__main__":
    main()
