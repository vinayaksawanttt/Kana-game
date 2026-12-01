"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";

type EngineSource = "gemini" | "aivis" | "voicevox" | "edge";

interface VoiceOption {
  id: string;
  label: string;
  demoUrl: string;
}

const VOICE_CATALOG: Record<EngineSource, VoiceOption[]> = {
  gemini: [
    { id: "Puck", label: "Puck (Male · Upbeat)", demoUrl: "/audio/tmp/quartet1-voice-demos/george-gemini.opus" },
    { id: "Fenrir", label: "Fenrir (Male · Energetic)", demoUrl: "/audio/tmp/quartet1-voice-demos/ken-gemini.opus" },
    { id: "Orus", label: "Orus (Male · Firm)", demoUrl: "/audio/tmp/quartet1-voice-demos/prof-nakamura-gemini.opus" },
    { id: "Charon", label: "Charon (Male · Informative)", demoUrl: "/audio/tmp/quartet1-voice-demos/izakaya-staff-gemini.opus" },
    { id: "Algieba", label: "Algieba (Male · Smooth)", demoUrl: "/audio/tmp/quartet1-voice-demos/nguyen-gemini.opus" },
    { id: "Rasalgethi", label: "Rasalgethi (Male · Calm)", demoUrl: "/audio/tmp/quartet1-voice-demos/station-attendant-gemini.opus" },
    { id: "Alnilam", label: "Alnilam (Male · Deep)", demoUrl: "/audio/tmp/quartet1-voice-demos/dorm-caretaker-gemini.opus" },
    { id: "Algenib", label: "Algenib (Male · Gravelly)", demoUrl: "/audio/tmp/mnn4-voice-demos/furuta-gemini.opus" },
    { id: "Zubenelgenubi", label: "Zubenelgenubi (Male · Casual)", demoUrl: "/audio/tmp/mnn2-voice-demos/toru-takahashi-gemini.opus" },
    { id: "Sadaltager", label: "Sadaltager (Male · Knowledgeable)", demoUrl: "/audio/tmp/mnn2-voice-demos/university-staff-gemini.opus" },
    { id: "Aoede", label: "Aoede (Female · Breezy)", demoUrl: "/audio/tmp/quartet1-voice-demos/meiling-gemini.opus" },
    { id: "Kore", label: "Kore (Female · Firm)", demoUrl: "/audio/tmp/quartet1-voice-demos/eri-gemini.opus" },
    { id: "Leda", label: "Leda (Female · Youthful)", demoUrl: "/audio/tmp/quartet1-voice-demos/sarah-gemini.opus" },
    { id: "Callirrhoe", label: "Callirrhoe (Female · Easygoing)", demoUrl: "/audio/tmp/quartet1-voice-demos/passerby-gemini.opus" },
    { id: "Sulafat", label: "Sulafat (Female · Warm)", demoUrl: "/audio/tmp/mnn2-voice-demos/akiko-nakamura-gemini.opus" },
    { id: "Gacrux", label: "Gacrux (Female · Mature)", demoUrl: "/audio/tmp/mnn2-voice-demos/yone-ogawa-gemini.opus" },
    { id: "Autonoe", label: "Autonoe (Female · Bright)", demoUrl: "/audio/tmp/mnn2-voice-demos/klara-schmidt-gemini.opus" },
    { id: "Achernar", label: "Achernar (Female · Soft)", demoUrl: "/audio/tmp/mnn2-voice-demos/chiseko-ito-gemini.opus" },
    { id: "Zephyr", label: "Zephyr (Female · Clear)", demoUrl: "/audio/tmp/mnn2-voice-demos/makiko-hayashi-gemini.opus" },
    { id: "Laomedeia", label: "Laomedeia (Female · Upbeat)", demoUrl: "/audio/tmp/mnn2-voice-demos/hairdresser-gemini.opus" },
    { id: "Sadachbia", label: "Sadachbia (Female · Lively)", demoUrl: "/audio/tmp/mnn2-voice-demos/tour-guide-gemini.opus" },
  ],
  aivis: [
    { id: "コハク (1878365376)", label: "Kohaku (Male · Youthful / Natural)", demoUrl: "/audio/tmp/aivis-model-samples/5680ac39-43c9-487a-bc3e-018c0d29cc38.opus" },
    { id: "Ryo (1670137089)", label: "Ryo (Male · Clear / Conversational)", demoUrl: "/audio/tmp/mnn4-voice-demos/ogawa-student-aivis.opus" },
    { id: "澤原 玄二郎 (2029042368)", label: "Genjiro Sawahara (Male · Mature / Dignified)", demoUrl: "/audio/tmp/aivis-model-samples/accf08c8-0237-485f-98af-20b71cf2121b.opus" },
    { id: "猩々博士 (5306848)", label: "Dr. Shojo (Male · Warm / Professor)", demoUrl: "/audio/tmp/aivis-model-samples/6dd8366d-b928-4d60-ac41-b3010c85c08e.opus" },
    { id: "F1 (1236214272)", label: "F1 (Female · Clear / Standard)", demoUrl: "/audio/tmp/aivis-model-samples/d60b4ea8-dc91-4b9f-99df-2a9fd480db6c.opus" },
    { id: "F2 (1670137088)", label: "F2 (Female · Soft / Gentle)", demoUrl: "/audio/tmp/aivis-model-samples/a8e3a11e-82ee-4ad9-925d-bdf6c2c2e43c.opus" },
    { id: "M1 (2051283136)", label: "M1 (Male · Balanced / Standard)", demoUrl: "/audio/tmp/aivis-model-samples/e824adad-993c-4d2f-8415-0f551ccbe548.opus" },
    { id: "M2 (1368642336)", label: "M2 (Male · Deep / Steady)", demoUrl: "/audio/tmp/aivis-model-samples/6c831a4b-a90c-4a88-9083-b473c25f69ec.opus" },
    { id: "まお (888753760)", label: "Mao (Female · Bright / Friendly)", demoUrl: "/audio/tmp/aivis-model-samples/e756b8e4-b606-4e15-99b1-3f9c6a1b2317.opus" },
    { id: "まい (1431611904)", label: "Mai (Female · Polite / Natural)", demoUrl: "/audio/tmp/aivis-model-samples/41b7785f-35cc-4089-a360-dd8a63da5e75.opus" },
    { id: "もち子(cv 明日葉よもぎ) (888753763)", label: "Mochiko (Female · Gentle / Warm)", demoUrl: "/audio/tmp/mnn4-voice-demos/miranda-aivis.opus" },
    { id: "凛音エル (1388823424)", label: "Elle Rinne (Female · Crisp / Expressive)", demoUrl: "/audio/tmp/aivis-model-samples/d2c99ca6-73e5-486c-994e-ee0ce2d74928.opus" },
    { id: "みちのくあいり (1717361472)", label: "Michinoku Airi (Female · Cheerful / Light)", demoUrl: "/audio/tmp/aivis-model-samples/b01070b1-7243-4d5b-825f-a56ab2eb2bc2.opus" },
    { id: "ほのか (808373280)", label: "Honoka (Female · Natural 20s)", demoUrl: "/audio/tmp/aivis-model-samples/05df32d1-1c20-48d3-860d-83310004e046.opus" },
    { id: "れな (1929056672)", label: "Rena (Female · Calm 20s)", demoUrl: "/audio/tmp/aivis-model-samples/4a43610f-8ace-4fe2-9541-eb26255f1927.opus" },
    { id: "わかな (1138003200)", label: "Wakana (Female · Bright 20s)", demoUrl: "/audio/tmp/aivis-model-samples/ef92118d-eda3-49d9-858d-1e9ae4dae714.opus" },
    { id: "金苗(かなえ) (1238228481)", label: "Kanae (Female · Soft / Poised)", demoUrl: "/audio/tmp/aivis-model-samples/08845b19-25d5-4f7e-b88f-b04acc80320d.opus" },
    { id: "銀芽(ぎんが) (38453057)", label: "Ginga (Male · Cool / Clear)", demoUrl: "/audio/tmp/aivis-model-samples/90b0a81e-8da4-4a42-93b7-71f675722be9.opus" },
    { id: "阿井田 茂 (1310138976)", label: "Shigeru Aida (Male · Older / Authoritative)", demoUrl: "/audio/tmp/aivis-model-samples/561e4e59-3bc9-4726-9028-44a3c12a6f1d.opus" },
    { id: "Shinjou Tomoharu (562825248)", label: "Tomoharu Shinjou (Male · Calm / Refined)", demoUrl: "/audio/tmp/aivis-model-samples/85b2a5f7-ef71-4c4c-846d-71fe8d7b6fa9.opus" },
    { id: "TANAKA (1628969216)", label: "TANAKA (Male · Casual / Everyday)", demoUrl: "/audio/tmp/aivis-model-samples/e7b467ab-3947-4876-892f-fea9a75fd9e4.opus" },
    { id: "Flow (1467191392)", label: "Flow (Neutral · Smooth / Modern)", demoUrl: "/audio/tmp/aivis-model-samples/7bf1264c-7e3d-4b51-bfb5-1272bb55527e.opus" },
    { id: "Lux (2031733024)", label: "Lux (Female · Elegant / Clear)", demoUrl: "/audio/tmp/aivis-model-samples/d1597f96-c12c-4349-9c0e-2342559f30a7.opus" },
    { id: "MarkN (258599616)", label: "MarkN (Male · Steady / Narrator)", demoUrl: "/audio/tmp/aivis-model-samples/a54fff2e-9a33-466b-b56b-526089d5ab2f.opus" },
    { id: "RakumaYue (819864768)", label: "RakumaYue (Male · Soft / Gentle)", demoUrl: "/audio/tmp/aivis-model-samples/d9d78be2-f536-41c9-be87-413aca12ba36.opus" },
    { id: "fumifumi (606865152)", label: "Fumifumi (Female · Sweet / Playful)", demoUrl: "/audio/tmp/aivis-model-samples/754d769b-7128-4172-964e-b10945d55e39.opus" },
    { id: "kokuren_3rd (1069147200)", label: "Kokuren 3rd (Male · Crisp / Formal)", demoUrl: "/audio/tmp/aivis-model-samples/38d7216c-e595-4d8f-b06c-1fc376e47c0a.opus" },
    { id: "morioki (497929760)", label: "Morioki (Male · Deep / Calm)", demoUrl: "/audio/tmp/aivis-model-samples/396a746d-742f-4e43-b722-1182a7fab9af.opus" },
    { id: "yukyu (1099751712)", label: "Yukyu (Male · Relaxed / Warm)", demoUrl: "/audio/tmp/aivis-model-samples/0bdd27c6-4b80-4f0f-a8b3-7a603e317f45.opus" },
    { id: "にせ (1937616896)", label: "Nise (Male · Character / Quirky)", demoUrl: "/audio/tmp/aivis-model-samples/bf56410a-d8e6-430d-a477-f789e16206d3.opus" },
    { id: "ろてじん（長老ボイス） (391794336)", label: "Rotejin (Male · Elder / Gruff)", demoUrl: "/audio/tmp/aivis-model-samples/452fee2b-d102-4053-bccd-c0f8c265c147.opus" },
  ],
  voicevox: [
    { id: "12: 白上虎太郎", label: "Kotaro Shirakami (Male · Youthful / Energetic)", demoUrl: "/audio/tmp/mnn2-voice-demos/toru-takahashi-voicevox.opus" },
    { id: "13: 青山龍星", label: "Ryusei Aoyama (Male · Deep / Confident)", demoUrl: "/audio/tmp/mnn2-voice-demos/hiroshi-ogawa-voicevox.opus" },
    { id: "11: 玄野武宏", label: "Takehiro Kurono (Male · Crisp / Cool)", demoUrl: "/audio/tmp/mnn2-voice-demos/yasuo-suzuki-voicevox.opus" },
    { id: "53: 麒ヶ島宗麟", label: "Sorin Kigashima (Male · Mature / Dignified)", demoUrl: "/audio/tmp/mnn2-voice-demos/university-staff-voicevox.opus" },
    { id: "51: †聖騎士 紅桜†", label: "Holy Knight Benizakura (Male · Heroic / Deep)", demoUrl: "/audio/tmp/mnn1-fallback-demos/karl-schmidt-voicevox.opus" },
    { id: "67: 栗田まろん", label: "Maron Kurita (Male · Polite / Mild)", demoUrl: "/audio/tmp/voicevox-model-samples/67.opus" },
    { id: "23: WhiteCUL", label: "WhiteCUL (Female · Clear / Cool)", demoUrl: "/audio/tmp/voicevox-model-samples/23.opus" },
    { id: "74: 琴詠ニア", label: "Nia Kotoe (Female · Crisp / Clear)", demoUrl: "/audio/tmp/voicevox-model-samples/74.opus" },
    { id: "8: 春日部つむぎ", label: "Tsumugi Kasukabe (Female · Bright / Casual)", demoUrl: "/audio/tmp/mnn2-voice-demos/akemi-watanabe-voicevox.opus" },
    { id: "2: 四国めたん", label: "Shikoku Metan (Female · Clear / Standard)", demoUrl: "/audio/tmp/mnn2-voice-demos/akiko-nakamura-voicevox.opus" },
    { id: "20: もち子さん", label: "Mochiko-san (Female · Gentle / Warm)", demoUrl: "/audio/tmp/mnn2-voice-demos/yone-ogawa-voicevox.opus" },
    { id: "16: 九州そら", label: "Kyushu Sora (Female · Soft / Refined)", demoUrl: "/audio/tmp/mnn2-voice-demos/sachiko-ogawa-voicevox.opus" },
    { id: "14: 冥鳴ひまり", label: "Himari Meimei (Female · Light / Expressive)", demoUrl: "/audio/tmp/mnn2-voice-demos/klara-schmidt-voicevox.opus" },
    { id: "3: ずんだもん", label: "Zundamon (Neutral · Cheerful / Cute)", demoUrl: "/audio/tmp/mnn3-voice-demos/linlin-voicevox.opus" },
  ],
  edge: [
    { id: "ja-JP-KeitaNeural", label: "ja-JP-KeitaNeural (Male)", demoUrl: "/audio/tmp/quartet1-voice-demos/george-edge.opus" },
    { id: "ja-JP-NanamiNeural", label: "ja-JP-NanamiNeural (Female)", demoUrl: "/audio/tmp/quartet1-voice-demos/meiling-edge.opus" },
  ],
};

