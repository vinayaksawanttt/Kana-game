"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";

type EngineSource = "gemini" | "aivis" | "voicevox" | "kenpath" | "edge";

interface Mnn4VoiceRow {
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

const MNN4_CHARACTER_ROWS: Mnn4VoiceRow[] = [
  {
    character: "Ilwan",
    slug: "ilwan",
    japanese: "イルワン",
    roleInfo: "Male (Turkey) — Head of Osman Carpets (L15)",
    linesCount: 7,
    demoLine: "はじめまして。「オスマン絨毯」のイルワンです。よろしくお願いいたします。",
    geminiVoice: "Orus",
    aivisVoice: "澤原 玄二郎 (2029042368)",
    voicevoxVoice: "11: 玄野武宏",
    kenpathVoice: "Ren (sv_6q72qb26)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Jean",
    slug: "jean",
    japanese: "ジャン",
    roleInfo: "Male (France) — Sakura Univ. Student (L14, L22, L24)",
    linesCount: 24,
    demoLine: "主人公は星野鉄郎。彼が謎の美女メーテルと宇宙の旅に出るっていう話なんだ。",
    geminiVoice: "Puck",
    aivisVoice: "コハク (1878365376)",
    voicevoxVoice: "12: 白上虎太郎",
    kenpathVoice: "Haruto (sv_s1ojla8a)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Ogawa (Student)",
    slug: "ogawa-student",
    japanese: "小川",
    roleInfo: "Male (Japan) — Sakura Univ. Student (L14, L22)",
    linesCount: 16,
    demoLine: "ジャンさんが日本に留学しようと思ったのは日本のアニメがきっかけだったんだって？",
    geminiVoice: "Fenrir",
    aivisVoice: "Ryo (1670137089)",
    voicevoxVoice: "13: 青山龍星",
    kenpathVoice: "Kenta (sv_71lsoipx)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Yamaguchi",
    slug: "yamaguchi",
    japanese: "山口",
    roleInfo: "Female (Japan) — Sakura Univ. Student (L19, L22)",
    linesCount: 9,
    demoLine: "司会の山口です。今日は皆さんのさくら大学演劇部への入部を歓迎したいと思います。",
    geminiVoice: "Aoede",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "8: 春日部つむぎ",
    kenpathVoice: "Aoi (sv_qy4oztyr)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Zhang",
    slug: "zhang",
    japanese: "張",
    roleInfo: "Female (China) — Sakura Univ. Student (L22)",
    linesCount: 2,
    demoLine: "その通りですね。とにかく希望する人は全員保育所に入れるようにするべきですよ。",
    geminiVoice: "Callirrhoe",
    aivisVoice: "F2 (1670137088)",
    voicevoxVoice: "16: 九州そら",
    kenpathVoice: "Emi (sv_fjkgsy0o)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Yuta",
    slug: "yuta",
    japanese: "優太",
    roleInfo: "Boy (~6–9, Japan) — Ikeda & Miranda's Son (L17)",
    linesCount: 7,
    demoLine: "あのね、あした豆まきするんだ。お父さんが鬼になるんだよ。",
    geminiVoice: "Leda",
    aivisVoice: "まい (1431611904)",
    voicevoxVoice: "3: ずんだもん",
    kenpathVoice: "Mio (sv_9j2qx39f)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Miranda",
    slug: "miranda",
    japanese: "ミランダ",
    roleInfo: "Female (Mexico) — Ikeda's Wife (L17)",
    linesCount: 5,
    demoLine: "よくいらっしゃいました。お久しぶりですね。どうぞおかけください。",
    geminiVoice: "Gacrux",
    aivisVoice: "まお [おちつき] (888753763)",
    voicevoxVoice: "20: もち子さん",
    kenpathVoice: "Emi (sv_fjkgsy0o)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Aoki",
    slug: "aoki",
    japanese: "青木",
    roleInfo: "Male (Japan) — Fuji Univ. Student (L16)",
    linesCount: 7,
    demoLine: "まあ、事故っていうか……。ハンドル切り損ねて、ひっくり返っちゃったんだ。",
    geminiVoice: "Charon",
    aivisVoice: "コハク (1878365376)",
    voicevoxVoice: "12: 白上虎太郎",
    kenpathVoice: "Haruto (sv_s1ojla8a)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Minami",
    slug: "minami",
    japanese: "南",
    roleInfo: "Side Role (Male) — Drama Club President (L19)",
    linesCount: 1,
    demoLine: "はい。部長の南です。皆さん、入学おめでとうございます。",
    geminiVoice: "Rasalgethi",
    aivisVoice: "猩々博士 (5306848)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
    kenpathVoice: "Kenta (sv_71lsoipx)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Furuta",
    slug: "furuta",
    japanese: "古田",
    roleInfo: "Side Role (Male) — 7th-Year Drama Senior (L19)",
    linesCount: 1,
    demoLine: "古田です。僕は現在4年生ですが、実は大学7年目です。",
    geminiVoice: "Algenib",
    aivisVoice: "澤原 玄二郎 (2029042368)",
    voicevoxVoice: "11: 玄野武宏",
    kenpathVoice: "Ren (sv_6q72qb26)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Mayolan",
    slug: "mayolan",
    japanese: "マヨラン",
    roleInfo: "Side Role (Male) — Engineering Student / Robocon (L19)",
    linesCount: 1,
    demoLine: "工学部のマヨランです。ちょっと自慢話になりますが、高専時代にロボコンで優勝しました。",
    geminiVoice: "Puck",
    aivisVoice: "コハク (1878365376)",
    voicevoxVoice: "12: 白上虎太郎",
    kenpathVoice: "Haruto (sv_s1ojla8a)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Matsushita",
    slug: "matsushita",
    japanese: "松下",
    roleInfo: "Side Role (Male) — Economics Student (L19)",
    linesCount: 1,
    demoLine: "経済学部の松下です。僕は小学校から高校まで野球部にいました。",
    geminiVoice: "Charon",
    aivisVoice: "Ryo (1670137089)",
    voicevoxVoice: "11: 玄野武宏",
    kenpathVoice: "Ren (sv_6q72qb26)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Anne",
    slug: "anne",
    japanese: "アンヌ",
    roleInfo: "Side Role (Female) — Medicine Student / Rakugo (L19)",
    linesCount: 1,
    demoLine: "医学部のアンヌです。私は高校で落語のサークルに入っていました。",
    geminiVoice: "Sulafat",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "2: 四国めたん",
    kenpathVoice: "Aoi (sv_qy4oztyr)",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    character: "Gagamaru",
    slug: "gagamaru",
    japanese: "臥牙丸",
    roleInfo: "Side Role (Male, Georgia) — Sumo Wrestler (L20)",
    linesCount: 8,
    demoLine: "努力すれば努力しただけ報いられる世界だと思っています。",
    geminiVoice: "Orus",
    aivisVoice: "猩々博士 (5306848)",
    voicevoxVoice: "13: 青山龍星",
    kenpathVoice: "Kenta (sv_71lsoipx)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    character: "Interviewer",
    slug: "interviewer",
    japanese: "面接担当者",
    roleInfo: "Side Role (Male) — Job Interviewer (L24)",
    linesCount: 6,
    demoLine: "ジャンさんはなぜ当社を志望されたのですか。",
    geminiVoice: "Rasalgethi",
    aivisVoice: "澤原 玄二郎 (2029042368)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
    kenpathVoice: "Kenta (sv_71lsoipx)",
    edgeVoice: "ja-JP-KeitaNeural",
  },
];

const ENGINES: EngineSource[] = ["gemini", "aivis", "voicevox", "kenpath", "edge"];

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
  kenpath: {
    label: "Kenpath Labs",
    headerBg: "#fef3c7",
    headerText: "#78350f",
    activeBg: "#fffbeb",
    border: "#d97706",
    text: "#b45309",
    btnActive: "#d97706",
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

export default function Mnn4VoiceSelectorPage() {
  const [selections, setSelections] = useState<SelectionMap>(() => {
    const init: SelectionMap = {};
    for (const row of MNN4_CHARACTER_ROWS) {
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
      for (const row of MNN4_CHARACTER_ROWS) {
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
    for (const row of MNN4_CHARACTER_ROWS) {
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
            MNN 4 Characters &amp; Side Roles Voice Selector ({MNN4_CHARACTER_ROWS.length} Roles · 5 Engines)
          </h1>
          <p style={{ fontSize: "14px", color: "#d1d5db", margin: 0 }}>
            Compare Gemini TTS, AivisSpeech, VOICEVOX, Kenpath Labs, and Edge TTS for new MNN 4 cast &amp; side characters, check your preferred sources, and paste the JSON back.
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
          <Link
            href="/mnn3-voices"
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
            ← MNN 3 Voices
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
            {MNN4_CHARACTER_ROWS.map((row, idx) => {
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
                    const url = `/audio/tmp/mnn4-voice-demos/${row.slug}-${eng}.opus`;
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
            Selected MNN 4 Voice Configuration JSON (Paste this to me when done)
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
