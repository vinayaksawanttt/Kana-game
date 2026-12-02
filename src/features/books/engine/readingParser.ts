import type {
  BookReadingFormat,
  BookReadingParagraph,
  BookReadingQuestion,
} from "@/data/books";

export interface PassageGroup {
  key: string;
  label: string;
  format?: BookReadingFormat;
  startIdx: number;
  endIdx: number;
}

export interface ParsedEmailParts {
  to?: string;
  from?: string;
  subject?: string;
  salutation?: string;
  signoff?: string;
  cleanedParagraphs: string[];
}

export interface ParsedParagraphSegment {
  sectionBanner?: string;
  subheading?: string;
  speaker?: string;
  body: string;
}

export interface ParsedMcqOption {
  key: string;
  label: string;
  raw: string;
}

export interface ParsedComprehensionQuestion {
  tag?: string;
  tagKind: "reading" | "strategy" | "general";
  stem: string;
  quote?: string;
  quoteRef?: string;
  keywords: string[];
  effectiveType: "true-false" | "mcq" | "open";
  mcqOptions: ParsedMcqOption[];
}

/**
 * Splits a multi-passage reading (e.g. QUARTET 読み物1 / 読み物2) or mixed-format lesson
 * into distinct passage groups so format containers and filters track each passage cleanly.
 */
export function detectPassageGroups(
  paragraphs: BookReadingParagraph[],
  fallbackFormat: BookReadingFormat
): PassageGroup[] {
  const groups: PassageGroup[] = [];
  let current: PassageGroup | null = null;

  paragraphs.forEach((p, idx) => {
    const explicitMatch = p.ja.match(/^[\[【]?\s*(読み物\s*\d+[^】\]]*?)[\]】]/);
    const prevFormat = idx > 0 ? paragraphs[idx - 1]?.format : undefined;
    const formatChanged =
      Boolean(p.format) && Boolean(prevFormat) && p.format !== prevFormat;

    if (explicitMatch) {
      if (current) {
        current.endIdx = idx - 1;
        groups.push(current);
      }
      const rawLabel = explicitMatch[1].trim();
      const shortLabel = rawLabel.replace(/^読み物\s*(\d+)\s*[:：]?\s*/, "読み物$1: ");
      current = {
        key: `group-${idx}`,
        label: shortLabel.length > 28 ? `${shortLabel.slice(0, 26)}…` : shortLabel,
        format: p.format || fallbackFormat,
        startIdx: idx,
        endIdx: paragraphs.length - 1,
      };
    } else if (formatChanged) {
      if (!current && idx > 0) {
        const firstFmt = paragraphs[0]?.format || fallbackFormat;
        current = {
          key: "group-0",
          label:
            firstFmt === "email"
              ? "メール (Email)"
              : firstFmt === "letter"
              ? "手紙 (Letter)"
              : "Part 1",
          format: firstFmt,
          startIdx: 0,
          endIdx: idx - 1,
        };
      }
      if (current) {
        current.endIdx = idx - 1;
        groups.push(current);
      }
      const label =
        p.format === "letter"
          ? "手紙 (Letter)"
          : p.format === "email"
          ? "メール (Email)"
          : `Part ${groups.length + 1}`;
      current = {
        key: `group-${idx}`,
        label,
        format: p.format || fallbackFormat,
        startIdx: idx,
        endIdx: paragraphs.length - 1,
      };
    }
  });

  if (current) {
    groups.push(current);
  }
  return groups;
}

/**
 * Strips mail metadata (`宛先：... ／ 件名：... ／ 先生`) and trailing signatures from
 * email-formatted paragraphs so the Email Client chrome displays structured headers cleanly.
 */
