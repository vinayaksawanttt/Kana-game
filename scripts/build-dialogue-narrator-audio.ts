import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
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

const VOICE_ID = "ja-JP-KeitaNeural";
const BELL_SFX_PATH = path.resolve(process.cwd(), "public/audio/sfx/first_chime.opus");
const SCRIPTS_PATH = path.resolve(process.cwd(), "scripts/lib/dialogue-narrator-scripts.json");

async function synthEdgeToMp3(text: string, outMp3: string): Promise<boolean> {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(VOICE_ID, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      await new Promise<void>((resolve, reject) => {
        const { audioStream } = tts.toStream(text, { rate: "-2%" });
        const out = fs.createWriteStream(outMp3);
        audioStream.pipe(out);
        out.on("finish", () => resolve());
        out.on("error", reject);
        audioStream.on("error", reject);
      });
      if (fs.existsSync(outMp3) && fs.statSync(outMp3).size > 200) {
        return true;
      }
    } catch {
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  return false;
}

function concatSpeechWithBell(speechMp3: string, outOpus: string): boolean {
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        speechMp3,
        "-i",
        BELL_SFX_PATH,
        "-filter_complex",
        "[0:a]aformat=sample_rates=48000:channel_layouts=mono[a0];aevalsrc=0:d=0.35:s=48000[sil];[1:a]aformat=sample_rates=48000:channel_layouts=mono[a1];[a0][sil][a1]concat=n=3:v=0:a=1[out]",
        "-map",
        "[out]",
        "-c:a",
        "libopus",
        "-b:a",
        "32k",
        outOpus,
      ],
      { stdio: "ignore" }
    );
    return fs.existsSync(outOpus) && fs.statSync(outOpus).size > 400;
  } catch {
    return false;
  }
}

interface Job {
  bookId: string;
  sceneId: string;
  scriptJa: string;
  outOpus: string;
  relUrl: string;
}

async function main() {
  if (!fs.existsSync(BELL_SFX_PATH)) {
    throw new Error(`Missing bell SFX file: ${BELL_SFX_PATH}`);
  }
  if (!fs.existsSync(SCRIPTS_PATH)) {
    throw new Error(`Missing narrator scripts file: ${SCRIPTS_PATH}`);
  }

  const scripts = JSON.parse(fs.readFileSync(SCRIPTS_PATH, "utf8")) as Record<string, string>;
  const jobs: Job[] = [];

  for (const bookId of BOOK_IDS) {
    const jsonPath = path.resolve(process.cwd(), "public/data/v1/books", `${bookId}.json`);
    if (!fs.existsSync(jsonPath)) continue;
    const book = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as BookDetail;
    const outDir = path.resolve(process.cwd(), "public/audio/books/dialogues", bookId);
    fs.mkdirSync(outDir, { recursive: true });

    let dirty = false;
    for (const lesson of book.lessons || []) {
      for (const scene of lesson.dialogues || []) {
        const key = `${bookId}:${scene.id}`;
        const scriptJa = (scripts[key] || "").trim();
        if (!scriptJa) continue;
        const relUrl = `/audio/books/dialogues/${bookId}/${scene.id}-intro.opus`;
        const outOpus = path.join(outDir, `${scene.id}-intro.opus`);
        jobs.push({ bookId, sceneId: scene.id, scriptJa, outOpus, relUrl });

        if (scene.introJa !== scriptJa || scene.introAudioSrc !== relUrl) {
          scene.introJa = scriptJa;
          scene.introAudioSrc = relUrl;
          dirty = true;
        }
      }
    }

    if (dirty) {
      fs.writeFileSync(jsonPath, JSON.stringify(book, null, 2), "utf8");
    }
  }

  const pending = jobs.filter((j) => !fs.existsSync(j.outOpus) || fs.statSync(j.outOpus).size <= 400);
  console.log(`Total intro jobs: ${jobs.length} | Pending synthesis: ${pending.length}`);

  const CONCURRENCY = 6;
  let nextIdx = 0;
  let okCount = 0;
  let failCount = 0;

  async function worker() {
    while (nextIdx < pending.length) {
      const idx = nextIdx++;
      const job = pending[idx];
      const tmpMp3 = `${job.outOpus}.tmp.mp3`;
      const speechOk = await synthEdgeToMp3(job.scriptJa, tmpMp3);
      const concatOk = speechOk ? concatSpeechWithBell(tmpMp3, job.outOpus) : false;
      fs.rmSync(tmpMp3, { force: true });
      if (concatOk) {
        okCount++;
      } else {
        failCount++;
        console.warn(`[FAIL] ${job.bookId}:${job.sceneId}`);
      }
      if ((okCount + failCount) % 25 === 0 || okCount + failCount === pending.length) {
        console.log(`Progress: ${okCount + failCount}/${pending.length} (ok=${okCount}, fail=${failCount})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  console.log(`Done synthesizing narrator intro clips: ok=${okCount}, fail=${failCount}`);
  process.exit(failCount > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
