import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { cleanSentenceForAudio } from "../src/engine/audio";

type LocalEngine = "voicevox" | "aivis";

interface GrammarPracticeDirection {
  emphasisTerms: string[];
  emotion: "neutral" | "warm" | "bright" | "polite" | "serious" | "encouraging";
  gender: "female" | "male";
  speedScale: number;
  intonationScale: number;
}

interface Mora {
  text: string;
  pitch: number;
  vowel_length: number;
  consonant_length?: number | null;
}

interface AccentPhrase {
  moras: Mora[];
  accent: number;
  pause_mora?: Mora | null;
  is_interrogative?: boolean;
}

const VOICEVOX_BASE_URL = (
  process.env.VOICEVOX_ENGINE_URL || "http://127.0.0.1:50021"
).trim();
const AIVIS_BASE_URL = (
  process.env.AIVIS_ENGINE_URL || "http://127.0.0.1:10101"
).trim();

const DIRECTIONS_PATH = "scripts/lib/grammar-practice-directions.json";

const ALL_BOOKS = [
  "genki-1",
  "genki-2",
  "mnn-1",
  "mnn-2",
  "mnn-3",
  "mnn-4",
  "quartet-1",
  "quartet-2",
];

const VOICEVOX_CAST: Record<"female" | "male", Record<GrammarPracticeDirection["emotion"], number>> = {
  female: {
    bright: 8,       // 春日部つむぎ
    encouraging: 14, // 冥鳴ひまり
    warm: 20,        // もち子さん
    polite: 16,      // 九州そら
    neutral: 2,      // 四国めたん
    serious: 29,     // No.7
  },
  male: {
    bright: 12,      // 白上虎太郎
    encouraging: 12, // 白上虎太郎
    warm: 51,        // 栗田まろん
    polite: 21,      // 剣崎雌雄
    neutral: 11,     // 玄野武宏
    serious: 11,     // 玄野武宏
  },
};

const AIVIS_CAST: Record<"female" | "male", Record<GrammarPracticeDirection["emotion"], number>> = {
  female: {
    bright: 1138003200,      // わかな
    encouraging: 1138003200, // わかな
    warm: 808373280,         // ほのか
    polite: 1238228481,      // 金苗
    neutral: 1431611904,     // まい
    serious: 1431611904,     // まい
  },
  male: {
    bright: 1878365376,      // コハク
    encouraging: 1878365376, // コハク
    warm: 5306848,           // 猩々博士
    polite: 1670137089,      // Ryo
    neutral: 2051283136,     // M1
    serious: 2051283136,     // M1
  },
};

function selectSpeakerId(engine: LocalEngine, dir?: GrammarPracticeDirection): number {
  if (!dir) return engine === "aivis" ? 1431611904 : 2;
  const table = engine === "aivis" ? AIVIS_CAST : VOICEVOX_CAST;
  return table[dir.gender][dir.emotion] ?? (engine === "aivis" ? 1431611904 : 2);
}

function toKatakana(str: string): string {
  return str.replace(/[\u3041-\u3096]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) + 0x60)
  );
}

function applyEmphasisToAccentPhrases(
  accentPhrases: AccentPhrase[] | undefined,
  emphasisTerms: string[]
): void {
  if (!Array.isArray(accentPhrases) || emphasisTerms.length === 0) return;

  const kataTerms = emphasisTerms
    .map((t) => toKatakana(t.replace(/[~〜・\s]/g, "")))
    .filter((t) => t.length >= 1);
  if (kataTerms.length === 0) return;

  for (const phrase of accentPhrases) {
    if (!Array.isArray(phrase.moras) || phrase.moras.length === 0) continue;
    const phraseText = phrase.moras.map((m) => m.text).join("");
    const matched = kataTerms.some((term) => phraseText.includes(term));
    if (!matched) continue;

    for (const mora of phrase.moras) {
      if (typeof mora.pitch === "number" && mora.pitch > 0) {
        mora.pitch = Number((mora.pitch + 0.08).toFixed(3));
      }
      if (typeof mora.vowel_length === "number" && mora.vowel_length > 0) {
        mora.vowel_length = Number((mora.vowel_length * 1.15).toFixed(4));
      }
    }
  }
}

