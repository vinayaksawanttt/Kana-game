import * as fs from "node:fs";
import * as path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

export interface GrammarPracticeDirection {
  emphasisTerms: string[];
  emotion: "neutral" | "warm" | "bright" | "polite" | "serious" | "encouraging";
  gender: "female" | "male";
  speedScale: number;
  intonationScale: number;
}

const OUT_PATH = "scripts/lib/grammar-practice-directions.json";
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

const geminiApiKeys: string[] = [];
for (let i = 1; i <= 50; i++) {
  const k = process.env[`GEMINI_API_KEY${i}`] || (i === 1 ? process.env.GEMINI_API_KEY : undefined);
  if (k && k.trim() && !geminiApiKeys.includes(k.trim())) {
    geminiApiKeys.push(k.trim());
  }
}

let keyIndex = 0;

interface LessonItemSummary {
  id: string;
  kind: "grammar" | "practice";
  title: string;
  sampleJa: string;
}

async function analyzeLessonBatch(
  bookId: string,
  lessonNumber: number,
  items: LessonItemSummary[]
): Promise<Record<string, GrammarPracticeDirection>> {
  if (items.length === 0) return {};
  if (geminiApiKeys.length === 0) {
    throw new Error("No GEMINI_API_KEY* found in .env / .env.local");
  }

  const prompt = `You are a Japanese language pedagogy and TTS voice director.
For each grammar point and practice drill in this lesson, determine how a Japanese voice actor (VOICEVOX / AivisSpeech) should read the example sentences and model answers:
- "emphasisTerms": 1 to 4 exact short Japanese target words/morphemes from the grammar pattern or examples to emphasize (e.g., ["これ", "それ", "あれ"], ["んです"], ["てしまいます"], ["なければなりません"], ["のに"]). Keep them short surface strings that appear in Japanese sentences!
- "emotion": one of "neutral", "warm", "bright", "polite", "serious", "encouraging"
- "gender": "female" or "male" (pick naturally based on sentence politeness/persona/context, varying across items)
- "speedScale": number between 0.90 and 1.02 (e.g. 0.93 for beginner drills, 0.96 standard, 0.98-1.00 intermediate)
- "intonationScale": number between 1.00 and 1.25 (use 1.15-1.22 when contrasting demonstratives like これ/それ/あれ or expressive patterns, 1.05-1.10 standard)

Return ONLY a valid JSON object mapping each item "id" to its direction object.

Book: ${bookId}, Lesson ${lessonNumber}
Items:
${JSON.stringify(items, null, 2)}`;

  const models = ["gemini-3.5-flash-lite"];
  for (let round = 0; round < 2; round++) {
    for (const model of models) {
      for (let attempt = 0; attempt < geminiApiKeys.length; attempt++) {
        const key = geminiApiKeys[(keyIndex + attempt) % geminiApiKeys.length];
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.2,
                responseMimeType: "application/json",
              },
            }),
          }
        );

        const data = (await res.json()) as {
          error?: { message?: string };
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };

        if (!res.ok || data.error) {
          if (res.status === 429 || res.status >= 500) continue;
          throw new Error(data.error?.message || `HTTP ${res.status}`);
        }

        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
        const parsed = JSON.parse(rawText.replace(/```json|```/g, "").trim()) as Record<
          string,
          Partial<GrammarPracticeDirection>
        >;

        keyIndex = (keyIndex + attempt + 1) % geminiApiKeys.length;
        const out: Record<string, GrammarPracticeDirection> = {};
        for (const item of items) {
          const d = parsed[item.id] ?? {};
          out[item.id] = {
            emphasisTerms: Array.isArray(d.emphasisTerms)
              ? d.emphasisTerms.filter((t): t is string => typeof t === "string" && t.length > 0).slice(0, 5)
              : [],
            emotion:
              d.emotion &&
              ["neutral", "warm", "bright", "polite", "serious", "encouraging"].includes(d.emotion)
                ? d.emotion
                : "neutral",
            gender: d.gender === "male" ? "male" : "female",
            speedScale: Math.min(1.04, Math.max(0.88, Number(d.speedScale) || 0.95)),
            intonationScale: Math.min(1.28, Math.max(0.95, Number(d.intonationScale) || 1.08)),
          };
        }
        return out;
        } catch {
          continue;
        }
      }
    }
    await new Promise((r) => setTimeout(r, 4000));
  }

  throw new Error(`Failed Gemini Flash analysis for ${bookId}:l${lessonNumber} (rate-limited; re-run later to resume)`);
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const filterBooks = args.filter((a) => !a.startsWith("--"));
  const targets = filterBooks.length > 0 ? filterBooks : BOOKS;

  const existing: Record<string, GrammarPracticeDirection> = fs.existsSync(OUT_PATH)
    ? (JSON.parse(fs.readFileSync(OUT_PATH, "utf8")) as Record<string, GrammarPracticeDirection>)
    : {};

  for (const bookId of targets) {
    const bookPath = path.join("public/data/v1/books", `${bookId}.json`);
    if (!fs.existsSync(bookPath)) continue;
    const book = JSON.parse(fs.readFileSync(bookPath, "utf8")) as {
      lessons: Array<{
        lessonNumber: number;
        grammar?: Array<{
          id: string;
          pattern?: string;
          title?: string;
          examples?: Array<{ ja: string }>;
        }>;
        practice?: Array<{
          id: string;
          title?: string;
          subTitle?: string;
          items?: Array<{ answer?: string }>;
        }>;
      }>;
    };

    for (const lesson of book.lessons) {
      const items: LessonItemSummary[] = [];
      for (const g of lesson.grammar || []) {
        const key = `${bookId}:g:${g.id}`;
        if (!force && existing[key]) continue;
        items.push({
          id: key,
          kind: "grammar",
          title: g.pattern || g.title || g.id,
          sampleJa: (g.examples || [])
            .slice(0, 2)
            .map((e) => e.ja)
            .join(" / ")
            .slice(0, 180),
        });
      }
      for (const p of lesson.practice || []) {
        const key = `${bookId}:p:${p.id}`;
        if (!force && existing[key]) continue;
        items.push({
          id: key,
          kind: "practice",
          title: [p.title, p.subTitle].filter(Boolean).join(" — "),
          sampleJa: (p.items || [])
            .slice(0, 2)
            .map((it) => it.answer || "")
            .join(" / ")
            .slice(0, 180),
        });
      }

      if (items.length === 0) continue;
      const result = await analyzeLessonBatch(bookId, lesson.lessonNumber, items);
      Object.assign(existing, result);
      fs.writeFileSync(OUT_PATH, JSON.stringify(existing, null, 2) + "\n", "utf8");
      console.log(`[OK] ${bookId} L${lesson.lessonNumber}: analyzed ${Object.keys(result).length} items`);
    }
  }

  console.log(`\nDone! Saved ${Object.keys(existing).length} directions to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