export function extractEmailParts(paragraphs: BookReadingParagraph[]): ParsedEmailParts {
  const cleanedParagraphs = paragraphs.map((p) => p.ja);
  if (paragraphs.length === 0) {
    return { cleanedParagraphs };
  }

  let to: string | undefined;
  let from: string | undefined;
  let subject: string | undefined;
  let salutation: string | undefined;
  let signoff: string | undefined;

  const firstParts = cleanedParagraphs[0].split(/\s*／\s*/);
  const keptFirst: string[] = [];
  for (const seg of firstParts) {
    const t = seg.trim();
    const toM = t.match(/^宛先[：:]\s*(.+)$/);
    const subjM = t.match(/^件名[：:]\s*(.+)$/);
    const fromM = t.match(/^(?:差出人|From)[：:]\s*(.+)$/i);
    if (toM) {
      to = toM[1].trim();
    } else if (subjM) {
      subject = subjM[1].trim();
    } else if (fromM) {
      from = fromM[1].trim();
    } else if (
      keptFirst.length === 0 &&
      t.length <= 24 &&
      /(?:先生|様|さん|各位|皆様)$/.test(t)
    ) {
      salutation = t;
    } else if (t) {
      keptFirst.push(t);
    }
  }
  if (keptFirst.length > 0 && (to || subject || salutation)) {
    cleanedParagraphs[0] = keptFirst.join(" ");
  }

  // Extract trailing signature line in the final email paragraph
  const lastIdx = cleanedParagraphs.length - 1;
  const lastParts = cleanedParagraphs[lastIdx].split(/\s*／\s*/);
  if (lastParts.length >= 2) {
    const tail = lastParts.slice(-2).join(" · ");
    if (tail.includes("@") || lastParts[lastParts.length - 1].length < 36) {
      const signCandidate = lastParts.slice(1).join(" · ").trim();
      if (signCandidate) {
        signoff = signCandidate;
        cleanedParagraphs[lastIdx] = lastParts[0].trim();
      }
    }
  }

  return { to, from, subject, salutation, signoff, cleanedParagraphs };
}

/**
 * Extracts inline `[読み物1: ...]`, `◆Subheading`, and `Speaker：` decorations from a paragraph.
 */
export function parseParagraphDecorations(
  rawText: string,
  format: BookReadingFormat
): ParsedParagraphSegment {
  let text = rawText.trim();
  let sectionBanner: string | undefined;
  let subheading: string | undefined;
  let speaker: string | undefined;

  const bannerMatch = text.match(/^[\[【]\s*(読み物\s*\d+[^\]】]*)\s*[\]】]\s*([\s\S]*)$/);
  if (bannerMatch) {
    sectionBanner = bannerMatch[1].trim();
    text = bannerMatch[2].trim();
  }

  const diamondMatch = text.match(/^◆\s*([^\n]+)$/);
  if (diamondMatch && text.length <= 64) {
    subheading = diamondMatch[1].trim();
    text = "";
  }

  if (format === "roundtable") {
    const spMatch = text.match(/^([^\s：:「『]{1,14})[：:]\s*([\s\S]+)$/);
    if (spMatch) {
      speaker = spMatch[1].trim();
      text = spMatch[2].trim();
    }
  }

  return { sectionBanner, subheading, speaker, body: text };
}

/**
 * Normalizes a label key (`"a"`, `"①"`, `"1"`) or text from MCQ options and answers.
 */
function parseInlineMcqOptions(block: string): ParsedMcqOption[] {
  const cleaned = block.trim();
  if (!cleaned) return [];

  // Pattern 1: Circled numerals ①②③④⑤
  if (/[①②③④⑤]/.test(cleaned)) {
    const matches = [...cleaned.matchAll(/([①②③④⑤])\s*([^①②③④⑤]+)/g)];
    if (matches.length >= 2) {
      return matches.map((m) => {
        const key = m[1];
        const label = m[2].replace(/\s*\/\s*$/, "").trim();
        return { key, label, raw: `${key} ${label}` };
      });
    }
  }

  // Pattern 2: Lowercase letters (a ... / b ... / c ... / d ...)
  if (/(?:^|[\s/／])[abcd]\s+/.test(cleaned)) {
    const parts = cleaned
      .split(/\s*\/\s*|\s+(?=[abcd]\s+)/)
      .map((s) => s.trim())
      .filter(Boolean);
    const parsed: ParsedMcqOption[] = [];
    for (const part of parts) {
      const m = part.match(/^([abcd])[.．)\s]+([\s\S]+)$/i);
      if (m) {
        parsed.push({ key: m[1].toLowerCase(), label: m[2].trim(), raw: part });
      }
    }
    if (parsed.length >= 2) return parsed;
  }

  return [];
}

/**
 * Checks if a user-selected MCQ option matches the stored question answer
 * (handling both short keys like `"b"` and full strings like `"④ 外来語は..."`).
 */
export function isMcqSelectionCorrect(
  option: ParsedMcqOption,
  expectedAnswer: string
): boolean {
  const normAns = expectedAnswer.trim();
  if (!normAns) return false;
  if (option.raw.trim() === normAns || option.label.trim() === normAns) return true;
  if (option.key.toLowerCase() === normAns.toLowerCase()) return true;
  if (normAns.startsWith(option.key)) return true;
  if (option.label.length >= 4 && normAns.includes(option.label)) return true;
  return false;
}

/**
 * Parses a comprehension question into clean metadata: category badge, stem,
 * optional strategy quote, interactive keyword pills, and clickable MCQ choices.
 */