function cleanSpokenText(raw: string): string {
  return cleanSentenceForAudio(raw)
    .replace(/[「」『』]/g, "")
    .replace(/（[^）]*）/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/[\[\]]/g, "")
    .replace(/[~〜]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function toSafeSlug(raw: string): string {
  return raw
    .replace(/[\/\\:*?"<>|]/g, "_")
    .replace(/（[^）]*）/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/[\[\]]/g, "")
    .replace(/[~〜]/g, "")
    .replace(/\s+/g, "_")
    .trim()
    .slice(0, 40);
}

async function synthesizeLocalOpus(
  baseUrl: string,
  text: string,
  speakerId: number,
  outOpusPath: string,
  direction?: GrammarPracticeDirection
): Promise<number> {
  const cleaned = cleanSpokenText(text);
  if (!cleaned) {
    throw new Error(`Cannot synthesize empty text from: "${text}"`);
  }

  fs.mkdirSync(path.dirname(outOpusPath), { recursive: true });

  const queryRes = await fetch(
    `${baseUrl}/audio_query?text=${encodeURIComponent(cleaned)}&speaker=${speakerId}`,
    { method: "POST" }
  );
  if (!queryRes.ok) {
    throw new Error(`audio_query error ${queryRes.status}: ${await queryRes.text()}`);
  }
  const queryJson = (await queryRes.json()) as {
    speedScale?: number;
    intonationScale?: number;
    accent_phrases?: AccentPhrase[];
  };

  queryJson.speedScale = direction?.speedScale ?? 0.95;
  queryJson.intonationScale = direction?.intonationScale ?? 1.08;
  if (direction?.emphasisTerms?.length) {
    applyEmphasisToAccentPhrases(queryJson.accent_phrases, direction.emphasisTerms);
  }

  const synthRes = await fetch(`${baseUrl}/synthesis?speaker=${speakerId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(queryJson),
  });
  if (!synthRes.ok) {
    throw new Error(`synthesis error ${synthRes.status}: ${await synthRes.text()}`);
  }

  const wavBuf = Buffer.from(await synthRes.arrayBuffer());
  if (wavBuf.length === 0) {
    throw new Error(`Empty audio returned for "${cleaned}"`);
  }

  const tmpWav = `${outOpusPath}.tmp.wav`;
  fs.writeFileSync(tmpWav, wavBuf);

  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        "-i",
        tmpWav,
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
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }

  if (!fs.existsSync(outOpusPath) || fs.statSync(outOpusPath).size < 100) {
    throw new Error(`Failed to create opus output: ${outOpusPath}`);
  }

  return fs.statSync(outOpusPath).size;
}

interface ItemTask {
  type: "grammar" | "practice";
  bookId: string;
  lessonNumber: number;
  id: string;
  directionKey: string;
  ja: string;
  outRelPath: string;
  outAbsPath: string;
  existingSrc?: string;
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const engineArg = (args.find((a) => a.startsWith("--engine="))?.split("=")[1] || "voicevox") as LocalEngine;
  const engine: LocalEngine = engineArg === "aivis" ? "aivis" : "voicevox";
  const baseUrl = engine === "aivis" ? AIVIS_BASE_URL : VOICEVOX_BASE_URL;

  const bookFilter = args
    .find((a) => a.startsWith("--book="))
    ?.split("=")[1]
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const targetBooks = bookFilter?.length ? bookFilter : ALL_BOOKS;

  const directions: Record<string, GrammarPracticeDirection> = fs.existsSync(DIRECTIONS_PATH)
    ? (JSON.parse(fs.readFileSync(DIRECTIONS_PATH, "utf8")) as Record<string, GrammarPracticeDirection>)
    : {};

  const existingAudioMap = new Map<string, string>();
  const listeningManifestPath = path.join(process.cwd(), "src/data/audio-manifest.generated.ts");
  if (fs.existsSync(listeningManifestPath)) {
    const manifest = fs.readFileSync(listeningManifestPath, "utf-8");
    const match = manifest.match(
      /export const STATIC_LISTENING_SENTENCE_AUDIO_MAP: Record<string, string> = {([\s\S]*?)};/
    );
    if (match) {
      for (const line of match[1].split("\n")) {
        const m = line.match(/"([^"]+)":\s*"([^"]+)"/);
        if (m) {
          const cleanKey = cleanSpokenText(m[1]);
          if (cleanKey && !existingAudioMap.has(cleanKey)) {
            existingAudioMap.set(cleanKey, m[2]);
          }
        }
      }
    }
  }

  const bookDataMap = new Map<string, Record<string, unknown>>();
  const tasks: ItemTask[] = [];
  const promptManifestEntries: Array<{ key: string; src: string }> = [];

  for (const bookId of targetBooks) {
    const filePath = path.join(process.cwd(), "public/data/v1/books", `${bookId}.json`);
    if (!fs.existsSync(filePath)) continue;
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8")) as {
      lessons: Array<{
        lessonNumber: number;
        grammar?: Array<{
          id: string;
          examples?: Array<{ ja: string; audioSrc?: string }>;
        }>;
        practice?: Array<{
          id: string;
          items?: Array<{ prompt?: string; answer: string; audioSrc?: string; promptAudioSrc?: string }>;
        }>;
      }>;
    };
    bookDataMap.set(bookId, data as unknown as Record<string, unknown>);

    for (const lesson of data.lessons || []) {
      for (const g of lesson.grammar || []) {
        for (let i = 0; i < (g.examples || []).length; i++) {
          const eg = g.examples![i];
          const clean = cleanSpokenText(eg.ja);
          if (!clean) continue;

          const existingSrc =
            eg.audioSrc && fs.existsSync(path.join(process.cwd(), "public", eg.audioSrc))
              ? eg.audioSrc
              : existingAudioMap.get(clean);
          const safeGId = toSafeSlug(g.id);
          const outRelPath = existingSrc || `/audio/books/grammar/${bookId}/${safeGId}-${i}.opus`;
          const outAbsPath = path.join(process.cwd(), "public", outRelPath.replace(/^\//, ""));

          tasks.push({
            type: "grammar",
            bookId,
            lessonNumber: lesson.lessonNumber,
            id: `${g.id}:ex:${i}`,
            directionKey: `${bookId}:g:${g.id}`,
            ja: eg.ja,
            outRelPath,
            outAbsPath,
            existingSrc,
          });
          eg.audioSrc = outRelPath;
        }
      }

      for (const p of lesson.practice || []) {
        for (let i = 0; i < (p.items || []).length; i++) {
          const it = p.items![i];
          if (it.promptAudioSrc) {
            promptManifestEntries.push({ key: it.promptAudioSrc, src: it.promptAudioSrc });
            if (it.prompt) {
              const cleanP = cleanSpokenText(it.prompt);
              if (cleanP) promptManifestEntries.push({ key: cleanP, src: it.promptAudioSrc });
            }
          }
          const primaryAnswer = (it.answer || "").split(/[／/]/)[0].trim();
          const clean = cleanSpokenText(primaryAnswer);
          if (!clean) continue;

          const existingSrc =
            it.audioSrc && fs.existsSync(path.join(process.cwd(), "public", it.audioSrc))
              ? it.audioSrc
              : existingAudioMap.get(clean);
          const safePId = toSafeSlug(p.id);
          const outRelPath = existingSrc || `/audio/books/practice/${bookId}/${safePId}-${i}.opus`;
          const outAbsPath = path.join(process.cwd(), "public", outRelPath.replace(/^\//, ""));

          tasks.push({
            type: "practice",
            bookId,
            lessonNumber: lesson.lessonNumber,
            id: `${p.id}:item:${i}`,
            directionKey: `${bookId}:p:${p.id}`,
            ja: primaryAnswer,
            outRelPath,
            outAbsPath,
            existingSrc,
          });
          it.audioSrc = outRelPath;
        }
      }
    }
  }

  const itemsToSynthesize = tasks.filter((t) => {
    if (!force && t.existingSrc) return false;
    return force || !fs.existsSync(t.outAbsPath) || fs.statSync(t.outAbsPath).size < 100;
  });

  console.log(`\n======================================================`);
  console.log(` ${engine.toUpperCase()} — Smart Textbook Grammar & Practice Synthesizer`);
  console.log(` Engine URL: ${baseUrl}`);
  console.log(` Directions loaded: ${Object.keys(directions).length}`);
  console.log(` Books: ${targetBooks.join(", ")}`);
  console.log(` Total items: ${tasks.length}`);
  console.log(` Cached / Existing: ${tasks.length - itemsToSynthesize.length}`);
  console.log(` Net new to synthesize: ${itemsToSynthesize.length}`);
  console.log(`======================================================\n`);

  if (itemsToSynthesize.length > 0) {
    try {
      const ping = await fetch(`${baseUrl}/version`);
      if (!ping.ok) throw new Error(`HTTP ${ping.status}`);
      const ver = await ping.json().catch(() => "");
      console.log(`Connected to ${engine.toUpperCase()} v${ver} at ${baseUrl}\n`);
    } catch {
      console.error(`\n❌ ERROR: Cannot reach ${engine.toUpperCase()} at ${baseUrl}`);
      process.exit(1);
    }
  }

  let generatedCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    const isExisting =
      !force &&
      (task.existingSrc ||
        (fs.existsSync(task.outAbsPath) && fs.statSync(task.outAbsPath).size > 100));

    if (isExisting) {
      skippedCount++;
      continue;
    }

    const dir = directions[task.directionKey];
    const speakerId = selectSpeakerId(engine, dir);
    await synthesizeLocalOpus(baseUrl, task.ja, speakerId, task.outAbsPath, dir);
    generatedCount++;

    if (generatedCount % 20 === 0 || i === tasks.length - 1) {
      process.stdout.write(
        `\r[${i + 1}/${tasks.length}] Generated=${generatedCount}, Skipped=${skippedCount} (${task.bookId} L${task.lessonNumber} spk=${speakerId})   `
      );
    }
  }
  if (generatedCount > 0) process.stdout.write("\n");

  for (const [bookId, data] of bookDataMap.entries()) {
    const filePath = path.join(process.cwd(), "public/data/v1/books", `${bookId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
    console.log(`Updated ${bookId}.json with grammar & practice audioSrc.`);
  }

  const outManifestPath = path.join(
    process.cwd(),
    "src/data/book-grammar-practice-audio.generated.ts"
  );
  const mapEntries: Record<string, string> = {};
  if (fs.existsSync(outManifestPath)) {
    const prev = fs.readFileSync(outManifestPath, "utf8");
    const s = prev.indexOf("{");
    const e = prev.lastIndexOf("}");
    if (s >= 0 && e > s) {
      Object.assign(mapEntries, JSON.parse(prev.slice(s, e + 1)) as Record<string, string>);
    }
  }

  for (const task of tasks) {
    const cleanText = cleanSpokenText(task.ja);
    mapEntries[task.id] = task.outRelPath;
    if (cleanText) mapEntries[cleanText] = task.outRelPath;
  }
  for (const pm of promptManifestEntries) {
    if (!mapEntries[pm.key]) mapEntries[pm.key] = pm.src;
  }

  const manifestContent = `// AUTO-GENERATED BY scripts/build-books-grammar-practice-voicevox.ts & build-books-practice-prompts-edge.ts — DO NOT EDIT MANUALLY

export const STATIC_BOOK_GRAMMAR_PRACTICE_AUDIO_MAP: Record<string, string> = ${JSON.stringify(
    mapEntries,
    null,
    2
  )};
`;
  fs.writeFileSync(outManifestPath, manifestContent, "utf-8");
  console.log(
    `\n✓ Generated manifest: src/data/book-grammar-practice-audio.generated.ts (${Object.keys(mapEntries).length} entries)`
  );
}

main().catch((err) => {
  console.error("Grammar/Practice synthesis failed:", err);
  process.exit(1);
});
