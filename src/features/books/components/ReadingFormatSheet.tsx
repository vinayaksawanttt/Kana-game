"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  Bookmark,
  BookmarkCheck,
  Compass,
  Eye,
  Heart,
  Mail,
  Megaphone,
  MessageCircle,
  Newspaper,
  Pin,
  Play,
  Repeat2,
  ScrollText,
  Share,
  Sparkles,
  Users,
  Volume2,
} from "lucide-react";
import type { BookReadingFormat, BookReadingParagraph } from "@/data/books";
import { AudioButton } from "@/components/ui/AudioButton";
import {
  extractEmailParts,
  parseParagraphDecorations,
  splitJapaneseSentences,
} from "../engine/readingParser";

export interface IndexedParagraph {
  para: BookReadingParagraph;
  idx: number;
  visiblePos: number;
  format: BookReadingFormat;
}

export interface ReadingFormatSheetProps {
  format: BookReadingFormat;
  lessonNumber: number;
  title: string;
  items: IndexedParagraph[];
  writingDirection: "horizontal" | "vertical";
  layout: "stacked" | "split";
  fontScaleClass: string;
  showTranslations: boolean;
  peekedEn: Record<number, boolean>;
  readParagraphs: Record<number, boolean>;
  likedPosts: Record<number, boolean>;
  playingParaIdx: number | null;
  playingSentenceIdx: number | null;
  renderJapaneseText: (text: string) => ReactNode;
  onTogglePeekEn: (idx: number) => void;
  onToggleRead: (idx: number) => void;
  onToggleLike: (idx: number) => void;
  onPlayFromParagraph: (visiblePos: number) => void;
  onPlayParagraph?: (idx: number) => void;
}

const SPEAKER_BADGE_COLORS = [
  "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
  "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
  "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
];

function getSpeakerTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return SPEAKER_BADGE_COLORS[Math.abs(hash) % SPEAKER_BADGE_COLORS.length];
}

function getSheetShellClasses(format: BookReadingFormat): string {
  switch (format) {
    case "story":
      return "rounded-2xl border border-amber-600/30 bg-[#FCF8EE] dark:bg-[#1E1814] shadow-sm overflow-hidden";
    case "email":
      return "rounded-2xl border border-blue-500/35 bg-[var(--tb-surface-elevated)] shadow-sm overflow-hidden";
    case "letter":
      return "rounded-2xl border border-rose-500/30 border-l-[6px] border-l-rose-500/70 bg-[#FDF8F6] dark:bg-[#22161A] shadow-sm overflow-hidden";
    case "newspaper":
      return "rounded-xl border border-slate-500/45 bg-[#F8F8F5] dark:bg-[#1A1C1E] shadow-sm overflow-hidden";
    case "roundtable":
      return "rounded-2xl border border-violet-500/30 bg-[var(--tb-surface-elevated)] shadow-sm overflow-hidden";
    case "guide":
      return "rounded-2xl border border-emerald-500/35 bg-[var(--tb-surface-elevated)] shadow-sm overflow-hidden";
    case "survey":
      return "rounded-2xl border border-indigo-500/35 bg-[var(--tb-surface-elevated)] shadow-sm overflow-hidden";
    case "ad":
      return "rounded-2xl border-2 border-dashed border-orange-500/55 bg-gradient-to-br from-orange-500/[0.06] via-[var(--tb-surface-elevated)] to-amber-500/[0.05] shadow-sm overflow-hidden";
    case "tweet":
      return "rounded-2xl border border-cyan-500/30 bg-[var(--tb-surface-elevated)] shadow-sm overflow-hidden";
    case "notice":
      return "rounded-2xl border border-teal-500/40 bg-[var(--tb-surface-elevated)] shadow-sm overflow-hidden";
    default:
      return "rounded-2xl border border-[var(--tb-border)] bg-[var(--tb-surface-elevated)] shadow-xs overflow-hidden";
  }
}

