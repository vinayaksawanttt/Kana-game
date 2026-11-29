"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Play, Square } from "lucide-react";

type EngineSource = "gemini" | "aivis" | "voicevox" | "edge";

interface TryN1VoiceRow {
  slug: string;
  character: string;
  japanese: string;
  units: string;
  roleInfo: string;
  demoLine: string;
  geminiVoice: string;
  aivisVoice: string;
  voicevoxVoice: string;
  edgeVoice: string;
}

const TRY_N1_ROWS: TryN1VoiceRow[] = [
  {
    slug: "abe",
    character: "Manager Abe",
    japanese: "阿部",
    units: "Units 7–9 (Ch. 5)",
    roleInfo: "Male (40s) — Security company department manager",
    demoLine: "これでお別れだ。ロボットとはいえ、お前はいい相棒だったよ。",
    geminiVoice: "Orus",
    aivisVoice: "阿井田 茂 (1310138976)",
    voicevoxVoice: "13: 青山龍星",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "detective",
    character: "Detective",
    japanese: "刑事",
    units: "Unit 7 (Ch. 5-1)",
    roleInfo: "Male (40s–50s) — Stern police detective interrogating Abe",
    demoLine: "本当に間が抜けているといおうか、無責任といおうか。自覚がないにもほどがありますよ。",
    geminiVoice: "Charon",
    aivisVoice: "TANAKA (1628969216)",
    voicevoxVoice: "11: 玄野武宏",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "president",
    character: "Company President",
    japanese: "社長",
    units: "Unit 8 (Ch. 5-2)",
    roleInfo: "Male (50s–60s) — Security company president",
    demoLine: "やれやれ、こいつのおかげで、事件以来、電話は鳴りっぱなしだ。",
    geminiVoice: "Rasalgethi",
    aivisVoice: "澤原 玄二郎 (2029042368)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "guard",
    character: "Robot Guard",
    japanese: "ガードマン",
    units: "Unit 9 (Ch. 5-3)",
    roleInfo: "Android — Monotone security guard robot",
    demoLine: "部長、オ疲レサマデス。命令ヲドウゾ。",
    geminiVoice: "Fenrir",
    aivisVoice: "猩々博士 (5306848)",
    voicevoxVoice: "21: 剣崎雌雄",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "employee-a",
    character: "Employee A (Yamada)",
    japanese: "社員A",
    units: "Unit 9 (Ch. 5-3)",
    roleInfo: "Male (20s) — Young sales employee in cafeteria",
    demoLine: "将来を考えると俺も不安だけど、この不景気じゃ辞めるに辞められないよ。",
    geminiVoice: "Puck",
    aivisVoice: "Lux (2031733024)",
    voicevoxVoice: "12: 白上虎太郎",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "employee-b",
    character: "Employee B",
    japanese: "社員B",
    units: "Unit 9 (Ch. 5-3)",
    roleInfo: "Male (20s–30s) — Colleague in cafeteria",
    demoLine: "お前、注文にかこつけて、何聞いてんだよ。",
    geminiVoice: "Zephyr",
    aivisVoice: "Nise (1937616896)",
    voicevoxVoice: "11: 玄野武宏",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "waitress",
    character: "Robot Waitress",
    japanese: "ウェイトレス",
    units: "Unit 9 (Ch. 5-3)",
    roleInfo: "Android — Polite cafeteria server robot",
    demoLine: "オ客様、イラッシャイマセ。注文ヲ、ドウゾ。",
    geminiVoice: "Leda",
    aivisVoice: "Rinne L (1388823424)",
    voicevoxVoice: "14: 冥鳴ひまり",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    slug: "bucho",
    character: "Director (部長)",
    japanese: "部長",
    units: "Units 11–12 (Ch. 7)",
    roleInfo: "Male (40s–50s) — Sales director mentoring Honda",
    demoLine: "本田君、子どものお遣いじゃああるまいし、カタログだけ置いて帰ってくる奴があるか。",
    geminiVoice: "Alnilam",
    aivisVoice: "MarkN (258599616)",
    voicevoxVoice: "13: 青山龍星",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "honda",
    character: "Honda-kun",
    japanese: "本田",
    units: "Units 11–12 (Ch. 7)",
    roleInfo: "Male (20s–30s) — Earnest salesperson",
    demoLine: "こちらが赤字になろうがなるまいが、自分の会社さえよければいいんですよ。",
    geminiVoice: "Puck",
    aivisVoice: "M2 (1368642336)",
    voicevoxVoice: "12: 白上虎太郎",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "mayor",
    character: "Mayor Matsumoto",
    japanese: "松本義男 (市長)",
    units: "Unit 2 (Ch. 2)",
    roleInfo: "Male (50s) — City mayor delivering policy speech",
    demoLine: "さいわい市、市議会の皆様、市長の松本義男です。今から「産業医増員3ヵ年計画」についてお話しさせていただきます。",
    geminiVoice: "Orus",
    aivisVoice: "新城 知晴 (562825248)",
    voicevoxVoice: "53: 麒ヶ島宗麟",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "trainee",
    character: "Trainee (Farewell Speech)",
    japanese: "ベトナム人研修生",
    units: "Unit 10 (Ch. 6)",
    roleInfo: "Female (20s) — Formal farewell speech at Sakura Trading",
    demoLine: "皆様、本日はお忙しいところをお集まりいただき、誠にありがとうございます。",
    geminiVoice: "Aoede",
    aivisVoice: "Honoka (808373280)",
    voicevoxVoice: "2: 四国めたん",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    slug: "dr-mori",
    character: "Dr. Mori",
    japanese: "森先生",
    units: "Unit 15 (Ch. 9)",
    roleInfo: "Male (40s–50s) — Emergency physician explaining triage",
    demoLine: "「トリアージ」と言いますのは、患者の治療について優先順位を決めることです。",
    geminiVoice: "Rasalgethi",
    aivisVoice: "ロッタ人 (391794336)",
    voicevoxVoice: "11: 玄野武宏",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "moderator",
    character: "Lecture Moderator",
    japanese: "司会者",
    units: "Unit 15 (Ch. 9)",
    roleInfo: "Female (30s) — Calm seminar host",
    demoLine: "本日は「トリアージ」について、救命救急がご専門の医師の森先生にお話を伺います。",
    geminiVoice: "Kore",
    aivisVoice: "Rena (1929056672)",
    voicevoxVoice: "20: もち子さん",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    slug: "narrator",
    character: "Passage Narrator",
    japanese: "ナレーター",
    units: "Units 1, 3–6, 13–14, 16",
    roleInfo: "Clear neutral narration for news, folktales, novel, and essay",
    demoLine: "18日、ドイツのミュンヘンで「オクトーバーフェスト」が開幕した。",
    geminiVoice: "Callirrhoe",
    aivisVoice: "Wakana (1138003200)",
    voicevoxVoice: "8: 春日部つむぎ",
    edgeVoice: "ja-JP-NanamiNeural",
  },
  {
    slug: "listening-m",
    character: "Listening Male (M1 / M2)",
    japanese: "男性 (M1・M2)",
    units: "問題4 〈聴解〉 (All Chapters)",
    roleInfo: "Male speakers in JLPT N1 listening comprehension",
    demoLine: "今晩は。今年も花火のシーズンになりました。今日は250年以上の歴史がある花火大会とあって、にぎわっています。",
    geminiVoice: "Charon",
    aivisVoice: "kokuren_3rd (1069147200)",
    voicevoxVoice: "13: 青山龍星",
    edgeVoice: "ja-JP-KeitaNeural",
  },
  {
    slug: "listening-f",
    character: "Listening Female (F / F2)",
    japanese: "女性 (F・F2)",
    units: "問題4 〈聴解〉 (All Chapters)",
    roleInfo: "Female speakers in JLPT N1 listening comprehension",
    demoLine: "花火に浴衣か。いいなあ、船から見る花火。一回は見てみたいな。",
    geminiVoice: "Sulafat",
    aivisVoice: "F1 (1236214272)",
    voicevoxVoice: "16: 九州そら",
    edgeVoice: "ja-JP-NanamiNeural",
  },
];

