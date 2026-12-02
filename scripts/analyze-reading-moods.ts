import * as fs from "node:fs";
import * as path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

interface BookLesson {
  lessonNumber: number;
  reading?: {
    title: string;
    format?: string;
    paragraphs: Array<{ ja: string; en?: string }>;
  };
}

interface BookJson {
  id: string;
  lessons: BookLesson[];
}

export interface ReadingMoodDirection {
  bookId: string;
  lessonNumber: number;
  title: string;
  contentType: string;
  mood: string;
  speakingDirection: string;
  speedScale: number;
  pitchScale: number;
}

const OUT_PATH = "scripts/lib/reading-mood-directions.json";

const geminiApiKeys: string[] = [];
for (let i = 1; i <= 50; i++) {
  const k = process.env[`GEMINI_API_KEY${i}`] || (i === 1 ? process.env.GEMINI_API_KEY : undefined);
  if (k && k.trim() && !geminiApiKeys.includes(k.trim())) {
    geminiApiKeys.push(k.trim());
  }
}

let keyIndex = 0;

async function analyzeLessonWithFlash(
  bookId: string,
  lessonNumber: number,
  title: string,
  format: string,
  sampleText: string
): Promise<ReadingMoodDirection> {
  if (geminiApiKeys.length === 0) {
    throw new Error("No GEMINI_API_KEY* found in .env / .env.local");
  }

  const prompt = `You are a Japanese audiobook and textbook voice director.
Analyze this Japanese textbook reading passage and return ONLY valid JSON (no markdown fences) with these exact fields:
- "contentType": short category (e.g. "folktale", "personal_letter", "advice_column", "survey_report", "biography", "cultural_essay", "travel_guide", "diary_and_email", "social_post", "self_introduction", "community_notice")
- "mood": 2-5 words describing the speaker's emotional tone (e.g. "warm, nostalgic, gentle", "curious, informative, steady", "friendly, upbeat, casual")
- "speakingDirection": 1 concise sentence instructing a Japanese voice actor how to read this passage (e.g. "Read like a warm traditional storyteller telling a classic folktale at a gentle, expressive pace.")
- "speedScale": number between 0.90 and 1.06 (default 0.96; slightly slower 0.92 for folktales/emotional letters, 1.00-1.04 for upbeat posts/ads)
- "pitchScale": number between -0.03 and 0.03 (default 0.0)

Book: ${bookId}, Lesson: ${lessonNumber}, Title: ${title}, Format: ${format}
Japanese excerpt:
${sampleText.slice(0, 700)}`;

  for (let attempt = 0; attempt < geminiApiKeys.length; attempt++) {
    const key = geminiApiKeys[(keyIndex + attempt) % geminiApiKeys.length];
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`,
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
        if (attempt === 0) {
          console.warn(`[Flash attempt 0] status=${res.status}: ${data.error?.message || "unknown"}`);
        }
        if (res.status === 429 || res.status >= 500) continue;
        throw new Error(data.error?.message || `HTTP ${res.status}`);
      }

      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const parsed = JSON.parse(rawText.replace(/```json|```/g, "").trim()) as {
        contentType?: string;
        mood?: string;
        speakingDirection?: string;
        speedScale?: number;
        pitchScale?: number;
      };

      keyIndex = (keyIndex + attempt + 1) % geminiApiKeys.length;
      return {
        bookId,
        lessonNumber,
        title,
        contentType: parsed.contentType || format,
        mood: parsed.mood || "clear, natural, steady",
        speakingDirection:
          parsed.speakingDirection ||
          "Read clearly and naturally at a comfortable pace for Japanese learners.",
        speedScale: Math.min(1.08, Math.max(0.88, Number(parsed.speedScale) || 0.96)),
        pitchScale: Math.min(0.05, Math.max(-0.05, Number(parsed.pitchScale) || 0)),
      };
    } catch (e) {
      if (attempt === 0) console.warn("[Flash err]", e);
      continue;
    }
  }

  throw new Error(`Failed Gemini Flash analysis for ${bookId}:l${lessonNumber}`);
}

async function main() {
  const bookIds = process.argv.slice(2);
  const targets = bookIds.length > 0 ? bookIds : ["genki-1", "genki-2"];
  const existing: Record<string, ReadingMoodDirection> = fs.existsSync(OUT_PATH)
    ? (JSON.parse(fs.readFileSync(OUT_PATH, "utf8")) as Record<string, ReadingMoodDirection>)
    : {};

  for (const bookId of targets) {
    const bookPath = path.join("public/data/v1/books", `${bookId}.json`);
    const book = JSON.parse(fs.readFileSync(bookPath, "utf8")) as BookJson;
    for (const lesson of book.lessons) {
      if (!lesson.reading) continue;
      const key = `${bookId}:l${lesson.lessonNumber}`;
      const sampleText = lesson.reading.paragraphs.map((p) => p.ja).join("\n");
      const result = await analyzeLessonWithFlash(
        bookId,
        lesson.lessonNumber,
        lesson.reading.title,
        lesson.reading.format || "article",
        sampleText
      );
      existing[key] = result;
      console.log(
        `[OK] ${key} (${result.contentType}) | mood="${result.mood}" | speed=${result.speedScale} | ${result.speakingDirection}`
      );
    }
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(existing, null, 2) + "\n", "utf8");
  console.log(`\nSaved mood directions to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
