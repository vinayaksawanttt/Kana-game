import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

const TARGET_BOOKS = ["mnn-1", "mnn-2", "mnn-3", "mnn-4", "quartet-1", "quartet-2"];
const OUT_PATH = path.resolve(process.cwd(), "src/data/reading-passage-summaries.json");

const geminiKeys: string[] = [];
for (let i = 1; i <= 50; i++) {
  const k = process.env[`GEMINI_API_KEY${i}`] || (i === 1 ? process.env.GEMINI_API_KEY : undefined);
  if (k && k.trim() && !geminiKeys.includes(k.trim())) geminiKeys.push(k.trim());
}

interface PassageInput {
  rowKey: string;
  bookId: string;
  lessonNumber: number;
  title: string;
  format: string;
  excerptEn: string;
}

interface PassageSummary {
  summary: string;
  idealVoice: string;
}

async function callGeminiBatch(items: PassageInput[]): Promise<Record<string, PassageSummary>> {
  const prompt = `You are a Japanese textbook voice-casting assistant.
For each reading passage below, return a JSON object keyed by "rowKey" with:
- "summary": concise 8-15 word English summary of what the passage is about (who/what/topic).
- "idealVoice": concise 5-10 word description of the ideal narrator voice (gender/age/tone/pacing) for reading this passage aloud.

Passages:
${JSON.stringify(items, null, 2)}

Return ONLY valid JSON matching: { "<rowKey>": { "summary": "...", "idealVoice": "..." } }`;

  let lastErr: unknown;
  for (const key of geminiKeys) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          }),
        }
      );
      if (!res.ok) {
        lastErr = new Error(`HTTP ${res.status}: ${await res.text()}`);
        continue;
      }
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;
      return JSON.parse(rawText) as Record<string, PassageSummary>;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error("All Gemini keys failed");
}

async function main() {
  if (geminiKeys.length === 0) {
    throw new Error("No GEMINI_API_KEY* found in .env.local");
  }

  const passages: PassageInput[] = [];
  for (const bookId of TARGET_BOOKS) {
    const filePath = path.resolve(process.cwd(), "public/data/v1/books", `${bookId}.json`);
    const data = JSON.parse(fs.readFileSync(filePath, "utf8")) as {
      lessons: Array<{
        lessonNumber: number;
        reading?: {
          title: string;
          format?: string;
          paragraphs: Array<{ ja: string; en?: string }>;
        };
      }>;
    };

    for (const lesson of data.lessons) {
      if (!lesson.reading) continue;
      const rowKey = `${bookId}:l${lesson.lessonNumber}`;
      const excerptEn = lesson.reading.paragraphs
        .slice(0, 3)
        .map((p) => p.en || p.ja)
        .join(" ")
        .slice(0, 500);
      passages.push({
        rowKey,
        bookId,
        lessonNumber: lesson.lessonNumber,
        title: lesson.reading.title,
        format: lesson.reading.format ?? "article",
        excerptEn,
      });
    }
  }

  const existing: Record<string, PassageSummary> = fs.existsSync(OUT_PATH)
    ? (JSON.parse(fs.readFileSync(OUT_PATH, "utf8")) as Record<string, PassageSummary>)
    : {};

  const missing = passages.filter((p) => !existing[p.rowKey]);
  console.log(
    `Summarizing ${missing.length} new passages (${Object.keys(existing).length} already cached) with Gemini Flash...`
  );
  const allSummaries: Record<string, PassageSummary> = { ...existing };

  const chunkSize = 12;
  for (let i = 0; i < missing.length; i += chunkSize) {
    const chunk = missing.slice(i, i + chunkSize);
    const res = await callGeminiBatch(chunk);
    Object.assign(allSummaries, res);
    console.log(`  Processed ${Math.min(i + chunkSize, missing.length)}/${missing.length}`);
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(allSummaries, null, 2) + "\n", "utf8");
  console.log(`Wrote ${Object.keys(allSummaries).length} summaries -> ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