const VOICEVOX_ENGLISH_INFO: Record<string, string> = {
  "四国めたん": "Shikoku Metan (Female · Clear / Standard)",
  "ずんだもん": "Zundamon (Neutral · Cheerful / Cute)",
  "春日部つむぎ": "Tsumugi Kasukabe (Female · Bright / Casual)",
  "雨晴はう": "Hau Amehare (Female · Soft / Cute)",
  "波音リツ": "Ritsu Namine (Female · Alto / Cool)",
  "玄野武宏": "Takehiro Kurono (Male · Crisp / Cool)",
  "白上虎太郎": "Kotaro Shirakami (Male · Youthful / Energetic)",
  "青山龍星": "Ryusei Aoyama (Male · Deep / Confident)",
  "冥鳴ひまり": "Himari Meimei (Female · Light / Expressive)",
  "九州そら": "Kyushu Sora (Female · Soft / Refined)",
  "もち子さん": "Mochiko-san (Female · Gentle / Warm)",
  "剣崎雌雄": "Shiyu Kenzaki (Male · Calm / Formal)",
  "WhiteCUL": "WhiteCUL (Female · Clear / Cool)",
  "後鬼": "Goki (Female · Calm / Mature)",
  "No.7": "No.7 (Female · Announcer / Formal)",
  "ちび式じい": "Chibishiki-jii (Male · Elder / Raspy)",
  "櫻歌ミコ": "Miko Ouka (Female · Youthful / Bright)",
  "小夜/SAYO": "Sayo (Female · Gentle / Calm)",
  "ナースロボ＿タイプＴ": "Nurse Robot Type T (Female · Soft / Whisper)",
  "†聖騎士 紅桜†": "Holy Knight Benizakura (Male · Heroic / Deep)",
  "雀松朱司": "Akashi Wakamatsu (Male · Youthful / Cool)",
  "麒ヶ島宗麟": "Sorin Kigashima (Male · Mature / Dignified)",
  "春歌ナナ": "Nana Haruka (Female · Cheerful / Bright)",
  "猫使アル": "Aru Nekotsukai (Neutral · Calm / Deadpan)",
  "猫使ビィ": "Bii Nekotsukai (Neutral · Playful / Light)",
  "中国うさぎ": "Chugoku Usagi (Female · Quiet / Deadpan)",
  "栗田まろん": "Maron Kurita (Male · Polite / Mild)",
  "あいえるたん": "Aieru-tan (Female · Bright / Cheerful)",
  "満別花丸": "Hanamaru Manbetsu (Female · Warm / Lively)",
  "琴詠ニア": "Nia Kotoe (Female · Crisp / Clear)",
  "Voidoll": "Voidoll (Neutral · AI / Crisp)",
  "ぞん子": "Zonko (Female · Energetic / Quirky)",
  "中部つるぎ": "Tsurugi Chubu (Male · Cool / Sharp)",
  "離途": "Rito (Male · Gentle / Calm)",
  "黒沢冴白": "Kohaku Kurosawa (Male · Deep / Steady)",
  "ユーレイちゃん": "Yurei-chan (Female · Airy / Soft)",
  "東北ずん子": "Zunko Tohoku (Female · Gentle / Friendly)",
  "東北きりたん": "Kiritan Tohoku (Female · Deadpan / Youthful)",
  "東北イタコ": "Itako Tohoku (Female · Warm / Elegant)",
  "あんこもん": "Ankomon (Female · Sweet / Playful)",
  "夜語トバリ": "Tobari Yogatari (Female · Husky / Mature)",
  "暁記ミタマ": "Mitama Tamaki (Female · Calm / Polite)",
  "里石ユカ": "Yuka Satoishi (Female · Clear / Natural)",
  "ブイブイ・コバコ": "VuiVui Kobako (Female · Upbeat / Bright)",
};

