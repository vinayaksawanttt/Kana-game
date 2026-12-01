import fs from "node:fs";
import path from "node:path";
import type { BookDetail } from "../src/data/books";

const BOOK_IDS = [
  "genki-1",
  "genki-2",
  "mnn-1",
  "mnn-2",
  "mnn-3",
  "mnn-4",
  "quartet-1",
  "quartet-2",
] as const;

const OUT_PATH = path.resolve(process.cwd(), "scripts/lib/dialogue-narrator-scripts.json");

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

interface SceneInput {
  key: string; // `${bookId}:${scene.id}`
  bookId: string;
  lessonNumber: number;
  lessonTitle: string;
  sceneNumber: string;
  setting: string;
  speakers: string[];
  firstLines: string[];
}

function buildFallbackJa(s: SceneInput): string {
  const cleanSpeakers = s.speakers
    .map((sp) => sp.replace(/\s*\([^)]*\)/g, "").trim())
    .filter((v, i, arr) => v && arr.indexOf(v) === i)
    .slice(0, 4);
  const spList =
    cleanSpeakers.length === 1
      ? `${cleanSpeakers[0]}さん`
      : cleanSpeakers.map((sp) => (sp === "A" || sp === "B" ? sp : `${sp}`)).join("と");
  return `第${s.lessonNumber}課、会話${s.sceneNumber}。${spList ? `${spList}が話しています。` : "これから会話を始めます。"}`;
}

let keyIdx = 0;

async function generateBatch(batch: SceneInput[]): Promise<Record<string, string>> {
  const prompt = `You are writing short, natural Japanese scene-setting narrator announcements to be spoken by a male Japanese narrator (ja-JP-KeitaNeural) BEFORE a textbook dialogue begins (immediately followed by a chime bell).

For each scene below, write ONE concise, natural Japanese announcement (typically 18–45 Japanese characters):
1. Briefly identify the lesson/part ONLY subtly if natural, OR jump smoothly into **where/what the scene is** and **who is talking**. Keep it smooth and natural when read aloud by TTS (NO parenthetical abbreviations like （ジ：） or (CD01), NO English text, NO Romaji except natural names/A/B, NO markdown quotes).
2. Good examples:
- "学校のオリエンテーションで、メアリーさんとたけしさんが初めて会って話しています。"
- "山田さんの家で、友子さんと一郎さん、サントスさん、マリアさんがお好み焼きを焼きながら話しています。"
- "練習C、1番。お花見に行けなかった理由について話しています。"
- "第8課、会話1。ジョージ・テイラーさんが宿泊した旅館に電話をして、忘れ物について話しています。"
3. Ensure every script ends cleanly with「。」.
4. For Genki I & MNN I, keep vocabulary straightforward (around N5-N4); for MNN III-IV & Quartet I-II, natural standard polite Japanese is great.

Return ONLY a valid JSON object mapping each "key" to its Japanese narrator script string.

SCENES:
${JSON.stringify(
  batch.map((b) => ({
    key: b.key,
    bookId: b.bookId,
    lessonNumber: b.lessonNumber,
    lessonTitle: b.lessonTitle,
    sceneNumber: b.sceneNumber,
    setting: b.setting,
    speakers: b.speakers,
    sampleLines: b.firstLines,
  })),
  null,
  2
)}`;

  const models = ["gemini-flash-lite-latest", "gemini-flash-latest"];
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
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.2,
              },
            }),
          }
        );
        if (!res.ok) {
          if (res.status === 429) await new Promise((r) => setTimeout(r, 900));
          continue;
        }
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!raw) continue;
        const parsed = JSON.parse(raw) as Record<string, string>;
        if (parsed && typeof parsed === "object") {
          return parsed;
        }
      } catch {
        continue;
      }
    }
  }
  return {};
}

async function main() {
  const existing: Record<string, string> = fs.existsSync(OUT_PATH)
    ? (JSON.parse(fs.readFileSync(OUT_PATH, "utf8")) as Record<string, string>)
    : {};

  const allScenes: SceneInput[] = [];
  for (const bookId of BOOK_IDS) {
    const bookPath = path.resolve(process.cwd(), "public/data/v1/books", `${bookId}.json`);
    if (!fs.existsSync(bookPath)) continue;
    const book = JSON.parse(fs.readFileSync(bookPath, "utf8")) as BookDetail;
    for (const lesson of book.lessons || []) {
      for (const scene of lesson.dialogues || []) {
        allScenes.push({
          key: `${bookId}:${scene.id}`,
          bookId,
          lessonNumber: lesson.lessonNumber,
          lessonTitle: lesson.title,
          sceneNumber: scene.sceneNumber,
          setting: scene.setting || "",
          speakers: Array.from(new Set((scene.lines || []).map((l) => l.speakerJa).filter(Boolean))),
          firstLines: (scene.lines || [])
            .slice(0, 2)
            .map((l) => `${l.speakerJa}: ${l.ja.slice(0, 60)}`),
        });
      }
    }
  }

  const todo = allScenes.filter((s) => !existing[s.key]);
  console.log(`Total scenes: ${allScenes.length} | Missing scripts: ${todo.length}`);

  const BATCH_SIZE = 20;
  for (let i = 0; i < todo.length; i += BATCH_SIZE) {
    const batch = todo.slice(i, i + BATCH_SIZE);
    const out = await generateBatch(batch);
    let okCount = 0;
    for (const item of batch) {
      const gen = (out[item.key] || "").replace(/\s+/g, " ").trim();
      existing[item.key] = gen || buildFallbackJa(item);
      if (gen) okCount++;
    }
    fs.writeFileSync(OUT_PATH, JSON.stringify(existing, null, 2) + "\n", "utf8");
    console.log(
      `Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(todo.length / BATCH_SIZE)}: ${okCount}/${batch.length} generated via Gemini`
    );
  }

  console.log(`Done! Saved ${Object.keys(existing).length} narrator scripts -> ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
