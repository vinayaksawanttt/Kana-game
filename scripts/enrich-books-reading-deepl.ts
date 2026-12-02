import fs from "node:fs";
import path from "node:path";
import { DeepLClient } from "./lib/deepl-client";
import type { BookDetail } from "../src/data/books";

const BOOKS_DIR = path.resolve(process.cwd(), "public/data/v1/books");
const TARGET_BOOKS = [
  "genki-1",
  "genki-2",
  "mnn-1",
  "mnn-2",
  "mnn-3",
  "mnn-4",
  "quartet-1",
  "quartet-2",
];

async function main() {
  console.log("=".repeat(65));
  console.log("  Textbook Companion Reading DeepL Translation Enrichment");
  console.log("=".repeat(65));

  const client = new DeepLClient();
  const initialUsage = await client.getUsage();
  const remaining = initialUsage.character_limit - initialUsage.character_count;
  console.log(
    `[DeepL Quota Initial] Used: ${initialUsage.character_count.toLocaleString()} / Limit: ${initialUsage.character_limit.toLocaleString()} (${remaining.toLocaleString()} remaining)`
  );

  const bookData: Record<string, BookDetail> = {};
  const textsToTranslate = new Set<string>();

  for (const bookId of TARGET_BOOKS) {
    const filePath = path.join(BOOKS_DIR, `${bookId}.json`);
    if (!fs.existsSync(filePath)) {
      console.warn(`[WARN] File not found: ${filePath}`);
      continue;
    }
    const data = JSON.parse(fs.readFileSync(filePath, "utf8")) as BookDetail;
    bookData[bookId] = data;

    let paraCount = 0;
    for (const lesson of data.lessons) {
      for (const para of lesson.reading?.paragraphs || []) {
        const ja = (para.ja || "").trim();
        if (ja) {
          textsToTranslate.add(ja);
          paraCount++;
        }
      }
    }
    if (paraCount > 0) {
      console.log(`[Loaded] ${data.title} (${bookId}): ${paraCount} reading paragraphs`);
    }
  }

  const uniqueList = Array.from(textsToTranslate);
  const totalChars = uniqueList.reduce((sum, t) => sum + [...t].length, 0);
  console.log(
    `\nTotal unique reading paragraphs: ${uniqueList.length.toLocaleString()} (${totalChars.toLocaleString()} chars)`
  );

  if (uniqueList.length === 0) {
    console.log("No reading paragraphs found.");
    return;
  }

  console.log("\n[*] Translating via DeepL API (story-sentence mode)...");
  const { results, stats } = await client.translateBatch(uniqueList, {
    mode: "story-sentence",
  });

  console.log(`\n[Translation Stats]`);
  console.log(`  - Cache Hits:      ${stats.cachedHits.toLocaleString()}`);
  console.log(
    `  - Fresh DeepL API: ${stats.translatedTexts.toLocaleString()} paragraphs (${stats.translatedChars.toLocaleString()} chars consumed)`
  );

  for (const bookId of TARGET_BOOKS) {
    const data = bookData[bookId];
    if (!data) continue;

    let updatedCount = 0;
    for (const lesson of data.lessons) {
      for (const para of lesson.reading?.paragraphs || []) {
        const ja = (para.ja || "").trim();
        if (!ja) continue;
        const translated = results.get(ja);
        if (translated && translated.trim() !== (para.en || "").trim()) {
          para.en = translated.trim();
          updatedCount++;
        }
      }
    }

    if (updatedCount > 0) {
      const outPath = path.join(BOOKS_DIR, `${bookId}.json`);
      fs.writeFileSync(outPath, JSON.stringify(data, null, 2) + "\n", "utf8");
      console.log(`[Updated] ${bookId}.json -> ${updatedCount} reading paragraphs enriched.`);
    } else {
      console.log(`[Unchanged] ${bookId}.json`);
    }
  }

  await client.saveCache();
  console.log("[OK] Persistent translation cache updated in data-raw/deepl-cache.json");

  const finalUsage = await client.getUsage();
  const consumed = finalUsage.character_count - initialUsage.character_count;
  console.log("\n" + "=".repeat(65));
  console.log(`Enrichment Complete!`);
  console.log(`Characters consumed this run: ${consumed.toLocaleString()} chars`);
  console.log(
    `Remaining DeepL limit:       ${(finalUsage.character_limit - finalUsage.character_count).toLocaleString()} chars`
  );
  console.log("=".repeat(65));
}

main().catch((err) => {
  console.error("[FATAL ERROR]", err);
  process.exit(1);
});
