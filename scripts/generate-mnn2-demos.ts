import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const OUT_DIR = path.resolve(process.cwd(), "public/audio/tmp/mnn2-voice-demos");
fs.mkdirSync(OUT_DIR, { recursive: true });

// Load .env.local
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

const MNN2_DEMO_ROLES = [
  {
    slug: "yasuo-suzuki",
    demoLine: "鈴木康男です。IMCの社員です。どうぞよろしくお願いします。",
    gemini: "Charon",
    kenpath: "sv_6q72qb26", // ren
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "akiko-nakamura",
    demoLine: "中村秋子です。IMCの営業課長をしています。",
    gemini: "Sulafat",
    kenpath: "sv_fjkgsy0o", // emi
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "hiroshi-ogawa",
    demoLine: "小川博です。ミラーさんの隣に住んでいます。",
    gemini: "Orus",
    kenpath: "sv_s1ojla8a", // haruto
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "yone-ogawa",
    demoLine: "小川よねです。毎朝、公園を散歩しているんですよ。",
    gemini: "Gacrux",
    kenpath: "sv_fjkgsy0o", // emi
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "sachiko-ogawa",
    demoLine: "小川幸子です。会社で働きながら、家のこともしています。",
    gemini: "Callirrhoe",
    kenpath: "sv_qy4oztyr", // aoi
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "klara-schmidt",
    demoLine: "クララ・シュミットです。ドイツ語を教えています。",
    gemini: "Autonoe",
    kenpath: "sv_qy4oztyr", // aoi
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "chiseko-ito",
    demoLine: "ひまわり小学校の伊藤ちせ子です。ハンスくんの担任です。",
    gemini: "Achernar",
    kenpath: "sv_qy4oztyr", // aoi
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "akemi-watanabe",
    demoLine: "パワー電気の渡辺あけみです。よろしくお願いします。",
    gemini: "Aoede",
    kenpath: "sv_9j2qx39f", // mio
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "toru-takahashi",
    demoLine: "パワー電気の高橋透です。こちらこそ、よろしくお願いします。",
    gemini: "Zubenelgenubi",
    kenpath: "sv_6q72qb26", // ren
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "makiko-hayashi",
    demoLine: "パワー電気の林真紀子です。どうぞよろしくお願いします。",
    gemini: "Zephyr",
    kenpath: "sv_9j2qx39f", // mio
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "hans-schmidt",
    demoLine: "ぼくはハンスです。12歳で、ひまわり小学校の6年生です。",
    gemini: "Puck",
    kenpath: "sv_9j2qx39f", // mio
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "university-staff",
    demoLine: "さくら大学の事務室です。何かお手伝いしましょうか。",
    gemini: "Sadaltager",
    kenpath: "sv_71lsoipx", // kenta
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "hairdresser",
    demoLine: "いらっしゃいませ。きょうは、どのようにいたしましょうか。",
    gemini: "Laomedeia",
    kenpath: "sv_qy4oztyr", // aoi
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "tour-guide",
    demoLine: "みなさん、こちらへどうぞ。これから金閣寺をご案内します。",
    gemini: "Sadachbia",
    kenpath: "sv_9j2qx39f", // mio
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "university-president",
    demoLine: "本日は、ご入学まことにおめでとうございます。",
    gemini: "Rasalgethi",
    kenpath: "sv_71lsoipx", // kenta
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "speaker-a",
    demoLine: "すみませんが、ごみの出し方を教えていただけませんか。",
    gemini: "Fenrir",
    kenpath: "sv_6q72qb26", // ren
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "speaker-b",
    demoLine: "ええ、いいですよ。燃えるごみは月曜日と木曜日です。",
    gemini: "Leda",
    kenpath: "sv_qy4oztyr", // aoi
    edge: "ja-JP-NanamiNeural",
  },
];

function transcodeToOpus(rawPath: string, outOpusPath: string, rawArgs: string[] = []): boolean {
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        ...rawArgs,
        "-i",
        rawPath,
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
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      await new Promise<void>((resolve, reject) => {
        const { audioStream } = tts.toStream(text, { rate: "-2%" });
        const out = fs.createWriteStream(tmpMp3);
        audioStream.pipe(out);
        out.on("finish", resolve);
        out.on("error", reject);
        audioStream.on("error", reject);
      });
      if (transcodeToOpus(tmpMp3, outPath)) {
        fs.rmSync(tmpMp3, { force: true });
        return true;
      }
    } catch (e) {
      if (attempt === 4) {
        console.warn(`  [Edge FAIL] ${voice}:`, e instanceof Error ? e.message : e);
      }
      await new Promise((r) => setTimeout(r, 600 * attempt));
    } finally {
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
        const data: any = await res.json();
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
  console.log(`Generating MNN2 demo clips in ${OUT_DIR} (${MNN2_DEMO_ROLES.length} roles)...`);
  let edgeOk = 0;
  let kpOk = 0;
  let gemOk = 0;

  for (const r of MNN2_DEMO_ROLES) {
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
    console.log(`  ${r.slug.padEnd(22)} -> edge:${e ? "OK" : "FAIL"} | kenpath:${k ? "OK" : "FAIL"} | gemini:${g ? "OK" : "FAIL"}`);
  }

  console.log(`\nSummary: Edge=${edgeOk}/${MNN2_DEMO_ROLES.length}, Kenpath=${kpOk}/${MNN2_DEMO_ROLES.length}, Gemini=${gemOk}/${MNN2_DEMO_ROLES.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
