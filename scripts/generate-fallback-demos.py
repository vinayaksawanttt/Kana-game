#!/usr/bin/env python3
"""
Standalone Fallback Demo Audio Generator (AivisSpeech + VOICEVOX)
Generates temporary demo .opus files for all 45 MNN 1 character roles
in public/audio/tmp/mnn1-fallback-demos/
"""
import importlib.util
import json
import os
import sys

sys.path.insert(0, "scripts")
spec = importlib.util.spec_from_file_location("gen_dialogues", "scripts/generate-dialogues.py")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

INTRO_LINES = {
    "Mike Miller": "初めまして。マイク・ミラーです。アメリカから来ました。どうぞよろしく。",
    "Keiko Sato": "佐藤です。IMCの社員です。よろしくお願いします。",
    "Tomoko Yamada": "山田友子です。銀行員です。どうぞよろしくお願いします。",
    "Ichiro Yamada": "山田一郎です。IMCの社員です。どうぞよろしく。",
    "Maria Santos": "初めまして。マリア・サントスです。ブラジルから来ました。",
    "Jose Santos": "初めまして。ジョゼ・サントスです。ブラジルエアーの社員です。",
    "Karina": "初めまして。カリナです。インドネシアから来ました。富士大学の学生です。",
    "Dr. Wang Xue": "初めまして。ワン・シュエです。中国から来ました。神戸病院の医者です。",
    "Yoshiko Matsumoto": "松本良子です。どうぞよろしくお願いします。",
    "Tadashi Matsumoto": "松本正です。IMCの部長です。どうぞよろしく。",
    "Izumi Kimura": "木村いずみです。ABC放送のアナウンサーです。",
    "Prof. John Watt": "ジョン・ワットです。イギリスから来ました。さくら大学の教授です。",
    "Karl Schmidt": "初めまして。シュミットです。ドイツから来ました。パワー電気のエンジニアです。",
    "Lee Jin-ju": "初めまして。イー・ジンジュです。韓国から来ました。AKCの研究員です。",
    "Gupta": "初めまして。グプタです。インドから来ました。IMCの社員です。",
    "Thawaphon": "初めまして。タワポンです。タイから来ました。どうぞよろしく。",
    "Tanaka": "田中です。どうぞよろしくお願いします。",
    "Kobayashi": "小林です。どうぞよろしくお願いします。",
    "Suzuki": "鈴木です。どうぞよろしくお願いします。",
    "Nakamura": "中村です。どうぞよろしくお願いします。",
    "Lopez": "ロペスです。メキシコから来ました。どうぞよろしく。",
    "Host": "皆さん、こんにちは。「みんなのインタビュー」の時間です。",
    "Reporter": "すみません、「おはようテレビ」ですが、インタビューよろしいですか。",
    "Clerk": "いらっしゃいませ。何をお探しでしょうか。",
    "Store attendant": "いらっしゃいませ。ワイン売り場は地下1階でございます。",
    "Bank Clerk": "いらっしゃいませ。お引き出しですか、お預け入れですか。",
    "Post Office Clerk": "はい。こちらは船便ですか、航空便ですか。",
    "Receptionist": "はい、受付でございます。10時から4時までです。",
    "Librarian": "はい、みどり図書館でございます。ご案内いたします。",
    "Doctor": "どうしましたか。どこが痛みますか。",
    "Dentist": "はい、終わりましたよ。2、3時間食事しないでくださいね。",
    "Nurse": "お名前をお呼びしますので、こちらでお待ちください。",
    "Caretaker": "いい天気ですね。お出かけですか。気をつけて行ってらっしゃい。",
    "Driver": "はい、どちらまで行かれますか。",
    "Real Estate Agent": "いらっしゃいませ。どんなお部屋をお探しですか。",
    "Station Staff": "はい、東京行きは5番線から発車いたします。",
    "Station attendant": "はい、5番線から発車いたします。",
    "Waiter": "いらっしゃいませ。ご注文はお決まりでしょうか。",
    "Waitress": "お待たせいたしました。ご注文をどうぞ。",
    "Cashier": "1,680円でございます。ありがとうございました。",
    "Restaurant staff": "いらっしゃいませ。あすかレストランへようこそ。",
    "Staff": "すみません。おタバコは外でお願いいたします。",
    "Man": "いいえ、次の普通電車ですよ。",
    "Woman": "はい、全部で350円でございます。",
    "Everyone": "乾杯！おめでとうございます！",
}


def main():
    force = "--force" in sys.argv
    with open("public/data/v1/books/mnn-1.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    roles = {}
    for lesson in data.get("lessons", []):
        for scene in lesson.get("dialogues", []):
            for line in scene.get("lines", []):
                spk_en = line.get("speaker", "").strip()
                spk_ja = line.get("speakerJa", "").strip()
                prof = mod.map_character_profile(spk_en, spk_ja)
                c_name = prof["character"]
                if c_name not in roles:
                    roles[c_name] = {
                        "character": c_name,
                        "line": INTRO_LINES.get(c_name) or line.get("ja", "").strip(),
                        "profile": prof,
                    }

    out_dir = "public/audio/tmp/mnn1-fallback-demos"
    os.makedirs(out_dir, exist_ok=True)

    print(f"Checking/Generating {len(roles)} characters x 2 engines (90 files total)...")
    for idx, (c_name, r) in enumerate(sorted(roles.items()), 1):
        slug = c_name.lower().replace(" ", "-").replace(".", "").replace("'", "")
        text = r["line"]
        prof = r["profile"]

        aivis_out = os.path.join(out_dir, f"{slug}-aivis.opus")
        if force or not os.path.exists(aivis_out):
            ok, det = mod.synthesize_with_aivis(
                text, prof, {"speedScale": 1.0, "intonationScale": 1.05}, aivis_out
            )
            print(f"[{idx}/{len(roles)}] {c_name:<20} -> {det} (ok={ok})")

        vv_out = os.path.join(out_dir, f"{slug}-voicevox.opus")
        if force or not os.path.exists(vv_out):
            ok, det = mod.synthesize_with_voicevox(text, prof, {}, vv_out)
            print(f"[{idx}/{len(roles)}] {c_name:<20} -> {det} (ok={ok})")

    total = len([f for f in os.listdir(out_dir) if f.endswith(".opus")])
    print(f"\nAll done! {total}/90 fallback demo audio files are ready in {out_dir}/")


if __name__ == "__main__":
    main()
