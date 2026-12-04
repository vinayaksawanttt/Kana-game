import type { BookReadingFormat, BookReadingSection } from "@/data/books";

export type VoiceEngineSource = "gemini" | "aivis" | "voicevox" | "edge";

export interface AuditionVoiceOption {
  id: string;
  label: string;
  demoUrl: string;
}

export type ReadingVoicePersona =
  | "folktale"
  | "story_fiction"
  | "letter_female"
  | "letter_personal"
  | "newspaper_survey"
  | "roundtable"
  | "guide_ad"
  | "article_narrator";

export interface ReadingVoiceRecommendation {
  persona: ReadingVoicePersona;
  personaLabel: string;
  recommendationReason: string;
  recommendedIds: Record<VoiceEngineSource, string[]>;
  defaults: Record<VoiceEngineSource, string>;
}

export const VOICE_ENGINES: VoiceEngineSource[] = ["gemini", "aivis", "voicevox", "edge"];

export const ENGINE_META: Record<
  VoiceEngineSource,
  {
    label: string;
    headerBg: string;
    headerText: string;
    activeBg: string;
    border: string;
    text: string;
    btnActive: string;
  }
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

export const READING_VOICE_CATALOG: Record<VoiceEngineSource, AuditionVoiceOption[]> = {
  gemini: [
    { id: "Puck", label: "Puck (Male · Upbeat)", demoUrl: "/audio/tmp/quartet1-voice-demos/george-gemini.opus" },
    { id: "Fenrir", label: "Fenrir (Male · Energetic)", demoUrl: "/audio/tmp/quartet1-voice-demos/ken-gemini.opus" },
    { id: "Orus", label: "Orus (Male · Firm)", demoUrl: "/audio/tmp/quartet1-voice-demos/prof-nakamura-gemini.opus" },
    { id: "Charon", label: "Charon (Male · Informative)", demoUrl: "/audio/tmp/quartet1-voice-demos/izakaya-staff-gemini.opus" },
    { id: "Algieba", label: "Algieba (Male · Smooth)", demoUrl: "/audio/tmp/quartet1-voice-demos/nguyen-gemini.opus" },
    { id: "Rasalgethi", label: "Rasalgethi (Male · Calm)", demoUrl: "/audio/tmp/quartet1-voice-demos/station-attendant-gemini.opus" },
    { id: "Alnilam", label: "Alnilam (Male · Deep)", demoUrl: "/audio/tmp/quartet1-voice-demos/dorm-caretaker-gemini.opus" },
    { id: "Algenib", label: "Algenib (Male · Gravelly / Elder)", demoUrl: "/audio/tmp/mnn4-voice-demos/furuta-gemini.opus" },
    { id: "Zubenelgenubi", label: "Zubenelgenubi (Male · Casual)", demoUrl: "/audio/tmp/mnn2-voice-demos/toru-takahashi-gemini.opus" },
    { id: "Sadaltager", label: "Sadaltager (Male · Knowledgeable)", demoUrl: "/audio/tmp/mnn2-voice-demos/university-staff-gemini.opus" },
    { id: "Aoede", label: "Aoede (Female · Breezy)", demoUrl: "/audio/tmp/quartet1-voice-demos/meiling-gemini.opus" },
    { id: "Kore", label: "Kore (Female · Firm)", demoUrl: "/audio/tmp/quartet1-voice-demos/eri-gemini.opus" },
    { id: "Leda", label: "Leda (Female · Youthful)", demoUrl: "/audio/tmp/quartet1-voice-demos/sarah-gemini.opus" },
    { id: "Callirrhoe", label: "Callirrhoe (Female · Easygoing)", demoUrl: "/audio/tmp/quartet1-voice-demos/passerby-gemini.opus" },
    { id: "Sulafat", label: "Sulafat (Female · Warm)", demoUrl: "/audio/tmp/mnn2-voice-demos/akiko-nakamura-gemini.opus" },
    { id: "Gacrux", label: "Gacrux (Female · Mature / Elder)", demoUrl: "/audio/tmp/mnn2-voice-demos/yone-ogawa-gemini.opus" },
    { id: "Autonoe", label: "Autonoe (Female · Bright)", demoUrl: "/audio/tmp/mnn2-voice-demos/klara-schmidt-gemini.opus" },
    { id: "Achernar", label: "Achernar (Female · Soft)", demoUrl: "/audio/tmp/mnn2-voice-demos/chiseko-ito-gemini.opus" },
    { id: "Zephyr", label: "Zephyr (Female · Clear)", demoUrl: "/audio/tmp/mnn2-voice-demos/makiko-hayashi-gemini.opus" },
    { id: "Laomedeia", label: "Laomedeia (Female · Upbeat)", demoUrl: "/audio/tmp/mnn2-voice-demos/hairdresser-gemini.opus" },
    { id: "Sadachbia", label: "Sadachbia (Female · Lively)", demoUrl: "/audio/tmp/mnn2-voice-demos/tour-guide-gemini.opus" },
  ],
  aivis: [
    { id: "ろてじん（長老ボイス） (391794336)", label: "Rotejin (Male · Elder / Folktale)", demoUrl: "/audio/tmp/aivis-model-samples/452fee2b-d102-4053-bccd-c0f8c265c147.opus" },
    { id: "阿井田 茂 (1310138976)", label: "Shigeru Aida (Male · Older / Authoritative)", demoUrl: "/audio/tmp/aivis-model-samples/561e4e59-3bc9-4726-9028-44a3c12a6f1d.opus" },
    { id: "猩々博士 (5306848)", label: "Dr. Shojo (Male · Warm / Professor)", demoUrl: "/audio/tmp/aivis-model-samples/6dd8366d-b928-4d60-ac41-b3010c85c08e.opus" },
    { id: "MarkN (258599616)", label: "MarkN (Male · Steady / Narrator)", demoUrl: "/audio/tmp/aivis-model-samples/a54fff2e-9a33-466b-b56b-526089d5ab2f.opus" },
    { id: "澤原 玄二郎 (2029042368)", label: "Genjiro Sawahara (Male · Mature / Dignified)", demoUrl: "/audio/tmp/aivis-model-samples/accf08c8-0237-485f-98af-20b71cf2121b.opus" },
    { id: "M1 (2051283136)", label: "M1 (Male · Balanced / Standard)", demoUrl: "/audio/tmp/aivis-model-samples/e824adad-993c-4d2f-8415-0f551ccbe548.opus" },
    { id: "M2 (1368642336)", label: "M2 (Male · Deep / Steady)", demoUrl: "/audio/tmp/aivis-model-samples/6c831a4b-a90c-4a88-9083-b473c25f69ec.opus" },
    { id: "コハク (1878365376)", label: "Kohaku (Male · Youthful / Natural)", demoUrl: "/audio/tmp/aivis-model-samples/5680ac39-43c9-487a-bc3e-018c0d29cc38.opus" },
    { id: "Ryo (1670137089)", label: "Ryo (Male · Clear / Conversational)", demoUrl: "/audio/tmp/mnn4-voice-demos/ogawa-student-aivis.opus" },
    { id: "銀芽(ぎんが) (38453057)", label: "Ginga (Male · Cool / Clear)", demoUrl: "/audio/tmp/aivis-model-samples/90b0a81e-8da4-4a42-93b7-71f675722be9.opus" },
    { id: "Shinjou Tomoharu (562825248)", label: "Tomoharu Shinjou (Male · Calm / Refined)", demoUrl: "/audio/tmp/aivis-model-samples/85b2a5f7-ef71-4c4c-846d-71fe8d7b6fa9.opus" },
    { id: "TANAKA (1628969216)", label: "TANAKA (Male · Casual / Everyday)", demoUrl: "/audio/tmp/aivis-model-samples/e7b467ab-3947-4876-892f-fea9a75fd9e4.opus" },
    { id: "kokuren_3rd (1069147200)", label: "Kokuren 3rd (Male · Crisp / Formal)", demoUrl: "/audio/tmp/aivis-model-samples/38d7216c-e595-4d8f-b06c-1fc376e47c0a.opus" },
    { id: "morioki (497929760)", label: "Morioki (Male · Deep / Calm)", demoUrl: "/audio/tmp/aivis-model-samples/396a746d-742f-4e43-b722-1182a7fab9af.opus" },
    { id: "yukyu (1099751712)", label: "Yukyu (Male · Relaxed / Warm)", demoUrl: "/audio/tmp/aivis-model-samples/0bdd27c6-4b80-4f0f-a8b3-7a603e317f45.opus" },
    { id: "RakumaYue (819864768)", label: "RakumaYue (Male · Soft / Gentle)", demoUrl: "/audio/tmp/aivis-model-samples/d9d78be2-f536-41c9-be87-413aca12ba36.opus" },
    { id: "にせ (1937616896)", label: "Nise (Male · Character / Quirky)", demoUrl: "/audio/tmp/aivis-model-samples/bf56410a-d8e6-430d-a477-f789e16206d3.opus" },
    { id: "F1 (1236214272)", label: "F1 (Female · Clear / Standard)", demoUrl: "/audio/tmp/aivis-model-samples/d60b4ea8-dc91-4b9f-99df-2a9fd480db6c.opus" },
    { id: "F2 (1670137088)", label: "F2 (Female · Soft / Gentle)", demoUrl: "/audio/tmp/aivis-model-samples/a8e3a11e-82ee-4ad9-925d-bdf6c2c2e43c.opus" },
    { id: "まお (888753760)", label: "Mao (Female · Calm / Warm)", demoUrl: "/audio/tmp/aivis-model-samples/e756b8e4-b606-4e15-99b1-3f9c6a1b2317.opus" },
    { id: "まい (1431611904)", label: "Mai (Female · Polite / Natural)", demoUrl: "/audio/tmp/aivis-model-samples/41b7785f-35cc-4089-a360-dd8a63da5e75.opus" },
    { id: "もち子(cv 明日葉よもぎ) (888753763)", label: "Mochiko (Female · Gentle / Storyteller)", demoUrl: "/audio/tmp/mnn4-voice-demos/miranda-aivis.opus" },
    { id: "ほのか (808373280)", label: "Honoka (Female · Natural 20s)", demoUrl: "/audio/tmp/aivis-model-samples/05df32d1-1c20-48d3-860d-83310004e046.opus" },
    { id: "れな (1929056672)", label: "Rena (Female · Calm 20s)", demoUrl: "/audio/tmp/aivis-model-samples/4a43610f-8ace-4fe2-9541-eb26255f1927.opus" },
    { id: "わかな (1138003200)", label: "Wakana (Female · Bright 20s)", demoUrl: "/audio/tmp/aivis-model-samples/ef92118d-eda3-49d9-858d-1e9ae4dae714.opus" },
    { id: "みちのくあいり (1717361472)", label: "Michinoku Airi (Female · Cheerful / Light)", demoUrl: "/audio/tmp/aivis-model-samples/b01070b1-7243-4d5b-825f-a56ab2eb2bc2.opus" },
    { id: "凛音エル (1388823424)", label: "Elle Rinne (Female · Crisp / Expressive)", demoUrl: "/audio/tmp/aivis-model-samples/d2c99ca6-73e5-486c-994e-ee0ce2d74928.opus" },
    { id: "金苗(かなえ) (1238228481)", label: "Kanae (Female · Soft / Poised)", demoUrl: "/audio/tmp/aivis-model-samples/08845b19-25d5-4f7e-b88f-b04acc80320d.opus" },
    { id: "Lux (2031733024)", label: "Lux (Female · Elegant / Clear)", demoUrl: "/audio/tmp/aivis-model-samples/d1597f96-c12c-4349-9c0e-2342559f30a7.opus" },
    { id: "fumifumi (606865152)", label: "Fumifumi (Female · Sweet / Playful)", demoUrl: "/audio/tmp/aivis-model-samples/754d769b-7128-4172-964e-b10945d55e39.opus" },
    { id: "Flow (1467191392)", label: "Flow (Neutral · Smooth / Modern)", demoUrl: "/audio/tmp/aivis-model-samples/7bf1264c-7e3d-4b51-bfb5-1272bb55527e.opus" },
  ],
  voicevox: [
    { id: "42: ちび式じい", label: "Chibishiki-jii (Male · Elder / Raspy)", demoUrl: "/audio/tmp/voicevox-model-samples/42.opus" },
    { id: "53: 麒ヶ島宗麟", label: "Sorin Kigashima (Male · Mature / Elder)", demoUrl: "/audio/tmp/mnn2-voice-demos/university-staff-voicevox.opus" },
    { id: "13: 青山龍星", label: "Ryusei Aoyama (Male · Deep / Confident)", demoUrl: "/audio/tmp/mnn2-voice-demos/hiroshi-ogawa-voicevox.opus" },
    { id: "21: 剣崎雌雄", label: "Shiyu Kenzaki (Male · Calm / Formal)", demoUrl: "/audio/tmp/mnn1-fallback-demos/ichiro-yamada-voicevox.opus" },
    { id: "11: 玄野武宏", label: "Takehiro Kurono (Male · Crisp / Cool)", demoUrl: "/audio/tmp/mnn2-voice-demos/yasuo-suzuki-voicevox.opus" },
    { id: "12: 白上虎太郎", label: "Kotaro Shirakami (Male · Youthful / Energetic)", demoUrl: "/audio/tmp/mnn2-voice-demos/toru-takahashi-voicevox.opus" },
    { id: "51: 栗田まろん", label: "Maron Kurita (Male · Polite / Mild)", demoUrl: "/audio/tmp/mnn1-fallback-demos/karl-schmidt-voicevox.opus" },
    { id: "100: 雀松朱司", label: "Akashi Wakamatsu (Male · Youthful / Cool)", demoUrl: "/audio/tmp/mnn1-fallback-demos/gupta-voicevox.opus" },
    { id: "20: もち子さん", label: "Mochiko-san (Female · Gentle / Warm)", demoUrl: "/audio/tmp/mnn2-voice-demos/yone-ogawa-voicevox.opus" },
    { id: "16: 九州そら", label: "Kyushu Sora (Female · Soft / Refined)", demoUrl: "/audio/tmp/mnn2-voice-demos/sachiko-ogawa-voicevox.opus" },
    { id: "2: 四国めたん", label: "Shikoku Metan (Female · Clear / Standard)", demoUrl: "/audio/tmp/mnn2-voice-demos/akiko-nakamura-voicevox.opus" },
    { id: "8: 春日部つむぎ", label: "Tsumugi Kasukabe (Female · Bright / Casual)", demoUrl: "/audio/tmp/mnn2-voice-demos/akemi-watanabe-voicevox.opus" },
    { id: "14: 冥鳴ひまり", label: "Himari Meimei (Female · Light / Expressive)", demoUrl: "/audio/tmp/mnn2-voice-demos/klara-schmidt-voicevox.opus" },
    { id: "52: 小夜/SAYO", label: "Sayo (Female · Gentle / Calm)", demoUrl: "/audio/tmp/mnn1-fallback-demos/prof-john-watt-voicevox.opus" },
    { id: "29: No.7", label: "No.7 (Female · Announcer / Formal)", demoUrl: "/audio/tmp/mnn2-voice-demos/tour-guide-voicevox.opus" },
    { id: "109: 東北イタコ", label: "Itako Tohoku (Female · Warm / Elegant)", demoUrl: "/audio/tmp/mnn1-fallback-demos/yoshiko-matsumoto-voicevox.opus" },
    { id: "3: ずんだもん", label: "Zundamon (Neutral · Cheerful / Cute)", demoUrl: "/audio/tmp/mnn3-voice-demos/linlin-voicevox.opus" },
  ],
  edge: [
    { id: "ja-JP-KeitaNeural", label: "ja-JP-KeitaNeural (Male)", demoUrl: "/audio/tmp/quartet1-voice-demos/george-edge.opus" },
    { id: "ja-JP-NanamiNeural", label: "ja-JP-NanamiNeural (Female)", demoUrl: "/audio/tmp/quartet1-voice-demos/meiling-edge.opus" },
  ],
};

