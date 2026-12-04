import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { cleanSentenceForAudio } from "../src/engine/audio";

const EDUCATOR_VOICES = ["ja-JP-NanamiNeural", "ja-JP-KeitaNeural"] as const;
const SPEECH_RATE = "-5%";
const CONCURRENCY = 8;

const BOOKS = [
  "genki-1",
  "genki-2",
  "mnn-1",
  "mnn-2",
  "mnn-3",
  "mnn-4",
  "quartet-1",
  "quartet-2",
];

function cleanPromptForTts(raw: string): string {
  return cleanSentenceForAudio(raw)
    .replace(/[「」『』]/g, "")
    .replace(/（[^）]*）/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/[\[\]［］]/g, "")
    .replace(/[①②③④⑤⑥⑦⑧⑨⑩]/g, "")
    .replace(/[~〜]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function hashPrompt(text: string, voice: string): string {
  const h = crypto.createHash("sha256").update(`${voice}:${text}`).digest("hex").slice(0, 12);
  return `p-${h}`;
}

async function synthesizeEdgeOpus(
  text: string,
  outOpusPath: string,
  voice: string,
  sharedClient?: { tts: MsEdgeTTS | null }
): Promise<number> {
  fs.mkdirSync(path.dirname(outOpusPath), { recursive: true });
  const tmpMp3 = `${outOpusPath}.tmp.mp3`;
  const safeText = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  for (let attempt = 1; attempt <= 5; attempt++) {
    let tts = sharedClient?.tts ?? null;
    try {
      if (!tts) {
        tts = new MsEdgeTTS();
        if (sharedClient) sharedClient.tts = tts;
      }
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      await new Promise<void>((resolve, reject) => {
        const { audioStream } = tts!.toStream(safeText, { rate: SPEECH_RATE });
        const ws = fs.createWriteStream(tmpMp3);
        audioStream.pipe(ws);
        ws.on("finish", () => resolve());
        ws.on("error", reject);
        audioStream.on("error", (err) => {
          ws.destroy();
          reject(err);
        });
      });

      if (!fs.existsSync(tmpMp3) || fs.statSync(tmpMp3).size < 100) {
        throw new Error(`Empty Edge TTS mp3 stream for "${text}"`);
      }

      execFileSync(
        "ffmpeg",
        [
          "-y",
          "-loglevel",
          "error",
          "-i",
          tmpMp3,
          "-ac",
          "1",
          "-ar",
          "24000",
          "-c:a",
          "libopus",
          "-b:a",
          "32k",
          "-vbr",
          "on",
          outOpusPath,
        ],
        { stdio: "ignore" }
      );

      if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
      if (fs.existsSync(outOpusPath) && fs.statSync(outOpusPath).size >= 100) {
        return fs.statSync(outOpusPath).size;
      }
      throw new Error(`Invalid output ${outOpusPath}`);
    } catch (err) {
      if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
      if (sharedClient?.tts) {
        try {
          sharedClient.tts.close();
        } catch {
          // ignore close errors
        }
        sharedClient.tts = null;
      } else if (tts) {
        try {
          tts.close();
        } catch {
          // ignore close errors
        }
      }
      if (attempt === 5) throw err;
      await new Promise((r) => setTimeout(r, 1200 * attempt));
    }
  }

  throw new Error(`Failed to synthesize ${text}`);
}

interface PromptTask {
  spoken: string;
  voice: string;
  outRelPath: string;
  outAbsPath: string;
}

async function main() {
  const force = process.argv.includes("--force");
  const outDir = path.join(process.cwd(), "public/audio/books/prompts");
  fs.mkdirSync(outDir, { recursive: true });

  const uniqueTasks = new Map<string, PromptTask>();
  const bookDataMap = new Map<string, Record<string, unknown>>();

  for (const bookId of BOOKS) {
    const filePath = path.join(process.cwd(), "public/data/v1/books", `${bookId}.json`);
    if (!fs.existsSync(filePath)) continue;
    const data = JSON.parse(fs.readFileSync(filePath, "utf8")) as {
      lessons: Array<{
        lessonNumber: number;
        practice?: Array<{
          items?: Array<{
            prompt?: string;
            promptAudioSrc?: string;
          }>;
        }>;
      }>;
    };
    bookDataMap.set(bookId, data as unknown as Record<string, unknown>);

    for (const lesson of data.lessons || []) {
      const sections = lesson.practice || [];
      for (let sIdx = 0; sIdx < sections.length; sIdx++) {
        const sec = sections[sIdx];
        const voice = EDUCATOR_VOICES[(lesson.lessonNumber + sIdx) % EDUCATOR_VOICES.length];
        for (const it of sec.items || []) {
          if (!it.prompt || !/[\u3040-\u30ff\u4e00-\u9faf]/.test(it.prompt)) continue;
          const spoken = cleanPromptForTts(it.prompt);
          if (!spoken) continue;
          const fileName = `${hashPrompt(spoken, voice)}.opus`;
          const outRelPath = `/audio/books/prompts/${fileName}`;
          const outAbsPath = path.join(outDir, fileName);

          it.promptAudioSrc = outRelPath;
          if (!uniqueTasks.has(outRelPath)) {
            uniqueTasks.set(outRelPath, { spoken, voice, outRelPath, outAbsPath });
          }
        }
      }
    }
  }

  const pending = Array.from(uniqueTasks.values()).filter(
    (t) => force || !fs.existsSync(t.outAbsPath) || fs.statSync(t.outAbsPath).size < 100
  );

  console.log(
    `Edge TTS Practice Prompt Educator: ${pending.length} clips to synthesize (${uniqueTasks.size} unique prompts across 8 books)`
  );

  let nextIdx = 0;
  let completed = 0;
  async function worker() {
    const sharedClient: { tts: MsEdgeTTS | null } = { tts: null };
    try {
      while (nextIdx < pending.length) {
        const t = pending[nextIdx++];
        await synthesizeEdgeOpus(t.spoken, t.outAbsPath, t.voice, sharedClient);
        completed++;
        if (completed % 25 === 0 || completed === pending.length) {
          const pct = Math.round((completed / pending.length) * 100);
          process.stdout.write(`\r[Practice Prompts] ${completed}/${pending.length} (${pct}%)   `);
        }
      }
    } finally {
      sharedClient.tts?.close();
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  if (pending.length > 0) process.stdout.write("\n");

  for (const [bookId, data] of bookDataMap.entries()) {
    const filePath = path.join(process.cwd(), "public/data/v1/books", `${bookId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  }

  // Merge promptAudioSrc entries into src/data/book-grammar-practice-audio.generated.ts
  const manifestPath = path.join(process.cwd(), "src/data/book-grammar-practice-audio.generated.ts");
  let existingMap: Record<string, string> = {};
  if (fs.existsSync(manifestPath)) {
    const src = fs.readFileSync(manifestPath, "utf8");
    const s = src.indexOf("{");
    const e = src.lastIndexOf("}");
    if (s >= 0 && e > s) {
      existingMap = JSON.parse(src.slice(s, e + 1)) as Record<string, string>;
    }
  }

  for (const t of uniqueTasks.values()) {
    if (!existingMap[t.spoken]) existingMap[t.spoken] = t.outRelPath;
    existingMap[t.outRelPath] = t.outRelPath;
  }

  const outContent = `// AUTO-GENERATED BY scripts/build-books-grammar-practice-voicevox.ts & build-books-practice-prompts-edge.ts — DO NOT EDIT MANUALLY

export const STATIC_BOOK_GRAMMAR_PRACTICE_AUDIO_MAP: Record<string, string> = ${JSON.stringify(existingMap, null, 2)};
`;
  fs.writeFileSync(manifestPath, outContent, "utf8");
  console.log(`✓ Updated 8 book JSONs and ${manifestPath} (${Object.keys(existingMap).length} total entries)`);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
