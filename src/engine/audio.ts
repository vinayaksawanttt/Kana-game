import { kanaCharacters } from "@/data/kana";
import {
  STATIC_READING_AUDIO,
  STATIC_VOCAB_AUDIO,
  STATIC_GRAMMAR_AUDIO_MAP,
  STATIC_LISTENING_SENTENCE_AUDIO_MAP,
} from "@/data/audio-manifest.generated";
import { STATIC_BOOK_DIALOGUE_AUDIO_MAP } from "@/data/book-dialogues-audio.generated";
import { STATIC_BOOK_VOCAB_AUDIO_MAP } from "@/data/book-vocab-audio.generated";
import { STATIC_BOOK_GRAMMAR_PRACTICE_AUDIO_MAP } from "@/data/book-grammar-practice-audio.generated";

export interface KanaAudioPayload {
  slug: string;
  src: string;
  ttsText: string;
  lang: "ja-JP";
}

/**
 * Extended Katakana set used for foreign loanwords.
 * These combinations have no standard hiragana equivalent or are best
 * pronounced by Japanese speech synthesizers in their native Katakana form.
 */
export const EXTENDED_KATAKANA_CHARS = new Set([
  "ファ", "フィ", "フェ", "フォ",
  "ティ", "トゥ", "ディ", "ドゥ", "デュ",
  "ウィ", "ウェ", "ウォ",
  "シェ", "ジェ", "チェ",
  "ヴァ", "ヴィ", "ヴ", "ヴェ", "ヴォ",
  "ツァ", "ツィ", "ツェ", "ツォ",
  "イェ",
  "クァ", "クィ", "クェ", "クォ",
]);

/**
 * Convert standard Katakana characters to Hiragana.
 * Preserves characters outside the Katakana range.
 */
