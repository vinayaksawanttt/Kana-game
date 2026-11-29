import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const OUT_DIR = path.resolve(process.cwd(), "public/audio/tmp/mnn3-voice-demos");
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

const MNN3_DEMO_ROLES = [
  {
    slug: "prof-mori",
    demoLine: "森です。急ぎませんので、来週の水曜日ではどうですか。",
    gemini: "Rasalgethi",
    kenpath: "sv_71lsoipx",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "hirota",
    demoLine: "さくら大学の広田です。来週の国際交流会、楽しみにしています。",
    gemini: "Puck",
    kenpath: "sv_s1ojla8a",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "sano",
    demoLine: "佐野です。お役に立ててよかったです。いつでもいらしてくださいね。",
    gemini: "Gacrux",
    kenpath: "sv_fjkgsy0o",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "nomura",
    demoLine: "下の野村です。できれば十時ごろまでにしてもらえますか。",
    gemini: "Callirrhoe",
    kenpath: "sv_qy4oztyr",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "ikeda",
    demoLine: "ブラジルエアーの池田です。さくら駅で降りて、歩いて十分ぐらいですよ。",
    gemini: "Charon",
    kenpath: "sv_6q72qb26",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "linlin",
    demoLine: "わたしはリンリンです。赤いセーターに水色のリュックを持っています。",
    gemini: "Leda",
    kenpath: "sv_9j2qx39f",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "supermarket-clerk",
    demoLine: "かしこまりました。それでは、日本語と中国語で放送いたします。",
    gemini: "Sulafat",
    kenpath: "sv_qy4oztyr",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "electronics-clerk",
    demoLine: "いらっしゃいませ。電子辞書をお探しですか。こちらが人気ですよ。",
    gemini: "Aoede",
    kenpath: "sv_9j2qx39f",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "caretaker",
    demoLine: "おはよう。階段の前に置いてある自転車、ワットさんのでしょ？",
    gemini: "Orus",
    kenpath: "sv_71lsoipx",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "secretary",
    demoLine: "はい、森研究室でございます。少々お待ちください。",
    gemini: "Achernar",
    kenpath: "sv_fjkgsy0o",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "answering-machine",
    demoLine: "ただいま留守にしております。ピーという音のあとにメッセージをお話しください。",
    gemini: "Autonoe",
    kenpath: "sv_qy4oztyr",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "passerby",
    demoLine: "この道をまっすぐ行くと、左手に郵便局が見えますよ。",
    gemini: "Zubenelgenubi",
    kenpath: "sv_s1ojla8a",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "section-chief",
    demoLine: "そうですか。会社としても応援しますから、頑張ってくださいね。",
    gemini: "Laomedeia",
    kenpath: "sv_fjkgsy0o",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "speaker-a",
    demoLine: "すみません。このシャツなんですけど、同じ色でLサイズはありませんか。",
    gemini: "Fenrir",
    kenpath: "sv_6q72qb26",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "speaker-b",
    demoLine: "それも悪くないですけど、少しお金がかかりそうですね。",
    gemini: "Zephyr",
    kenpath: "sv_qy4oztyr",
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
  console.log(`Generating MNN3 demo clips in ${OUT_DIR} (${MNN3_DEMO_ROLES.length} roles)...`);
  let edgeOk = 0;
  let kpOk = 0;
  let gemOk = 0;

  for (const r of MNN3_DEMO_ROLES) {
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

  console.log(`\nSummary: Edge=${edgeOk}/${MNN3_DEMO_ROLES.length}, Kenpath=${kpOk}/${MNN3_DEMO_ROLES.length}, Gemini=${gemOk}/${MNN3_DEMO_ROLES.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