export const VOICEVOX_ENGLISH_INFO: Record<string, string> = {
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
  "ナースロボ＿タイプT": "Nurse Robot Type T (Female · Soft / Whisper)",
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
  "珠記ミタマ": "Mitama Tamaki (Female · Calm / Polite)",
  "里石ユカ": "Yuka Satoishi (Female · Clear / Natural)",
  "ブイブイ・コバコ": "VuiVui Kobako (Female · Upbeat / Bright)",
};

const FOLKTALE_PATTERN =
  /(かさじぞう|七夕|猫の皿|まんじゅう、怖い|白川郷|黄金伝説|昔話|民話|伝説|落語|おじいさん|おばあさん)/;

const FEMALE_NAME_PATTERN =
  /(メアリー|Mary|ソラ|桜|マリア|オノ・ヨーコ|Yoko)/i;

const PERSONA_PROFILES: Record<ReadingVoicePersona, ReadingVoiceRecommendation> = {
  folktale: {
    persona: "folktale",
    personaLabel: "Folk Story / Legend",
    recommendationReason: "Elder man / elder woman or warm traditional storyteller voice",
    recommendedIds: {
      gemini: ["Algenib", "Gacrux", "Rasalgethi", "Alnilam"],
      aivis: [
        "ろてじん（長老ボイス） (391794336)",
        "阿井田 茂 (1310138976)",
        "もち子(cv 明日葉よもぎ) (888753763)",
        "まお (888753760)",
      ],
      voicevox: ["42: ちび式じい", "53: 麒ヶ島宗麟", "20: もち子さん", "109: 東北イタコ"],
      edge: ["ja-JP-KeitaNeural", "ja-JP-NanamiNeural"],
    },
    defaults: {
      gemini: "Algenib",
      aivis: "ろてじん（長老ボイス） (391794336)",
      voicevox: "42: ちび式じい",
      edge: "ja-JP-KeitaNeural",
    },
  },
  story_fiction: {
    persona: "story_fiction",
    personaLabel: "Story / Narrative Essay",
    recommendationReason: "Expressive, warm narrative voice for fiction and diaries",
    recommendedIds: {
      gemini: ["Gacrux", "Rasalgethi", "Sulafat", "Achernar"],
      aivis: [
        "もち子(cv 明日葉よもぎ) (888753763)",
        "Shinjou Tomoharu (562825248)",
        "まお (888753760)",
        "MarkN (258599616)",
      ],
      voicevox: ["20: もち子さん", "16: 九州そら", "21: 剣崎雌雄", "52: 小夜/SAYO"],
      edge: ["ja-JP-NanamiNeural", "ja-JP-KeitaNeural"],
    },
    defaults: {
      gemini: "Rasalgethi",
      aivis: "もち子(cv 明日葉よもぎ) (888753763)",
      voicevox: "20: もち子さん",
      edge: "ja-JP-NanamiNeural",
    },
  },
  letter_female: {
    persona: "letter_female",
    personaLabel: "Personal Letter / Diary (Female)",
    recommendationReason: "Natural, warm female voice for first-person letters and diaries",
    recommendedIds: {
      gemini: ["Leda", "Sulafat", "Aoede", "Zephyr"],
      aivis: [
        "ほのか (808373280)",
        "わかな (1138003200)",
        "れな (1929056672)",
        "まい (1431611904)",
      ],
      voicevox: ["8: 春日部つむぎ", "16: 九州そら", "14: 冥鳴ひまり", "2: 四国めたん"],
      edge: ["ja-JP-NanamiNeural", "ja-JP-KeitaNeural"],
    },
    defaults: {
      gemini: "Leda",
      aivis: "ほのか (808373280)",
      voicevox: "16: 九州そら",
      edge: "ja-JP-NanamiNeural",
    },
  },
  letter_personal: {
    persona: "letter_personal",
    personaLabel: "Email / Letter / Post",
    recommendationReason: "Friendly conversational voice for emails, posts, and messages",
    recommendedIds: {
      gemini: ["Callirrhoe", "Puck", "Sulafat", "Algieba"],
      aivis: [
        "れな (1929056672)",
        "Ryo (1670137089)",
        "ほのか (808373280)",
        "コハク (1878365376)",
      ],
      voicevox: ["2: 四国めたん", "12: 白上虎太郎", "8: 春日部つむぎ", "51: 栗田まろん"],
      edge: ["ja-JP-NanamiNeural", "ja-JP-KeitaNeural"],
    },
    defaults: {
      gemini: "Callirrhoe",
      aivis: "れな (1929056672)",
      voicevox: "2: 四国めたん",
      edge: "ja-JP-NanamiNeural",
    },
  },
  newspaper_survey: {
    persona: "newspaper_survey",
    personaLabel: "Newspaper / Survey Report",
    recommendationReason: "Crisp announcer or informative presenter voice for news and data",
    recommendedIds: {
      gemini: ["Charon", "Sadaltager", "Zephyr", "Orus"],
      aivis: [
        "MarkN (258599616)",
        "F1 (1236214272)",
        "kokuren_3rd (1069147200)",
        "M1 (2051283136)",
      ],
      voicevox: ["29: No.7", "21: 剣崎雌雄", "13: 青山龍星", "2: 四国めたん"],
      edge: ["ja-JP-KeitaNeural", "ja-JP-NanamiNeural"],
    },
    defaults: {
      gemini: "Charon",
      aivis: "MarkN (258599616)",
      voicevox: "29: No.7",
      edge: "ja-JP-KeitaNeural",
    },
  },
  roundtable: {
    persona: "roundtable",
    personaLabel: "Roundtable / Interview",
    recommendationReason: "Balanced conversational narrator / moderator voice",
    recommendedIds: {
      gemini: ["Sadaltager", "Zephyr", "Algieba", "Callirrhoe"],
      aivis: [
        "M1 (2051283136)",
        "F1 (1236214272)",
        "Ryo (1670137089)",
        "金苗(かなえ) (1238228481)",
      ],
      voicevox: ["21: 剣崎雌雄", "2: 四国めたん", "11: 玄野武宏", "16: 九州そら"],
      edge: ["ja-JP-KeitaNeural", "ja-JP-NanamiNeural"],
    },
    defaults: {
      gemini: "Sadaltager",
      aivis: "M1 (2051283136)",
      voicevox: "21: 剣崎雌雄",
      edge: "ja-JP-KeitaNeural",
    },
  },
  guide_ad: {
    persona: "guide_ad",
    personaLabel: "Guide / Notice / Ad",
    recommendationReason: "Bright, welcoming guide or announcement voice",
    recommendedIds: {
      gemini: ["Sadachbia", "Laomedeia", "Aoede", "Puck"],
      aivis: [
        "みちのくあいり (1717361472)",
        "F1 (1236214272)",
        "わかな (1138003200)",
        "まお (888753760)",
      ],
      voicevox: ["29: No.7", "8: 春日部つむぎ", "14: 冥鳴ひまり", "2: 四国めたん"],
      edge: ["ja-JP-NanamiNeural", "ja-JP-KeitaNeural"],
    },
    defaults: {
      gemini: "Sadachbia",
      aivis: "みちのくあいり (1717361472)",
      voicevox: "29: No.7",
      edge: "ja-JP-NanamiNeural",
    },
  },
  article_narrator: {
    persona: "article_narrator",
    personaLabel: "Article / Cultural Essay",
    recommendationReason: "Calm, clear documentary-style narrator voice",
    recommendedIds: {
      gemini: ["Rasalgethi", "Charon", "Zephyr", "Orus"],
      aivis: [
        "MarkN (258599616)",
        "Shinjou Tomoharu (562825248)",
        "F1 (1236214272)",
        "M2 (1368642336)",
      ],
      voicevox: ["21: 剣崎雌雄", "2: 四国めたん", "13: 青山龍星", "20: もち子さん"],
      edge: ["ja-JP-KeitaNeural", "ja-JP-NanamiNeural"],
    },
    defaults: {
      gemini: "Rasalgethi",
      aivis: "MarkN (258599616)",
      voicevox: "21: 剣崎雌雄",
      edge: "ja-JP-KeitaNeural",
    },
  },
};

