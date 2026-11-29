"use client";

import React, { useState, useRef } from "react";

type EngineSource = "gemini" | "aivis" | "voicevox";

interface CharacterVoiceRow {
  character: string;
  slug: string;
  japanese: string;
  roleInfo: string;
  linesCount: number;
  demoLine: string;
  geminiVoice: string;
  aivisVoice: string;
  voicevoxVoice: string;
}

const CHARACTER_ROWS: CharacterVoiceRow[] = [
  // Main Cast (16)
  {
    character: "Mike Miller",
    slug: "mike-miller",
    japanese: "マイク・ミラー",
    roleInfo: "Male (28, USA) — IMC Employee",
    linesCount: 168,
    demoLine: "初めまして。マイク・ミラーです。アメリカから来ました。どうぞよろしく。",
    geminiVoice: "Charon",
    aivisVoice: "fumifumi (606865152)",
    voicevoxVoice: "11: 玄野武宏",
  },
  {
    character: "Ichiro Yamada",
    slug: "ichiro-yamada",
    japanese: "山田 一郎",
    roleInfo: "Male (38, Japan) — IMC Employee",
    linesCount: 144,
    demoLine: "山田一郎です。IMCの社員です。どうぞよろしく。",
    geminiVoice: "Iapetus",
    aivisVoice: "銀芽(ぎんが) (38453057)",
    voicevoxVoice: "21: 剣崎雌雄",
  },
  {
    character: "Keiko Sato",
    slug: "keiko-sato",
    japanese: "佐藤 けい子",
    roleInfo: "Female (25, Japan) — IMC Employee",
    linesCount: 129,
    demoLine: "佐藤です。IMCの社員です。よろしくお願いします。",
    geminiVoice: "Sulafat",
    aivisVoice: "金苗(かなえ) (1238228481)",
    voicevoxVoice: "2: 四国めたん",
  },
  {
    character: "Karina",
    slug: "karina",
    japanese: "カリナ",
    roleInfo: "Female (24, Indonesia) — Fuji Univ Student",
    linesCount: 118,
    demoLine: "初めまして。カリナです。インドネシアから来ました。富士大学の学生です。",
    geminiVoice: "Aoede",
    aivisVoice: "まい (1431611904)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Jose Santos",
    slug: "jose-santos",
    japanese: "ジョゼ・サントス",
    roleInfo: "Male (39, Brazil) — Brazil Air Employee",
    linesCount: 81,
    demoLine: "初めまして。ジョゼ・サントスです。ブラジルエアーの社員です。",
    geminiVoice: "Orus",
    aivisVoice: "M1 (2051283136)",
    voicevoxVoice: "13: 青山龍星",
  },
  {
    character: "Izumi Kimura",
    slug: "izumi-kimura",
    japanese: "木村 いずみ",
    roleInfo: "Female (27, Japan) — Broadcast Announcer",
    linesCount: 69,
    demoLine: "木村いずみです。ABC放送のアナウンサーです。",
    geminiVoice: "Zephyr",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "30: No.7 (アナウンス)",
  },
  {
    character: "Thawaphon",
    slug: "thawaphon",
    japanese: "タワポン",
    roleInfo: "Male (19, Thailand) — Language School Student",
    linesCount: 61,
    demoLine: "初めまして。タワポンです。タイから来ました。どうぞよろしく。",
    geminiVoice: "Algieba",
    aivisVoice: "M1 (2051283136)",
    voicevoxVoice: "12: 白上虎太郎",
  },
  {
    character: "Maria Santos",
    slug: "maria-santos",
    japanese: "マリア・サントス",
    roleInfo: "Female (36, Brazil) — Homemaker",
    linesCount: 42,
    demoLine: "初めまして。マリア・サントスです。ブラジルから来ました。",
    geminiVoice: "Callirrhoe",
    aivisVoice: "まお [おちつき] (888753763)",
    voicevoxVoice: "20: もち子さん",
  },
  {
    character: "Dr. Wang Xue",
    slug: "dr-wang-xue",
    japanese: "ワン・シュエ",
    roleInfo: "Male (29, China) — Kobe Hospital Doctor",
    linesCount: 29,
    demoLine: "初めまして。ワン・シュエです。中国から来ました。神戸病院の医者です。",
    geminiVoice: "Enceladus",
    aivisVoice: "yukyu (1099751712)",
    voicevoxVoice: "12: 白上虎太郎",
  },
  {
    character: "Prof. John Watt",
    slug: "prof-john-watt",
    japanese: "ジョン・ワット",
    roleInfo: "Male (45, UK) — Sakura Univ Professor",
    linesCount: 19,
    demoLine: "ジョン・ワットです。イギリスから来ました。さくら大学の教授です。",
    geminiVoice: "Rasalgethi",
    aivisVoice: "Shinjou Tomoharu (562825248)",
    voicevoxVoice: "52: 小夜/SAYO",
  },
  {
    character: "Tomoko Yamada",
    slug: "tomoko-yamada",
    japanese: "山田 友子",
    roleInfo: "Female (35, Japan) — Bank Employee",
    linesCount: 17,
    demoLine: "山田友子です。銀行員です。どうぞよろしくお願いします。",
    geminiVoice: "Despina",
    aivisVoice: "F2 (1670137088)",
    voicevoxVoice: "16: 九州そら",
  },
  {
    character: "Lee Jin-ju",
    slug: "lee-jin-ju",
    japanese: "イー・ジンジュ",
    roleInfo: "Female (35, S. Korea) — AKC Researcher",
    linesCount: 13,
    demoLine: "初めまして。イー・ジンジュです。韓国から来ました。AKCの研究員です。",
    geminiVoice: "Erinome",
    aivisVoice: "morioki (497929760)",
    voicevoxVoice: "14: 冥鳴ひまり",
  },
  {
    character: "Gupta",
    slug: "gupta",
    japanese: "グプタ",
    roleInfo: "Male (42, India) — IMC Employee",
    linesCount: 12,
    demoLine: "初めまして。グプタです。インドから来ました。IMCの社員です。",
    geminiVoice: "Umbriel",
    aivisVoice: "M2 (1368642336)",
    voicevoxVoice: "100: 雀松朱司",
  },
  {
    character: "Tadashi Matsumoto",
    slug: "tadashi-matsumoto",
    japanese: "松本 正",
    roleInfo: "Male (50, Japan) — IMC Dept Manager (部長)",
    linesCount: 12,
    demoLine: "松本正です。IMCの部長です。どうぞよろしく。",
    geminiVoice: "Fenrir",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
  {
    character: "Karl Schmidt",
    slug: "karl-schmidt",
    japanese: "カール・シュミット",
    roleInfo: "Male (52, Germany) — Power Electric Engineer",
    linesCount: 9,
    demoLine: "初めまして。シュミットです。ドイツから来ました。パワー電気のエンジニアです。",
    geminiVoice: "Schedar",
    aivisVoice: "猩々博士 (5306848)",
    voicevoxVoice: "51: 栗田まろん",
  },
  {
    character: "Yoshiko Matsumoto",
    slug: "yoshiko-matsumoto",
    japanese: "松本 良子",
    roleInfo: "Female (48, Japan) — Dept Manager's Wife",
    linesCount: 4,
    demoLine: "松本良子です。どうぞよろしくお願いします。",
    geminiVoice: "Gacrux",
    aivisVoice: "まお [おちつき] (888753763)",
    voicevoxVoice: "109: 琴詠ニア",
  },

  // Friends & Supporting Named Characters
  {
    character: "Kobayashi",
    slug: "kobayashi",
    japanese: "小林",
    roleInfo: "Male — Friend of Thawaphon",
    linesCount: 14,
    demoLine: "小林です。どうぞよろしくお願いします。",
    geminiVoice: "Sadaltager",
    aivisVoice: "Shinjou Tomoharu (562825248)",
    voicevoxVoice: "52: 小夜/SAYO",
  },
  {
    character: "Tanaka",
    slug: "tanaka",
    japanese: "田中",
    roleInfo: "Male — Friend / Colleague",
    linesCount: 12,
    demoLine: "田中です。どうぞよろしくお願いします。",
    geminiVoice: "Alnilam",
    aivisVoice: "TANAKA (1628969216)",
    voicevoxVoice: "11: 玄野武宏",
  },
  {
    character: "Host",
    slug: "host",
    japanese: "司会者",
    roleInfo: "Female/Neutral — TV Interview Host",
    linesCount: 9,
    demoLine: "皆さん、こんにちは。「みんなのインタビュー」の時間です。",
    geminiVoice: "Laomedeia",
    aivisVoice: "F1 [幸せ] (1236214276)",
    voicevoxVoice: "30: No.7 (アナウンス)",
  },
  {
    character: "Reporter",
    slug: "reporter",
    japanese: "レポーター",
    roleInfo: "Female — TV Street Reporter",
    linesCount: 6,
    demoLine: "すみません、「おはようテレビ」ですが、インタビューよろしいですか。",
    geminiVoice: "Laomedeia",
    aivisVoice: "F1 [幸せ] (1236214276)",
    voicevoxVoice: "30: No.7 (アナウンス)",
  },
  {
    character: "Suzuki",
    slug: "suzuki",
    japanese: "鈴木",
    roleInfo: "Male — Acquaintance",
    linesCount: 3,
    demoLine: "鈴木です。どうぞよろしくお願いします。",
    geminiVoice: "Sadachbia",
    aivisVoice: "澤原 玄二郎 (2029042368)",
    voicevoxVoice: "11: 玄野武宏",
  },
  {
    character: "Nakamura",
    slug: "nakamura",
    japanese: "中村",
    roleInfo: "Male — Acquaintance",
    linesCount: 3,
    demoLine: "中村です。どうぞよろしくお願いします。",
    geminiVoice: "Sadachbia",
    aivisVoice: "澤原 玄二郎 (2029042368)",
    voicevoxVoice: "11: 玄野武宏",
  },
  {
    character: "Lopez",
    slug: "lopez",
    japanese: "ロペス",
    roleInfo: "Male — Mexican Acquaintance",
    linesCount: 2,
    demoLine: "ロペスです。メキシコから来ました。どうぞよろしく。",
    geminiVoice: "Sadachbia",
    aivisVoice: "澤原 玄二郎 (2029042368)",
    voicevoxVoice: "11: 玄野武宏",
  },
  {
    character: "Everyone",
    slug: "everyone",
    japanese: "全員",
    roleInfo: "Group Chorus (Kanpai)",
    linesCount: 1,
    demoLine: "乾杯！おめでとうございます！",
    geminiVoice: "Puck",
    aivisVoice: "fumifumi (606865152)",
    voicevoxVoice: "11: 玄野武宏",
  },

  // Service Clerks, Professionals & Townspeople
  {
    character: "Clerk",
    slug: "clerk",
    japanese: "店員 / 係員",
    roleInfo: "Service Staff / Counter Clerk",
    linesCount: 18,
    demoLine: "いらっしゃいませ。何をお探しでしょうか。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Store attendant",
    slug: "store-attendant",
    japanese: "店員",
    roleInfo: "Department Store Attendant",
    linesCount: 14,
    demoLine: "いらっしゃいませ。ワイン売り場は地下1階でございます。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Doctor",
    slug: "doctor",
    japanese: "医者",
    roleInfo: "Male — Clinic Doctor",
    linesCount: 8,
    demoLine: "どうしましたか。どこが痛みますか。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
  {
    character: "Caretaker",
    slug: "caretaker",
    japanese: "管理人",
    roleInfo: "Male — Apartment Caretaker",
    linesCount: 6,
    demoLine: "いい天気ですね。お出かけですか。気をつけて行ってらっしゃい。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
  {
    character: "Receptionist",
    slug: "receptionist",
    japanese: "受付",
    roleInfo: "Female — Information Desk",
    linesCount: 6,
    demoLine: "はい、受付でございます。10時から4時までです。",
    geminiVoice: "Achernar",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "2: 四国めたん",
  },
  {
    character: "Waiter",
    slug: "waiter",
    japanese: "ウェイター",
    roleInfo: "Restaurant Waiter",
    linesCount: 6,
    demoLine: "いらっしゃいませ。ご注文はお決まりでしょうか。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Bank Clerk",
    slug: "bank-clerk",
    japanese: "銀行員",
    roleInfo: "Bank Counter Staff",
    linesCount: 5,
    demoLine: "いらっしゃいませ。お引き出しですか、お預け入れですか。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Driver",
    slug: "driver",
    japanese: "運転手",
    roleInfo: "Male — Taxi / Bus Driver",
    linesCount: 5,
    demoLine: "はい、どちらまで行かれますか。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
  {
    character: "Woman",
    slug: "woman",
    japanese: "女の人 / 女性",
    roleInfo: "Female — Passerby / Customer",
    linesCount: 5,
    demoLine: "はい、全部で350円でございます。",
    geminiVoice: "Achernar",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "2: 四国めたん",
  },
  {
    character: "Librarian",
    slug: "librarian",
    japanese: "図書館の人",
    roleInfo: "Female — Midori Library Staff",
    linesCount: 4,
    demoLine: "はい、みどり図書館でございます。ご案内いたします。",
    geminiVoice: "Achernar",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "2: 四国めたん",
  },
  {
    character: "Post Office Clerk",
    slug: "post-office-clerk",
    japanese: "郵便局員",
    roleInfo: "Post Office Counter Staff",
    linesCount: 4,
    demoLine: "はい。こちらは船便ですか、航空便ですか。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Real Estate Agent",
    slug: "real-estate-agent",
    japanese: "不動産屋",
    roleInfo: "Male — Housing Agent",
    linesCount: 4,
    demoLine: "いらっしゃいませ。どんなお部屋をお探しですか。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
  {
    character: "Man",
    slug: "man",
    japanese: "男の人 / 男性",
    roleInfo: "Male — Passerby / Commuter",
    linesCount: 3,
    demoLine: "いいえ、次の普通電車ですよ。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
  {
    character: "Restaurant staff",
    slug: "restaurant-staff",
    japanese: "レストランの人",
    roleInfo: "Asuka Restaurant Staff",
    linesCount: 3,
    demoLine: "いらっしゃいませ。あすかレストランへようこそ。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Staff",
    slug: "staff",
    japanese: "係員",
    roleInfo: "Facility Staff",
    linesCount: 3,
    demoLine: "すみません。おタバコは外でお願いいたします。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Cashier",
    slug: "cashier",
    japanese: "レジの人",
    roleInfo: "Cashier Attendant",
    linesCount: 2,
    demoLine: "1,680円でございます。ありがとうございました。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
  },
  {
    character: "Station Staff",
    slug: "station-staff",
    japanese: "駅員",
    roleInfo: "Male — Train Station Staff",
    linesCount: 2,
    demoLine: "はい、東京行きは5番線から発車いたします。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
  {
    character: "Waitress",
    slug: "waitress",
    japanese: "ウェイトレス",
    roleInfo: "Female — Restaurant Waitress",
    linesCount: 2,
    demoLine: "お待たせいたしました。ご注文をどうぞ。",
    geminiVoice: "Achernar",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "2: 四国めたん",
  },
  {
    character: "Dentist",
    slug: "dentist",
    japanese: "歯医者",
    roleInfo: "Male — Dentist",
    linesCount: 1,
    demoLine: "はい、終わりましたよ。2、3時間食事しないでくださいね。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
  {
    character: "Nurse",
    slug: "nurse",
    japanese: "看護師",
    roleInfo: "Female — Hospital Nurse",
    linesCount: 1,
    demoLine: "お名前をお呼びしますので、こちらでお待ちください。",
    geminiVoice: "Achernar",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "2: 四国めたん",
  },
  {
    character: "Station attendant",
    slug: "station-attendant",
    japanese: "駅員",
    roleInfo: "Male — Platform Attendant",
    linesCount: 1,
    demoLine: "はい、5番線から発車いたします。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
  },
];

export default function Mnn1VoiceSelectorPage() {
  // Default: gemini and aivis checked
  const [selections, setSelections] = useState<Record<string, Record<EngineSource, boolean>>>(() => {
    const init: Record<string, Record<EngineSource, boolean>> = {};
    for (const row of CHARACTER_ROWS) {
      init[row.character] = {
        gemini: true,
        aivis: true,
        voicevox: false,
      };
    }
    return init;
  });

  const [notes, setNotes] = useState<Record<string, string>>({});
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleEngine = (character: string, engine: EngineSource) => {
    setSelections((prev) => ({
      ...prev,
      [character]: {
        ...prev[character],
        [engine]: !prev[character]?.[engine],
      },
    }));
  };

  const setColumnAll = (engine: EngineSource, val: boolean) => {
    setSelections((prev) => {
      const next = { ...prev };
      for (const row of CHARACTER_ROWS) {
        next[row.character] = {
          ...next[row.character],
          [engine]: val,
        };
      }
      return next;
    });
  };

  const playClip = (url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      if (playingUrl === url) {
        setPlayingUrl(null);
        return;
      }
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingUrl(url);
    audio.onended = () => setPlayingUrl(null);
    audio.onerror = () => setPlayingUrl(null);
    audio.play().catch(() => setPlayingUrl(null));
  };

  const generateResultPayload = () => {
    const result: Record<string, { allowedEngines: EngineSource[]; note?: string }> = {};
    for (const row of CHARACTER_ROWS) {
      const charSel = selections[row.character] || { gemini: false, aivis: false, voicevox: false };
      const allowed: EngineSource[] = [];
      if (charSel.gemini) allowed.push("gemini");
      if (charSel.aivis) allowed.push("aivis");
      if (charSel.voicevox) allowed.push("voicevox");
      const entry: { allowedEngines: EngineSource[]; note?: string } = {
        allowedEngines: allowed,
      };
      if (notes[row.character]?.trim()) {
        entry.note = notes[row.character].trim();
      }
      result[row.character] = entry;
    }
    return JSON.stringify(result, null, 2);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generateResultPayload());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div style={{ padding: "24px", fontFamily: "system-ui, sans-serif", maxWidth: "1550px", margin: "0 auto", color: "#f9fafb" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: "bold", margin: 0, color: "#ffffff" }}>
            MNN 1 Dialogue Voice Selector ({CHARACTER_ROWS.length} Characters)
          </h1>
          <p style={{ margin: "6px 0 0 0", fontSize: "14px", color: "#e5e7eb" }}>
            Listen to each engine&apos;s demo clip, check the voice sources you want to keep/use for each character, and click <b>Copy Result JSON</b> to paste into chat.
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            onClick={() => setColumnAll("gemini", true)}
            style={{ padding: "7px 12px", fontSize: "13px", fontWeight: 600, cursor: "pointer", border: "1px solid #374151", borderRadius: "6px", background: "#1f2937", color: "#f9fafb" }}
          >
            Check All Gemini
          </button>
          <button
            onClick={() => setColumnAll("gemini", false)}
            style={{ padding: "7px 12px", fontSize: "13px", fontWeight: 600, cursor: "pointer", border: "1px solid #374151", borderRadius: "6px", background: "#1f2937", color: "#f9fafb" }}
          >
            Uncheck All Gemini
          </button>
          <button
            onClick={() => setColumnAll("aivis", true)}
            style={{ padding: "7px 12px", fontSize: "13px", fontWeight: 600, cursor: "pointer", border: "1px solid #374151", borderRadius: "6px", background: "#1f2937", color: "#f9fafb" }}
          >
            Check All Aivis
          </button>
          <button
            onClick={() => setColumnAll("aivis", false)}
            style={{ padding: "7px 12px", fontSize: "13px", fontWeight: 600, cursor: "pointer", border: "1px solid #374151", borderRadius: "6px", background: "#1f2937", color: "#f9fafb" }}
          >
            Uncheck All Aivis
          </button>
          <button
            onClick={() => setColumnAll("voicevox", true)}
            style={{ padding: "7px 12px", fontSize: "13px", fontWeight: 600, cursor: "pointer", border: "1px solid #374151", borderRadius: "6px", background: "#1f2937", color: "#f9fafb" }}
          >
            Check All VOICEVOX
          </button>
          <button
            onClick={() => setColumnAll("voicevox", false)}
            style={{ padding: "7px 12px", fontSize: "13px", fontWeight: 600, cursor: "pointer", border: "1px solid #374151", borderRadius: "6px", background: "#1f2937", color: "#f9fafb" }}
          >
            Uncheck All VOICEVOX
          </button>
          <button
            onClick={copyToClipboard}
            style={{
              padding: "8px 16px",
              fontSize: "13px",
              fontWeight: "bold",
              cursor: "pointer",
              border: "none",
              borderRadius: "6px",
              background: copied ? "#16a34a" : "#2563eb",
              color: "#ffffff",
            }}
          >
            {copied ? "✓ Copied JSON to Clipboard!" : "Copy Result JSON"}
          </button>
        </div>
      </div>

      <div style={{ overflowX: "auto", border: "1px solid #9ca3af", borderRadius: "8px", background: "#ffffff", color: "#111827" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left", color: "#111827" }}>
          <thead>
            <tr style={{ background: "#1f2937", color: "#ffffff", borderBottom: "2px solid #374151" }}>
              <th style={{ padding: "12px 10px", width: "40px", color: "#ffffff", fontWeight: 700 }}>#</th>
              <th style={{ padding: "12px 10px", minWidth: "200px", color: "#ffffff", fontWeight: 700 }}>Character Info</th>
              <th style={{ padding: "12px 10px", minWidth: "220px", color: "#ffffff", fontWeight: 700 }}>Speaker / Demo Line</th>
              <th style={{ padding: "12px 10px", minWidth: "210px", color: "#93c5fd", fontWeight: 700 }}>1. Gemini TTS (Primary)</th>
              <th style={{ padding: "12px 10px", minWidth: "220px", color: "#86efac", fontWeight: 700 }}>2. AivisSpeech (Fallback 1)</th>
              <th style={{ padding: "12px 10px", minWidth: "210px", color: "#fde047", fontWeight: 700 }}>3. VOICEVOX (Fallback 2)</th>
              <th style={{ padding: "12px 10px", minWidth: "190px", color: "#ffffff", fontWeight: 700 }}>Keep / Use Sources</th>
              <th style={{ padding: "12px 10px", minWidth: "160px", color: "#ffffff", fontWeight: 700 }}>Custom Note (Optional)</th>
            </tr>
          </thead>
          <tbody>
            {CHARACTER_ROWS.map((row, idx) => {
              const geminiUrl = `/audio/tmp/mnn1-voice-demos/${row.slug}.opus`;
              const aivisUrl = `/audio/tmp/mnn1-fallback-demos/${row.slug}-aivis.opus`;
              const vvUrl = `/audio/tmp/mnn1-fallback-demos/${row.slug}-voicevox.opus`;
              const charSel = selections[row.character] || { gemini: false, aivis: false, voicevox: false };

              return (
                <tr
                  key={row.character}
                  style={{
                    borderBottom: "1px solid #d1d5db",
                    background: idx % 2 === 0 ? "#ffffff" : "#f3f4f6",
                    color: "#111827",
                  }}
                >
                  <td style={{ padding: "10px", color: "#374151", fontWeight: 600 }}>{idx + 1}</td>

                  {/* Character Info */}
                  <td style={{ padding: "10px", color: "#111827" }}>
                    <div style={{ fontWeight: "bold", fontSize: "14px", color: "#000000" }}>
                      {row.character}
                    </div>
                    <div style={{ color: "#1f2937", fontWeight: 500 }}>{row.japanese}</div>
                    <div style={{ fontSize: "12px", color: "#4b5563", marginTop: "2px" }}>
                      {row.roleInfo} • <b style={{ color: "#111827" }}>{row.linesCount} lines</b>
                    </div>
                  </td>

                  {/* Speaker / Demo Text */}
                  <td style={{ padding: "10px", color: "#111827", fontSize: "13px", maxWidth: "260px", lineHeight: "1.4" }}>
                    {row.demoLine}
                  </td>

                  {/* Gemini TTS */}
                  <td style={{ padding: "10px", background: charSel.gemini ? "#dbeafe" : "transparent", color: "#111827" }}>
                    <div style={{ fontWeight: 700, marginBottom: "6px", color: "#1e3a8a" }}>
                      Voice: {row.geminiVoice}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <button
                        onClick={() => playClip(geminiUrl)}
                        style={{
                          padding: "5px 10px",
                          fontSize: "12px",
                          fontWeight: 600,
                          cursor: "pointer",
                          borderRadius: "4px",
                          border: "1px solid #2563eb",
                          background: playingUrl === geminiUrl ? "#1d4ed8" : "#ffffff",
                          color: playingUrl === geminiUrl ? "#ffffff" : "#1e3a8a",
                        }}
                      >
                        {playingUrl === geminiUrl ? "■ Stop" : "▶ Play Gemini"}
                      </button>
                      <label style={{ display: "flex", alignItems: "center", gap: "4px", cursor: "pointer", fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                        <input
                          type="checkbox"
                          checked={charSel.gemini}
                          onChange={() => toggleEngine(row.character, "gemini")}
                        />
                        Use
                      </label>
                    </div>
                  </td>

                  {/* AivisSpeech */}
                  <td style={{ padding: "10px", background: charSel.aivis ? "#dcfce7" : "transparent", color: "#111827" }}>
                    <div style={{ fontWeight: 700, marginBottom: "6px", color: "#14532d" }}>
                      Voice: {row.aivisVoice}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <button
                        onClick={() => playClip(aivisUrl)}
                        style={{
                          padding: "5px 10px",
                          fontSize: "12px",
                          fontWeight: 600,
                          cursor: "pointer",
                          borderRadius: "4px",
                          border: "1px solid #16a34a",
                          background: playingUrl === aivisUrl ? "#15803d" : "#ffffff",
                          color: playingUrl === aivisUrl ? "#ffffff" : "#14532d",
                        }}
                      >
                        {playingUrl === aivisUrl ? "■ Stop" : "▶ Play Aivis"}
                      </button>
                      <label style={{ display: "flex", alignItems: "center", gap: "4px", cursor: "pointer", fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                        <input
                          type="checkbox"
                          checked={charSel.aivis}
                          onChange={() => toggleEngine(row.character, "aivis")}
                        />
                        Use
                      </label>
                    </div>
                  </td>

                  {/* VOICEVOX */}
                  <td style={{ padding: "10px", background: charSel.voicevox ? "#fef08a" : "transparent", color: "#111827" }}>
                    <div style={{ fontWeight: 700, marginBottom: "6px", color: "#713f12" }}>
                      Voice: {row.voicevoxVoice}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <button
                        onClick={() => playClip(vvUrl)}
                        style={{
                          padding: "5px 10px",
                          fontSize: "12px",
                          fontWeight: 600,
                          cursor: "pointer",
                          borderRadius: "4px",
                          border: "1px solid #ca8a04",
                          background: playingUrl === vvUrl ? "#a16207" : "#ffffff",
                          color: playingUrl === vvUrl ? "#ffffff" : "#713f12",
                        }}
                      >
                        {playingUrl === vvUrl ? "■ Stop" : "▶ Play VOICEVOX"}
                      </button>
                      <label style={{ display: "flex", alignItems: "center", gap: "4px", cursor: "pointer", fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                        <input
                          type="checkbox"
                          checked={charSel.voicevox}
                          onChange={() => toggleEngine(row.character, "voicevox")}
                        />
                        Use
                      </label>
                    </div>
                  </td>

                  {/* Summary Checkboxes */}
                  <td style={{ padding: "10px", color: "#111827" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", color: "#111827", fontWeight: 500 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", color: "#111827" }}>
                        <input
                          type="checkbox"
                          checked={charSel.gemini}
                          onChange={() => toggleEngine(row.character, "gemini")}
                        />
                        <span style={{ color: "#111827" }}>Gemini ({row.geminiVoice})</span>
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", color: "#111827" }}>
                        <input
                          type="checkbox"
                          checked={charSel.aivis}
                          onChange={() => toggleEngine(row.character, "aivis")}
                        />
                        <span style={{ color: "#111827" }}>Aivis ({row.aivisVoice.split(" ")[0]})</span>
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", color: "#111827" }}>
                        <input
                          type="checkbox"
                          checked={charSel.voicevox}
                          onChange={() => toggleEngine(row.character, "voicevox")}
                        />
                        <span style={{ color: "#111827" }}>VOICEVOX ({row.voicevoxVoice})</span>
                      </label>
                    </div>
                  </td>

                  {/* Optional Note */}
                  <td style={{ padding: "10px" }}>
                    <input
                      type="text"
                      placeholder="e.g. change voice..."
                      value={notes[row.character] || ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [row.character]: e.target.value }))
                      }
                      style={{
                        width: "100%",
                        padding: "6px 8px",
                        fontSize: "12px",
                        border: "1px solid #9ca3af",
                        borderRadius: "4px",
                        background: "#ffffff",
                        color: "#111827",
                      }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Live JSON Output Box */}
      <div style={{ marginTop: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "bold", margin: 0, color: "#ffffff" }}>
            Selected Voice Configuration JSON (Paste this to me when done)
          </h2>
          <button
            onClick={copyToClipboard}
            style={{
              padding: "7px 14px",
              fontSize: "13px",
              fontWeight: "bold",
              cursor: "pointer",
              border: "none",
              borderRadius: "6px",
              background: copied ? "#16a34a" : "#2563eb",
              color: "#ffffff",
            }}
          >
            {copied ? "✓ Copied!" : "Copy Result JSON"}
          </button>
        </div>
        <textarea
          readOnly
          value={generateResultPayload()}
          rows={14}
          style={{
            width: "100%",
            fontFamily: "monospace",
            fontSize: "12px",
            padding: "12px",
            border: "1px solid #9ca3af",
            borderRadius: "6px",
            background: "#111827",
            color: "#f9fafb",
          }}
        />
      </div>
    </div>
  );
}
