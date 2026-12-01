import fs from "node:fs";
import path from "node:path";
import { DeepLClient } from "./lib/deepl-client";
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

const SCRIPTS_PATH = path.resolve(process.cwd(), "scripts/lib/dialogue-narrator-scripts.json");
const OUT_TRANSLATIONS_PATH = path.resolve(
  process.cwd(),
  "scripts/lib/dialogue-narrator-translations.json"
);

async function main() {
  if (!fs.existsSync(SCRIPTS_PATH)) {
    throw new Error(`Missing narrator scripts file: ${SCRIPTS_PATH}`);
  }

  const scripts = JSON.parse(fs.readFileSync(SCRIPTS_PATH, "utf8")) as Record<string, string>;
  const existingEn: Record<string, string> = fs.existsSync(OUT_TRANSLATIONS_PATH)
    ? (JSON.parse(fs.readFileSync(OUT_TRANSLATIONS_PATH, "utf8")) as Record<string, string>)
    : {};

  const uniqueJa = Array.from(
    new Set(
      Object.entries(scripts)
        .filter(([key]) => !existingEn[key])
        .map(([, ja]) => ja.trim())
        .filter(Boolean)
    )
  );

  console.log(
    `Total narrator scripts: ${Object.keys(scripts).length} | Need translation: ${uniqueJa.length}`
  );

  if (uniqueJa.length > 0) {
    const client = new DeepLClient();
    const { results, stats } = await client.translateBatch(uniqueJa, {
      mode: "sentence",
    });
    console.log(
      `DeepL narrator translation: cacheHits=${stats.cachedHits}, fresh=${stats.translatedTexts} (${stats.translatedChars} chars)`
    );

    for (const [key, ja] of Object.entries(scripts)) {
      const tr = results.get(ja.trim()) || existingEn[key];
      if (tr) existingEn[key] = tr.trim();
    }
    await client.saveCache();
    fs.writeFileSync(
      OUT_TRANSLATIONS_PATH,
      JSON.stringify(existingEn, null, 2) + "\n",
      "utf8"
    );
  }

  for (const bookId of BOOK_IDS) {
    const jsonPath = path.resolve(process.cwd(), "public/data/v1/books", `${bookId}.json`);
    if (!fs.existsSync(jsonPath)) continue;
    const book = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as BookDetail;
    let updated = 0;

    for (const lesson of book.lessons || []) {
      for (const scene of lesson.dialogues || []) {
        const key = `${bookId}:${scene.id}`;
        const en = existingEn[key];
        if (en && scene.introEn !== en) {
          scene.introEn = en;
          updated++;
        }
      }
    }

    if (updated > 0) {
      fs.writeFileSync(jsonPath, JSON.stringify(book, null, 2), "utf8");
    }
    console.log(`[${bookId}] updated introEn on ${updated} scenes`);
  }

  console.log(`Saved -> ${OUT_TRANSLATIONS_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
