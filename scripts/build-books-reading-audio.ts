import * as fs from "node:fs";
import * as path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

type VoiceEngine = "gemini" | "voicevox" | "aivis" | "edge";

interface ParagraphOverride {
  engine: VoiceEngine;
  voice: string;
}

interface CastEntry {
  bookId: string;
  lessonNumber: number;
  title: string;
  allowedEngines: VoiceEngine[];
  selectedVoices: Partial<Record<VoiceEngine, string>>;
  speakerVoices?: Record<string, string>;
  paragraphOverrides?: Record<string, ParagraphOverride>;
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

function cleanTtsText(raw: string, stripSpeakerPrefix = false): string {
  let out = raw
    .replace(/^\[[^\]]+\]\s*/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (stripSpeakerPrefix) {
    out = out
      .replace(/^〈[^〉]+〉\s*/, "")
      .replace(/^《[^》]+》\s*/, "")
      .replace(/^[^：:\s「『（(]{1,20}[：:]\s*/, "")
      .trim();
  }
  return out;
}

function splitIntoSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[。！？!?][」』）】)]*)\s*/)
    .map((s) => s.trim())
    .filter((s) => /[\u3040-\u30ff\u4e00-\u9fafA-Za-z0-9]/.test(s));
  return parts.length > 0 ? parts : [text];
}

function buildAudioPostFilter(opts: { bassBoost?: boolean; denoise?: boolean }): string {
  const filters: string[] = [];
  if (opts.denoise) {
    filters.push("highpass=f=85", "lowpass=f=9500", "afftdn=nf=-25");
  }
  if (opts.bassBoost) {
    filters.push("bass=g=5:f=110:w=0.6");
  }
  return filters.join(",");
}