export function katakanaToHiragana(text: string): string {
  return text.replace(/[\u30A1-\u30F6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

/**
 * Checks if a kana string is part of the extended loanword katakana set.
 */
export function isExtendedKatakana(char: string): boolean {
  return EXTENDED_KATAKANA_CHARS.has(char);
}

/**
 * Normalizes kana to the optimal utterance string for Japanese TTS engines.
 * Converts standard Katakana to Hiragana to prevent TTS from spelling individual letters,
 * while keeping extended loanword Katakana intact.
 */
export function toTtsText(char: string): string {
  if (isExtendedKatakana(char)) {
    return char;
  }
  const hira = katakanaToHiragana(char);
  // Single 'い' requires terminal punctuation to prevent neural TTS glottal artifact / abrupt pitch inflection
  if (hira === "い") {
    return "い。";
  }
  return hira;
}

// Map each unique kana character to its canonical sound slug
const CHAR_TO_SLUG_MAP = new Map<string, string>();

for (const k of kanaCharacters) {
  if (k.char === "ウォ") {
    CHAR_TO_SLUG_MAP.set(k.char, "who");
  } else {
    CHAR_TO_SLUG_MAP.set(k.char, k.romaji[0].toLowerCase());
  }
}

/**
 * Returns canonical audio filename slug for any Kana character.
 * Maps Hiragana and Katakana equivalents to the exact same audio asset slug.
 *
 * e.g.
 * "あ" -> "a", "ア" -> "a"
 * "しゃ" -> "sha", "シャ" -> "sha"
 * "じ" -> "ji", "ジ" -> "ji", "ぢ" -> "ji", "ヂ" -> "ji"
 * "ず" -> "zu", "づ" -> "zu"
 * "ファ" -> "fa", "ティ" -> "ti", "ヴ" -> "vu", "シェ" -> "she"
 */
export function toKanaAudioKey(charOrKana: string, primaryRomaji?: string): string {
  const trimmed = charOrKana.trim();
  const known = CHAR_TO_SLUG_MAP.get(trimmed);
  if (known) {
    return known;
  }

  // Check if converting Katakana -> Hiragana matches
  const asHira = katakanaToHiragana(trimmed);
  const knownHira = CHAR_TO_SLUG_MAP.get(asHira);
  if (knownHira) {
    return knownHira;
  }

  // Fallback to normalized primary romaji if supplied
  if (primaryRomaji) {
    return primaryRomaji.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  }

  return trimmed.toLowerCase().replace(/[^a-z0-9_-]/g, "");
}

/**
 * Resolves full audio payload for a kana character, including static file path,
 * TTS fallback text, and language code.
 */
export function resolveKanaAudio(item: { char: string; romaji?: string[] }): KanaAudioPayload {
  const slug = toKanaAudioKey(item.char, item.romaji?.[0]);
  return {
    slug,
    src: `/audio/kana/${slug}.opus`,
    ttsText: toTtsText(item.char),
    lang: "ja-JP",
  };
}

export interface UniqueAudioSound {
  slug: string;
  ttsText: string;
  sampleChar: string;
}

/**
 * Returns all unique audio sound entries required to synthesize complete Kana audio clips.
 */
export function getUniqueKanaSounds(): UniqueAudioSound[] {
  const seen = new Map<string, UniqueAudioSound>();

  for (const k of kanaCharacters) {
    const slug = toKanaAudioKey(k.char, k.romaji[0]);
    if (!seen.has(slug)) {
      seen.set(slug, {
        slug,
        ttsText: toTtsText(k.char),
        sampleChar: k.char,
      });
    }
  }

  return Array.from(seen.values());
}

export interface KanjiReadingAudioPayload {
  slug: string;
  src: string;
  ttsText: string;
  lang: "ja-JP";
  isKanaReuse: boolean;
}

/**
 * Normalizes raw KANJIDIC okurigana reading strings.
 * Strips okurigana dots (.), affix hyphens (-), and normalizes Katakana On'yomi
 * into clean Hiragana phonetic strings.
 *
 * e.g.
 * "まか.せる" -> "まかせる"
 * "-はじ.める" -> "はじめる"
 * "お-" -> "お"
 * "また.の-" -> "またの"
 * "ギョウ" -> "ぎょう"
 * "レッキ" -> "れっき"
 */
export function normalizeKanjiReading(rawReading: string): string {
  if (!rawReading) return "";
  const trimmed = rawReading.trim();
  const stripped = trimmed.replace(/[.\-]/g, "").replace(/^ー+|ー+$/g, "");
  return katakanaToHiragana(stripped);
}

/**
 * Resolves full audio payload for a Kanji reading.
 * If the reading is a single kana mora already in /audio/kana/${slug}.opus,
 * it reuses that asset directly.
 * Otherwise, it maps to /audio/readings/${encodeURIComponent(hira)}.opus.
 */
export function resolveKanjiReadingAudio(rawReading: string): KanjiReadingAudioPayload {
  const hira = normalizeKanjiReading(rawReading);
  const kanaSlug = CHAR_TO_SLUG_MAP.get(hira);

  if (kanaSlug) {
    return {
      slug: kanaSlug,
      src: `/audio/kana/${kanaSlug}.opus`,
      ttsText: hira,
      lang: "ja-JP",
      isKanaReuse: true,
    };
  }

  const safeSlug = encodeURIComponent(hira);
  return {
    slug: hira,
    src: `/audio/readings/${safeSlug}.opus`,
    ttsText: hira,
    lang: "ja-JP",
    isKanaReuse: false,
  };
}

/**
 * Builds an ordered, deduplicated queue of up to 4 primary readings
 * (up to 2 primary On'yomi + up to 2 primary Kun'yomi) for sequential read-all.
 */
export function buildKanjiReadAllQueue(kanji: { on?: string[]; kun?: string[] }): string[] {
  const result: string[] = [];
  const seenNorm = new Set<string>();

  const onList = Array.isArray(kanji.on) ? kanji.on.slice(0, 2) : [];
  for (const raw of onList) {
    const norm = normalizeKanjiReading(raw);
    if (norm && !seenNorm.has(norm)) {
      seenNorm.add(norm);
      result.push(raw);
    }
  }

  const kunList = Array.isArray(kanji.kun) ? kanji.kun.slice(0, 2) : [];
  for (const raw of kunList) {
    const norm = normalizeKanjiReading(raw);
    if (norm && !seenNorm.has(norm) && result.length < 4) {
      seenNorm.add(norm);
      result.push(raw);
    }
  }

  return result.slice(0, 4);
}

export interface MoraAudioStep {
  mora: string;
  type: "mora" | "sokuon" | "choonpu";
  slug: string;
  src: string;
}

const SMALL_KANA_TO_FULL: Record<string, string> = {
  ぁ: "あ",
  ぃ: "い",
  ぅ: "う",
  ぇ: "え",
  ぉ: "お",
  ゃ: "や",
  ゅ: "ゆ",
  ょ: "よ",
  ゎ: "わ",
};

const MORA_TO_SLUG_MAP = new Map<string, string>();
for (const [char, slug] of CHAR_TO_SLUG_MAP.entries()) {
  MORA_TO_SLUG_MAP.set(char, slug);
  const asHira = katakanaToHiragana(char);
  if (!MORA_TO_SLUG_MAP.has(asHira)) {
    MORA_TO_SLUG_MAP.set(asHira, slug);
  }
}

/**
 * Decomposes any Japanese reading into a sequence of Kana-Mora audio steps
 * referencing existing /audio/kana/{slug}.opus files, plus sokuon (っ) and choonpu (ー).
 */
export function decomposeKanaToMoraSteps(reading: string): MoraAudioStep[] {
  const stripped = (reading || "").trim().replace(/[\[\]\(\)（）\s・、。！？]/g, "");
  const normalized = katakanaToHiragana(stripped);
  const steps: MoraAudioStep[] = [];

  let i = 0;
  while (i < normalized.length) {
    // 1. Greedy 2-character match for yōon & extended digraphs (e.g. しゃ, きょ, ふぁ, てぃ)
    if (i + 1 < normalized.length) {
      const two = normalized.slice(i, i + 2);
      const twoSlug = MORA_TO_SLUG_MAP.get(two);
      if (twoSlug) {
        steps.push({
          mora: two,
          type: "mora",
          slug: twoSlug,
          src: `/audio/kana/${twoSlug}.opus`,
        });
        i += 2;
        continue;
      }
    }

    const ch = normalized[i];
    if (ch === "っ" || ch === "ッ") {
      steps.push({
        mora: "っ",
        type: "sokuon",
        slug: "",
        src: "",
      });
      i += 1;
      continue;
    }

    if (ch === "ー") {
      steps.push({
        mora: "ー",
        type: "choonpu",
        slug: "",
        src: "",
      });
      i += 1;
      continue;
    }

    const mapped = SMALL_KANA_TO_FULL[ch] ?? ch;
    const oneSlug = MORA_TO_SLUG_MAP.get(mapped);
    if (oneSlug) {
      steps.push({
        mora: ch,
        type: "mora",
        slug: oneSlug,
        src: `/audio/kana/${oneSlug}.opus`,
      });
    }
    i += 1;
  }

  return steps;
}

/**
 * Checks whether a word's reading has a pre-generated static neural MP3 clip
 * in /audio/kana/, /audio/vocab/, or /audio/readings/.
 */
export function hasStaticVocabAudio(reading: string): boolean {
  const clean = katakanaToHiragana((reading || "").trim().replace(/[\[\]\(\)（）\s]/g, ""));
  if (!clean) return false;
  return (
    CHAR_TO_SLUG_MAP.has(clean) ||
    STATIC_VOCAB_AUDIO.has(clean) ||
    STATIC_READING_AUDIO.has(clean)
  );
}

export interface VocabAudioPayload {
  key: string;
  src: string;
  ttsText: string;
  lang: "ja-JP";
  hasStaticClip: boolean;
  staticSrc: string;
  moraSteps: MoraAudioStep[];
}

/**
 * Resolves audio payload for a vocabulary word using the Hybrid Engine:
 * 1. Single-mora / known kana -> /audio/kana/{slug}.opus (hasStaticClip: true)
 * 2. Core signature vocab clip -> /audio/vocab/{slug}.opus (hasStaticClip: true)
 * 3. Pre-generated kanji reading clip -> /audio/readings/{slug}.opus (hasStaticClip: true)
 * 4. Any other word -> Kana-Mora Stitching via moraSteps (hasStaticClip: false)
 */
export function resolveVocabAudio(item: {
  word: string;
  reading?: string;
  kana?: string;
}): VocabAudioPayload {
  const raw = (item.reading || item.kana || item.word || "").trim();
  // Strip brackets, furigana notations, and punctuation
  const stripped = raw.replace(/[\[\]\(\)（）\s]/g, "");
  // Convert standard Katakana to Hiragana (preserves 'ー' and extended katakana)
  const normalizedKana = katakanaToHiragana(stripped);
  const moraSteps = decomposeKanaToMoraSteps(normalizedKana);

  // 1. Single-mora kana clip reuse
  const kanaSlug = CHAR_TO_SLUG_MAP.get(normalizedKana);
  if (kanaSlug) {
    const kanaSrc = `/audio/kana/${kanaSlug}.opus`;
    return {
      key: normalizedKana,
      src: kanaSrc,
      ttsText: normalizedKana,
      lang: "ja-JP",
      hasStaticClip: true,
      staticSrc: kanaSrc,
      moraSteps,
    };
  }

  const safeSlug = encodeURIComponent(normalizedKana);
  const vocabSrc = `/audio/vocab/${safeSlug}.opus`;

  // 2. Signature vocab neural clip
  if (STATIC_VOCAB_AUDIO.has(normalizedKana)) {
    return {
      key: normalizedKana,
      src: vocabSrc,
      ttsText: normalizedKana,
      lang: "ja-JP",
      hasStaticClip: true,
      staticSrc: vocabSrc,
      moraSteps,
    };
  }

  // 3. Textbook companion vocabulary static clip
  const cleanedWord = item.word
    ? item.word
        .replace(/（[^）]*）/g, "")
        .replace(/\([^)]*\)/g, "")
        .replace(/[~〜]/g, "")
        .trim()
    : "";
  const bookVocabSrc =
    STATIC_BOOK_VOCAB_AUDIO_MAP[normalizedKana] ||
    STATIC_BOOK_VOCAB_AUDIO_MAP[stripped] ||
    (item.word && STATIC_BOOK_VOCAB_AUDIO_MAP[item.word]) ||
    (cleanedWord && STATIC_BOOK_VOCAB_AUDIO_MAP[cleanedWord]);

  if (bookVocabSrc) {
    return {
      key: normalizedKana,
      src: bookVocabSrc,
      ttsText: normalizedKana,
      lang: "ja-JP",
      hasStaticClip: true,
      staticSrc: bookVocabSrc,
      moraSteps,
    };
  }

  // 4. Kanji reading neural clip reuse
  if (STATIC_READING_AUDIO.has(normalizedKana)) {
    return {
      key: normalizedKana,
      src: vocabSrc,
      ttsText: normalizedKana,
      lang: "ja-JP",
      hasStaticClip: true,
      staticSrc: `/audio/readings/${safeSlug}.opus`,
      moraSteps,
    };
  }

  // 4. Fallback to Kana-Mora Stitching
  return {
    key: normalizedKana,
    src: vocabSrc,
    ttsText: normalizedKana,
    lang: "ja-JP",
    hasStaticClip: false,
    staticSrc: "",
    moraSteps,
  };
}

export interface SentenceAudioPayload {
  key: string;
  ttsText: string;
  lang: "ja-JP";
  rate: number;
  hasStaticClip?: boolean;
  staticSrc?: string;
}

export interface GrammarTitleAudioPayload {
  key: string;
  ttsText: string;
  lang: "ja-JP";
  rate: number;
  hasStaticClip: boolean;
  staticSrc: string;
}

const GRAMMAR_PLACEHOLDER_WORDS: Record<string, string> = {
  Noun1: "ナウンいち",
  Noun2: "ナウンに",
  Noun: "ナウン",
  noun: "ナウン",
  Verb1: "バーブいち",
  Verb2: "バーブに",
  Verb: "バーブ",
  verb: "バーブ",
  Adjective: "アジェクティブ",
  adjective: "アジェクティブ",
  Statement: "ステートメント",
  statement: "ステートメント",
  Negative: "ネガティブ",
  negative: "ネガティブ",
  Polite: "ポライト",
  polite: "ポライト",
  Form: "フォーム",
  form: "フォーム",
};

const GRAMMAR_PLACEHOLDER_LETTERS: Record<string, string> = {
  A: "エー", B: "ビー", C: "シー", D: "ディー", E: "イー",
  F: "エフ", G: "ジー", H: "エイチ", I: "アイ", J: "ジェー",
  K: "ケー", L: "エル", M: "エム", N: "エヌ", O: "オー",
  P: "ピー", Q: "キュー", R: "アール", S: "エス", T: "ティー",
  U: "ユー", V: "ブイ", W: "ダブリュー", X: "エックス", Y: "ワイ", Z: "ゼット",
  a: "エー", b: "ビー", c: "シー", d: "ディー", e: "イー",
  f: "エフ", g: "ジー", h: "エイチ", i: "アイ", j: "ジェー",
  k: "ケー", l: "エル", m: "エム", n: "エヌ", o: "オー",
  p: "ピー", q: "キュー", r: "アール", s: "エス", t: "ティー",
  u: "ユー", v: "ブイ", w: "ダブリュー", x: "エックス", y: "ワイ", z: "ゼット",
};

/**
 * Normalizes grammar pattern strings for high-clarity pronunciation:
 * - Strips parenthesized romaji or glosses (e.g. `(A ga ichiban～)` or `(〜kara aru)`)
 * - Converts grammar placeholders (`Noun` -> `ナウン`, `Verb` -> `バーブ`, `Adjective` -> `アジェクティブ`, etc.)
 * - Converts letter placeholders (`A` -> `エー`, `B` -> `ビー`, `C` -> `シー`, `X` -> `エックス`, etc.)
 * - Strips wave dashes (`〜`, `～`), tildes (`~`), ellipses (`…`), plus signs (`+`), hyphens, etc.
 * - Strips punctuation marks (`、`, `。`, `！`, `？`, etc.)
 * - Normalizes whitespace so `A が いちばん～` becomes `エー が いちばん`,
 *   and `A よりも〜 B` becomes `エー よりも ビー`.
 */
export function cleanGrammarTitleForAudio(pattern: string): string {
  if (!pattern) return "";

  // 1. Strip parenthesized romaji or glosses (both ASCII and full-width parens, handling nested parens)
  let text = pattern;
  while (/[（(][^()（）]*[A-Za-z][^()（）]*[)）]/.test(text)) {
    text = text.replace(/\s*[（(][^()（）]*[A-Za-z][^()（）]*[)）]/g, " ");
  }

  // 2. Convert grammar placeholders (Noun, Verb, Adjective, Statement) to spoken phonetic katakana
  for (const [key, val] of Object.entries(GRAMMAR_PLACEHOLDER_WORDS)) {
    const reg = new RegExp(`(?<![A-Za-z0-9])${key}(?![A-Za-z0-9])`, "g");
    text = text.replace(reg, ` ${val} `);
  }

  // 3. Convert letter placeholders (A, B, C, X, Y) to Japanese phonetic letters (エー, ビー, etc.)
  for (const [key, val] of Object.entries(GRAMMAR_PLACEHOLDER_LETTERS)) {
    const reg = new RegExp(`(?<![A-Za-z0-9])${key}(?![A-Za-z0-9])`, "g");
    text = text.replace(reg, ` ${val} `);
  }

  // 4. Strip wave dashes, tildes, ellipses, plus, math symbols, hyphens, slashes
  text = text.replace(/[～~〜+…\.\-＝=\/]/g, " ");

  // 5. Strip punctuation and brackets
  text = text.replace(/[、。！？!?「」『』（）()・:;]/g, " ");

  // 6. Normalize whitespace
  text = text.replace(/\s+/g, " ").trim();

  return text || pattern.trim();
}

/**
 * Resolves full audio payload for a grammar pattern title/heading.
 * Checks for a pre-generated static neural MP3 in /audio/grammar/,
 * falling back to clean text-to-speech phonetic text.
 */
export function resolveGrammarTitleAudio(
  pattern: string,
  id?: string
): GrammarTitleAudioPayload {
  const ttsText = cleanGrammarTitleForAudio(pattern);
  const staticSrc =
    (id && STATIC_GRAMMAR_AUDIO_MAP[id]) ||
    STATIC_GRAMMAR_AUDIO_MAP[pattern] ||
    STATIC_GRAMMAR_AUDIO_MAP[ttsText] ||
    "";

  return {
    key: `grammar:${ttsText}`,
    ttsText,
    lang: "ja-JP",
    rate: 0.92,
    hasStaticClip: Boolean(staticSrc),
    staticSrc,
  };
}

export type PlaybackSpeed = 0.75 | 1 | 1.25;

export interface StoryAudioSegment {
  index: number;
  paragraphIndex: number;
  sentenceIndex: number;
  id: string;
  rawJa: string;
  ttsText: string;
  src: string;
}

/**
 * Cleans Japanese sentences by stripping ruby annotations (<rt>, <rp>, <ruby>),
 * bracketed furigana (e.g. 漢字[かんじ] -> 漢字), markdown formatting (**bold**),
 * and excessive whitespace for natural TTS pronunciation.
 */
export function cleanSentenceForAudio(sentenceJa: string): string {
  if (!sentenceJa) return "";

  const cleaned = sentenceJa
    // Remove ruby pronunciation text first so only base characters remain
    .replace(/<rt[\s\S]*?<\/rt>/gi, "")
    .replace(/<rp[\s\S]*?<\/rp>/gi, "")
    // Remove remaining HTML tags
    .replace(/<[^>]+>/g, "")
    // Remove bracketed furigana annotations: 漢字[かんじ] -> 漢字
    .replace(/\[[^\]]+\]/g, "")
    // Remove markdown bold / italic formatting
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    // Normalize whitespace
    .replace(/\s+/g, " ")
    .trim();

  return cleaned;
}

/**
 * Resolves full audio payload for a Japanese sentence.
 */
export function resolveSentenceAudio(
  sentenceJa: string,
  id?: string
): SentenceAudioPayload {
  const cleaned = cleanSentenceForAudio(sentenceJa);
  const compact = cleaned
    .replace(/[「」『』]/g, "")
    .replace(/（[^）]*）/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const staticSrc =
    (id?.startsWith("/") ? id : undefined) ||
    (id && STATIC_BOOK_DIALOGUE_AUDIO_MAP[id]) ||
    (id && STATIC_BOOK_GRAMMAR_PRACTICE_AUDIO_MAP[id]) ||
    (id && STATIC_LISTENING_SENTENCE_AUDIO_MAP[id]) ||
    STATIC_BOOK_DIALOGUE_AUDIO_MAP[cleaned] ||
    STATIC_BOOK_GRAMMAR_PRACTICE_AUDIO_MAP[cleaned] ||
    STATIC_BOOK_GRAMMAR_PRACTICE_AUDIO_MAP[compact] ||
    STATIC_LISTENING_SENTENCE_AUDIO_MAP[cleaned] ||
    "";

  return {
    key: id || cleaned,
    ttsText: cleaned,
    lang: "ja-JP",
    rate: 0.95,
    hasStaticClip: Boolean(staticSrc),
    staticSrc,
  };
}

function splitJapaneseSentences(text: string): string[] {
  return (text.match(/[^。！？]+[。！？]?/g) ?? [])
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function buildStoryAudioQueue(story: {
  slug: string;
  paragraphs: Array<{
    sentences?: Array<{ ja: string }>;
    ja?: string;
  }>;
}): StoryAudioSegment[] {
  const queue: StoryAudioSegment[] = [];

  story.paragraphs.forEach((paragraph, paragraphIndex) => {
    const sentences = paragraph.sentences?.length
      ? paragraph.sentences.map((sentence) => sentence.ja)
      : splitJapaneseSentences(paragraph.ja ?? "");

    sentences.forEach((rawJa, sentenceIndex) => {
      const { ttsText } = resolveSentenceAudio(rawJa);
      if (!ttsText) return;

      const index = queue.length;
      queue.push({
        index,
        paragraphIndex,
        sentenceIndex,
        id: `${story.slug}:${paragraphIndex}:${sentenceIndex}`,
        rawJa,
        ttsText,
        src: `/audio/stories/${encodeURIComponent(story.slug)}/${index}.opus`,
      });
    });
  });

  return queue;
}
