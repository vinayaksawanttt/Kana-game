import * as fs from "node:fs";
import * as path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

type VoiceEngine = "gemini" | "voicevox" | "aivis" | "edge";

interface CastEntry {
  bookId: string;
  lessonNumber: number;
  title: string;
  allowedEngines: VoiceEngine[];
  selectedVoices: Partial<Record<VoiceEngine, string>>;
  note?: string;
}

interface MoodDirection {
  contentType: string;
  mood: string;
  speakingDirection: string;
  speedScale: number;
  pitchScale: number;
}

interface BookParagraph {
  ja: string;
  en?: string;
  audioSrc?: string;
  format?: string;
}

interface BookLesson {
  lessonNumber: number;
  reading?: {
    title: string;
    paragraphs: BookParagraph[];
  };
}

interface BookJson {
  id: string;
  lessons: BookLesson[];
}

const VOICEVOX_URL = process.env.VOICEVOX_URL || "http://127.0.0.1:50021";
const AIVIS_URL = process.env.AIVIS_URL || "http://127.0.0.1:10101";
const MOOD_PATH = "scripts/lib/reading-mood-directions.json";

const geminiApiKeys: string[] = [];
for (let i = 1; i <= 50; i++) {
  const k = process.env[`GEMINI_API_KEY${i}`] || (i === 1 ? process.env.GEMINI_API_KEY : undefined);
  if (k && k.trim() && !geminiApiKeys.includes(k.trim())) {
    geminiApiKeys.push(k.trim());
  }
}

let keyIndex = 0;

function extractNumericSpeakerId(voiceLabel: string): number {
  const prefixMatch = voiceLabel.match(/^(\d+)\s*:/);
  if (prefixMatch) return Number(prefixMatch[1]);
  const parenMatch = voiceLabel.match(/\((\d+)\)\s*$/);
  if (parenMatch) return Number(parenMatch[1]);
  const num = Number(voiceLabel.trim());
  if (!Number.isNaN(num)) return num;
  throw new Error(`Could not extract numeric speaker ID from "${voiceLabel}"`);
}