/**
 * Classifies a textbook reading section by title, format, and opening text
 * to recommend suitable narrator voices (e.g., elder/storyteller for folk tales).
 */
export function getReadingVoiceRecommendation(
  reading: Pick<BookReadingSection, "title" | "format" | "paragraphs">
): ReadingVoiceRecommendation {
  const combinedText = [
    reading.title,
    ...reading.paragraphs.slice(0, 2).map((p) => p.ja ?? ""),
  ].join(" ");

  if (FOLKTALE_PATTERN.test(combinedText)) {
    return PERSONA_PROFILES.folktale;
  }

  const format: BookReadingFormat = reading.format ?? "article";

  if (format === "letter" || format === "email" || format === "tweet") {
    if (FEMALE_NAME_PATTERN.test(reading.title)) {
      return PERSONA_PROFILES.letter_female;
    }
    return PERSONA_PROFILES.letter_personal;
  }

  if (format === "newspaper" || format === "survey") {
    return PERSONA_PROFILES.newspaper_survey;
  }

  if (format === "roundtable") {
    return PERSONA_PROFILES.roundtable;
  }

  if (format === "guide" || format === "notice" || format === "ad") {
    return PERSONA_PROFILES.guide_ad;
  }

  if (format === "story") {
    if (FEMALE_NAME_PATTERN.test(reading.title)) {
      return PERSONA_PROFILES.letter_female;
    }
    return PERSONA_PROFILES.story_fiction;
  }

  return PERSONA_PROFILES.article_narrator;
}

