"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignJustify,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Columns2,
  Compass,
  Eye,
  EyeOff,
  Feather,
  Highlighter,
  Lightbulb,
  Mail,
  Megaphone,
  MessageCircle,
  Newspaper,
  Play,
  RotateCcw,
  Rows3,
  ScrollText,
  Square,
  Users,
  X,
} from "lucide-react";
import type {
  BookReadingFormat,
  BookReadingSection,
  BookVocabItem,
} from "@/data/books";
import { AudioButton } from "@/components/ui/AudioButton";
import {
  detectPassageGroups,
  estimateSentenceIndexFromProgress,
  parseParagraphDecorations,
  splitJapaneseSentences,
} from "../engine/readingParser";
import { ReadingComprehensionPanel } from "./ReadingComprehensionPanel";
import {
  ReadingFormatSheet,
  type IndexedParagraph,
} from "./ReadingFormatSheet";
import { ContentContainer, ProgressBar, StatusBadge, TextbookButton } from "./ui";

export interface ReadingWorkspaceProps {
  lessonNumber: number;
  reading: BookReadingSection;
  vocabulary?: BookVocabItem[];
  onSelectVocab?: (item: BookVocabItem) => void;
}

type FontScale = "sm" | "md" | "lg";
type ReaderLayout = "stacked" | "split";
type WritingDirection = "horizontal" | "vertical";
type QaTab = "comprehension" | "vocab" | "warmup";

const FONT_SCALE_CLASSES: Record<FontScale, string> = {
  sm: "text-sm leading-[1.95]",
  md: "text-[15px] sm:text-base leading-[2.1]",
  lg: "text-lg sm:text-xl leading-[2.2]",
};

const FORMAT_META: Record<
  BookReadingFormat,
  {
    label: string;
    jaLabel: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  article: {
    label: "Passage / Essay",
    jaLabel: "解説・エッセイ",
    badgeBg: "bg-sky-500/15",
    badgeText: "text-sky-700 dark:text-sky-300",
  },
  story: {
    label: "Story / Bunkobon",
    jaLabel: "物語・文庫本",
    badgeBg: "bg-amber-500/15",
    badgeText: "text-amber-800 dark:text-amber-300",
  },
  email: {
    label: "Email Client",
    jaLabel: "メール",
    badgeBg: "bg-blue-500/15",
    badgeText: "text-blue-700 dark:text-blue-300",
  },
  letter: {
    label: "Formal Letter (便箋)",
    jaLabel: "手紙・依頼状",
    badgeBg: "bg-rose-500/15",
    badgeText: "text-rose-700 dark:text-rose-300",
  },
  newspaper: {
    label: "Newspaper / Editorial",
    jaLabel: "新聞記事・投書欄",
    badgeBg: "bg-slate-500/15",
    badgeText: "text-slate-700 dark:text-slate-300",
  },
  roundtable: {
    label: "Roundtable (座談会)",
    jaLabel: "座談会・討論",
    badgeBg: "bg-violet-500/15",
    badgeText: "text-violet-700 dark:text-violet-300",
  },
  guide: {
    label: "Guide / Recipe",
    jaLabel: "ガイド・作り方",
    badgeBg: "bg-emerald-500/15",
    badgeText: "text-emerald-700 dark:text-emerald-300",
  },
  survey: {
    label: "Survey / Data Brief",
    jaLabel: "アンケート調査",
    badgeBg: "bg-indigo-500/15",
    badgeText: "text-indigo-700 dark:text-indigo-300",
  },
  ad: {
    label: "Advertisement / Flyer",
    jaLabel: "広告・チラシ",
    badgeBg: "bg-orange-500/15",
    badgeText: "text-orange-700 dark:text-orange-300",
  },
  tweet: {
    label: "Tweet / SNS Thread",
    jaLabel: "SNS投稿",
    badgeBg: "bg-cyan-500/15",
    badgeText: "text-cyan-700 dark:text-cyan-300",
  },
  notice: {
    label: "Official Noticeboard",
    jaLabel: "お知らせ・掲示板",
    badgeBg: "bg-teal-500/15",
    badgeText: "text-teal-700 dark:text-teal-300",
  },
};