interface Quartet2VoiceRow {
  character: string;
  slug: string;
  japanese: string;
  roleInfo: string;
  linesCount: number;
  demoLine: string;
  isNew: boolean;
  defaultEngine: EngineSource;
  defaults: Record<EngineSource, string>;
}

const QUARTET2_CHARACTER_ROWS: Quartet2VoiceRow[] = [
  {
    character: "Ryokan Staff",
    slug: "ryokan-staff",
    japanese: "スタッフ",
    roleInfo: "NEW in QUARTET II (Female) — Traditional Ryokan Receptionist (L8)",
    linesCount: 7,
    demoLine: "お名前をフルネームで伺ってもよろしいでしょうか。お電話ありがとうございます。",
    isNew: true,
    defaultEngine: "aivis",
    defaults: {
      gemini: "Achernar",
      aivis: "金苗(かなえ) (1238228481)",
      voicevox: "16: 九州そら",
      edge: "ja-JP-NanamiNeural",
    },
  },
  {
    character: "Scholarship Interviewer",
    slug: "scholarship-interviewer",
    japanese: "面接官",
    roleInfo: "NEW in QUARTET II (Male) — Scholarship Interviewer (L10)",
    linesCount: 5,
    demoLine: "どうぞそちらにおかけください。では、まず志望動機をお聞かせください。",
    isNew: true,
    defaultEngine: "voicevox",
    defaults: {
      gemini: "Orus",
      aivis: "澤原 玄二郎 (2029042368)",
      voicevox: "21: 剣崎雌雄",
      edge: "ja-JP-KeitaNeural",
    },
  },
  {
    character: "George Taylor",
    slug: "george",
    japanese: "ジョージ",
    roleInfo: "Returning Cast (Male, USA) — Uses QUARTET I cast (L7, L8, L9, L11, L12)",
    linesCount: 38,
    demoLine: "たこやきパーティーはどうでしょうか。何か一緒にしながらのほうが会話がはずむような気がします。",
    isNew: false,
    defaultEngine: "gemini",
    defaults: {
      gemini: "Rasalgethi",
      aivis: "コハク (1878365376)",
      voicevox: "12: 白上虎太郎",
      edge: "ja-JP-KeitaNeural",
    },
  },
  {
    character: "Sarah",
    slug: "sarah",
    japanese: "サラ",
    roleInfo: "Returning Cast (Female) — Uses QUARTET I cast (L7, L8, L9, L12)",
    linesCount: 23,
    demoLine: "何？実は私、昨日アルバイト先でちょっと面白いことがあったんだ。",
    isNew: false,
    defaultEngine: "voicevox",
    defaults: {
      gemini: "Leda",
      aivis: "もち子(cv 明日葉よもぎ) (888753763)",
      voicevox: "23: WhiteCUL",
      edge: "ja-JP-NanamiNeural",
    },
  },
  {
    character: "Wang Meiling",
    slug: "meiling",
    japanese: "メイリン",
    roleInfo: "Returning Cast (Female) — Uses QUARTET I cast (L7, L10, L11, L12)",
    linesCount: 21,
    demoLine: "あのさあ、サラ……。実は前からちょっと言おうと思っていたことがあるんだけど。",
    isNew: false,
    defaultEngine: "voicevox",
    defaults: {
      gemini: "Aoede",
      aivis: "F1 (1236214272)",
      voicevox: "74: 琴詠ニア",
      edge: "ja-JP-NanamiNeural",
    },
  },
  {
    character: "Prof. Nakamura",
    slug: "prof-nakamura",
    japanese: "中村先生",
    roleInfo: "Returning Cast (Male) — Uses QUARTET I cast (L11, L12)",
    linesCount: 12,
    demoLine: "何ですか。発表の担当について相談があるのですね。",
    isNew: false,
    defaultEngine: "voicevox",
    defaults: {
      gemini: "Orus",
      aivis: "澤原 玄二郎 (2029042368)",
      voicevox: "53: 麒ヶ島宗麟",
      edge: "ja-JP-KeitaNeural",
    },
  },
  {
    character: "Nguyen Van Tan",
    slug: "nguyen",
    japanese: "グエン",
    roleInfo: "Returning Cast (Male) — Uses QUARTET I cast (L10)",
    linesCount: 5,
    demoLine: "失礼します。北東大学経済学研究科修士課程2年のグエン・ヴァン・タンと申します。",
    isNew: false,
    defaultEngine: "aivis",
    defaults: {
      gemini: "Algieba",
      aivis: "kokuren_3rd (1069147200)",
      voicevox: "11: 玄野武宏",
      edge: "ja-JP-KeitaNeural",
    },
  },
  {
    character: "Eri Aoyama",
    slug: "eri",
    japanese: "絵理",
    roleInfo: "Returning Cast (Female) — Uses QUARTET I cast (L7)",
    linesCount: 2,
    demoLine: "本日は、日本人と留学生の交流イベントについて話し合いたいと思います。",
    isNew: false,
    defaultEngine: "aivis",
    defaults: {
      gemini: "Kore",
      aivis: "ほのか (808373280)",
      voicevox: "2: 四国めたん",
      edge: "ja-JP-NanamiNeural",
    },
  },
  {
    character: "Ken Honda",
    slug: "ken",
    japanese: "研",
    roleInfo: "Returning Cast (Male) — Uses QUARTET I cast (L7)",
    linesCount: 1,
    demoLine: "日本人と留学生を混ぜたグループを作って、グループ対抗にするというのはどうでしょうか。",
    isNew: false,
    defaultEngine: "aivis",
    defaults: {
      gemini: "Fenrir",
      aivis: "猩々博士 (5306848)",
      voicevox: "13: 青山龍星",
      edge: "ja-JP-KeitaNeural",
    },
  },
];

