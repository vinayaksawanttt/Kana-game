import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type { BookDetail } from "../src/data/books";

const OUT_DIR = path.resolve(process.cwd(), "public/audio/books/dialogues/try-n1");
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
      env[t.slice(0, eq).trim()] = t.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    }
  }
  return env;
}

const ENV = loadEnv();
const GEMINI_KEYS = Array.from({ length: 15 }, (_, i) => ENV[`GEMINI_API_KEY${i + 1}`]).filter(Boolean);
if (ENV.GEMINI_API_KEY && !GEMINI_KEYS.includes(ENV.GEMINI_API_KEY)) {
  GEMINI_KEYS.unshift(ENV.GEMINI_API_KEY);
}

function cleanSpoken(raw: string): string {
  return raw
    .replace(/\*\*/g, "")
    .replace(/^[「『](.*)[」』]$/, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

async function synthEdge(text: string, voice: string, outOpus: string) {
  if (fs.existsSync(outOpus) && fs.statSync(outOpus).size > 400) return;
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text);
  const chunks: Buffer[] = [];
  for await (const c of audioStream) {
    chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
  }
  const tmpMp3 = outOpus + ".tmp.mp3";
  fs.writeFileSync(tmpMp3, Buffer.concat(chunks));
  try {
    execFileSync("ffmpeg", ["-y", "-i", tmpMp3, "-c:a", "libopus", "-b:a", "32k", outOpus], { stdio: "ignore" });
  } finally {
    if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
  }
}

let geminiKeyIdx = 0;
async function synthGemini(text: string, voice: string, outOpus: string) {
  if (fs.existsSync(outOpus) && fs.statSync(outOpus).size > 400) return;
  if (GEMINI_KEYS.length === 0) throw new Error("No GEMINI_API_KEY found in .env.local/.env");
  const key = GEMINI_KEYS[geminiKeyIdx % GEMINI_KEYS.length];
  geminiKeyIdx++;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Read naturally in Japanese:\n${text}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string } }> } }>;
  };
  const b64 = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!b64) throw new Error("Gemini empty audio");
  const tmpPcm = outOpus + ".tmp.pcm";
  fs.writeFileSync(tmpPcm, Buffer.from(b64, "base64"));
  try {
    execFileSync(
      "ffmpeg",
      ["-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", tmpPcm, "-c:a", "libopus", "-b:a", "32k", outOpus],
      { stdio: "ignore" }
    );
  } finally {
    if (fs.existsSync(tmpPcm)) fs.unlinkSync(tmpPcm);
  }
}

async function main() {
  const cast = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "scripts/lib/try-n1-voice-cast.json"), "utf8"));
  const book = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "public/data/v1/books/try-n1.json"), "utf8")) as BookDetail;

  let ok = 0;
  let fail = 0;

  for (const lesson of book.lessons) {
    for (const scene of lesson.dialogues || []) {
      for (let idx = 0; idx < scene.lines.length; idx++) {
        const line = scene.lines[idx];
        const spec = cast.speakers[line.speaker];
        if (!spec || (spec.engine !== "edge" && spec.engine !== "gemini")) continue;

        const outOpus = path.join(OUT_DIR, `${scene.id}-${idx}.opus`);
        const text = cleanSpoken(line.ja);
        try {
          if (spec.engine === "edge") {
            await synthEdge(text, String(spec.voice), outOpus);
          } else {
            await synthGemini(text, String(spec.voice), outOpus);
          }
          ok++;
          console.log(`[OK] ${scene.id}-${idx}.opus (${spec.engine}: ${line.speaker})`);
        } catch (err) {
          fail++;
          console.log(`[FAIL] ${scene.id}-${idx}.opus (${spec.engine}: ${line.speaker}):`, err instanceof Error ? err.message : err);
        }
      }
    }
  }

  console.log(`\nCloud TRY! N1 synthesis complete: ${ok} ok, ${fail} failed.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