function inferReadingFormat(reading: BookReadingSection): BookReadingFormat {
  if (reading.format) return reading.format;
  const title = reading.title;
  const src = reading.sourceCredit || "";
  const firstPara = reading.paragraphs[0]?.ja || "";

  if (title.includes("メール") || firstPara.includes("宛先：") || firstPara.includes("件名：")) {
    return "email";
  }
  if (title.includes("手紙") || firstPara.includes("【依頼状】") || firstPara.includes("拝啓")) {
    return "letter";
  }
  if (title.includes("座談会") || firstPara.includes("司会：")) {
    return "roundtable";
  }
  if (
    src.includes("新聞") ||
    title.includes("流出") ||
    title.includes("社会への声") ||
    firstPara.includes("投書")
  ) {
    return "newspaper";
  }
  if (
    src.includes("落語") ||
    src.includes("小説") ||
    title.includes("伝説") ||
    title.includes("まんじゅう") ||
    title.includes("鉛筆削り") ||
    title.includes("型にはまる")
  ) {
    return "story";
  }
  if (
    title.includes("ガイド") ||
    title.includes("日本を楽しむ") ||
    title.includes("和食のすすめ") ||
    title.includes("作り方")
  ) {
    return "guide";
  }
  if (src.includes("アンケート") || src.includes("調査")) {
    return "survey";
  }
  return "article";
}

const KANJI_RE = /[\u4e00-\u9faf]/;

function buildVocabMatcher(vocabulary: BookVocabItem[]): {
  regex: RegExp | null;
  map: Map<string, BookVocabItem>;
} {
  const map = new Map<string, BookVocabItem>();
  const terms: string[] = [];

  for (const v of vocabulary) {
    const clean = v.word.replace(/\[.*?\]/g, "").replace(/〜/g, "").trim();
    if (clean.length < 2) continue;
    if (!map.has(clean)) {
      map.set(clean, v);
      terms.push(clean);
    }
  }

  if (terms.length === 0) return { regex: null, map };
  terms.sort((a, b) => b.length - a.length);
  const escaped = terms.slice(0, 160).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return {
    regex: new RegExp(`(${escaped.join("|")})`, "g"),
    map,
  };
}

function renderFormatIcon(format: BookReadingFormat) {
  switch (format) {
    case "story":
      return <Feather size={14} />;
    case "email":
      return <Mail size={14} />;
    case "letter":
      return <ScrollText size={14} />;
    case "newspaper":
      return <Newspaper size={14} />;
    case "roundtable":
      return <Users size={14} />;
    case "guide":
      return <Compass size={14} />;
    case "survey":
      return <BarChart3 size={14} />;
    case "ad":
      return <Megaphone size={14} />;
    case "tweet":
      return <MessageCircle size={14} />;
    case "notice":
      return <Bell size={14} />;
    default:
      return <BookOpen size={14} />;
  }
}