export function parseComprehensionQuestion(
  q: BookReadingQuestion
): ParsedComprehensionQuestion {
  let stem = q.prompt.trim();
  let tag: string | undefined;
  let tagKind: "reading" | "strategy" | "general" = "general";

  // 1. Extract leading tag: [読み物1 読んだ後で], 【読み物2】, 読みのストラテジー10 (1):
  const bracketTag = stem.match(/^[\[【]\s*([^\]】]+)\s*[\]】]\s*([\s\S]+)$/);
  if (bracketTag) {
    tag = bracketTag[1].trim();
    stem = bracketTag[2].trim();
  } else {
    const colonTag = stem.match(/^(読みのストラテジー[^:：]+)[:：]\s*([\s\S]+)$/);
    if (colonTag) {
      tag = colonTag[1].trim();
      stem = colonTag[2].trim();
    }
  }

  if (tag) {
    if (tag.includes("ストラテジー")) tagKind = "strategy";
    else if (tag.includes("読み物")) tagKind = "reading";
  }

  // 2. Extract trailing keyword chips: ：［単語1 / 単語2 / ...］
  let keywords: string[] = [];
  const kwMatch = stem.match(/^(.*?)[：:]\s*[\[［]\s*([^\]］]+)\s*[\]］]\s*$/);
  if (kwMatch) {
    stem = kwMatch[1].trim();
    const rawKw = kwMatch[2].trim();
    const splitter = rawKw.includes("/") || rawKw.includes("／") ? /\s*[/／]\s*/ : /[\s　]+/;
    keywords = rawKw
      .split(splitter)
      .map((w) => w.trim())
      .filter(Boolean);
  }

  // 3. Extract optional quoted passage snippet in strategy questions: 『...』（ref）
  let quote: string | undefined;
  let quoteRef: string | undefined;
  const quoteMatch = stem.match(/^『([^』]+)』(?:（([^）]+)）|\(([^)]+)\))?(?:について[、,]?\s*|で[、,]?\s*|から[、,]?\s*)([\s\S]+)$/);
  if (quoteMatch && quoteMatch[4].trim().length >= 8) {
    quote = quoteMatch[1].trim();
    quoteRef = (quoteMatch[2] || quoteMatch[3])?.trim();
    stem = quoteMatch[4].trim();
  }

  // 4. Resolve explicit or inline MCQ options
  let mcqOptions: ParsedMcqOption[] = [];
  if (q.options && q.options.length > 0) {
    mcqOptions = q.options.map((opt, idx) => {
      const m = opt.trim().match(/^([①②③④⑤abcd])[.．)\s]+([\s\S]+)$/i);
      return m
        ? { key: m[1], label: m[2].trim(), raw: opt.trim() }
        : { key: String(idx + 1), label: opt.trim(), raw: opt.trim() };
    });
  } else if (q.type === "mcq") {
    const parenMatch = stem.match(/^(.*?)[（(]([^()（）]+)[）)]\s*$/);
    if (parenMatch) {
      const parsed = parseInlineMcqOptions(parenMatch[2]);
      if (parsed.length >= 2) {
        mcqOptions = parsed;
        stem = parenMatch[1].trim();
      }
    }
  }

  const effectiveType =
    q.type === "true-false"
      ? "true-false"
      : q.type === "mcq" && mcqOptions.length >= 2
      ? "mcq"
      : "open";

  return {
    tag,
    tagKind,
    stem,
    quote,
    quoteRef,
    keywords,
    effectiveType,
    mcqOptions,
  };
}

/**
 * Splits a Japanese paragraph body into individual lines/sentences at
 * sentence-ending punctuation (`。`, `！`, `？`, `!`, `?`, or newlines),
 * keeping trailing closing quotes/brackets attached.
 */
export function splitJapaneseSentences(text: string): string[] {
  if (!text) return [];
  const raw = text
    .split(/(?<=[。！？!?][」』）】)]*)\s*|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return raw.length > 0 ? raw : [text];
}

/**
 * Maps normalized audio playback progress `[0, 1]` to the active sentence index
 * using character length + sentence-end pause weighting.
 */
export function estimateSentenceIndexFromProgress(
  sentences: string[],
  progress: number
): number {
  if (sentences.length <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, progress));
  const weights = sentences.map((s, idx) => {
    const hasPause = idx < sentences.length - 1 && /[。！？!?][」』）】)]*$/.test(s);
    return Math.max(1, s.length) + (hasPause ? 4 : 0);
  });
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (total <= 0) return 0;

  let acc = 0;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i] / total;
    if (clamped < acc || i === weights.length - 1) {
      return i;
    }
  }
  return sentences.length - 1;
}