function stitchAudioPartsWithSilence(
  partPaths: string[],
  outOpusPath: string,
  opts: { bassBoost?: boolean; denoise?: boolean; silenceSec?: number } = {}
) {
  if (partPaths.length === 1) {
    encodeAudioToOpus(partPaths[0], outOpusPath, {
      bassBoost: opts.bassBoost,
      denoise: opts.denoise,
    });
    return;
  }

  const silenceSec = opts.silenceSec ?? 0.5;
  const inputArgs: string[] = [];
  for (const p of partPaths) {
    inputArgs.push("-i", p);
  }
  inputArgs.push("-f", "lavfi", "-t", String(silenceSec), "-i", "anullsrc=r=24000:cl=mono");

  const silenceIdx = partPaths.length;
  const concatInputs: string[] = [];
  for (let i = 0; i < partPaths.length; i++) {
    concatInputs.push(`[${i}:a]`);
    if (i < partPaths.length - 1) {
      concatInputs.push(`[${silenceIdx}:a]`);
    }
  }
  const totalSegments = partPaths.length * 2 - 1;
  const postFilter = buildAudioPostFilter(opts);
  const filterGraph = `${concatInputs.join("")}concat=n=${totalSegments}:v=0:a=1${
    postFilter ? `,${postFilter}` : ""
  }[out]`;

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      ...inputArgs,
      "-filter_complex",
      filterGraph,
      "-map",
      "[out]",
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

function encodeAudioToOpus(
  inputPath: string,
  outOpusPath: string,
  opts: { isRawPcm?: boolean; bassBoost?: boolean; denoise?: boolean } = {}
) {
  const inputArgs = opts.isRawPcm
    ? ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", inputPath]
    : ["-i", inputPath];

  const postFilter = buildAudioPostFilter(opts);
  const filterArgs = postFilter ? ["-af", postFilter] : [];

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

async function synthEdgeSegment(
  sentence: string,
  voiceName: string,
  tmpMp3: string,
  rateStr: string
): Promise<void> {
  const safeText = sentence.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
        return;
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

async function synthEdge(
  text: string,
  voiceName: string,
  outOpusPath: string,
  speedScale: number,
  bassBoost: boolean,
  denoise = false
): Promise<number> {
  const ratePct = Math.round((speedScale - 1) * 100);
  const rateStr = `${ratePct >= 0 ? "+" : ""}${ratePct}%`;
  const sentences = splitIntoSentences(text);
  const tmpParts: string[] = [];

  try {
    for (let i = 0; i < sentences.length; i++) {
      const tmpMp3 = `${outOpusPath}.part${i}.mp3`;
      await synthEdgeSegment(sentences[i], voiceName, tmpMp3, rateStr);
      tmpParts.push(tmpMp3);
      if (i + 1 < sentences.length) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }
    stitchAudioPartsWithSilence(tmpParts, outOpusPath, { bassBoost, denoise, silenceSec: 0.5 });
    return fs.statSync(outOpusPath).size;
  } finally {
    for (const p of tmpParts) {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  }
}

function splitSpeakerTurns(
  text: string,
  defaultSpeakerId: number,
  speakerVoices?: Record<string, string>
): Array<{ speakerId: number; text: string }> {
  if (!speakerVoices || Object.keys(speakerVoices).length === 0) {
    return [{ speakerId: defaultSpeakerId, text }];
  }

  const names = Object.keys(speakerVoices).sort((a, b) => b.length - a.length);
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(?:^|\\s)(${escaped.join("|")})[：:]\\s*`, "g");

  const matches: Array<{ name: string; labelStart: number; bodyStart: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    matches.push({
      name: m[1],
      labelStart: m.index,
      bodyStart: m.index + m[0].length,
    });
  }

  if (matches.length === 0) {
    return [{ speakerId: defaultSpeakerId, text }];
  }

  const turns: Array<{ speakerId: number; text: string }> = [];
  if (matches[0].labelStart > 0) {
    const prefix = text.slice(0, matches[0].labelStart).trim();
    if (prefix) turns.push({ speakerId: defaultSpeakerId, text: prefix });
  }

  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const nextStart = i + 1 < matches.length ? matches[i + 1].labelStart : text.length;
    const rawBody = text.slice(cur.bodyStart, nextStart).trim();
    if (!rawBody) continue;
    const voiceLabel = speakerVoices[cur.name];
    const spkId = voiceLabel ? extractNumericSpeakerId(voiceLabel) : defaultSpeakerId;
    // Keep intro credits ("司会：湯沢雅彦／...") intact, strip speaker prefix on dialogue turns
    const cleanBody = cur.name === "司会" ? `${cur.name}：${rawBody}` : rawBody;
    turns.push({ speakerId: spkId, text: cleanBody });
  }

  return turns.length > 0 ? turns : [{ speakerId: defaultSpeakerId, text }];
}

async function synthVoicevoxOrAivis(
  baseUrl: string,
  text: string,
  speakerId: number,
  outOpusPath: string,
  speedScale: number,
  pitchScale: number,
  bassBoost: boolean,
  speakerVoices?: Record<string, string>,
  denoise = false
): Promise<number> {
  const turns = splitSpeakerTurns(text, speakerId, speakerVoices);
  const tmpWavs: string[] = [];

  try {
    let segIdx = 0;
    for (const turn of turns) {
      const sentences = splitIntoSentences(turn.text);
      for (const sentence of sentences) {
        const queryUrl = `${baseUrl}/audio_query?text=${encodeURIComponent(sentence)}&speaker=${turn.speakerId}`;
        const queryRes = await fetch(queryUrl, { method: "POST" });
        if (!queryRes.ok) {
          throw new Error(
            `audio_query failed (${queryRes.status}) at ${baseUrl} for speaker ${turn.speakerId}`
          );
        }
        const queryJson = (await queryRes.json()) as Record<string, unknown>;
        queryJson.speedScale = speedScale;
        if (pitchScale !== 0) {
          queryJson.pitchScale = pitchScale;
        }

        const synthRes = await fetch(`${baseUrl}/synthesis?speaker=${turn.speakerId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(queryJson),
        });
        if (!synthRes.ok) {
          throw new Error(
            `synthesis failed (${synthRes.status}) at ${baseUrl} for speaker ${turn.speakerId}`
          );
        }

        const wavBuf = Buffer.from(await synthRes.arrayBuffer());
        const tmpWav = `${outOpusPath}.part${segIdx++}.wav`;
        fs.writeFileSync(tmpWav, wavBuf);
        tmpWavs.push(tmpWav);
      }
    }

    stitchAudioPartsWithSilence(tmpWavs, outOpusPath, { bassBoost, denoise, silenceSec: 0.5 });
    return fs.statSync(outOpusPath).size;
  } finally {
    for (const w of tmpWavs) {
      if (fs.existsSync(w)) fs.unlinkSync(w);
    }
  }
}

function resolveGeminiSpeakerTurn(
  text: string,
  defaultVoice: string,
  speakerVoices?: Record<string, string>
): { voiceName: string; text: string } {
  if (!speakerVoices || Object.keys(speakerVoices).length === 0) {
    return { voiceName: defaultVoice, text };
  }
  const names = Object.keys(speakerVoices).sort((a, b) => b.length - a.length);
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const m = text.match(new RegExp(`^(${escaped.join("|")})[：:]\\s*([\\s\\S]+)$`));
  if (!m) {
    return { voiceName: defaultVoice, text };
  }
  const speakerName = m[1];
  const body = m[2].trim();
  const voiceName = speakerVoices[speakerName] || defaultVoice;
  const cleanText = speakerName === "司会" ? text : body;
  return { voiceName, text: cleanText };
}