const NARRATOR_ROW: Quartet2VoiceRow = {
  character: "Scene Narrator",
  slug: "narrator",
  japanese: "ナレーター",
  roleInfo: "Scene-Setting Narrator (Before Every Textbook Scene + Bell SFX)",
  linesCount: 12,
  demoLine: "第7課 会話I。大学の食堂で、メイリンさんとサラさんが話しています。（チーン）",
  isNew: true,
  defaultEngine: "aivis",
  defaults: {
    gemini: "Charon",
    aivis: "MarkN (258599616)",
    voicevox: "53: 麒ヶ島宗麟",
    edge: "ja-JP-NanamiNeural",
  },
};

const ALL_AUDITION_ROWS: Quartet2VoiceRow[] = [...QUARTET2_CHARACTER_ROWS, NARRATOR_ROW];

const BELL_SFX_OPTIONS = [
  { id: "first_chime", label: "JLPT Opening Chime (first_chime)", url: "/audio/sfx/first_chime.opus" },
  { id: "second_chime", label: "JLPT Second Chime (second_chime)", url: "/audio/sfx/second_chime.opus" },
  { id: "correct-chime", label: "Soft Prompt Chime (correct-chime)", url: "/audio/sfx/correct-chime.opus" },
  { id: "temple-bell-gong", label: "Temple Bell Gong (temple-bell-gong)", url: "/audio/sfx/temple-bell-gong.opus" },
] as const;

