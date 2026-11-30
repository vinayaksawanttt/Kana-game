import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import type { BookDetail } from "../src/data/books";

const OUT_DIR = path.resolve(process.cwd(), "public/audio/books/dialogues/quartet-2");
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

function cleanSpokenText(raw: string): string {
  return raw
    .replace(/[〈＜][^〉＞]*[〉＞]/g, "")
    .replace(/[［\[][^\]］]*[］\]]/g, "")
    .replace(/\{([^|{}]+)\|([^{}]+)\}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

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

let keyIdx = 0;
async function synthGemini(text: string, voiceName: string, outPath: string): Promise<boolean> {
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 400) return true;
  if (GEMINI_KEYS.length === 0) return false;
  const models = ["gemini-3.8-flash-lite-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"];
  for (const model of models) {
    for (let attempt = 0; attempt < Math.min(6, GEMINI_KEYS.length); attempt++) {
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
        if (!res.ok) {
          if (res.status === 429) await new Promise((r) => setTimeout(r, 800));
          continue;
        }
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
  const cast = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), "scripts/lib/quartet2-voice-cast.json"), "utf8")
  ) as { speakers: Record<string, { slug: string; engine: string; voice?: string }> };

  const book = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), "public/data/v1/books/quartet-2.json"), "utf8")
  ) as BookDetail;

  let total = 0;
  let okCount = 0;
  for (const lesson of book.lessons) {
    for (const scene of lesson.dialogues || []) {
      for (let idx = 0; idx < scene.lines.length; idx++) {
        const line = scene.lines[idx];
        const cfg = cast.speakers[line.speakerJa];
        if (!cfg || cfg.engine !== "gemini" || !cfg.voice) continue;
        total++;
        const outPath = path.join(OUT_DIR, `${scene.id}-${idx}.opus`);
        const spoken = cleanSpokenText(line.ja);
        const ok = await synthGemini(spoken, cfg.voice, outPath);
        if (ok) okCount++;
        console.log(`[${okCount}/${total}] ${scene.id}-${idx}.opus (${line.speakerJa} / ${cfg.voice}): ${ok ? "OK" : "FAIL"}`);
      }
    }
  }
  console.log(`\nDone: ${okCount}/${total} Gemini dialogue clips ready in ${OUT_DIR}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