async function synthGemini(
  rawText: string,
  defaultVoiceName: string,
  outOpusPath: string,
  direction?: MoodDirection,
  bassBoost = false,
  speakerVoices?: Record<string, string>,
  denoise = false
): Promise<number> {
  const { voiceName, text } = resolveGeminiSpeakerTurn(rawText, defaultVoiceName, speakerVoices);
  if (geminiApiKeys.length === 0) {
    throw new Error("No GEMINI_API_KEY* found in .env / .env.local");
  }

  const models = ["gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];
  const maxRounds = 4;
  let lastError: Error | null = null;

  const pauseGuidance =
    "Pause naturally for about 0.5 seconds after every sentence-ending punctuation (。！？) so the learner has clear breathing room between sentences.";
  const instruction = direction
    ? `Direction (${direction.contentType}, mood: ${direction.mood}): ${direction.speakingDirection} ${pauseGuidance}`
    : `Read the following Japanese textbook passage clearly and naturally at a steady learner-friendly pace. ${pauseGuidance}`;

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
            encodeAudioToOpus(tmpFile, outOpusPath, { isRawPcm: !isWav, bassBoost, denoise });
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
    const entryEngines = new Set<VoiceEngine>([
      entry.allowedEngines[0],
      ...Object.values(entry.paragraphOverrides ?? {}).map((o) => o.engine),
    ]);
    if (engineFilter && !engineFilter.some((ef) => entryEngines.has(ef))) continue;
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

      const defaultEngine = entry.allowedEngines[0];
      const defaultVoice = entry.selectedVoices[defaultEngine];
      if (!defaultEngine || !defaultVoice) {
        throw new Error(`Missing engine/voice for ${bookId}:l${entry.lessonNumber}`);
      }

      const moodDir = moods[`${bookId}:l${entry.lessonNumber}`];
      const noteLower = (entry.note || "").toLowerCase();
      const bassBoost = noteLower.includes("bass");
      const denoise = noteLower.includes("background noise") || noteLower.includes("denoise");
      const speedBoost = noteLower.includes("speed up") || noteLower.includes("slow");
      const speedScale = speedBoost
        ? Math.max(1.08, moodDir?.speedScale ?? 1.08)
        : (moodDir?.speedScale ?? 0.96);
      const pitchScale = speedBoost ? 0.03 : (moodDir?.pitchScale ?? 0);

      console.log(
        `\n=== ${bookId} L${entry.lessonNumber}: ${entry.title} [${defaultEngine}: ${defaultVoice}] (speed=${speedScale}, pitch=${pitchScale}${bassBoost ? ", +bass" : ""}${denoise ? ", +denoise" : ""}) ===`
      );
      if (moodDir) {
        console.log(`  Direction (${moodDir.contentType}): ${moodDir.mood} — ${moodDir.speakingDirection}`);
      }

      for (let i = 0; i < lesson.reading.paragraphs.length; i++) {
        const para = lesson.reading.paragraphs[i];
        const override = entry.paragraphOverrides?.[String(i)];
        const engine = override?.engine ?? defaultEngine;
        const voice = override?.voice ?? defaultVoice;

        if (engineFilter && !engineFilter.includes(engine)) {
          continue;
        }

        const fileName = `l${entry.lessonNumber}-p${i}.opus`;
        const outOpusPath = path.join(outDir, fileName);
        const publicSrc = `/audio/books/reading/${bookId}/${fileName}`;
        const text = cleanTtsText(para.ja, Boolean(override));

        if (!force && fs.existsSync(outOpusPath) && fs.statSync(outOpusPath).size > 300) {
          para.audioSrc = publicSrc;
          skipped++;
          console.log(`  [SKIP] ${fileName} (${engine}: ${voice}) (exists)`);
          continue;
        }

        let size = 0;
        if (engine === "gemini") {
          size = await synthGemini(
            text,
            voice,
            outOpusPath,
            moodDir,
            bassBoost,
            override ? undefined : entry.speakerVoices,
            denoise
          );
        } else if (engine === "edge") {
          size = await synthEdge(text, voice, outOpusPath, speedScale, bassBoost, denoise);
        } else if (engine === "voicevox") {
          const spkId = extractNumericSpeakerId(voice);
          size = await synthVoicevoxOrAivis(
            VOICEVOX_URL,
            text,
            spkId,
            outOpusPath,
            speedScale,
            pitchScale,
            bassBoost,
            override ? undefined : entry.speakerVoices,
            denoise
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
            bassBoost,
            override ? undefined : entry.speakerVoices,
            denoise
          );
        }

        para.audioSrc = publicSrc;
        generated++;
        console.log(`  [OK] ${fileName} [${engine}: ${voice}] (${(size / 1024).toFixed(1)} KB)`);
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