type AuditionTab = "cast" | "narrator";

const ENGINES: EngineSource[] = ["gemini", "aivis", "voicevox", "edge"];

const ENGINE_META: Record<
  EngineSource,
  { label: string; headerBg: string; headerText: string; activeBg: string; border: string; text: string; btnActive: string }
> = {
  gemini: {
    label: "Gemini TTS",
    headerBg: "#dbeafe",
    headerText: "#1e3a8a",
    activeBg: "#eff6ff",
    border: "#2563eb",
    text: "#1d4ed8",
    btnActive: "#2563eb",
  },
  aivis: {
    label: "AivisSpeech",
    headerBg: "#dcfce7",
    headerText: "#14532d",
    activeBg: "#f0fdf4",
    border: "#16a34a",
    text: "#15803d",
    btnActive: "#16a34a",
  },
  voicevox: {
    label: "VOICEVOX",
    headerBg: "#f3e8ff",
    headerText: "#4c1d95",
    activeBg: "#faf5ff",
    border: "#7c3aed",
    text: "#6d28d9",
    btnActive: "#7c3aed",
  },
  edge: {
    label: "Edge TTS",
    headerBg: "#e0f2fe",
    headerText: "#0c4a6e",
    activeBg: "#f0f9ff",
    border: "#0284c7",
    text: "#0369a1",
    btnActive: "#0284c7",
  },
};