const ENGINES: EngineSource[] = ["gemini", "aivis", "voicevox", "edge"];

const ENGINE_META: Record<
  EngineSource,
  { label: string; headerBg: string; headerText: string; activeBg: string; border: string; btnActive: string }
> = {
  gemini: {
    label: "Gemini TTS",
    headerBg: "#dbeafe",
    headerText: "#1e3a8a",
    activeBg: "#eff6ff",
    border: "#2563eb",
    btnActive: "#2563eb",
  },
  aivis: {
    label: "AivisSpeech",
    headerBg: "#dcfce7",
    headerText: "#14532d",
    activeBg: "#f0fdf4",
    border: "#16a34a",
    btnActive: "#16a34a",
  },
  voicevox: {
    label: "VOICEVOX",
    headerBg: "#f3e8ff",
    headerText: "#4c1d95",
    activeBg: "#faf5ff",
    border: "#7c3aed",
    btnActive: "#7c3aed",
  },
  edge: {
    label: "Edge TTS",
    headerBg: "#e0f2fe",
    headerText: "#0c4a6e",
    activeBg: "#f0f9ff",
    border: "#0284c7",
    btnActive: "#0284c7",
  },
};

type SelectionMap = Record<string, Record<EngineSource, boolean>>;

export default function TryN1VoicesPage() {
  const [selections, setSelections] = useState<SelectionMap>(() => {
    const init: SelectionMap = {};
    for (const row of TRY_N1_ROWS) {
      init[row.slug] = {
        gemini: false,
        aivis: true,
        voicevox: false,
        edge: false,
      };
    }
    return init;
  });

  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAll = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingKey(null);
  };

  const playDemo = (row: TryN1VoiceRow, engine: EngineSource) => {
    const url = `/audio/tmp/try-n1-voice-demos/${row.slug}-${engine}.opus`;
    if (playingKey === url) {
      stopAll();
      return;
    }
    stopAll();
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingKey(url);
    audio.onended = () => setPlayingKey(null);
    audio.onerror = () => {
      setPlayingKey(null);
      alert(
        `Demo clip not generated yet (${url}).\n\nRun:\n• npx tsx scripts/generate-try-n1-demos.ts --${engine === "edge" ? "edge" : "gemini"}\n• python3 scripts/generate-try-n1-local-demos.py --${engine === "aivis" ? "aivis" : "voicevox"}`
      );
    };
    void audio.play().catch(() => setPlayingKey(null));
  };

  const toggleEngine = (slug: string, engine: EngineSource) => {
    setSelections((prev) => ({
      ...prev,
      [slug]: {
        ...prev[slug],
        [engine]: !prev[slug]?.[engine],
      },
    }));
  };

  const selectOnlyEngine = (engine: EngineSource) => {
    setSelections(() => {
      const next: SelectionMap = {};
      for (const row of TRY_N1_ROWS) {
        next[row.slug] = {
          gemini: engine === "gemini",
          aivis: engine === "aivis",
          voicevox: engine === "voicevox",
          edge: engine === "edge",
        };
      }
      return next;
    });
  };

  const copyPayload = () => {
    const payload: Record<string, { character: string; japanese: string; allowedEngines: EngineSource[] }> = {};
    for (const row of TRY_N1_ROWS) {
      const sel = selections[row.slug];
      payload[row.slug] = {
        character: row.character,
        japanese: row.japanese,
        allowedEngines: ENGINES.filter((e) => sel?.[e]),
      };
    }
    void navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getVoiceLabel = (row: TryN1VoiceRow, engine: EngineSource) => {
    if (engine === "gemini") return row.geminiVoice;
    if (engine === "aivis") return row.aivisVoice;
    if (engine === "voicevox") return row.voicevoxVoice;
    return row.edgeVoice;
  };

  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)] px-4 sm:px-8 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <Link
                href="/books"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary-fg)] hover:underline"
              >
                <ArrowLeft size={14} />
                <span>Back to Books</span>
              </Link>
              <span className="text-xs text-[var(--muted)]">•</span>
              <Link href="/mnn4-voices" className="text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)]">
                MNN4 Voices
              </Link>
              <span className="text-xs text-[var(--muted)]">•</span>
              <Link href="/aivis-voices" className="text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)]">
                AivisSpeech Models
              </Link>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              TRY! JLPT N1 — 4-Engine Voice Comparison
            </h1>
            <p className="text-sm text-[var(--muted)]">
              Compare Gemini TTS, AivisSpeech, VOICEVOX, and Edge TTS across all 16 TRY! N1 roles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ENGINES.map((eng) => (
              <button
                key={eng}
                type="button"
                onClick={() => selectOnlyEngine(eng)}
                style={{
                  backgroundColor: ENGINE_META[eng].headerBg,
                  color: ENGINE_META[eng].headerText,
                }}
                className="rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer hover:opacity-90"
              >
                All {ENGINE_META[eng].label}
              </button>
            ))}
            <button
              type="button"
              onClick={copyPayload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-90 cursor-pointer"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "Copied!" : "Copy Mapping JSON"}</span>
            </button>
          </div>
        </header>

        <div className="space-y-4">
          {TRY_N1_ROWS.map((row) => (
            <section
              key={row.slug}
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-3 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-black text-[var(--ink)]">{row.character}</h2>
                    <span className="font-japanese text-xs font-bold rounded-md bg-[var(--surface-overlay)] px-2 py-0.5 text-[var(--primary-fg)]">
                      {row.japanese}
                    </span>
                    <span className="text-xs text-[var(--muted)]">{row.roleInfo}</span>
                  </div>
                  <p className="font-japanese text-xs sm:text-sm text-[var(--ink)]/90 mt-1.5 bg-[var(--surface-overlay)]/30 rounded-xl px-3 py-2 border border-[var(--line)]">
                    {row.demoLine}
                  </p>
                </div>
                <span className="rounded-lg border border-[var(--line)] bg-[var(--surface-overlay)]/60 px-2.5 py-1 text-[10px] font-bold text-[var(--muted)] shrink-0">
                  {row.units}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {ENGINES.map((engine) => {
                  const meta = ENGINE_META[engine];
                  const isSelected = Boolean(selections[row.slug]?.[engine]);
                  const url = `/audio/tmp/try-n1-voice-demos/${row.slug}-${engine}.opus`;
                  const isPlaying = playingKey === url;

                  return (
                    <div
                      key={engine}
                      style={{
                        backgroundColor: isSelected ? meta.activeBg : undefined,
                        borderColor: isSelected ? meta.border : undefined,
                      }}
                      className="rounded-xl border border-[var(--line)] p-3 flex flex-col justify-between gap-2 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleEngine(row.slug, engine)}
                            className="rounded"
                          />
                          <span className="text-xs font-extrabold">{meta.label}</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => playDemo(row, engine)}
                          style={{ backgroundColor: isPlaying ? meta.btnActive : undefined }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                            isPlaying
                              ? "text-white"
                              : "border border-[var(--line)] bg-[var(--paper)] text-[var(--ink)] hover:opacity-85"
                          }`}
                        >
                          {isPlaying ? <Square size={10} /> : <Play size={10} />}
                          <span>{isPlaying ? "Stop" : "Play"}</span>
                        </button>
                      </div>
                      <p className="text-[11px] font-medium text-[var(--muted)] truncate">
                        {getVoiceLabel(row, engine)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
