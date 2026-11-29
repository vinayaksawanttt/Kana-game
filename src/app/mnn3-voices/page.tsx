"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";

type EngineSource = "gemini" | "aivis" | "voicevox" | "kenpath" | "edge";

interface Mnn3VoiceRow {
  character: string;
  slug: string;
  japanese: string;
  roleInfo: string;
  linesCount: number;
  demoLine: string;
  geminiVoice: string;
  aivisVoice: string;
  voicevoxVoice: string;
  kenpathVoice: string;
  edgeVoice: string;
}

const MNN3_CHARACTER_ROWS: Mnn3VoiceRow[] = [
  {
    character: "Prof. Mori",
    slug: "prof-mori",
    japanese: "森",
    roleInfo: "Male (Japan) — Sakura Univ. Professor (L3)",
    linesCount: 7,
    demoLine: "森です。急ぎませんので、来週の水曜日ではどうですか。",
    geminiVoice: "Rasalgethi",
    aivisVoice: "猩々博士 (5306848)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
    kenpathVoice: "Kenta (sv_71lsoipx)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Hirota",
    slug: "hirota",
    japanese: "広田",
    roleInfo: "Male (Japan) — Sakura Univ. Student (L7)",
    linesCount: 6,
    demoLine: "さくら大学の広田です。来週の国際交流会、楽しみにしています。",
    geminiVoice: "Puck",
    aivisVoice: "コハク (1878365376)",
    voicevoxVoice: "12: 白上虎太郎",
    kenpathVoice: "Haruto (sv_s1ojla8a)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Sano",
    slug: "sano",
    japanese: "佐野",
    roleInfo: "Female Older (Japan) — Homemaker (L1, L11)",
    linesCount: 9,
    demoLine: "佐野です。お役に立ててよかったです。いつでもいらしてくださいね。",
    geminiVoice: "Gacrux",
    aivisVoice: "まお [おちつき] (888753763)",
    voicevoxVoice: "20: もち子さん",
    kenpathVoice: "Emi (sv_fjkgsy0o)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Nomura",
    slug: "nomura",
    japanese: "野村",
    roleInfo: "Female (Japan) — Homemaker / Neighbor (L12)",
    linesCount: 6,
    demoLine: "下の野村です。できれば十時ごろまでにしてもらえますか。",
    geminiVoice: "Callirrhoe",
    aivisVoice: "F2 (1670137088)",
    voicevoxVoice: "16: 九州そら",
    kenpathVoice: "Aoi (sv_qy4oztyr)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Ikeda",
    slug: "ikeda",
    japanese: "池田",
    roleInfo: "Male (Japan) — Brazil Air Employee (L5)",
    linesCount: 2,
    demoLine: "ブラジルエアーの池田です。さくら駅で降りて、歩いて十分ぐらいですよ。",
    geminiVoice: "Charon",
    aivisVoice: "澤原 玄二郎 (2029042368)",
    voicevoxVoice: "11: 玄野武宏",
    kenpathVoice: "Ren (sv_6q72qb26)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Linlin",
    slug: "linlin",
    japanese: "リンリン",
    roleInfo: "Girl (6, China) — Wang Xue's Niece (L8)",
    linesCount: 1,
    demoLine: "わたしはリンリンです。赤いセーターに水色のリュックを持っています。",
    geminiVoice: "Leda",
    aivisVoice: "まい (1431611904)",
    voicevoxVoice: "3: ずんだもん",
    kenpathVoice: "Mio (sv_9j2qx39f)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Supermarket Clerk",
    slug: "supermarket-clerk",
    japanese: "係員",
    roleInfo: "Side Role (Female) — Service Counter (L8)",
    linesCount: 9,
    demoLine: "かしこまりました。それでは、日本語と中国語で放送いたします。",
    geminiVoice: "Sulafat",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "30: No.7 (アナウンス)",
    kenpathVoice: "Aoi (sv_qy4oztyr)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Electronics Clerk",
    slug: "electronics-clerk",
    japanese: "店員",
    roleInfo: "Side Role (Female) — Electronics Store (L9)",
    linesCount: 10,
    demoLine: "いらっしゃいませ。電子辞書をお探しですか。こちらが人気ですよ。",
    geminiVoice: "Aoede",
    aivisVoice: "金苗(かなえ) (1238228481)",
    voicevoxVoice: "8: 春日部つむぎ",
    kenpathVoice: "Mio (sv_9j2qx39f)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Caretaker",
    slug: "caretaker",
    japanese: "管理人",
    roleInfo: "Side Role (Older Male) — Apartment Caretaker (L10, L12)",
    linesCount: 11,
    demoLine: "おはよう。階段の前に置いてある自転車、ワットさんのでしょ？",
    geminiVoice: "Orus",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "13: 青山龍星",
    kenpathVoice: "Kenta (sv_71lsoipx)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Secretary",
    slug: "secretary",
    japanese: "秘書",
    roleInfo: "Side Role (Female) — Prof. Mori's Office (L3)",
    linesCount: 2,
    demoLine: "はい、森研究室でございます。少々お待ちください。",
    geminiVoice: "Achernar",
    aivisVoice: "morioki (497929760)",
    voicevoxVoice: "2: 四国めたん",
    kenpathVoice: "Emi (sv_fjkgsy0o)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Answering Machine",
    slug: "answering-machine",
    japanese: "留守番電話",
    roleInfo: "Side Role (Automated Voice) — IMC / Home Phone (L4)",
    linesCount: 2,
    demoLine: "ただいま留守にしております。ピーという音のあとにメッセージをお話しください。",
    geminiVoice: "Autonoe",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "30: No.7 (アナウンス)",
    kenpathVoice: "Aoi (sv_qy4oztyr)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Passerby",
    slug: "passerby",
    japanese: "通行人",
    roleInfo: "Side Role (Male/Pedestrian) — Directions (L5)",
    linesCount: 6,
    demoLine: "この道をまっすぐ行くと、左手に郵便局が見えますよ。",
    geminiVoice: "Zubenelgenubi",
    aivisVoice: "yukyu (1099751712)",
    voicevoxVoice: "11: 玄野武宏",
    kenpathVoice: "Haruto (sv_s1ojla8a)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Section Chief",
    slug: "section-chief",
    japanese: "課長",
    roleInfo: "Side Role (Female/Manager) — IMC Office (L6)",
    linesCount: 8,
    demoLine: "そうですか。会社としても応援しますから、頑張ってくださいね。",
    geminiVoice: "Laomedeia",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "2: 四国めたん",
    kenpathVoice: "Emi (sv_fjkgsy0o)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Speaker A (Practice)",
    slug: "speaker-a",
    japanese: "話者A / 店員・学生・同僚",
    roleInfo: "Default Male — Dialogue II & Practice Roleplay (~24 lines)",
    linesCount: 24,
    demoLine: "すみません。このシャツなんですけど、同じ色でLサイズはありませんか。",
    geminiVoice: "Fenrir",
    aivisVoice: "銀芽(ぎんが) (38453057)",
    voicevoxVoice: "11: 玄野武宏",
    kenpathVoice: "Ren (sv_6q72qb26)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Speaker B (Practice)",
    slug: "speaker-b",
    japanese: "話者B / 友人・先輩・店員",
    roleInfo: "Default Female — Dialogue II & Practice Roleplay (~22 lines)",
    linesCount: 22,
    demoLine: "それも悪くないですけど、少しお金がかかりそうですね。",
    geminiVoice: "Zephyr",
    aivisVoice: "まい (1431611904)",
    voicevoxVoice: "8: 春日部つむぎ",
    kenpathVoice: "Aoi (sv_qy4oztyr)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
];

type SelectionMap = Record<string, Record<EngineSource, boolean>>;

const ENGINES: EngineSource[] = ["gemini", "aivis", "voicevox", "kenpath", "edge"];

const ENGINE_META: Record<
  EngineSource,
  { label: string; headerBg: string; headerText: string; activeBg: string; border: string; text: string; btnActive: string }
> = {
  gemini: {
    label: "Gemini TTS",
    headerBg: "#dbeafe",
    headerText: "#1e3a8a",
    activeBg: "#dbeafe",
    border: "#2563eb",
    text: "#1e3a8a",
    btnActive: "#1d4ed8",
  },
  aivis: {
    label: "AivisSpeech",
    headerBg: "#dcfce7",
    headerText: "#14532d",
    activeBg: "#dcfce7",
    border: "#16a34a",
    text: "#14532d",
    btnActive: "#15803d",
  },
  voicevox: {
    label: "VOICEVOX",
    headerBg: "#fef9c3",
    headerText: "#713f12",
    activeBg: "#fef08a",
    border: "#ca8a04",
    text: "#713f12",
    btnActive: "#a16207",
  },
  kenpath: {
    label: "Kenpath Labs",
    headerBg: "#f3e8ff",
    headerText: "#581c87",
    activeBg: "#f3e8ff",
    border: "#9333ea",
    text: "#581c87",
    btnActive: "#7e22ce",
  },
  edge: {
    label: "Edge TTS",
    headerBg: "#cffafe",
    headerText: "#164e63",
    activeBg: "#cffafe",
    border: "#0891b2",
    text: "#164e63",
    btnActive: "#0e7490",
  },
};

export default function Mnn3VoicesPage() {
  const [selections, setSelections] = useState<SelectionMap>(() => {
    const init: SelectionMap = {};
    for (const row of MNN3_CHARACTER_ROWS) {
      init[row.character] = {
        gemini: true,
        aivis: false,
        voicevox: false,
        kenpath: false,
        edge: false,
      };
    }
    return init;
  });

  const [notes, setNotes] = useState<Record<string, string>>({});
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playClip = (url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingUrl === url) {
      setPlayingUrl(null);
      return;
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingUrl(url);
    audio.onended = () => setPlayingUrl(null);
    audio.onerror = () => {
      setPlayingUrl(null);
      alert(`Demo audio not generated yet: ${url}`);
    };
    void audio.play().catch(() => setPlayingUrl(null));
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

  const selectOnlyEngine = (engine: EngineSource) => {
    setSelections(() => {
      const next: SelectionMap = {};
      for (const row of MNN3_CHARACTER_ROWS) {
        next[row.character] = {
          gemini: engine === "gemini",
          aivis: engine === "aivis",
          voicevox: engine === "voicevox",
          kenpath: engine === "kenpath",
          edge: engine === "edge",
        };
      }
      return next;
    });
  };

  const generateResultPayload = () => {
    const summary: Record<string, { allowedEngines: EngineSource[]; note?: string }> = {};
    for (const row of MNN3_CHARACTER_ROWS) {
      const sel = selections[row.character];
      const allowedEngines = ENGINES.filter((e) => sel?.[e]);
      summary[row.character] = {
        allowedEngines,
        ...(notes[row.character]?.trim() ? { note: notes[row.character].trim() } : {}),
      };
    }
    return JSON.stringify(summary, null, 2);
  };

  const copyToClipboard = () => {
    void navigator.clipboard.writeText(generateResultPayload());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ padding: "24px", fontFamily: "system-ui, sans-serif", maxWidth: "1600px", margin: "0 auto", color: "#111827" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "bold", margin: "0 0 6px 0", color: "#ffffff" }}>
            MNN 3 Characters &amp; Side Roles Voice Selector ({MNN3_CHARACTER_ROWS.length} Roles · 5 Engines)
          </h1>
          <p style={{ fontSize: "14px", color: "#d1d5db", margin: 0 }}>
            Compare Gemini TTS, AivisSpeech, VOICEVOX, Kenpath Labs, and Edge TTS for new MNN 3 cast &amp; side characters, check your preferred sources, and paste the JSON back.
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <Link
            href="/mnn1-voices"
            style={{
              padding: "8px 14px",
              fontSize: "13px",
              fontWeight: 600,
              borderRadius: "6px",
              background: "#374151",
              color: "#ffffff",
              textDecoration: "none",
            }}
          >
            ← MNN 1 Voices
          </Link>
          <Link
            href="/mnn2-voices"
            style={{
              padding: "8px 14px",
              fontSize: "13px",
              fontWeight: 600,
              borderRadius: "6px",
              background: "#374151",
              color: "#ffffff",
              textDecoration: "none",
            }}
          >
            ← MNN 2 Voices
          </Link>
        </div>
      </div>

      {/* Bulk Quick Selectors */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        {ENGINES.map((eng) => (
          <button
            key={eng}
            onClick={() => selectOnlyEngine(eng)}
            style={{
              padding: "6px 12px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              border: "1px solid #d1d5db",
              borderRadius: "6px",
              background: "#f3f4f6",
              color: "#111827",
            }}
          >
            Select Only {ENGINE_META[eng].label}
          </button>
        ))}
        <button
          onClick={copyToClipboard}
          style={{
            padding: "6px 14px",
            fontSize: "13px",
            fontWeight: "bold",
            cursor: "pointer",
            border: "none",
            borderRadius: "6px",
            background: copied ? "#16a34a" : "#2563eb",
            color: "#ffffff",
            marginLeft: "auto",
          }}
        >
          {copied ? "✓ Copied JSON!" : "Copy Result JSON"}
        </button>
      </div>

      {/* Data Table */}
      <div style={{ overflowX: "auto", border: "1px solid #d1d5db", borderRadius: "8px", background: "#ffffff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left", color: "#111827" }}>
          <thead>
            <tr style={{ background: "#1f2937", color: "#ffffff", borderBottom: "2px solid #374151" }}>
              <th style={{ padding: "10px", width: "36px" }}>#</th>
              <th style={{ padding: "10px", minWidth: "180px" }}>Character Info</th>
              <th style={{ padding: "10px", minWidth: "200px" }}>Sample Line</th>
              {ENGINES.map((eng) => (
                <th
                  key={eng}
                  style={{
                    padding: "10px",
                    minWidth: "165px",
                    background: ENGINE_META[eng].headerBg,
                    color: ENGINE_META[eng].headerText,
                  }}
                >
                  {ENGINE_META[eng].label}
                </th>
              ))}
              <th style={{ padding: "10px", minWidth: "160px" }}>Note</th>
            </tr>
          </thead>
          <tbody>
            {MNN3_CHARACTER_ROWS.map((row, idx) => {
              const charSel = selections[row.character];
              const voiceLabelMap: Record<EngineSource, string> = {
                gemini: row.geminiVoice,
                aivis: row.aivisVoice,
                voicevox: row.voicevoxVoice,
                kenpath: row.kenpathVoice,
                edge: row.edgeVoice,
              };

              return (
                <tr key={row.slug} style={{ borderBottom: "1px solid #e5e7eb", verticalAlign: "top", background: "#ffffff" }}>
                  <td style={{ padding: "10px", color: "#4b5563", fontWeight: 600 }}>{idx + 1}</td>
                  <td style={{ padding: "10px" }}>
                    <div style={{ fontWeight: "bold", fontSize: "14px", color: "#111827" }}>{row.character}</div>
                    <div style={{ color: "#374151", fontSize: "12px", fontWeight: 500 }}>{row.japanese}</div>
                    <div style={{ color: "#4b5563", fontSize: "11px", marginTop: "3px" }}>
                      {row.roleInfo} · <strong>{row.linesCount} lines</strong>
                    </div>
                  </td>
                  <td style={{ padding: "10px", color: "#1f2937", fontSize: "12px" }}>{row.demoLine}</td>

                  {ENGINES.map((eng) => {
                    const m = ENGINE_META[eng];
                    const url = `/audio/tmp/mnn3-voice-demos/${row.slug}-${eng}.opus`;
                    const isChecked = charSel?.[eng];
                    const isPlaying = playingUrl === url;
                    return (
                      <td
                        key={eng}
                        style={{
                          padding: "10px",
                          background: isChecked ? m.activeBg : "transparent",
                          color: "#111827",
                        }}
                      >
                        <div style={{ fontWeight: 700, marginBottom: "6px", color: m.text, fontSize: "12px" }}>
                          {voiceLabelMap[eng]}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <button
                            onClick={() => playClip(url)}
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              fontWeight: 600,
                              cursor: "pointer",
                              borderRadius: "4px",
                              border: `1px solid ${m.border}`,
                              background: isPlaying ? m.btnActive : "#ffffff",
                              color: isPlaying ? "#ffffff" : m.text,
                            }}
                          >
                            {isPlaying ? "■ Stop" : "▶ Play"}
                          </button>
                          <label style={{ display: "flex", alignItems: "center", gap: "4px", cursor: "pointer", fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleEngine(row.character, eng)}
                            />
                            Use
                          </label>
                        </div>
                      </td>
                    );
                  })}

                  <td style={{ padding: "10px" }}>
                    <input
                      type="text"
                      placeholder="e.g. faster, louder..."
                      value={notes[row.character] || ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [row.character]: e.target.value }))}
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

      {/* Live JSON Output */}
      <div style={{ marginTop: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "bold", margin: 0, color: "#ffffff" }}>
            Selected MNN 3 Voice Configuration JSON (Paste this to me when done)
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
