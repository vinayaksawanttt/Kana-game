import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const OUT_DIR = path.resolve(process.cwd(), "public/audio/tmp/mnn4-voice-demos");
fs.mkdirSync(OUT_DIR, { recursive: true });

function loadEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const fn of [".env.local", ".env"]) {
    const p = path.resolve(process.cwd(), fn);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith("#")) continue;
      const eq = t.indexOf("=");
      if (eq === -1) continue;
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      env[k] = v;
    }
  }
  return env;
}

const ENV = loadEnv();
const KENPATH_KEY = ENV.KENPATH_LABS_API_KEY || "";
const GEMINI_KEYS = Array.from({ length: 15 }, (_, i) => ENV[`GEMINI_API_KEY${i + 1}`]).filter(Boolean);

const MNN4_DEMO_ROLES = [
  {
    slug: "ilwan",
    demoLine: "はじめまして。「オスマン絨毯」のイルワンです。よろしくお願いいたします。",
    gemini: "Orus",
    kenpath: "sv_6q72qb26",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "jean",
    demoLine: "主人公は星野鉄郎。彼が謎の美女メーテルと宇宙の旅に出るっていう話なんだ。",
    gemini: "Puck",
    kenpath: "sv_s1ojla8a",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "ogawa-student",
    demoLine: "ジャンさんが日本に留学しようと思ったのは日本のアニメがきっかけだったんだって？",
    gemini: "Fenrir",
    kenpath: "sv_71lsoipx",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "yamaguchi",
    demoLine: "司会の山口です。今日は皆さんのさくら大学演劇部への入部を歓迎したいと思います。",
    gemini: "Aoede",
    kenpath: "sv_qy4oztyr",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "zhang",
    demoLine: "その通りですね。とにかく希望する人は全員保育所に入れるようにするべきですよ。",
    gemini: "Callirrhoe",
    kenpath: "sv_fjkgsy0o",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "yuta",
    demoLine: "あのね、あした豆まきするんだ。お父さんが鬼になるんだよ。",
    gemini: "Leda",
    kenpath: "sv_9j2qx39f",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "miranda",
    demoLine: "よくいらっしゃいました。お久しぶりですね。どうぞおかけください。",
    gemini: "Gacrux",
    kenpath: "sv_fjkgsy0o",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "aoki",
    demoLine: "まあ、事故っていうか……。ハンドル切り損ねて、ひっくり返っちゃったんだ。",
    gemini: "Charon",
    kenpath: "sv_s1ojla8a",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "minami",
    demoLine: "はい。部長の南です。皆さん、入学おめでとうございます。",
    gemini: "Rasalgethi",
    kenpath: "sv_71lsoipx",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "furuta",
    demoLine: "古田です。僕は現在4年生ですが、実は大学7年目です。",
    gemini: "Algenib",
    kenpath: "sv_6q72qb26",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "mayolan",
    demoLine: "工学部のマヨランです。ちょっと自慢話になりますが、高専時代にロボコンで優勝しました。",
    gemini: "Puck",
    kenpath: "sv_s1ojla8a",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "matsushita",
    demoLine: "経済学部の松下です。僕は小学校から高校まで野球部にいました。",
    gemini: "Charon",
    kenpath: "sv_6q72qb26",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "anne",
    demoLine: "医学部のアンヌです。私は高校で落語のサークルに入っていました。",
    gemini: "Sulafat",
    kenpath: "sv_qy4oztyr",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "gagamaru",
    demoLine: "努力すれば努力しただけ報いられる世界だと思っています。",
    gemini: "Orus",
    kenpath: "sv_71lsoipx",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "interviewer",
    demoLine: "ジャンさんはなぜ当社を志望されたのですか。",
    gemini: "Rasalgethi",
    kenpath: "sv_71lsoipx",
    edge: "ja-JP-KeitaNeural",
  },
];

function transcodeToOpus(inputPath: string, outOpusPath: string, extraInputArgs: string[] = []): boolean {
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        ...extraInputArgs,
        "-i",
        inputPath,
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a",
        "libopus",
        "-b:a",
        "48k",
        outOpusPath,
      ],
      { stdio: "pipe" }
    );
    return fs.existsSync(outOpusPath) && fs.statSync(outOpusPath).size > 400;
  } catch {
    return false;
  }
}