function cleanTtsText(raw: string): string {
  return raw
    .replace(/^\[[^\]]+\]\s*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function encodeAudioToOpus(
  inputPath: string,
  outOpusPath: string,
  opts: { isRawPcm?: boolean; bassBoost?: boolean } = {}
) {
  const inputArgs = opts.isRawPcm
    ? ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", inputPath]
    : ["-i", inputPath];

  const filterArgs = opts.bassBoost ? ["-af", "bass=g=5:f=110:w=0.6"] : [];

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      ...inputArgs,
      ...filterArgs,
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
}

async function synthEdge(
  text: string,
  voiceName: string,
  outOpusPath: string,
  speedScale: number,
  bassBoost: boolean
): Promise<number> {
  const ratePct = Math.round((speedScale - 1) * 100);
  const rateStr = `${ratePct >= 0 ? "+" : ""}${ratePct}%`;
  const tmpMp3 = `${outOpusPath}.tmp.mp3`;

  const safeText = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  for (let attempt = 1; attempt <= 6; attempt++) {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      await Promise.race([
        new Promise<void>((resolve, reject) => {
          const { audioStream } = tts.toStream(safeText, { rate: rateStr });
          const out = fs.createWriteStream(tmpMp3);
          audioStream.pipe(out);
          out.on("finish", () => resolve());
          out.on("error", reject);
          audioStream.on("error", reject);
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Edge TTS timeout")), 25000)
        ),
      ]);
      if (fs.existsSync(tmpMp3) && fs.statSync(tmpMp3).size > 200) {
        encodeAudioToOpus(tmpMp3, outOpusPath, { bassBoost });
        fs.unlinkSync(tmpMp3);
        return fs.statSync(outOpusPath).size;
      }
    } catch {
      if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    } finally {
      try {
        tts.close();
      } catch {
        // ignore close errors
      }
    }
  }
  throw new Error(`Edge TTS failed for voice ${voiceName}`);
}

async function synthVoicevoxOrAivis(
  baseUrl: string,
  text: string,
  speakerId: number,
  outOpusPath: string,
  speedScale: number,
  pitchScale: number,
  bassBoost: boolean
): Promise<number> {
  const queryUrl = `${baseUrl}/audio_query?text=${encodeURIComponent(text)}&speaker=${speakerId}`;
  const queryRes = await fetch(queryUrl, { method: "POST" });
  if (!queryRes.ok) {
    throw new Error(`audio_query failed (${queryRes.status}) at ${baseUrl} for speaker ${speakerId}`);
  }
  const queryJson = (await queryRes.json()) as Record<string, unknown>;
  queryJson.speedScale = speedScale;
  if (pitchScale !== 0) {
    queryJson.pitchScale = pitchScale;
  }

  const synthRes = await fetch(`${baseUrl}/synthesis?speaker=${speakerId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(queryJson),
  });
  if (!synthRes.ok) {
    throw new Error(`synthesis failed (${synthRes.status}) at ${baseUrl} for speaker ${speakerId}`);
  }

  const wavBuf = Buffer.from(await synthRes.arrayBuffer());
  const tmpWav = `${outOpusPath}.tmp.wav`;
  fs.writeFileSync(tmpWav, wavBuf);
  try {
    encodeAudioToOpus(tmpWav, outOpusPath, { bassBoost });
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  return fs.statSync(outOpusPath).size;
}

async function synthGemini(
  text: string,
  voiceName: string,
  outOpusPath: string,
  direction?: MoodDirection,
  bassBoost = false
): Promise<number> {
  if (geminiApiKeys.length === 0) {
    throw new Error("No GEMINI_API_KEY* found in .env / .env.local");
  }

  const models = ["gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];
  const maxRounds = 4;
  let lastError: Error | null = null;

  const instruction = direction
    ? `Direction (${direction.contentType}, mood: ${direction.mood}): ${direction.speakingDirection}`
    : "Read the following Japanese textbook passage clearly and naturally at a steady learner-friendly pace:";

  for (let round = 0; round < maxRounds; round++) {
    let anyBucketAvailable = false;

    for (let m = 0; m < models.length; m++) {
      const model = models[m];
      for (let k = 0; k < geminiApiKeys.length; k++) {
        const key = geminiApiKeys[(keyIndex + k) % geminiApiKeys.length];
        try {
          const body = {
            contents: [
              {
                role: "user",
                parts: [{ text: `${instruction}\n\n${text}` }],
              },
            ],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          };

          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          );

          const data = (await res.json()) as {
            error?: { code?: number; status?: string; message?: string };
            candidates?: Array<{
              content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
            }>;
          };

          if (data.error || !res.ok) {
            const msg = data?.error?.message || `HTTP error ${res.status}`;
            if (
              res.status === 429 ||
              res.status >= 500 ||
              data?.error?.code === 429 ||
              data?.error?.status === "RESOURCE_EXHAUSTED" ||
              msg.includes("Quota exceeded") ||
              msg.includes("Resource has been exhausted")
            ) {
              continue;
            }
            throw new Error(msg);
          }

          anyBucketAvailable = true;
          const part = data.candidates?.[0]?.content?.parts?.[0];
          if (!part?.inlineData?.data) {
            throw new Error(`No audio data returned by Gemini model ${model}`);
          }

          const audioBuf = Buffer.from(part.inlineData.data, "base64");
          const mime = part.inlineData.mimeType || "";
          const isWav = mime.includes("wav");
          const tmpFile = `${outOpusPath}.tmp.${isWav ? "wav" : "pcm"}`;
          fs.writeFileSync(tmpFile, audioBuf);
          try {
            encodeAudioToOpus(tmpFile, outOpusPath, { isRawPcm: !isWav, bassBoost });
          } finally {
            if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
          }

          keyIndex = (keyIndex + k + 1) % geminiApiKeys.length;
          return fs.statSync(outOpusPath).size;
        } catch (err: unknown) {
          lastError = err instanceof Error ? err : new Error(String(err));
        }
      }
    }

    if (!anyBucketAvailable) {
      console.log(`[Gemini] Rate-limited across buckets, waiting 10s (round ${round + 1}/${maxRounds})...`);
      await new Promise((r) => setTimeout(r, 10000));
    }
  }

  throw lastError || new Error("Gemini TTS failed across all keys and models");
}

async function main() {
  const args = process.argv.slice(2);
  const castPath = args.find((a) => !a.startsWith("--")) || "scripts/lib/genki-1-reading-cast.json";
  const force = args.includes("--force");
  const engineFilter = args
    .find((a) => a.startsWith("--engine="))
    ?.split("=")[1]
    ?.split(",") as VoiceEngine[] | undefined;
  const lessonFilter = args
    .find((a) => a.startsWith("--lesson="))
    ?.split("=")[1]
    ?.split(",")
    .map((n) => Number.parseInt(n.trim(), 10))
    .filter((n) => !Number.isNaN(n));

  const cast = JSON.parse(fs.readFileSync(castPath, "utf8")) as Record<string, CastEntry>;
  const moods: Record<string, MoodDirection> = fs.existsSync(MOOD_PATH)
    ? (JSON.parse(fs.readFileSync(MOOD_PATH, "utf8")) as Record<string, MoodDirection>)
    : {};

  console.log(
    `Loaded ${geminiApiKeys.length} Gemini API keys.${engineFilter ? ` Filtering engines: ${engineFilter.join(",")}` : ""}${lessonFilter?.length ? ` Filtering lessons: ${lessonFilter.join(",")}` : ""}`
  );

  const byBook = new Map<string, CastEntry[]>();
  for (const entry of Object.values(cast)) {
    if (engineFilter && !engineFilter.includes(entry.allowedEngines[0])) continue;
    if (lessonFilter?.length && !lessonFilter.includes(entry.lessonNumber)) continue;
    const list = byBook.get(entry.bookId) ?? [];
    list.push(entry);
    byBook.set(entry.bookId, list);
  }

  for (const [bookId, entries] of byBook.entries()) {
    const bookJsonPath = path.join("public/data/v1/books", `${bookId}.json`);
    const bookData = JSON.parse(fs.readFileSync(bookJsonPath, "utf8")) as BookJson;
    const outDir = path.join("public/audio/books/reading", bookId);
    fs.mkdirSync(outDir, { recursive: true });

    let generated = 0;
    let skipped = 0;

    for (const entry of entries.sort((a, b) => a.lessonNumber - b.lessonNumber)) {
      const lesson = bookData.lessons.find((l) => l.lessonNumber === entry.lessonNumber);
      if (!lesson?.reading) {
        console.warn(`[WARN] No reading section for ${bookId} L${entry.lessonNumber}`);
        continue;
      }

      const engine = entry.allowedEngines[0];
      const voice = entry.selectedVoices[engine];
      if (!engine || !voice) {
        throw new Error(`Missing engine/voice for ${bookId}:l${entry.lessonNumber}`);
      }

      const moodDir = moods[`${bookId}:l${entry.lessonNumber}`];
      const noteLower = (entry.note || "").toLowerCase();
      const bassBoost = noteLower.includes("bass");
      const speedBoost = noteLower.includes("speed up") || noteLower.includes("slow");
      const speedScale = speedBoost
        ? Math.max(1.08, moodDir?.speedScale ?? 1.08)
        : (moodDir?.speedScale ?? 0.96);
      const pitchScale = speedBoost ? 0.03 : (moodDir?.pitchScale ?? 0);

      console.log(
        `\n=== ${bookId} L${entry.lessonNumber}: ${entry.title} [${engine}: ${voice}] (speed=${speedScale}, pitch=${pitchScale}${bassBoost ? ", +bass" : ""}) ===`
      );
      if (moodDir) {
        console.log(`  Direction (${moodDir.contentType}): ${moodDir.mood} — ${moodDir.speakingDirection}`);
      }

      for (let i = 0; i < lesson.reading.paragraphs.length; i++) {
        const para = lesson.reading.paragraphs[i];
        const fileName = `l${entry.lessonNumber}-p${i}.opus`;
        const outOpusPath = path.join(outDir, fileName);
        const publicSrc = `/audio/books/reading/${bookId}/${fileName}`;
        const text = cleanTtsText(para.ja);

        if (!force && fs.existsSync(outOpusPath) && fs.statSync(outOpusPath).size > 300) {
          para.audioSrc = publicSrc;
          skipped++;
          console.log(`  [SKIP] ${fileName} (exists)`);
          continue;
        }

        let size = 0;
        if (engine === "gemini") {
          size = await synthGemini(text, voice, outOpusPath, moodDir, bassBoost);
        } else if (engine === "edge") {
          size = await synthEdge(text, voice, outOpusPath, speedScale, bassBoost);
        } else if (engine === "voicevox") {
          const spkId = extractNumericSpeakerId(voice);
          size = await synthVoicevoxOrAivis(
            VOICEVOX_URL,
            text,
            spkId,
            outOpusPath,
            speedScale,
            pitchScale,
            bassBoost
          );
        } else if (engine === "aivis") {
          const spkId = extractNumericSpeakerId(voice);
          size = await synthVoicevoxOrAivis(
            AIVIS_URL,
            text,
            spkId,
            outOpusPath,
            speedScale,
            pitchScale,
            bassBoost
          );
        }

        para.audioSrc = publicSrc;
        generated++;
        console.log(`  [OK] ${fileName} (${(size / 1024).toFixed(1)} KB)`);
      }
    }

    fs.writeFileSync(bookJsonPath, JSON.stringify(bookData, null, 2) + "\n", "utf8");
    console.log(`\nUpdated ${bookJsonPath} (generated: ${generated}, skipped: ${skipped}).`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