type SelectionMap = Record<string, Record<EngineSource, boolean>>;
type ChosenVoiceMap = Record<string, Record<EngineSource, string>>;

export default function Quartet2VoiceSelectorPage() {
  const [activeTab, setActiveTab] = useState<AuditionTab>("cast");
  const [selectedBellId, setSelectedBellId] = useState<string>(BELL_SFX_OPTIONS[0].id);

  const [selections, setSelections] = useState<SelectionMap>(() => {
    const init: SelectionMap = {};
    for (const row of ALL_AUDITION_ROWS) {
      init[row.character] = {
        gemini: row.defaultEngine === "gemini",
        aivis: row.defaultEngine === "aivis",
        voicevox: row.defaultEngine === "voicevox",
        edge: row.defaultEngine === "edge",
      };
    }
    return init;
  });

  const [chosenVoices, setChosenVoices] = useState<ChosenVoiceMap>(() => {
    const init: ChosenVoiceMap = {};
    for (const row of ALL_AUDITION_ROWS) {
      init[row.character] = { ...row.defaults };
    }
    return init;
  });

  const [notes, setNotes] = useState<Record<string, string>>({});
  const [voicevoxCatalog, setVoicevoxCatalog] = useState<VoiceOption[]>(VOICE_CATALOG.voicevox);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sequenceCancelledRef = useRef(false);

  useEffect(() => {
    let active = true;
    fetch("/audio/tmp/voicevox-model-samples/speakers.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Array<{ id: string; name?: string; label: string; demoUrl: string }> | null) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        setVoicevoxCatalog(
          data.map((d) => ({
            id: d.id,
            label: (d.name && VOICEVOX_ENGLISH_INFO[d.name]) || d.label || d.id,
            demoUrl: d.demoUrl,
          }))
        );
      })
      .catch(() => {
        // Fallback to built-in VOICEVOX list
      });
    return () => {
      active = false;
    };
  }, []);

  const stopPlayback = () => {
    sequenceCancelledRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingKey(null);
  };

  const playSpeakerClip = (playKey: string, url: string) => {
    const wasSame = playingKey === playKey;
    stopPlayback();
    if (wasSame) return;

    sequenceCancelledRef.current = false;
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingKey(playKey);
    audio.onended = () => setPlayingKey(null);
    audio.onerror = () => {
      setPlayingKey(null);
      alert(`Demo audio not found: ${url}`);
    };
    void audio.play().catch(() => setPlayingKey(null));
  };

  const playNarratorWithBell = (playKey: string, voiceUrl: string, bellUrl: string) => {
    const wasSame = playingKey === playKey;
    stopPlayback();
    if (wasSame) return;

    sequenceCancelledRef.current = false;
    const voiceAudio = new Audio(voiceUrl);
    audioRef.current = voiceAudio;
    setPlayingKey(playKey);

    voiceAudio.onended = () => {
      if (sequenceCancelledRef.current) return;
      const bellAudio = new Audio(bellUrl);
      audioRef.current = bellAudio;
      bellAudio.onended = () => setPlayingKey(null);
      bellAudio.onerror = () => setPlayingKey(null);
      void bellAudio.play().catch(() => setPlayingKey(null));
    };
    voiceAudio.onerror = () => {
      setPlayingKey(null);
      alert(`Demo audio not found: ${voiceUrl}`);
    };
    void voiceAudio.play().catch(() => setPlayingKey(null));
  };

  const toggleEngine = (character: string, engine: EngineSource) => {
    setSelections((prev) => ({
      ...prev,
      [character]: {
        ...prev[character],
        [engine]: !prev[character]?.[engine],
      },
    }));
  };

  const changeVoice = (character: string, engine: EngineSource, voiceId: string) => {
    setChosenVoices((prev) => ({
      ...prev,
      [character]: {
        ...prev[character],
        [engine]: voiceId,
      },
    }));
  };

  const buildSummary = () => {
    const out: Record<
      string,
      {
        slug: string;
        japanese: string;
        allowedEngines: EngineSource[];
        selectedVoices: Partial<Record<EngineSource, string>>;
        note?: string;
      }
    > = {};
    for (const row of ALL_AUDITION_ROWS) {
      const sel = selections[row.character];
      const allowed = ENGINES.filter((e) => sel?.[e]);
      const finalEngines = allowed.length > 0 ? allowed : ([row.defaultEngine] as EngineSource[]);
      const selectedVoices: Partial<Record<EngineSource, string>> = {};
      for (const eng of finalEngines) {
        selectedVoices[eng] = chosenVoices[row.character]?.[eng] ?? row.defaults[eng];
      }
      out[row.slug] = {
        slug: row.slug,
        japanese: row.japanese,
        allowedEngines: finalEngines,
        selectedVoices,
        ...(row.slug === "narrator" ? { bellSfx: selectedBellId } : {}),
        ...(notes[row.character]?.trim() ? { note: notes[row.character].trim() } : {}),
      };
    }
    return out;
  };

  const copyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(buildSummary(), null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeBell = BELL_SFX_OPTIONS.find((b) => b.id === selectedBellId) ?? BELL_SFX_OPTIONS[0];
  const visibleRows = activeTab === "narrator" ? [NARRATOR_ROW] : QUARTET2_CHARACTER_ROWS;

  return (
    <div style={{ maxWidth: 1440, margin: "0 auto", padding: "28px 20px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
        <div>
          <Link href="/books" style={{ fontSize: 13, color: "#64748b", textDecoration: "none" }}>
            ← Back to Textbook Companion
          </Link>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: "6px 0 4px" }}>
            QUARTET II (カルテット II) — Voice Audition (Cast &amp; Scene Narrator)
          </h1>
          <p style={{ color: "#475569", fontSize: 14, margin: 0 }}>
            Audition voices for the <strong>2 new QUARTET II speakers</strong>, <strong>7 returning cast</strong>, or the{" "}
            <strong>Scene-Setting Narrator + Bell SFX</strong> across <strong>Gemini TTS</strong>, <strong>AivisSpeech</strong>,{" "}
            <strong>VOICEVOX</strong>, and <strong>Edge TTS</strong>.
          </p>
        </div>

        <button
          onClick={copyJson}
          style={{
            padding: "10px 18px",
            borderRadius: 10,
            border: "none",
            background: copied ? "#16a34a" : "#0f172a",
            color: "#fff",
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          {copied ? "Copied Cast JSON!" : "Copy Selected Cast JSON"}
        </button>
      </div>

      {/* Audition Tabs */}
      <div
        role="tablist"
        aria-label="Voice audition tabs"
        style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}
      >
        {(
          [
            { id: "cast", label: `Cast Voices (${QUARTET2_CHARACTER_ROWS.length})` },
            { id: "narrator", label: "Narrator (Scene Intro + Bell)" },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "8px 16px",
                borderRadius: 10,
                border: isActive ? "1px solid #0f172a" : "1px solid #cbd5e1",
                background: isActive ? "#0f172a" : "#fff",
                color: isActive ? "#fff" : "#334155",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Narrator Scene-Setting Intro + Website Bell SFX Bar */}
      {activeTab === "narrator" && (
        <div
          style={{
            marginBottom: 16,
            padding: "16px 18px",
            borderRadius: 14,
            border: "1px solid #cbd5e1",
            background: "#f8fafc",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div style={{ maxWidth: 680 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>
              Scene Intro Pattern: Narrator Setup → Bell SFX
            </div>
            <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.55 }}>
              Example intro before Scene I: 「第7課 会話I。大学の食堂で、メイリンさんとサラさんが話しています。」 followed automatically by the chime below before Line 1 plays.
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <label htmlFor="narrator-bell-select" style={{ fontSize: 12, fontWeight: 700, color: "#334155" }}>
              Bell / Chime SFX:
            </label>
            <select
              id="narrator-bell-select"
              value={selectedBellId}
              onChange={(e) => setSelectedBellId(e.target.value)}
              style={{
                padding: "7px 10px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#fff",
                color: "#0f172a",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {BELL_SFX_OPTIONS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => playSpeakerClip(`bell:${activeBell.id}`, activeBell.url)}
              style={{
                padding: "7px 12px",
                borderRadius: 8,
                border: "1px solid #0284c7",
                background: playingKey === `bell:${activeBell.id}` ? "#0284c7" : "#fff",
                color: playingKey === `bell:${activeBell.id}` ? "#fff" : "#0369a1",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {playingKey === `bell:${activeBell.id}` ? "Stop Bell" : "Play Bell SFX"}
            </button>
          </div>
        </div>
      )}

      <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 14, background: "#fff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
              <th style={{ padding: "12px 14px", borderBottom: "1px solid #e2e8f0", minWidth: 230 }}>Character &amp; Sample Line</th>
              {ENGINES.map((eng) => (
                <th
                  key={eng}
                  style={{
                    padding: "12px 14px",
                    borderBottom: "1px solid #e2e8f0",
                    background: ENGINE_META[eng].headerBg,
                    color: ENGINE_META[eng].headerText,
                    minWidth: 225,
                  }}
                >
                  {ENGINE_META[eng].label} ({eng === "voicevox" ? voicevoxCatalog.length : VOICE_CATALOG[eng].length})
                </th>
              ))}
              <th style={{ padding: "12px 14px", borderBottom: "1px solid #e2e8f0", minWidth: 150 }}>Notes</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.slug} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "12px 14px", verticalAlign: "top" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>
                      {row.character} <span style={{ color: "#64748b", fontWeight: 500 }}>({row.japanese})</span>
                    </span>
                    {row.isNew && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: "2px 6px",
                          borderRadius: 6,
                          background: "#fef3c7",
                          color: "#92400e",
                        }}
                      >
                        NEW
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                    {row.roleInfo} · {row.linesCount} lines
                  </div>
                  <div style={{ fontSize: 12, color: "#334155", marginTop: 6, lineHeight: 1.45 }}>
                    「{row.demoLine}」
                  </div>
                </td>
                {ENGINES.map((eng) => {
                  const meta = ENGINE_META[eng];
                  const selected = Boolean(selections[row.character]?.[eng]);
                  const catalog = eng === "voicevox" ? voicevoxCatalog : VOICE_CATALOG[eng];
                  const currentVoiceId = chosenVoices[row.character]?.[eng] ?? row.defaults[eng];
                  const currentOption = catalog.find((v) => v.id === currentVoiceId) ?? catalog[0];
                  const playKey = `${row.slug}:${eng}:${currentOption.id}`;
                  const isPlaying = playingKey === playKey;

                  const males = catalog.filter((o) => /\(Male\b/i.test(o.label));
                  const females = catalog.filter((o) => /\(Female\b/i.test(o.label));
                  const others = catalog.filter(
                    (o) => !/\(Male\b/i.test(o.label) && !/\(Female\b/i.test(o.label)
                  );

                  return (
                    <td
                      key={eng}
                      style={{
                        padding: "12px 14px",
                        verticalAlign: "top",
                        background: selected ? meta.activeBg : "transparent",
                      }}
                    >
                      <select
                        aria-label={`${row.character} ${meta.label} voice`}
                        value={currentOption.id}
                        onChange={(e) => changeVoice(row.character, eng, e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px 8px",
                          borderRadius: 7,
                          border: `1px solid ${selected ? meta.border : "#cbd5e1"}`,
                          background: "#fff",
                          color: "#0f172a",
                          fontSize: 12,
                          fontWeight: 600,
                          marginBottom: 8,
                        }}
                      >
                        {males.length > 0 && (
                          <optgroup label="── Male Voices ──">
                            {males.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {females.length > 0 && (
                          <optgroup label="── Female Voices ──">
                            {females.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {others.length > 0 && (
                          <optgroup label="── Neutral / Character ──">
                            {others.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>

                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          onClick={() => playSpeakerClip(playKey, currentOption.demoUrl)}
                          style={{
                            padding: "5px 10px",
                            borderRadius: 7,
                            border: `1px solid ${meta.border}`,
                            background: isPlaying ? meta.btnActive : "#fff",
                            color: isPlaying ? "#fff" : meta.text,
                            fontWeight: 600,
                            fontSize: 12,
                            cursor: "pointer",
                          }}
                        >
                          {isPlaying ? "Stop" : "Play"}
                        </button>
                        {row.slug === "narrator" && (
                          <button
                            onClick={() =>
                              playNarratorWithBell(
                                `${playKey}:bell`,
                                currentOption.demoUrl,
                                activeBell.url
                              )
                            }
                            style={{
                              padding: "5px 10px",
                              borderRadius: 7,
                              border: `1px solid ${meta.border}`,
                              background:
                                playingKey === `${playKey}:bell` ? meta.btnActive : "#fff",
                              color:
                                playingKey === `${playKey}:bell` ? "#fff" : meta.text,
                              fontWeight: 600,
                              fontSize: 12,
                              cursor: "pointer",
                            }}
                          >
                            {playingKey === `${playKey}:bell` ? "Stop" : "Voice → Bell"}
                          </button>
                        )}
                        <button
                          onClick={() => toggleEngine(row.character, eng)}
                          style={{
                            padding: "5px 10px",
                            borderRadius: 7,
                            border: `1px solid ${selected ? meta.border : "#cbd5e1"}`,
                            background: selected ? meta.btnActive : "#fff",
                            color: selected ? "#fff" : "#475569",
                            fontWeight: 600,
                            fontSize: 12,
                            cursor: "pointer",
                          }}
                        >
                          {selected ? "Selected" : "Select"}
                        </button>
                      </div>
                    </td>
                  );
                })}
                <td style={{ padding: "12px 14px", verticalAlign: "top" }}>
                  <input
                    type="text"
                    placeholder="Optional note..."
                    value={notes[row.character] || ""}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [row.character]: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: 7,
                      border: "1px solid #cbd5e1",
                      fontSize: 12,
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