async function synthEdge(text: string, voice: string, outPath: string): Promise<boolean> {
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 400) return true;
  const tmpMp3 = outPath + ".tmp.mp3";
  for (let attempt = 1; attempt <= 4; attempt++) {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      await new Promise<void>((resolve, reject) => {
        const { audioStream } = tts.toStream(text, { rate: "-2%" });
        const out = fs.createWriteStream(tmpMp3);
        audioStream.pipe(out);
        out.on("finish", resolve);
        out.on("error", reject);
        audioStream.on("error", (err) => {
          out.destroy();
          reject(err);
        });
      });
      if (transcodeToOpus(tmpMp3, outPath)) {
        return true;
      }
    } catch (e) {
      if (attempt === 4) {
        console.warn(`  [Edge FAIL] ${voice}:`, e instanceof Error ? e.message : e);
      }
      await new Promise((r) => setTimeout(r, 800 * attempt));
    } finally {
      try {
        tts.close();
      } catch {
        // ignore close errors
      }
      fs.rmSync(tmpMp3, { force: true });
    }
  }
  return false;
}

async function synthKenpath(text: string, voiceId: string, outPath: string): Promise<boolean> {
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 400) return true;
  if (!KENPATH_KEY) return false;
  const tmpRaw = outPath + ".tmp.opus";
  try {
    const res = await fetch("https://api.kenpathlabs.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${KENPATH_KEY}`,
        "Content-Type": "application/json",
        "User-Agent": "KanaGame/1.0",
      },
      body: JSON.stringify({ input: text, voice: voiceId, response_format: "opus" }),
    });
    if (!res.ok) {
      console.warn(`  [Kenpath HTTP ${res.status}] ${await res.text().catch(() => "")}`);
      return false;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(tmpRaw, buf);
    return transcodeToOpus(tmpRaw, outPath);
  } catch (e) {
    console.warn(`  [Kenpath FAIL] ${voiceId}:`, e instanceof Error ? e.message : e);
    return false;
  } finally {
    fs.rmSync(tmpRaw, { force: true });
  }
}

let keyIdx = 0;
async function synthGemini(text: string, voiceName: string, outPath: string): Promise<boolean> {
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 400) return true;
  if (GEMINI_KEYS.length === 0) return false;
  const models = ["gemini-3.8-flash-lite-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"];
  for (const model of models) {
    for (let attempt = 0; attempt < Math.min(5, GEMINI_KEYS.length); attempt++) {
      const k = GEMINI_KEYS[keyIdx % GEMINI_KEYS.length];
      keyIdx++;
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${k}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text }] }],
              generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
              },
            }),
          }
        );
        if (!res.ok) continue;
        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
          }>;
        };
        const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (!inline?.data) continue;
        const raw = Buffer.from(inline.data, "base64");
        const isWav = (inline.mimeType || "").toLowerCase().includes("wav");
        const tmpFile = outPath + (isWav ? ".tmp.wav" : ".tmp.pcm");
        fs.writeFileSync(tmpFile, raw);
        const ok = transcodeToOpus(
          tmpFile,
          outPath,
          isWav ? [] : ["-f", "s16le", "-ar", "24000", "-ac", "1"]
        );
        fs.rmSync(tmpFile, { force: true });
        if (ok) return true;
      } catch {
        continue;
      }
    }
  }
  return false;
}

async function main() {
  console.log(`Generating MNN4 demo clips in ${OUT_DIR} (${MNN4_DEMO_ROLES.length} roles)...`);
  let edgeOk = 0;
  let kpOk = 0;
  let gemOk = 0;

  for (const r of MNN4_DEMO_ROLES) {
    const ePath = path.join(OUT_DIR, `${r.slug}-edge.opus`);
    const kPath = path.join(OUT_DIR, `${r.slug}-kenpath.opus`);
    const gPath = path.join(OUT_DIR, `${r.slug}-gemini.opus`);

    const [e, k, g] = await Promise.all([
      synthEdge(r.demoLine, r.edge, ePath),
      synthKenpath(r.demoLine, r.kenpath, kPath),
      synthGemini(r.demoLine, r.gemini, gPath),
    ]);
    if (e) edgeOk++;
    if (k) kpOk++;
    if (g) gemOk++;
    console.log(`  ${r.slug.padEnd(20)} -> edge:${e ? "OK" : "FAIL"} | kenpath:${k ? "OK" : "FAIL"} | gemini:${g ? "OK" : "FAIL"}`);
  }

  console.log(`\nSummary: Edge=${edgeOk}/${MNN4_DEMO_ROLES.length}, Kenpath=${kpOk}/${MNN4_DEMO_ROLES.length}, Gemini=${gemOk}/${MNN4_DEMO_ROLES.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