export interface ReadingSpeakerInfo {
  isMultiSpeaker: boolean;
  speakers: string[];
  kind: "roundtable" | "interview" | "dialogue" | null;
}

const NON_SPEAKER_LABEL_RE =
  /^(?:読み物\d*|プラスアルファ|例|http|https|Tel|From|宛先|件名|相談|回答|JR.*|あさ|ひる|よる|いつ|どこで|いくら|持ち物|申し込み|プログラム|じかん|予想\d*|人口|Prospects|長さ|幅|高さ|重さ|最高速度|乗っていた人|助けられた.*|すいた|えびえ|あしや|さかいし|こうべ|おおとり|きょうと|なら|まいこ|ももやま|あかし|いしやま|うじ|てんり|くさつ|しが|わかやま|はしもと|[ABCD]|・.*|\d+時間.*|\d+冊.*|\d+点|\d+年)$/i;

/**
 * Detects whether a reading passage contains multiple speakers (roundtable,
 * interview, or multi-character mini-dialogues) so it can be flagged in `/reading-voices`.
 */
export function detectReadingSpeakers(
  reading: Pick<BookReadingSection, "title" | "format" | "paragraphs">
): ReadingSpeakerInfo {
  const paragraphs = reading.paragraphs ?? [];
  const allJa = paragraphs.map((p) => p.ja ?? "").join("\n");

  const speakerSet = new Set<string>();
  const labelRe = /(?:^|[\n\s])([一-龯ぁ-んァ-ヶA-Za-z・]{1,12})[：:]/g;
  let m: RegExpExecArray | null;
  while ((m = labelRe.exec(allJa)) !== null) {
    const candidate = m[1].trim();
    if (!candidate || NON_SPEAKER_LABEL_RE.test(candidate)) continue;
    speakerSet.add(candidate);
  }

  const hasInterviewDash = /(?:^|\n)\s*――/.test(allJa);
  if (hasInterviewDash && !speakerSet.has("インタビュアー")) {
    speakerSet.add("インタビュアー");
  }

  const isRoundtable =
    reading.format === "roundtable" ||
    paragraphs.some((p) => p.format === "roundtable") ||
    /座談会/.test(reading.title) ||
    /座談会/.test(allJa);
  const isInterview =
    /インタビュー|に聞く/.test(reading.title) ||
    /に聞く/.test(allJa) ||
    hasInterviewDash;

  const speakers = Array.from(speakerSet);
  const isMultiSpeaker = speakers.length >= 2 || isRoundtable || isInterview;
  const kind: ReadingSpeakerInfo["kind"] = !isMultiSpeaker
    ? null
    : isRoundtable
    ? "roundtable"
    : isInterview
    ? "interview"
    : "dialogue";

  return { isMultiSpeaker, speakers, kind };
}