export function ReadingFormatSheet({
  format,
  lessonNumber,
  title,
  items,
  writingDirection,
  layout,
  fontScaleClass,
  showTranslations,
  peekedEn,
  readParagraphs,
  likedPosts,
  playingParaIdx,
  playingSentenceIdx,
  renderJapaneseText,
  onTogglePeekEn,
  onToggleRead,
  onToggleLike,
  onPlayFromParagraph,
  onPlayParagraph,
}: ReadingFormatSheetProps) {
  const emailParts =
    format === "email" ? extractEmailParts(items.map((item) => item.para)) : null;

  const paraElementsRef = useRef<Map<number, HTMLElement>>(new Map());
  const activeLineRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (playingParaIdx === null) return;
    const activeEl = activeLineRef.current ?? paraElementsRef.current.get(playingParaIdx);
    if (!activeEl) return;
    const bounds = activeEl.getBoundingClientRect();
    if (writingDirection === "vertical") {
      if (bounds.left < 40 || bounds.right > window.innerWidth - 40) {
        activeEl.scrollIntoView?.({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    } else if (bounds.top < 80 || bounds.bottom > window.innerHeight - 100) {
      activeEl.scrollIntoView?.({ behavior: "smooth", block: "center" });
    }
  }, [playingParaIdx, playingSentenceIdx, writingDirection]);

  const renderSentenceLines = (body: string, isPlayingPara: boolean) => {
    const sentences = splitJapaneseSentences(body);
    return sentences.map((sent, sIdx) => {
      const isActiveLine =
        isPlayingPara && (playingSentenceIdx === null ? sIdx === 0 : playingSentenceIdx === sIdx);
      return (
        <span
          key={sIdx}
          ref={(el) => {
            if (isActiveLine) activeLineRef.current = el;
          }}
          className={`rounded px-1 transition-all duration-200 ${
            isActiveLine
              ? "bg-[var(--tb-accent-soft)] text-[var(--tb-text-primary)] ring-2 ring-[var(--tb-primary)]/35"
              : ""
          }`}
        >
          {renderJapaneseText(sent)}
        </span>
      );
    });
  };

  const renderFormatHeader = () => {
    switch (format) {
      case "email":
        return (
          <div className="border-b border-blue-500/20 bg-blue-500/[0.05] px-5 py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tb-border)]/70 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-rose-400" />
                <span className="size-2.5 rounded-full bg-amber-400" />
                <span className="size-2.5 rounded-full bg-emerald-400" />
                <span className="ml-1.5 inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700 dark:text-blue-300">
                  <Mail size={13} />
                  <span>Inbox · 日本語メール</span>
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[var(--tb-text-secondary)]">
                Lesson {lessonNumber} Mail Client
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-japanese">
              <div className="rounded-xl border border-[var(--tb-border)]/70 bg-[var(--tb-surface)] px-3 py-2">
                <span className="font-bold text-[var(--tb-text-secondary)] mr-2">宛先 (To):</span>
                <span className="font-semibold text-[var(--tb-text-primary)]">
                  {emailParts?.to || "担当の先生"}
                </span>
              </div>
              <div className="rounded-xl border border-[var(--tb-border)]/70 bg-[var(--tb-surface)] px-3 py-2">
                <span className="font-bold text-[var(--tb-text-secondary)] mr-2">件名 (Subject):</span>
                <span className="font-bold text-[var(--tb-text-primary)]">
                  {emailParts?.subject || title}
                </span>
              </div>
            </div>

            {emailParts?.salutation && (
              <p className="font-japanese text-sm font-bold text-[var(--tb-text-primary)] pt-0.5">
                {emailParts.salutation}
              </p>
            )}
          </div>
        );

      case "letter":
        return (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-500/20 bg-rose-500/[0.06] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <ScrollText size={15} className="text-rose-600 dark:text-rose-400" />
              <span className="font-japanese text-xs font-extrabold tracking-widest text-rose-700 dark:text-rose-300">
                和紙便箋 · フォーマル書簡（拝啓／敬具）
              </span>
            </div>
            <span className="rounded-md border border-rose-500/40 bg-[var(--tb-surface)] px-2.5 py-0.5 font-japanese text-[11px] font-black text-rose-700 dark:text-rose-300">
              〒 親展・書留
            </span>
          </div>
        );

      case "newspaper":
        return (
          <div className="border-b-4 border-double border-slate-500/50 bg-slate-500/[0.07] px-5 py-3.5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 px-2.5 py-1 font-japanese text-xs font-black tracking-widest">
                  <Newspaper size={12} />
                  日刊 読解新聞
                </span>
                <span className="font-japanese text-sm font-black text-[var(--tb-text-primary)]">
                  {title}
                </span>
              </div>
              <span className="font-japanese text-[11px] font-bold text-[var(--tb-text-secondary)]">
                第{lessonNumber}課 ・ 朝刊特集
              </span>
            </div>
          </div>
        );

      case "story":
        return (
          <div className="border-b border-amber-600/25 bg-amber-500/[0.06] px-5 py-3 text-center space-y-0.5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-amber-800 dark:text-amber-300">
              ❖ 文庫本リーダー · Literary Bunkobon ❖
            </p>
            <p className="font-japanese text-base font-black text-[var(--tb-text-primary)]">
              『{title}』
            </p>
          </div>
        );

      case "roundtable":
        return (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-500/25 bg-violet-500/[0.06] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Users size={15} className="text-violet-600 dark:text-violet-300" />
              <span className="font-japanese text-xs sm:text-sm font-black text-[var(--tb-text-primary)]">
                座談会・インタビュー · Roundtable Feature
              </span>
            </div>
            <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300">
              {items.length} Turns
            </span>
          </div>
        );

      case "guide":
        return (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/25 bg-emerald-500/[0.06] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Compass size={15} className="text-emerald-600 dark:text-emerald-400" />
              <span className="font-japanese text-xs sm:text-sm font-black text-[var(--tb-text-primary)]">
                生活・文化ガイド · Practical Guidebook
              </span>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
              GUIDE &amp; TIPS
            </span>
          </div>
        );

      case "survey":
        return (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-500/25 bg-indigo-500/[0.06] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <BarChart3 size={15} className="text-indigo-600 dark:text-indigo-400" />
              <span className="font-japanese text-xs sm:text-sm font-black text-[var(--tb-text-primary)]">
                意識調査・統計レポート · Survey Data Brief
              </span>
            </div>
            <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
              RESEARCH BRIEF
            </span>
          </div>
        );

      case "ad":
        return (
          <div className="border-b-2 border-dashed border-orange-500/45 bg-gradient-to-r from-orange-500/15 via-amber-500/10 to-rose-500/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-3 py-1 text-[11px] font-black text-white shadow-xs">
                <Megaphone size={12} />
                SPECIAL FLYER · ご案内
              </span>
              <span className="font-japanese text-sm sm:text-base font-black text-[var(--tb-text-primary)]">
                {title}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--tb-surface)] border border-orange-500/40 px-2.5 py-0.5 font-japanese text-[11px] font-extrabold text-orange-700 dark:text-orange-300">
              <Sparkles size={11} />
              注目情報
            </span>
          </div>
        );

      case "notice":
        return (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-500/30 bg-teal-500/[0.08] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Pin size={15} className="text-teal-600 dark:text-teal-400" />
              <span className="font-japanese text-xs sm:text-sm font-black tracking-wide text-[var(--tb-text-primary)]">
                【お知らせ・掲示板】{title}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md bg-teal-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
              <Bell size={11} />
              OFFICIAL NOTICE
            </span>
          </div>
        );

      case "tweet":
        return (
          <div className="flex items-center justify-between border-b border-cyan-500/20 bg-cyan-500/[0.05] px-5 py-3">
            <div className="flex items-center gap-2">
              <MessageCircle size={15} className="text-cyan-600 dark:text-cyan-400" />
              <span className="text-xs font-extrabold text-[var(--tb-text-primary)]">
                SNS Thread · ポスト連投
              </span>
            </div>
            <span className="text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
              {items.length} Posts
            </span>
          </div>
        );

      default:
        return null;
    }
  };

  if (writingDirection === "vertical") {
    return (
      <div className={getSheetShellClasses(format)}>
        {renderFormatHeader()}
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--tb-text-secondary)]">
            <span>縦書きリーダー (Read Top-to-Bottom, Right-to-Left)</span>
            <span>← Scroll horizontally</span>
          </div>

          <div
            dir="rtl"
            className="w-full overflow-x-auto rounded-xl border border-[var(--tb-border)]/80 bg-[#FDFBF5] dark:bg-[#191513] p-5 sm:p-7 shadow-inner"
          >
            <div
              dir="ltr"
              style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
              className="h-[25rem] sm:h-[31rem] ml-auto space-y-0"
            >
              {items.map(({ para, idx, visiblePos }) => {
                const rawJa =
                  format === "email" && emailParts
                    ? emailParts.cleanedParagraphs[items.findIndex((x) => x.idx === idx)] ?? para.ja
                    : para.ja;
                const parsed = parseParagraphDecorations(rawJa, format);
                const isPlaying = playingParaIdx === idx;
                return (
                  <div
                    key={idx}
                    ref={(el) => {
                      if (el) paraElementsRef.current.set(idx, el);
                      else paraElementsRef.current.delete(idx);
                    }}
                    onClick={() => onPlayFromParagraph(visiblePos)}
                    title="Click paragraph to listen from here"
                    className="px-3 py-1 border-l border-dashed border-[var(--tb-border)]/60 cursor-pointer transition-colors hover:bg-[var(--tb-accent-soft)]/20"
                  >
                    {parsed.sectionBanner && (
                      <p className="font-japanese text-xs font-black text-[var(--primary-fg)] mb-2">
                        【{parsed.sectionBanner}】
                      </p>
                    )}
                    {parsed.subheading ? (
                      <p className="font-japanese text-sm font-black text-[var(--tb-text-primary)] px-2">
                        ◆ {parsed.subheading}
                      </p>
                    ) : (
                      <p
                        lang="ja"
                        className={`font-japanese ${fontScaleClass} text-[var(--tb-text-primary)]`}
                      >
                        <span className="text-[10px] font-bold text-[var(--tb-text-secondary)] mb-1.5 inline-block opacity-75">
                          ({idx + 1})
                        </span>
                        {parsed.speaker && (
                          <strong className="text-[var(--primary-fg)] mr-1">
                            {parsed.speaker}：
                          </strong>
                        )}
                        {renderSentenceLines(parsed.body, isPlaying)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {showTranslations && (
            <div className="rounded-xl border border-[var(--tb-border)] bg-[var(--tb-bg)]/60 p-4 space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--tb-text-secondary)]">
                English Translation Reference
              </p>
              {items.map(
                ({ para, idx }) =>
                  para.en && (
                    <p
                      key={idx}
                      className="text-xs sm:text-sm text-[var(--tb-text-secondary)] leading-relaxed"
                    >
                      <strong className="text-[var(--tb-text-primary)] mr-1.5">
                        {idx + 1}.
                      </strong>
                      {para.en}
                    </p>
                  )
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Horizontal Tweet Thread View
  if (format === "tweet") {
    return (
      <div className={getSheetShellClasses("tweet")}>
        {renderFormatHeader()}
        <div className="divide-y divide-[var(--tb-border)]/70">
          {items.map(({ para, idx, visiblePos }, posInGroup) => {
            const isLiked = Boolean(likedPosts[idx]);
            const isRead = Boolean(readParagraphs[idx]);
            const isPlaying = playingParaIdx === idx;
            const showEnForPara = showTranslations || Boolean(peekedEn[idx]);
            const hasNext = posInGroup < items.length - 1;
            const parsed = parseParagraphDecorations(para.ja, "tweet");

            return (
              <div
                key={idx}
                ref={(el) => {
                  if (el) paraElementsRef.current.set(idx, el);
                  else paraElementsRef.current.delete(idx);
                }}
                className="p-4 sm:p-5 transition-colors duration-200"
              >
                <div className="flex gap-3">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="size-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                      読
                    </div>
                    {hasNext && (
                      <div className="w-0.5 flex-1 bg-cyan-500/35 mt-2 rounded-full" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-japanese text-sm font-black text-[var(--tb-text-primary)]">
                            日本語リーダー公式
                          </span>
                          <span className="inline-flex items-center justify-center size-4 rounded-full bg-cyan-500 text-white text-[10px] font-bold">
                            ✓
                          </span>
                          <span className="text-xs text-[var(--tb-text-secondary)]">
                            @nihongo_l{lessonNumber} · #{idx + 1}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {!showTranslations && para.en && (
                          <button
                            type="button"
                            onClick={() => onTogglePeekEn(idx)}
                            className="rounded-lg border border-[var(--tb-border)] bg-[var(--tb-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--tb-text-secondary)] cursor-pointer"
                          >
                            {peekedEn[idx] ? "Hide EN" : "Peek EN"}
                          </button>
                        )}
                        <AudioButton
                          text={para.ja}
                          mode="sentence"
                          size="sm"
                          onPlay={para.audioSrc && onPlayParagraph ? () => onPlayParagraph(idx) : undefined}
                          label={`Listen to paragraph ${idx + 1}`}
                        />
                      </div>
                    </div>

                    {parsed.sectionBanner && (
                      <span className="inline-block rounded-lg bg-cyan-500/15 px-2.5 py-0.5 font-japanese text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
                        {parsed.sectionBanner}
                      </span>
                    )}

                    <p
                      lang="ja"
                      className={`font-japanese ${fontScaleClass} text-[var(--tb-text-primary)]`}
                    >
                      {renderSentenceLines(parsed.body, isPlaying)}
                    </p>

                    <div className="flex flex-wrap gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      <span>#日本語読解</span>
                      <span>#Lesson{lessonNumber}</span>
                    </div>

                    {showEnForPara && para.en && (
                      <p className="text-xs sm:text-sm text-[var(--tb-text-secondary)] leading-relaxed border-t border-[var(--tb-border)]/60 pt-2">
                        {para.en}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1 text-xs text-[var(--tb-text-secondary)] max-w-md">
                      <button
                        type="button"
                        onClick={() => onPlayFromParagraph(visiblePos)}
                        className="inline-flex items-center gap-1 hover:text-cyan-600 cursor-pointer"
                      >
                        <MessageCircle size={13} />
                        <span>Play thread</span>
                      </button>
                      <span className="inline-flex items-center gap-1">
                        <Repeat2 size={13} />
                        <span>{12 + idx * 3}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleLike(idx)}
                        className={`inline-flex items-center gap-1 cursor-pointer ${
                          isLiked ? "text-rose-500 font-bold" : "hover:text-rose-500"
                        }`}
                      >
                        <Heart size={13} />
                        <span>{48 + idx * 7 + (isLiked ? 1 : 0)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleRead(idx)}
                        className={`inline-flex items-center gap-1 cursor-pointer ${
                          isRead ? "text-emerald-600 font-bold" : "hover:text-emerald-600"
                        }`}
                      >
                        <Share size={13} />
                        <span>{isRead ? "Read ✓" : "Mark read"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Unified Continuous Document Sheet (Horizontal) for Article, Story, Email, Letter, Newspaper, Roundtable, Guide, Survey, Ad, Notice
  const bodyWrapperClass =
    format === "newspaper" && layout === "stacked" && !showTranslations
      ? "p-5 sm:p-7 lg:columns-2 lg:gap-8 space-y-5"
      : "p-5 sm:p-7 divide-y divide-[var(--tb-border)]/45";

  return (
    <div className={getSheetShellClasses(format)}>
      {renderFormatHeader()}

      <div className={bodyWrapperClass}>
        {items.map(({ para, idx, visiblePos }, localPos) => {
          const rawJa =
            format === "email" && emailParts
              ? emailParts.cleanedParagraphs[localPos] ?? para.ja
              : para.ja;
          const parsed = parseParagraphDecorations(rawJa, format);
          const isPlaying = playingParaIdx === idx;
          const isRead = Boolean(readParagraphs[idx]);
          const showEnForPara = showTranslations || Boolean(peekedEn[idx]);

          // Subheading Row (`◆ 見出し`)
          if (parsed.subheading) {
            return (
              <div
                key={idx}
                className="py-3 first:pt-0 break-inside-avoid flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-black ${
                      format === "guide"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : format === "ad"
                        ? "bg-orange-500/15 text-orange-700 dark:text-orange-300"
                        : "bg-[var(--tb-accent-soft)] text-[var(--primary-fg)]"
                    }`}
                  >
                    {format === "guide" ? "POINT" : "◆"}
                  </span>
                  <h5 className="font-japanese text-sm sm:text-base font-black text-[var(--tb-text-primary)]">
                    {parsed.subheading}
                  </h5>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleRead(idx)}
                  className="text-[11px] font-bold text-[var(--tb-text-secondary)] hover:text-emerald-600 cursor-pointer shrink-0"
                >
                  {isRead ? "✓ Read" : "Mark read"}
                </button>
              </div>
            );
          }

          return (
            <div
              key={idx}
              ref={(el) => {
                if (el) paraElementsRef.current.set(idx, el);
                else paraElementsRef.current.delete(idx);
              }}
              className="group py-4 first:pt-0 last:pb-0 break-inside-avoid transition-colors duration-200"
            >
              {/* Section Banner (`読み物1: ...`) */}
              {parsed.sectionBanner && (
                <div className="mb-3 inline-flex items-center gap-2 rounded-xl border border-[var(--tb-border-strong)] bg-[var(--tb-bg)]/80 px-3 py-1">
                  <span className="size-2 rounded-full bg-[var(--tb-primary)]" />
                  <span className="font-japanese text-xs font-black text-[var(--tb-text-primary)]">
                    {parsed.sectionBanner}
                  </span>
                </div>
              )}

              <div className="flex gap-3 sm:gap-4 items-start">
                {/* Quiet Left Margin Gutter */}
                <div className="flex flex-col items-center gap-1.5 pt-1.5 shrink-0 w-7">
                  <span className="text-[11px] font-extrabold tabular-nums text-[var(--tb-text-secondary)]/75">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleRead(idx)}
                    aria-label={isRead ? `Paragraph ${idx + 1} marked read` : `Mark paragraph ${idx + 1} as read`}
                    title={isRead ? "Marked as read" : "Mark paragraph as read"}
                    className={`tb-focus-ring inline-flex size-6 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                      isRead
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                        : "border-[var(--tb-border)] bg-[var(--tb-surface)] text-[var(--tb-text-secondary)]/60 hover:border-[var(--tb-primary)] hover:text-[var(--primary-fg)]"
                    }`}
                  >
                    {isRead ? <BookmarkCheck size={12} /> : <Bookmark size={12} />}
                  </button>
                </div>

                {/* Paragraph Prose + Bilingual Column */}
                <div className="flex-1 min-w-0 space-y-2.5">
                  {/* Speaker Turn Strip for Roundtable / Playing Indicator */}
                  {(parsed.speaker || isPlaying) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {parsed.speaker && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-japanese text-xs font-black ${getSpeakerTone(
                            parsed.speaker
                          )}`}
                        >
                          <Users size={11} />
                          <span>{parsed.speaker}</span>
                        </span>
                      )}
                      {isPlaying && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--primary-fg)]">
                          <Volume2 size={12} />
                          Reading aloud…
                        </span>
                      )}
                    </div>
                  )}

                  <div
                    className={
                      layout === "split" && showEnForPara && para.en
                        ? "grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-start"
                        : "space-y-2"
                    }
                  >
                    <p
                      lang="ja"
                      className={`font-japanese ${fontScaleClass} text-[var(--tb-text-primary)] ${
                        format === "story" ? "indent-[1em]" : ""
                      } ${
                        format === "newspaper" && localPos === 0
                          ? "first-letter:text-2xl first-letter:font-black first-letter:mr-0.5"
                          : ""
                      } ${
                        format === "roundtable" && parsed.speaker
                          ? "border-l-2 border-violet-500/35 pl-3"
                          : ""
                      }`}
                    >
                      {renderSentenceLines(parsed.body, isPlaying)}
                    </p>

                    {showEnForPara && para.en && (
                      <p
                        className={`text-xs sm:text-sm text-[var(--tb-text-secondary)] leading-relaxed ${
                          layout === "split"
                            ? "md:border-l md:border-[var(--tb-border)]/70 md:pl-4"
                            : "rounded-xl bg-[var(--tb-bg)]/55 px-3.5 py-2.5 border border-[var(--tb-border)]/50"
                        }`}
                      >
                        {para.en}
                      </p>
                    )}
                  </div>

                  {/* Unobtrusive Inline Footer Controls */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5 opacity-80 sm:opacity-65 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <AudioButton
                      text={para.ja}
                      mode="sentence"
                      size="sm"
                      onPlay={onPlayParagraph ? () => onPlayParagraph(idx) : undefined}
                      label={`Listen to paragraph ${idx + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => onPlayFromParagraph(visiblePos)}
                      title="Listen continuously from this paragraph"
                      className="tb-focus-ring inline-flex items-center gap-1 rounded-lg border border-[var(--tb-border)] bg-[var(--tb-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--tb-text-secondary)] hover:text-[var(--primary-fg)] cursor-pointer"
                    >
                      <Play size={10} />
                      <span>From here</span>
                    </button>
                    {!showTranslations && para.en && (
                      <button
                        type="button"
                        onClick={() => onTogglePeekEn(idx)}
                        className="tb-focus-ring inline-flex items-center gap-1 rounded-lg border border-[var(--tb-border)] bg-[var(--tb-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--tb-text-secondary)] hover:text-[var(--tb-text-primary)] cursor-pointer"
                      >
                        <Eye size={10} />
                        <span>{peekedEn[idx] ? "Hide EN" : "Peek EN"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Parsed Email Signature Footer */}
        {format === "email" && emailParts?.signoff && (
          <div className="pt-4 mt-2 border-t border-blue-500/20 flex items-center justify-end">
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.04] px-4 py-2 font-japanese text-xs font-semibold text-[var(--tb-text-primary)]">
              {emailParts.signoff}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
