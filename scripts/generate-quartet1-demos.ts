import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const OUT_DIR = path.resolve(process.cwd(), "public/audio/tmp/quartet1-voice-demos");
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
const GEMINI_KEYS = Array.from({ length: 15 }, (_, i) => ENV[`GEMINI_API_KEY${i + 1}`]).filter(Boolean);

const QUARTET1_DEMO_ROLES = [
  {
    slug: "george",
    demoLine: "ジョージ・テイラーって言います。ジョージって呼んでください。アメリカのシアトル出身です。",
    gemini: "Puck",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "ken",
    demoLine: "こちらこそ、よろしく。本田研です。偶然だね。何かあったら、いつでも僕に聞いて。",
    gemini: "Fenrir",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "meiling",
    demoLine: "おはよう。今日も朝からむし暑いね。ところで、先生に推薦状をお願いしたいんです。",
    gemini: "Aoede",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "prof-nakamura",
    demoLine: "はい、何ですか。インターンシップに参加するんですね。わかりました、書いてあげますよ。",
    gemini: "Orus",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "eri",
    demoLine: "ちゃんこなべって、何が入っているんですか。じゃあ、私、まずはウーロン茶にします。",
    gemini: "Kore",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "izakaya-staff",
    demoLine: "お電話ありがとうございます。居酒屋「花火」です。ご予約の変更ですね、かしこまりました。",
    gemini: "Charon",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "nguyen",
    demoLine: "どうしたの？日本の大学の授業に慣れるまでは、みんな苦労するんだよ。",
    gemini: "Algieba",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "sarah",
    demoLine: "メイリン、今ちょっといい？来週、初めて京都に行くんだけど、おすすめを教えてほしいな。",
    gemini: "Leda",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "station-attendant",
    demoLine: "区役所方面なら、北口改札ですね。改札を出てまっすぐ行くと、左手に大きな通りが見えます。",
    gemini: "Rasalgethi",
    edge: "ja-JP-KeitaNeural",
  },
  {
    slug: "passerby",
    demoLine: "ああ、それなら、この先の交差点を右に曲がって、二つ目の角のところです。",
    gemini: "Callirrhoe",
    edge: "ja-JP-NanamiNeural",
  },
  {
    slug: "dorm-caretaker",
    demoLine: "ちょっと、グエンさん。もう9時半ですよ。ゴミは8時半までに出すことになっていますよね。",
    gemini: "Alnilam",
    edge: "ja-JP-KeitaNeural",
  },
] as const;

function transcodeToOpus(inputPath: string, outputPath: string, extraInputArgs: string[] = []): boolean {
  try {
    execFileSync(
      "ffmpeg",
      ["-y", ...extraInputArgs, "-i", inputPath, "-c:a", "libopus", "-b:a", "32k", outputPath],
      { stdio: "ignore" }
    );
    return fs.existsSync(outputPath) && fs.statSync(outputPath).size > 400;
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
      if (transcodeToOpus(tmpMp3, outPath)) return true;
    } catch (e) {
      if (attempt === 4) {
        console.warn(`  [Edge FAIL] ${voice}:`, e instanceof Error ? e.message : e);
      }
      await new Promise((r) => setTimeout(r, 800 * attempt));
    } finally {
      try {
        tts.close();
      } catch {
        // ignore
      }
      fs.rmSync(tmpMp3, { force: true });
    }
  }
  return false;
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
  const args = new Set(process.argv.slice(2));
  const doEdge = args.size === 0 || args.has("--edge");
  const doGemini = args.size === 0 || args.has("--gemini");

  let okCount = 0;
  let total = 0;
  for (const role of QUARTET1_DEMO_ROLES) {
    console.log(`\n=== ${role.slug} ===`);
    if (doEdge) {
      total++;
      const ok = await synthEdge(role.demoLine, role.edge, path.join(OUT_DIR, `${role.slug}-edge.opus`));
      if (ok) okCount++;
      console.log(`  edge (${role.edge}): ${ok ? "OK" : "FAIL"}`);
    }
    if (doGemini) {
      total++;
      const ok = await synthGemini(role.demoLine, role.gemini, path.join(OUT_DIR, `${role.slug}-gemini.opus`));
      if (ok) okCount++;
      console.log(`  gemini (${role.gemini}): ${ok ? "OK" : "FAIL"}`);
    }
  }
  console.log(`\nDone: ${okCount}/${total} cloud demo clips ready in ${OUT_DIR}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
