"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  HelpCircle,
  PenLine,
  Quote,
  RotateCcw,
  Sparkles,
  Tag,
  XCircle,
} from "lucide-react";
import type { BookReadingSection } from "@/data/books";
import {
  isMcqSelectionCorrect,
  parseComprehensionQuestion,
} from "../engine/readingParser";
import { ContentContainer, ProgressBar, StatusBadge, TextbookButton } from "./ui";

export interface ReadingComprehensionPanelProps {
  reading: BookReadingSection;
}

type QuestionFilter = "all" | "reading" | "strategy" | "objective" | "open";

export function ReadingComprehensionPanel({ reading }: ReadingComprehensionPanelProps) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [openDrafts, setOpenDrafts] = useState<Record<string, string>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selfConfidence, setSelfConfidence] = useState<
    Record<string, "got-it" | "review" | undefined>
  >({});
  const [filter, setFilter] = useState<QuestionFilter>("all");
  const [writingDraft, setWritingDraft] = useState("");

  const parsedQuestions = useMemo(
    () =>
      reading.comprehensionQuestions.map((q, idx) => ({
        raw: q,
        index: idx,
        parsed: parseComprehensionQuestion(q),
      })),
    [reading.comprehensionQuestions]
  );

  const objectiveQuestions = useMemo(
    () => parsedQuestions.filter((item) => item.parsed.effectiveType !== "open"),
    [parsedQuestions]
  );

  const openQuestions = useMemo(
    () => parsedQuestions.filter((item) => item.parsed.effectiveType === "open"),
    [parsedQuestions]
  );

  const hasStrategy = parsedQuestions.some((item) => item.parsed.tagKind === "strategy");
  const hasReadingTags = parsedQuestions.some((item) => item.parsed.tagKind === "reading");

  const filteredQuestions = useMemo(() => {
    if (filter === "all") return parsedQuestions;
    if (filter === "strategy") {
      return parsedQuestions.filter((item) => item.parsed.tagKind === "strategy");
    }
    if (filter === "reading") {
      return parsedQuestions.filter((item) => item.parsed.tagKind === "reading");
    }
    if (filter === "objective") {
      return objectiveQuestions;
    }
    return openQuestions;
  }, [filter, parsedQuestions, objectiveQuestions, openQuestions]);

  const autoCorrectCount = useMemo(() => {
    return objectiveQuestions.filter(({ raw, parsed }) => {
      const picked = selections[raw.id];
      if (!picked) return false;
      if (parsed.effectiveType === "true-false") {
        return picked.trim() === raw.answer.trim();
      }
      const opt = parsed.mcqOptions.find((o) => o.raw === picked);
      return opt ? isMcqSelectionCorrect(opt, raw.answer) : picked.trim() === raw.answer.trim();
    }).length;
  }, [objectiveQuestions, selections]);

  const completedCount = useMemo(() => {
    return parsedQuestions.filter(({ raw, parsed }) => {
      if (parsed.effectiveType !== "open") return Boolean(selections[raw.id]);
      return Boolean(openDrafts[raw.id]?.trim()) || Boolean(revealedIds[raw.id]);
    }).length;
  }, [parsedQuestions, selections, openDrafts, revealedIds]);

  const totalCount = parsedQuestions.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const allOpenRevealed =
    openQuestions.length > 0 && openQuestions.every(({ raw }) => Boolean(revealedIds[raw.id]));

  const toggleAllModelAnswers = () => {
    if (allOpenRevealed) {
      setRevealedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const item of openQuestions) next[item.raw.id] = true;
      setRevealedIds(next);
    }
  };

  const resetAll = () => {
    setSelections({});
    setOpenDrafts({});
    setRevealedIds({});
    setSelfConfidence({});
  };

  const appendKeyword = (qId: string, word: string) => {
    setOpenDrafts((prev) => {
      const curr = prev[qId] || "";
      if (curr.includes(word)) return prev;
      const spacer = curr.trim().length > 0 && !/[、。　\s]$/.test(curr) ? "、" : "";
      return { ...prev, [qId]: `${curr}${spacer}${word}` };
    });
  };

  if (reading.comprehensionQuestions.length === 0 && (reading.challengePrompts?.length ?? 0) === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {reading.comprehensionQuestions.length > 0 && (
        <ContentContainer
          padding="md"
          className="rounded-3xl border border-[var(--tb-border)] bg-[var(--tb-surface)] shadow-sm space-y-5"
        >
          {/* Dashboard Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--tb-border)] pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tb-accent-soft)] px-3 py-1 text-xs font-extrabold text-[var(--primary-fg)]">
                  <BookOpen size={13} />
                  <span>答えましょう</span>
                </span>
                <h4 className="text-base sm:text-lg font-black text-[var(--tb-text-primary)]">
                  4. 答えましょう (Reading Comprehension)
                </h4>
              </div>
              <p className="text-xs text-[var(--tb-text-secondary)]">
                Check factual understanding with quick drills, then draft summaries using the keyword hints before checking model answers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {objectiveQuestions.length > 0 && (
                <StatusBadge
                  variant={
                    autoCorrectCount === objectiveQuestions.length ? "mastered" : "in-progress"
                  }
                >
                  {autoCorrectCount} / {objectiveQuestions.length} Auto-Graded
                </StatusBadge>
              )}
              <StatusBadge variant={completedCount === totalCount ? "mastered" : "neutral"}>
                {completedCount} / {totalCount} Completed
              </StatusBadge>
              {openQuestions.length > 0 && (
                <TextbookButton variant="secondary" size="sm" onClick={toggleAllModelAnswers}>
                  {allOpenRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{allOpenRevealed ? "Hide All Answers" : "Show All Answers"}</span>
                </TextbookButton>
              )}
              <TextbookButton variant="secondary" size="sm" onClick={resetAll}>
                <RotateCcw size={13} />
                <span>Reset</span>
              </TextbookButton>
            </div>
          </div>

          {/* Progress & Filters */}
          <div className="space-y-3">
            <ProgressBar value={progressPct} />

            {(hasStrategy ||
              hasReadingTags ||
              (objectiveQuestions.length > 0 && openQuestions.length > 0)) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "all", label: `All (${totalCount})`, show: true },
                    {
                      id: "objective",
                      label: `○/× & Quiz (${objectiveQuestions.length})`,
                      show: objectiveQuestions.length > 0,
                    },
                    {
                      id: "open",
                      label: `Written / Oral (${openQuestions.length})`,
                      show: openQuestions.length > 0,
                    },
                    {
                      id: "reading",
                      label: "読み物まとめ",
                      show: hasReadingTags,
                    },
                    {
                      id: "strategy",
                      label: "読みのストラテジー",
                      show: hasStrategy,
                    },
                  ] as const
                )
                  .filter((f) => f.show)
                  .map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`tb-focus-ring rounded-xl border px-3 py-1 text-xs font-bold cursor-pointer transition-colors ${
                        filter === tab.id
                          ? "border-[var(--tb-primary)] bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                          : "border-[var(--tb-border)] bg-[var(--tb-bg)]/60 text-[var(--tb-text-secondary)] hover:text-[var(--tb-text-primary)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
              </div>
            )}
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {filteredQuestions.map(({ raw: q, index: idx, parsed }) => {
              const chosen = selections[q.id];
              const revealed = Boolean(revealedIds[q.id]);
              const confidence = selfConfidence[q.id];

              const isTf = parsed.effectiveType === "true-false";
              const isMcq = parsed.effectiveType === "mcq";

              const tfIsCorrect = isTf && Boolean(chosen) && chosen.trim() === q.answer.trim();
              const tfIsWrong = isTf && Boolean(chosen) && !tfIsCorrect;

              const selectedMcqOpt = isMcq
                ? parsed.mcqOptions.find((o) => o.raw === chosen)
                : undefined;
              const mcqIsCorrect =
                isMcq && selectedMcqOpt ? isMcqSelectionCorrect(selectedMcqOpt, q.answer) : false;
              const mcqIsWrong = isMcq && Boolean(chosen) && !mcqIsCorrect;

              const leftBorderClass =
                tfIsCorrect || mcqIsCorrect || confidence === "got-it"
                  ? "border-l-4 border-l-emerald-500 border-[var(--tb-border)] bg-emerald-500/[0.03]"
                  : tfIsWrong || mcqIsWrong || confidence === "review"
                  ? "border-l-4 border-l-rose-500 border-[var(--tb-border)] bg-rose-500/[0.03]"
                  : parsed.tagKind === "strategy"
                  ? "border-l-4 border-l-indigo-500/70 border-[var(--tb-border)] bg-indigo-500/[0.02]"
                  : "border-[var(--tb-border)] bg-[var(--tb-bg)]/45";

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-4 sm:p-5 transition-all space-y-3.5 ${leftBorderClass}`}
                >
                  {/* Card Meta Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center justify-center rounded-lg bg-[var(--tb-surface-elevated)] border border-[var(--tb-border)] px-2.5 py-0.5 text-xs font-black text-[var(--tb-text-primary)]">
                        Q{idx + 1}
                      </span>

                      {parsed.tag && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-japanese text-[11px] font-extrabold ${
                            parsed.tagKind === "strategy"
                              ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                              : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                          }`}
                        >
                          {parsed.tagKind === "strategy" ? (
                            <Compass size={11} />
                          ) : (
                            <Tag size={11} />
                          )}
                          <span>{parsed.tag}</span>
                        </span>
                      )}

                      <span className="rounded-md bg-[var(--tb-surface)] border border-[var(--tb-border)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--tb-text-secondary)]">
                        {isTf ? "True / False" : isMcq ? "Multiple Choice" : "Written / Discussion"}
                      </span>
                    </div>

                    {(tfIsCorrect || mcqIsCorrect) && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={14} />
                        <span>{isTf ? `Correct (${q.answer})` : "Correct"}</span>
                      </span>
                    )}
                    {(tfIsWrong || mcqIsWrong) && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-700 dark:text-rose-300">
                        <XCircle size={14} />
                        <span>Answer: {q.answer}</span>
                      </span>
                    )}
                  </div>

                  {/* Optional Source Passage Quote Block (Strategy Questions) */}
                  {parsed.quote && (
                    <blockquote className="rounded-xl border border-indigo-500/25 bg-[var(--tb-surface)] px-4 py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                        <span className="inline-flex items-center gap-1">
                          <Quote size={12} />
                          <span>Passage Excerpt</span>
                        </span>
                        {parsed.quoteRef && <span className="font-japanese">{parsed.quoteRef}</span>}
                      </div>
                      <p className="font-japanese text-xs sm:text-sm leading-relaxed text-[var(--tb-text-primary)]">
                        『{parsed.quote}』
                      </p>
                    </blockquote>
                  )}

                  {/* Question Stem */}
                  <p className="font-japanese text-sm sm:text-[15px] font-semibold text-[var(--tb-text-primary)] leading-relaxed">
                    {parsed.stem}
                  </p>

                  {/* Mode 1: True / False (○ / ×) */}
                  {isTf && (
                    <div className="grid grid-cols-2 gap-2.5 pt-1 max-w-md">
                      {(
                        [
                          { symbol: "○", label: "正しい (True)" },
                          { symbol: "×", label: "まちがい (False)" },
                        ] as const
                      ).map(({ symbol, label }) => {
                        const picked = chosen === symbol;
                        const isRightChoice = q.answer.trim() === symbol;
                        return (
                          <button
                            key={symbol}
                            type="button"
                            aria-label={symbol}
                            onClick={() =>
                              setSelections((prev) => ({ ...prev, [q.id]: symbol }))
                            }
                            className={`tb-focus-ring flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-black transition-all cursor-pointer ${
                              picked
                                ? isRightChoice
                                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shadow-xs"
                                  : "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 shadow-xs"
                                : "border-[var(--tb-border)] bg-[var(--tb-surface)] text-[var(--tb-text-primary)] hover:border-[var(--tb-primary)] hover:bg-[var(--tb-accent-soft)]/30"
                            }`}
                          >
                            <span className="text-base leading-none">{symbol}</span>
                            <span className="font-japanese text-xs font-bold opacity-80">
                              {label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Mode 2: Multiple Choice (Parsed & Explicit) */}
                  {isMcq && (
                    <div
                      className={`grid gap-2 pt-1 ${
                        parsed.mcqOptions.some((o) => o.label.length > 26)
                          ? "grid-cols-1"
                          : "grid-cols-1 sm:grid-cols-2"
                      }`}
                    >
                      {parsed.mcqOptions.map((opt, oIdx) => {
                        const picked = chosen === opt.raw;
                        const isAns = isMcqSelectionCorrect(opt, q.answer);
                        const showAsCorrect = Boolean(chosen) && isAns;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setSelections((prev) => ({ ...prev, [q.id]: opt.raw }))
                            }
                            className={`tb-focus-ring flex items-start gap-2.5 text-left rounded-xl border px-3.5 py-2.5 font-japanese text-xs sm:text-sm transition-all cursor-pointer ${
                              picked
                                ? isAns
                                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-bold"
                                  : "border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200"
                                : showAsCorrect
                                ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                                : "border-[var(--tb-border)] bg-[var(--tb-surface)] text-[var(--tb-text-primary)] hover:border-[var(--tb-primary)] hover:bg-[var(--tb-accent-soft)]/25"
                            }`}
                          >
                            <span
                              className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black uppercase ${
                                picked && isAns
                                  ? "bg-emerald-600 text-white"
                                  : picked && !isAns
                                  ? "bg-rose-600 text-white"
                                  : "bg-[var(--tb-bg)] border border-[var(--tb-border-strong)] text-[var(--tb-text-secondary)]"
                              }`}
                            >
                              {opt.key}
                            </span>
                            <span className="leading-relaxed">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Mode 3: Open / Discussion / Summary */}
                  {!isTf && !isMcq && (
                    <div className="space-y-3">
                      {/* Interactive Keyword Hint Pills */}
                      {parsed.keywords.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-bold text-[var(--tb-text-secondary)] mr-1">
                            Keywords (tap to insert):
                          </span>
                          {parsed.keywords.map((kw) => {
                            const used = (openDrafts[q.id] || "").includes(kw);
                            return (
                              <button
                                key={kw}
                                type="button"
                                onClick={() => appendKeyword(q.id, kw)}
                                className={`tb-focus-ring inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-japanese text-xs font-bold transition-colors cursor-pointer ${
                                  used
                                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : "border-[var(--tb-border-strong)] bg-[var(--tb-surface)] text-[var(--tb-text-primary)] hover:border-[var(--tb-primary)] hover:bg-[var(--tb-accent-soft)]"
                                }`}
                              >
                                {used && <Check size={11} />}
                                <span>{kw}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <textarea
                        rows={2}
                        value={openDrafts[q.id] || ""}
                        onChange={(e) =>
                          setOpenDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Write your Japanese answer or speaking notes here before revealing the model answer..."
                        className="w-full rounded-xl border border-[var(--tb-border)] bg-[var(--tb-surface)] px-3.5 py-2.5 font-japanese text-xs sm:text-sm leading-relaxed text-[var(--tb-text-primary)] placeholder:text-[var(--tb-text-secondary)]/60 focus:outline-none focus:border-[var(--tb-primary)]"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                            }
                            className="tb-focus-ring inline-flex items-center gap-1.5 rounded-xl border border-[var(--tb-border-strong)] bg-[var(--tb-surface)] px-3 py-1.5 text-xs font-extrabold text-[var(--primary-fg)] hover:bg-[var(--tb-accent-soft)] cursor-pointer"
                          >
                            <HelpCircle size={13} />
                            <span>{revealed ? "Hide Model Answer" : "Model Answer"}</span>
                          </button>

                          {revealed && (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelfConfidence((prev) => ({
                                    ...prev,
                                    [q.id]: prev[q.id] === "got-it" ? undefined : "got-it",
                                  }))
                                }
                                className={`tb-focus-ring rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                                  confidence === "got-it"
                                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : "border-[var(--tb-border)] bg-[var(--tb-surface)] text-[var(--tb-text-secondary)]"
                                }`}
                              >
                                ✓ Got it
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setSelfConfidence((prev) => ({
                                    ...prev,
                                    [q.id]: prev[q.id] === "review" ? undefined : "review",
                                  }))
                                }
                                className={`tb-focus-ring rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                                  confidence === "review"
                                    ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                    : "border-[var(--tb-border)] bg-[var(--tb-surface)] text-[var(--tb-text-secondary)]"
                                }`}
                              >
                                ↺ Review
                              </button>
                            </div>
                          )}
                        </div>

                        {(openDrafts[q.id] || "").trim().length > 0 && (
                          <span className="text-[11px] font-semibold text-[var(--tb-text-secondary)]">
                            {(openDrafts[q.id] || "").replace(/\s+/g, "").length} 字
                          </span>
                        )}
                      </div>

                      {revealed && (
                        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 px-3.5 py-2.5 text-xs sm:text-sm font-japanese leading-relaxed text-[var(--tb-text-primary)]">
                          <span className="font-extrabold text-emerald-700 dark:text-emerald-300 mr-2">
                            解答例:
                          </span>
                          {q.answer}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ContentContainer>
      )}

      {/* 5. Writing & Discussion Challenge */}
      {reading.challengePrompts && reading.challengePrompts.length > 0 && (
        <ContentContainer
          padding="md"
          className="rounded-3xl border border-dashed border-[var(--tb-border-strong)] bg-[var(--tb-accent-soft)]/20 space-y-4"
        >
          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--primary-fg)]">
              <Sparkles size={13} />
              <span>5. チャレンジしましょう (Writing & Discussion Challenge)</span>
            </p>
            <ul className="space-y-1.5 text-sm font-japanese text-[var(--tb-text-primary)]">
              {reading.challengePrompts.map((cp, i) => (
                <li key={i} className="leading-relaxed flex gap-2">
                  <span className="text-[var(--primary-fg)] font-bold">・</span>
                  <span>{cp}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 border-t border-[var(--tb-border)]/70 pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[var(--tb-text-secondary)]">
                <PenLine size={13} />
                Composition Scratchpad (作文練習)
              </span>
              <span className="font-bold text-[var(--primary-fg)]">
                {writingDraft.replace(/\s+/g, "").length} 字
              </span>
            </div>
            <textarea
              rows={4}
              value={writingDraft}
              onChange={(e) => setWritingDraft(e.target.value)}
              placeholder="Write your Japanese essay or response here…"
              className="w-full rounded-2xl border border-[var(--tb-border)] bg-[var(--tb-surface)] p-3 font-japanese text-sm leading-relaxed text-[var(--tb-text-primary)] placeholder:text-[var(--tb-text-secondary)]/60 focus:outline-none focus:border-[var(--tb-primary)]"
            />
          </div>
        </ContentContainer>
      )}
    </div>
  );
}