export function ReadingWorkspace({
  lessonNumber,
  reading,
  vocabulary = [],
  onSelectVocab,
}: ReadingWorkspaceProps) {
  const detectedFormat = useMemo(() => inferReadingFormat(reading), [reading]);
  const [formatOverride, setFormatOverride] = useState<BookReadingFormat | "auto">("auto");
  const activeFormat: BookReadingFormat =
    formatOverride === "auto" ? detectedFormat : formatOverride;

  const [showTranslations, setShowTranslations] = useState(true);
  const [showFurigana, setShowFurigana] = useState(true);
  const [writingDirection, setWritingDirection] = useState<WritingDirection>("horizontal");
  const [layout, setLayout] = useState<ReaderLayout>("stacked");
  const [fontScale, setFontScale] = useState<FontScale>("md");
  const [highlightVocab, setHighlightVocab] = useState(true);
  const [activePassageGroup, setActivePassageGroup] = useState<string>("all");
  const [peekedEn, setPeekedEn] = useState<Record<number, boolean>>({});
  const [readParagraphs, setReadParagraphs] = useState<Record<number, boolean>>({});
  const [selectedGloss, setSelectedGloss] = useState<BookVocabItem | null>(null);
  const [likedPosts, setLikedPosts] = useState<Record<number, boolean>>({});

  // Continuous audio playback state
  const [playingParaIdx, setPlayingParaIdx] = useState<number | null>(null);
  const [playingSentenceIdx, setPlayingSentenceIdx] = useState<number | null>(null);
  const playbackCancelledRef = useRef(false);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Vocabulary check state
  const [vocabAnswers, setVocabAnswers] = useState<Record<string, string>>({});
  const [activeVocabId, setActiveVocabId] = useState<string | null>(
    reading.vocabChecks[0]?.id ?? null
  );
  const [vocabChecked, setVocabChecked] = useState(false);

  const hasComprehension =
    reading.comprehensionQuestions.length > 0 || (reading.challengePrompts?.length ?? 0) > 0;
  const hasVocabChecks = reading.vocabChecks.length > 0;
  const hasWarmupOrPoints =
    reading.readingPoints.length > 0 || reading.warmupQuestions.length > 0;
  const hasAnyActivities = hasComprehension || hasVocabChecks || hasWarmupOrPoints;

  const [showQuestionsPanel, setShowQuestionsPanel] = useState(false);
  const [activeQaTab, setActiveQaTab] = useState<QaTab>(
    hasComprehension ? "comprehension" : hasVocabChecks ? "vocab" : "warmup"
  );

  useEffect(() => {
    return () => {
      playbackCancelledRef.current = true;
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
        pauseTimerRef.current = null;
      }
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const passageGroups = useMemo(
    () => detectPassageGroups(reading.paragraphs, activeFormat),
    [reading.paragraphs, activeFormat]
  );

  const visibleParagraphs = useMemo(() => {
    const indexed = reading.paragraphs.map((para, idx) => ({ para, idx }));
    if (activePassageGroup === "all" || passageGroups.length <= 1) return indexed;
    const grp = passageGroups.find((g) => g.key === activePassageGroup);
    if (!grp) return indexed;
    return indexed.filter((item) => item.idx >= grp.startIdx && item.idx <= grp.endIdx);
  }, [reading.paragraphs, activePassageGroup, passageGroups]);

  // Group contiguous visible paragraphs sharing the same effective format into separate authentic document sheets
  const formatSheets = useMemo(() => {
    const sheets: Array<{ format: BookReadingFormat; items: IndexedParagraph[] }> = [];
    visibleParagraphs.forEach(({ para, idx }, visiblePos) => {
      const effectiveFmt: BookReadingFormat =
        formatOverride === "auto" ? para.format || activeFormat : activeFormat;
      const entry: IndexedParagraph = { para, idx, visiblePos, format: effectiveFmt };
      const lastSheet = sheets[sheets.length - 1];
      if (lastSheet && lastSheet.format === effectiveFmt) {
        lastSheet.items.push(entry);
      } else {
        sheets.push({ format: effectiveFmt, items: [entry] });
      }
    });
    return sheets;
  }, [visibleParagraphs, formatOverride, activeFormat]);

  const { regex: vocabRegex, map: vocabMap } = useMemo(
    () => buildVocabMatcher(vocabulary),
    [vocabulary]
  );

  const totalChars = useMemo(
    () => reading.paragraphs.reduce((sum, p) => sum + p.ja.length, 0),
    [reading.paragraphs]
  );
  const estMinutes = Math.max(1, Math.ceil(totalChars / 260));
  const readCount = Object.values(readParagraphs).filter(Boolean).length;
  const readPct =
    reading.paragraphs.length > 0
      ? Math.round((readCount / reading.paragraphs.length) * 100)
      : 0;

  const normalizedBank = reading.vocabWordBank.map((entry) => {
    const cleaned = entry.replace(/^[ア-ンA-Z]\s*[.．、]\s*/, "").trim();
    return { raw: entry, value: cleaned };
  });

  const handleAssignVocabWord = (word: string) => {
    const targetId =
      activeVocabId ??
      reading.vocabChecks.find((c) => !vocabAnswers[c.id])?.id ??
      reading.vocabChecks[0]?.id;
    if (!targetId) return;
    setVocabAnswers((prev) => ({ ...prev, [targetId]: word }));
    setVocabChecked(false);

    const nextUnanswered = reading.vocabChecks.find(
      (c) => c.id !== targetId && !vocabAnswers[c.id]
    );
    if (nextUnanswered) setActiveVocabId(nextUnanswered.id);
  };

  const correctVocabCount = reading.vocabChecks.filter(
    (c) => vocabAnswers[c.id]?.trim() === c.answer.trim()
  ).length;

  const stopPassagePlayback = () => {
    playbackCancelledRef.current = true;
    setPlayingParaIdx(null);
    setPlayingSentenceIdx(null);
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const speakSentencesFallback = (
    sentences: string[],
    onEnd: () => void,
    onError: () => void
  ) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      onError();
      return;
    }
    if (sentences.length === 0) {
      onEnd();
      return;
    }

    const speakIdx = (sIdx: number) => {
      if (playbackCancelledRef.current || sIdx >= sentences.length) {
        if (!playbackCancelledRef.current) onEnd();
        return;
      }
      setPlayingSentenceIdx(sIdx);
      const utter = new SpeechSynthesisUtterance(sentences[sIdx]);
      utter.lang = "ja-JP";
      utter.rate = 0.95;
      utter.onend = () => {
        if (playbackCancelledRef.current) return;
        if (sIdx + 1 < sentences.length) {
          pauseTimerRef.current = setTimeout(() => {
            pauseTimerRef.current = null;
            speakIdx(sIdx + 1);
          }, 450);
        } else {
          onEnd();
        }
      };
      utter.onerror = onError;
      window.speechSynthesis.speak(utter);
    };

    speakIdx(0);
  };

  const playParagraphAudio = (
    para: BookReadingSection["paragraphs"][number],
    format: BookReadingFormat,
    onDone: () => void,
    onFail: () => void
  ) => {
    const bodyText = parseParagraphDecorations(para.ja, format).body || para.ja;
    const sentences = splitJapaneseSentences(bodyText);
    setPlayingSentenceIdx(0);

    if (para.audioSrc) {
      const audio = new Audio(para.audioSrc);
      activeAudioRef.current = audio;
      audio.ontimeupdate = () => {
        if (playbackCancelledRef.current || !audio.duration || Number.isNaN(audio.duration)) return;
        const nextIdx = estimateSentenceIndexFromProgress(
          sentences,
          audio.currentTime / audio.duration
        );
        setPlayingSentenceIdx((prev) => (prev === nextIdx ? prev : nextIdx));
      };
      audio.onended = () => {
        activeAudioRef.current = null;
        onDone();
      };
      audio.onerror = () => {
        activeAudioRef.current = null;
        speakSentencesFallback(sentences, onDone, onFail);
      };
      void audio.play().catch(() => {
        activeAudioRef.current = null;
        onFail();
      });
      return;
    }

    speakSentencesFallback(sentences, onDone, onFail);
  };

  const playSingleParagraph = (idx: number) => {
    const para = reading.paragraphs[idx];
    if (!para) return;
    stopPassagePlayback();
    playbackCancelledRef.current = false;
    setPlayingParaIdx(idx);

    const effectiveFmt: BookReadingFormat =
      formatOverride === "auto" ? para.format || activeFormat : activeFormat;

    const clearPlaying = () => {
      setPlayingParaIdx(null);
      setPlayingSentenceIdx(null);
    };

    playParagraphAudio(
      para,
      effectiveFmt,
      () => {
        if (!playbackCancelledRef.current) {
          setReadParagraphs((prev) => ({ ...prev, [idx]: true }));
        }
        clearPlaying();
      },
      clearPlaying
    );
  };

  const playFromParagraph = (startPosInVisible: number) => {
    stopPassagePlayback();
    playbackCancelledRef.current = false;

    const queue = visibleParagraphs.slice(startPosInVisible);
    const clearPlaying = () => {
      setPlayingParaIdx(null);
      setPlayingSentenceIdx(null);
    };

    const speakNext = (pos: number) => {
      if (playbackCancelledRef.current || pos >= queue.length) {
        clearPlaying();
        return;
      }
      const item = queue[pos];
      const effectiveFmt: BookReadingFormat =
        formatOverride === "auto" ? item.para.format || activeFormat : activeFormat;
      setPlayingParaIdx(item.idx);

      playParagraphAudio(
        item.para,
        effectiveFmt,
        () => {
          setReadParagraphs((prev) => ({ ...prev, [item.idx]: true }));
          speakNext(pos + 1);
        },
        clearPlaying
      );
    };

    speakNext(0);
  };

  const renderJapaneseText = (text: string) => {
    if (!vocabRegex || (!highlightVocab && !showFurigana)) return text;
    const parts = text.split(vocabRegex);
    return parts.map((part, i) => {
      const vocabItem = vocabMap.get(part);
      if (!vocabItem) return <span key={i}>{part}</span>;
      const isActive = selectedGloss?.id === vocabItem.id;
      const hasKanji = KANJI_RE.test(part) && vocabItem.reading && vocabItem.reading !== part;

      const content =
        showFurigana && hasKanji ? (
          <ruby className="ruby-align">
            {part}
            <rt className="text-[10px] font-semibold text-[var(--primary-fg)] select-none">
              {vocabItem.reading}
            </rt>
          </ruby>
        ) : (
          part
        );

      if (!highlightVocab) {
        return <span key={i}>{content}</span>;
      }

      return (
        <button
          key={i}
          type="button"
          onClick={() => setSelectedGloss(isActive ? null : vocabItem)}
          title={`${vocabItem.reading} — ${vocabItem.meaning}`}
          className={`inline rounded px-0.5 underline decoration-dotted decoration-[var(--tb-primary)]/60 underline-offset-4 transition-colors cursor-pointer ${
            isActive
              ? "bg-[var(--tb-primary)]/20 text-[var(--primary-fg)] font-bold"
              : "hover:bg-[var(--tb-accent-soft)]/70"
          }`}
        >
          {content}
        </button>
      );
    });
  };

  const formatMeta = FORMAT_META[formatSheets[0]?.format ?? activeFormat];

  return (
    <div className="space-y-6" aria-label="Reading and writing section">
      {/* 1. Hero Header, Focus Points & Reader Toolbar */}
      <ContentContainer padding="md" className="rounded-3xl border border-[var(--tb-border)] space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tb-accent-soft)] px-3 py-1 text-xs font-extrabold text-[var(--primary-fg)]">
                <BookOpen size={13} />
                <span>読む・書く</span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${formatMeta.badgeBg} ${formatMeta.badgeText}`}
              >
                {renderFormatIcon(formatSheets[0]?.format ?? activeFormat)}
                <span>
                  {formatMeta.jaLabel} · {formatMeta.label}
                </span>
              </span>
              <StatusBadge variant="neutral">Lesson {lessonNumber} Reading</StatusBadge>
              <span className="rounded-full border border-[var(--tb-border)] bg-[var(--tb-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--tb-text-secondary)]">
                {reading.paragraphs.length} paragraphs · ~{estMinutes} min · {totalChars.toLocaleString()} 字
              </span>
            </div>

            <h3 className="font-japanese text-xl sm:text-2xl font-black text-[var(--tb-text-primary)]">
              {reading.title}
              {reading.titleReading && (
                <span className="ml-2 text-xs sm:text-sm font-semibold text-[var(--tb-text-secondary)]">
                  （{reading.titleReading}）
                </span>
              )}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TextbookButton
              variant={showFurigana ? "primary" : "secondary"}
              size="sm"
              onClick={() => setShowFurigana((prev) => !prev)}
            >
              <span className="font-japanese text-xs font-black">あ</span>
              <span>{showFurigana ? "Furigana: ON" : "Furigana: OFF"}</span>
            </TextbookButton>

            <TextbookButton
              variant="secondary"
              size="sm"
              onClick={() => setShowTranslations((prev) => !prev)}
            >
              {showTranslations ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{showTranslations ? "Hide English" : "Show English"}</span>
            </TextbookButton>

            {playingParaIdx !== null ? (
              <TextbookButton variant="primary" size="sm" onClick={stopPassagePlayback}>
                <Square size={13} />
                <span>Stop Audio</span>
              </TextbookButton>
            ) : (
              <TextbookButton
                variant="primary"
                size="sm"
                onClick={() => playFromParagraph(0)}
              >
                <Play size={13} />
                <span>Listen All</span>
              </TextbookButton>
            )}

            {hasAnyActivities && (
              <TextbookButton
                variant={showQuestionsPanel ? "primary" : "secondary"}
                size="sm"
                onClick={() => setShowQuestionsPanel((prev) => !prev)}
              >
                <ClipboardList size={13} />
                <span>
                  {showQuestionsPanel ? "Hide Questions & Answers" : "Questions & Answers"}
                </span>
                {showQuestionsPanel ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </TextbookButton>
            )}
          </div>
        </div>

        {/* Reading Progress & Compact Controls Strip */}
        <div className="rounded-2xl border border-[var(--tb-border)] bg-[var(--tb-bg)]/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[var(--tb-text-secondary)]">
              Reading Progress:{" "}
              <strong className="text-[var(--tb-text-primary)]">
                {readCount} / {reading.paragraphs.length}
              </strong>{" "}
              paragraphs read
            </span>
            <span className="font-extrabold text-[var(--primary-fg)]">{readPct}%</span>
          </div>
          <ProgressBar value={readPct} />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-xl border border-[var(--tb-border)] bg-[var(--tb-surface)] p-0.5"
                role="group"
                aria-label="Writing direction"
              >
                <button
                  type="button"
                  onClick={() => setWritingDirection("horizontal")}
                  className={`tb-focus-ring inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    writingDirection === "horizontal"
                      ? "bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                      : "text-[var(--tb-text-secondary)]"
                  }`}
                >
                  <AlignJustify size={12} />
                  <span>横書き Horizontal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWritingDirection("vertical")}
                  className={`tb-focus-ring inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    writingDirection === "vertical"
                      ? "bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                      : "text-[var(--tb-text-secondary)]"
                  }`}
                >
                  <Columns2 size={12} />
                  <span>縦書き Vertical</span>
                </button>
              </div>

              {writingDirection === "horizontal" && (
                <div className="inline-flex rounded-xl border border-[var(--tb-border)] bg-[var(--tb-surface)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setLayout("stacked")}
                    className={`tb-focus-ring inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      layout === "stacked"
                        ? "bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                        : "text-[var(--tb-text-secondary)]"
                    }`}
                  >
                    <Rows3 size={12} />
                    <span>Stacked</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayout("split")}
                    className={`tb-focus-ring inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      layout === "split"
                        ? "bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                        : "text-[var(--tb-text-secondary)]"
                    }`}
                  >
                    <Columns2 size={12} />
                    <span>Parallel</span>
                  </button>
                </div>
              )}

              <div className="inline-flex rounded-xl border border-[var(--tb-border)] bg-[var(--tb-surface)] p-0.5">
                {(["sm", "md", "lg"] as FontScale[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontScale(sz)}
                    className={`tb-focus-ring rounded-lg px-2 py-1 text-xs font-bold uppercase cursor-pointer ${
                      fontScale === sz
                        ? "bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                        : "text-[var(--tb-text-secondary)]"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              {vocabulary.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setHighlightVocab((prev) => !prev);
                    setSelectedGloss(null);
                  }}
                  className={`tb-focus-ring inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                    highlightVocab
                      ? "border-[var(--tb-primary)] bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                      : "border-[var(--tb-border)] bg-[var(--tb-surface)] text-[var(--tb-text-secondary)]"
                  }`}
                >
                  <Highlighter size={12} />
                  <span>Vocab Gloss ({vocabulary.length})</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="reading-container-format"
                className="text-[11px] font-bold text-[var(--tb-text-secondary)]"
              >
                Container:
              </label>
              <select
                id="reading-container-format"
                aria-label="Reading container style"
                value={formatOverride}
                onChange={(e) =>
                  setFormatOverride(e.target.value as BookReadingFormat | "auto")
                }
                className="rounded-xl border border-[var(--tb-border)] bg-[var(--tb-surface)] px-2.5 py-1 text-xs font-bold text-[var(--tb-text-primary)] cursor-pointer"
              >
                <option value="auto">
                  Auto ({FORMAT_META[detectedFormat].jaLabel})
                </option>
                {(Object.keys(FORMAT_META) as BookReadingFormat[]).map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {FORMAT_META[fmt].jaLabel} — {FORMAT_META[fmt].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </ContentContainer>

      {/* Authentic Format-Specific Reading Material (読みましょう) */}
      <ContentContainer
        padding="md"
        className="rounded-3xl border border-[var(--tb-border)] bg-[var(--tb-surface)] space-y-5"
      >
        {/* Top Passage Selector & Credit Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tb-border)] pb-3.5">
          <div className="space-y-1">
            <h4 className="text-base sm:text-lg font-black text-[var(--tb-text-primary)]">
              3. 読みましょう — <span className="font-japanese">{reading.title}</span>
            </h4>
            {reading.sourceCredit && (
              <p className="text-[11px] text-[var(--tb-text-secondary)] font-japanese">
                {reading.sourceCredit}
              </p>
            )}
          </div>

          {passageGroups.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActivePassageGroup("all")}
                className={`tb-focus-ring rounded-xl border px-3 py-1 text-xs font-bold cursor-pointer ${
                  activePassageGroup === "all"
                    ? "border-[var(--tb-primary)] bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                    : "border-[var(--tb-border)] bg-[var(--tb-bg)]/60 text-[var(--tb-text-secondary)]"
                }`}
              >
                All ({reading.paragraphs.length})
              </button>
              {passageGroups.map((grp) => (
                <button
                  key={grp.key}
                  type="button"
                  onClick={() => setActivePassageGroup(grp.key)}
                  className={`tb-focus-ring rounded-xl border px-3 py-1 font-japanese text-xs font-bold cursor-pointer ${
                    activePassageGroup === grp.key
                      ? "border-[var(--tb-primary)] bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                      : "border-[var(--tb-border)] bg-[var(--tb-bg)]/60 text-[var(--tb-text-secondary)]"
                  }`}
                >
                  {grp.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Instant Vocabulary Gloss Card */}
        {selectedGloss && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--tb-primary)]/50 bg-[var(--tb-accent-soft)]/35 p-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <AudioButton
                text={selectedGloss.word}
                mode="vocab"
                size="sm"
                label={selectedGloss.word}
              />
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-japanese text-base font-black text-[var(--tb-text-primary)]">
                    {selectedGloss.word}
                  </span>
                  <span className="font-japanese text-xs font-semibold text-[var(--primary-fg)]">
                    [{selectedGloss.reading}]
                  </span>
                  <span className="rounded-md bg-[var(--tb-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--tb-text-secondary)]">
                    {selectedGloss.type}
                  </span>
                </div>
                <p className="text-xs text-[var(--tb-text-primary)] mt-0.5">
                  {selectedGloss.meaning}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onSelectVocab && (
                <TextbookButton
                  variant="secondary"
                  size="sm"
                  onClick={() => onSelectVocab(selectedGloss)}
                >
                  <span>Full Card</span>
                </TextbookButton>
              )}
              <button
                type="button"
                aria-label="Close vocabulary gloss"
                onClick={() => setSelectedGloss(null)}
                className="rounded-lg p-1 text-[var(--tb-text-secondary)] hover:bg-[var(--tb-surface)] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Format-Specific Reading Sheets */}
        <div className="space-y-5">
          {formatSheets.map((sheet, sheetIdx) => (
            <ReadingFormatSheet
              key={`${sheet.format}-${sheetIdx}`}
              format={sheet.format}
              lessonNumber={lessonNumber}
              title={reading.title}
              items={sheet.items}
              writingDirection={writingDirection}
              layout={layout}
              fontScaleClass={FONT_SCALE_CLASSES[fontScale]}
              showTranslations={showTranslations}
              peekedEn={peekedEn}
              readParagraphs={readParagraphs}
              likedPosts={likedPosts}
              playingParaIdx={playingParaIdx}
              playingSentenceIdx={playingSentenceIdx}
              renderJapaneseText={renderJapaneseText}
              onTogglePeekEn={(idx) =>
                setPeekedEn((prev) => ({ ...prev, [idx]: !prev[idx] }))
              }
              onToggleRead={(idx) =>
                setReadParagraphs((prev) => ({ ...prev, [idx]: !prev[idx] }))
              }
              onToggleLike={(idx) =>
                setLikedPosts((prev) => ({ ...prev, [idx]: !prev[idx] }))
              }
              onPlayFromParagraph={playFromParagraph}
              onPlayParagraph={playSingleParagraph}
            />
          ))}
        </div>
      </ContentContainer>

      {/* Toggleable Questions & Answers Tabs (hidden by default for distraction-free reading) */}
      {hasAnyActivities && !showQuestionsPanel && (
        <ContentContainer
          padding="sm"
          className="rounded-2xl border border-dashed border-[var(--tb-border-strong)] bg-[var(--tb-bg)]/50"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 py-1">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-black text-[var(--tb-text-primary)]">
                問題・ことばチェック・解答 (Questions &amp; Answers)
              </p>
              <p className="text-[11px] text-[var(--tb-text-secondary)]">
                Hidden by default so you can focus on reading. Click to open questions, vocabulary checks, and answers.
              </p>
            </div>
            <TextbookButton
              variant="primary"
              size="sm"
              onClick={() => setShowQuestionsPanel(true)}
            >
              <ClipboardList size={13} />
              <span>Show Questions &amp; Answers</span>
              <ChevronDown size={13} />
            </TextbookButton>
          </div>
        </ContentContainer>
      )}

      {hasAnyActivities && showQuestionsPanel && (
        <div className="space-y-4">
          <ContentContainer
            padding="sm"
            className="rounded-2xl border border-[var(--tb-border)] bg-[var(--tb-surface)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Questions and answers sections">
                {hasComprehension && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeQaTab === "comprehension"}
                    onClick={() => setActiveQaTab("comprehension")}
                    className={`tb-focus-ring rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                      activeQaTab === "comprehension"
                        ? "border-[var(--tb-primary)] bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                        : "border-[var(--tb-border)] bg-[var(--tb-bg)]/60 text-[var(--tb-text-secondary)] hover:text-[var(--tb-text-primary)]"
                    }`}
                  >
                    答えましょう · Comprehension Q&amp;A ({reading.comprehensionQuestions.length})
                  </button>
                )}
                {hasVocabChecks && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeQaTab === "vocab"}
                    onClick={() => setActiveQaTab("vocab")}
                    className={`tb-focus-ring rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                      activeQaTab === "vocab"
                        ? "border-[var(--tb-primary)] bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                        : "border-[var(--tb-border)] bg-[var(--tb-bg)]/60 text-[var(--tb-text-secondary)] hover:text-[var(--tb-text-primary)]"
                    }`}
                  >
                    ことばチェック · Vocabulary Check ({reading.vocabChecks.length})
                  </button>
                )}
                {hasWarmupOrPoints && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeQaTab === "warmup"}
                    onClick={() => setActiveQaTab("warmup")}
                    className={`tb-focus-ring rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                      activeQaTab === "warmup"
                        ? "border-[var(--tb-primary)] bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                        : "border-[var(--tb-border)] bg-[var(--tb-bg)]/60 text-[var(--tb-text-secondary)] hover:text-[var(--tb-text-primary)]"
                    }`}
                  >
                    ポイント・予習 · Focus &amp; Warm-up
                  </button>
                )}
              </div>

              <TextbookButton
                variant="secondary"
                size="sm"
                onClick={() => setShowQuestionsPanel(false)}
              >
                <ChevronUp size={13} />
                <span>Hide Q&amp;A</span>
              </TextbookButton>
            </div>
          </ContentContainer>

          {activeQaTab === "comprehension" && hasComprehension && (
            <ReadingComprehensionPanel reading={reading} />
          )}

          {activeQaTab === "vocab" && hasVocabChecks && (
            <ContentContainer padding="md" className="rounded-3xl border border-[var(--tb-border)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-black text-[var(--tb-text-primary)]">
                    ことばをチェックしましょう (Vocabulary in Context)
                  </h4>
                  <p className="text-xs text-[var(--tb-text-secondary)]">
                    Select a blank below, then pick the matching word from the bank.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {vocabChecked && (
                    <StatusBadge
                      variant={correctVocabCount === reading.vocabChecks.length ? "mastered" : "in-progress"}
                    >
                      {correctVocabCount} / {reading.vocabChecks.length} Correct
                    </StatusBadge>
                  )}
                  <TextbookButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setVocabAnswers({});
                      setVocabChecked(false);
                      setActiveVocabId(reading.vocabChecks[0]?.id ?? null);
                    }}
                  >
                    <RotateCcw size={13} />
                    <span>Reset</span>
                  </TextbookButton>
                  <TextbookButton
                    variant="primary"
                    size="sm"
                    onClick={() => setVocabChecked(true)}
                  >
                    <Check size={13} />
                    <span>Check Answers</span>
                  </TextbookButton>
                </div>
              </div>

              {normalizedBank.length > 0 && (
                <div className="flex flex-wrap gap-2 rounded-2xl border border-dashed border-[var(--tb-border)] bg-[var(--tb-bg)]/50 p-3">
                  {normalizedBank.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAssignVocabWord(chip.value)}
                      className="tb-focus-ring rounded-xl border border-[var(--tb-border-strong)] bg-[var(--tb-surface)] px-3 py-1.5 font-japanese text-xs font-bold text-[var(--tb-text-primary)] hover:border-[var(--tb-primary)] hover:bg-[var(--tb-accent-soft)] transition-colors cursor-pointer"
                    >
                      {chip.raw}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2.5">
                {reading.vocabChecks.map((item, idx) => {
                  const userAns = vocabAnswers[item.id] ?? "";
                  const isCorrect = vocabChecked && userAns.trim() === item.answer.trim();
                  const isWrong = vocabChecked && Boolean(userAns) && !isCorrect;
                  const isSelected = activeVocabId === item.id;

                  return (
                    <div
                      key={item.id}
                      onClick={() => setActiveVocabId(item.id)}
                      className={`rounded-2xl border p-3 transition-colors cursor-pointer ${
                        isCorrect
                          ? "border-emerald-500/50 bg-emerald-500/5"
                          : isWrong
                          ? "border-rose-500/50 bg-rose-500/5"
                          : isSelected
                          ? "border-[var(--tb-primary)] bg-[var(--tb-accent-soft)]/25"
                          : "border-[var(--tb-border)] bg-[var(--tb-bg)]/30"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-japanese text-sm leading-relaxed text-[var(--tb-text-primary)]">
                          <span className="font-bold text-[var(--tb-text-secondary)] mr-2">
                            {idx + 1})
                          </span>
                          {item.prompt.split(/[（(][\s　]*[）)]/).map((part, pIdx, arr) => (
                            <span key={pIdx}>
                              {part}
                              {pIdx < arr.length - 1 && (
                                <span className="inline-block min-w-[4.5rem] mx-1 px-2 py-0.5 rounded-lg border border-dashed border-[var(--tb-border-strong)] bg-[var(--tb-surface)] text-center font-bold text-[var(--primary-fg)]">
                                  {userAns || "　　"}
                                </span>
                              )}
                            </span>
                          ))}
                        </p>
                        {vocabChecked && !isCorrect && (
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 font-japanese">
                            Ans: {item.answer}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ContentContainer>
          )}

          {activeQaTab === "warmup" && hasWarmupOrPoints && (
            <ContentContainer padding="md" className="rounded-3xl border border-[var(--tb-border)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {reading.readingPoints.length > 0 && (
                  <div className="rounded-2xl border border-dashed border-[var(--tb-border-strong)] bg-[var(--tb-bg)]/60 p-4 space-y-2">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--primary-fg)]">
                      <Lightbulb size={13} />
                      <span>読むときのポイント (Reading Focus)</span>
                    </p>
                    <ul className="space-y-1.5 text-sm text-[var(--tb-text-primary)] font-japanese">
                      {reading.readingPoints.map((pt, i) => (
                        <li key={i} className="leading-relaxed">
                          ・{pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {reading.warmupQuestions.length > 0 && (
                  <div className="rounded-2xl border border-[var(--tb-border)] bg-[var(--tb-bg)]/40 p-4 space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--tb-text-secondary)]">
                      1. 考えてみましょう (Pre-Reading Discussion)
                    </p>
                    <ol className="space-y-1.5 text-sm text-[var(--tb-text-primary)] font-japanese pl-4 list-decimal">
                      {reading.warmupQuestions.map((q, i) => (
                        <li key={i} className="leading-relaxed">
                          {q}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </ContentContainer>
          )}
        </div>
      )}
    </div>
  );
}
