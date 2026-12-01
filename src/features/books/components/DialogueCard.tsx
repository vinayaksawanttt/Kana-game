"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  Play,
  Square,
  Volume2,
  CheckCircle2,
  Mic,
  BookOpen,
  Headphones,
  Users,
  Sparkles,
  Eye,
  EyeOff,
} from "lucide-react";
import { type BookDialogueScene, type BookLesson, type BookVocabItem } from "@/data/books";
import { type DictionaryDataMaps } from "@/data/dictionary";
import { type DialogueLearningMode } from "@/features/books/engine/progress";
import { LevelBadge } from "./ui/Elements";
import { AudioButton } from "@/components/ui/AudioButton";
import { StoryReaderLine } from "@/features/books/components/StoryReaderLine";
import { CharacterAvatar } from "@/features/books/components/CharacterAvatar";
import { getDialogueBackground } from "@/features/books/engine/dialogueBackgrounds";
import { useJapaneseAudio } from "@/hooks/useJapaneseAudio";
import { resolveSentenceAudio } from "@/engine/audio";
import { cn } from "./ui/tokens";

export function getSpeakerTheme(speakerJa: string) {
  const s = speakerJa.trim();
  const initial =
    s.replace(/^[木村|田中|山下|鈴木|佐藤]/, "").charAt(0) || s.charAt(0);

  if (s.includes("たけし") || s.includes("Takeshi")) {
    return {
      gradient: "from-sky-500 to-blue-600 text-white",
      tag: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
      bubbleBorder: "border-sky-500/30",
      bubbleBg: "bg-sky-50/30 dark:bg-sky-950/20",
      initial,
    };
  }
  if (s.includes("メアリー") || s.includes("Mary")) {
    return {
      gradient: "from-rose-500 to-pink-600 text-white",
      tag: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
      bubbleBorder: "border-rose-500/30",
      bubbleBg: "bg-rose-50/30 dark:bg-rose-950/20",
      initial,
    };
  }
  if (s.includes("先生") || s.includes("山下")) {
    return {
      gradient: "from-emerald-500 to-teal-700 text-white",
      tag: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
      bubbleBorder: "border-emerald-500/30",
      bubbleBg: "bg-emerald-50/30 dark:bg-emerald-950/20",
      initial,
    };
  }
  if (s.includes("店") || s.includes("ウェイター") || s.includes("員")) {
    return {
      gradient: "from-amber-500 to-orange-600 text-white",
      tag: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
      bubbleBorder: "border-amber-500/30",
      bubbleBg: "bg-amber-50/30 dark:bg-amber-950/20",
      initial,
    };
  }
  if (s.includes("ロバート") || s.includes("Robert")) {
    return {
      gradient: "from-cyan-500 to-blue-600 text-white",
      tag: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25",
      bubbleBorder: "border-cyan-500/30",
      bubbleBg: "bg-cyan-50/30 dark:bg-cyan-950/20",
      initial,
    };
  }
  if (s.includes("スー") || s.includes("Sue") || s.includes("ソラ")) {
    return {
      gradient: "from-violet-500 to-purple-600 text-white",
      tag: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25",
      bubbleBorder: "border-violet-500/30",
      bubbleBg: "bg-violet-50/30 dark:bg-violet-950/20",
      initial,
    };
  }

  const hash = s.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const fallbacks = [
    {
      gradient: "from-indigo-500 to-blue-600 text-white",
      tag: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25",
      bubbleBorder: "border-indigo-500/30",
      bubbleBg: "bg-indigo-50/30 dark:bg-indigo-950/20",
      initial,
    },
    {
      gradient: "from-teal-500 to-emerald-600 text-white",
      tag: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25",
      bubbleBorder: "border-teal-500/30",
      bubbleBg: "bg-teal-50/30 dark:bg-teal-950/20",
      initial,
    },
    {
      gradient: "from-fuchsia-500 to-pink-600 text-white",
      tag: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/25",
      bubbleBorder: "border-fuchsia-500/30",
      bubbleBg: "bg-fuchsia-50/30 dark:bg-fuchsia-950/20",
      initial,
    },
    {
      gradient: "from-amber-500 to-yellow-600 text-white",
      tag: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
      bubbleBorder: "border-amber-500/30",
      bubbleBg: "bg-amber-50/30 dark:bg-amber-950/20",
      initial,
    },
  ];
  return fallbacks[hash % fallbacks.length];
}

export type DialoguePresentationMode = "transcript" | "playback";
export type PlaybackStatus = "idle" | "playing" | "paused" | "completed" | "error";

export interface DialogueCardProps {
  scene: BookDialogueScene;
  lesson: BookLesson;
  bookId?: string;
  level: string;
  showEnglish: boolean;
  tapLookupEnabled: boolean;
  isPlayingScene?: boolean;
  playingLineIndex?: number;
  dictMaps: DictionaryDataMaps | null;
  kuromojiLineMap: Record<
    string,
    Array<{
      surface_form: string;
      basic_form?: string;
      reading?: string;
      pos?: string;
    }>
  >;
  learningMode?: DialogueLearningMode;
  isCompleted?: boolean;
  narratorEnabled?: boolean;
  onToggleNarrator?: () => void;
  onToggleComplete?: () => void;
  onTogglePlayScene?: () => void;
  onStartRoleplay: () => void;
  onSelectVocab?: (vocabItem: BookVocabItem) => void;
  className?: string;
}

export function DialogueCard({
  scene,
  lesson,
  bookId,
  level,
  showEnglish,
  tapLookupEnabled,
  isPlayingScene = false,
  playingLineIndex = -1,
  dictMaps,
  kuromojiLineMap,
  learningMode = "reading",
  isCompleted = false,
  narratorEnabled,
  onToggleNarrator,
  onToggleComplete,
  onTogglePlayScene,
  onStartRoleplay,
  onSelectVocab,
  className,
}: DialogueCardProps) {
  const uniqueSpeakers = useMemo(
    () => Array.from(new Set(scene.lines.map((l) => l.speakerJa))),
    [scene.lines]
  );

  // Standalone playback fallback state (used only when onTogglePlayScene is omitted)
  const [localPlayingIndex, setLocalPlayingIndex] = useState<number>(-1);
  const [localIsPlaying, setLocalIsPlaying] = useState<boolean>(false);
  const [localNarratorEnabled, setLocalNarratorEnabled] = useState<boolean>(true);
  const isNarratorEnabled = narratorEnabled ?? localNarratorEnabled;
  const handleToggleNarrator = useCallback(() => {
    if (onToggleNarrator) {
      onToggleNarrator();
    } else {
      setLocalNarratorEnabled((prev) => !prev);
    }
  }, [onToggleNarrator]);

  // Transcript state
  const [revealedEnglishLines, setRevealedEnglishLines] = useState<
    Record<number, boolean>
  >({});
  const [selectedRole, setSelectedRole] = useState<string>(
    uniqueSpeakers[0] || ""
  );

  // Audio system singleton
  const {
    playSentenceAsync,
    preloadSentenceAudio,
    stopAudio,
    isPlaying: isAudioPlaying,
    activeKey,
  } = useJapaneseAudio();

  // Eagerly preload the narrator intro & opening lines of the scene so clicking "Play Full Scene"
  // starts speaking immediately from syllable 1 without network/decode clipping
  useEffect(() => {
    if (typeof preloadSentenceAudio !== "function") return;
    if (scene.introAudioSrc) {
      preloadSentenceAudio(scene.introJa || scene.setting || "", scene.introAudioSrc);
    }
    const linesToWarm = scene.lines.slice(0, 3);
    for (const line of linesToWarm) {
      preloadSentenceAudio(line.ja, line.audioSrc);
    }
  }, [preloadSentenceAudio, scene.id, scene.introAudioSrc, scene.introJa, scene.lines, scene.setting]);

  const playbackRunIdRef = useRef<number>(0);
  const playLineStepRef = useRef<(index: number, currentRunId: number) => Promise<void>>(async () => {});
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneBackgroundUrl = getDialogueBackground(scene.id, bookId);

  // Unified playback state (`playingLineIndex === -1` while `isPlaying` indicates Narrator Intro phase)
  const isPlaying = Boolean(isPlayingScene) || localIsPlaying;
  const activeSentenceIndex = isPlayingScene
    ? playingLineIndex ?? -1
    : localPlayingIndex;
  const isNarratingIntro = isPlaying && activeSentenceIndex < 0;

  // Standalone playback progression function (fallback when onTogglePlayScene is omitted)
  const playLineStep = useCallback(
    async (index: number, currentRunId: number) => {
      if (currentRunId !== playbackRunIdRef.current) return;
      if (index >= scene.lines.length) {
        setLocalIsPlaying(false);
        setLocalPlayingIndex(-1);
        if (!isCompleted && onToggleComplete) {
          onToggleComplete();
        }
        return;
      }

      setLocalPlayingIndex(index);
      setLocalIsPlaying(true);

      const line = scene.lines[index];
      const nextLine = scene.lines[index + 1];
      if (nextLine && typeof preloadSentenceAudio === "function") {
        preloadSentenceAudio(nextLine.ja, nextLine.audioSrc);
      }
      try {
        await playSentenceAsync(line.ja, {
          audioSrc: line.audioSrc,
          rate: 1.0,
        });
      } catch {
        if (currentRunId !== playbackRunIdRef.current) return;
        const textDuration = Math.max(1600, line.ja.length * 120);
        await new Promise((r) => setTimeout(r, textDuration));
      }

      if (currentRunId !== playbackRunIdRef.current) return;

      // Natural pause between dialogue turns
      await new Promise((r) => setTimeout(r, 450));

      if (currentRunId !== playbackRunIdRef.current) return;

      void playLineStepRef.current(index + 1, currentRunId);
    },
    [isCompleted, onToggleComplete, playSentenceAsync, preloadSentenceAudio, scene.lines]
  );

  useEffect(() => {
    playLineStepRef.current = playLineStep;
  }, [playLineStep]);

  // Play / Stop Full Scene Action
  const handlePlayToggle = useCallback(() => {
    if (onTogglePlayScene) {
      // Parent manages sequential playback through togglePlayFullScene
      onTogglePlayScene();
      return;
    }

    // Local standalone playback
    if (localIsPlaying) {
      playbackRunIdRef.current += 1;
      stopAudio();
      setLocalIsPlaying(false);
      setLocalPlayingIndex(-1);
    } else {
      playbackRunIdRef.current += 1;
      const currentRun = playbackRunIdRef.current;
      stopAudio();
      if (isNarratorEnabled && scene.introAudioSrc) {
        setLocalPlayingIndex(-1);
        setLocalIsPlaying(true);
        void (async () => {
          try {
            await playSentenceAsync(scene.introJa || scene.setting || "", {
              audioSrc: scene.introAudioSrc,
              rate: 1.0,
            });
          } catch {
            // Fall through gracefully into line 0
          }
          if (currentRun !== playbackRunIdRef.current) return;
          await new Promise((r) => setTimeout(r, 250));
          if (currentRun !== playbackRunIdRef.current) return;
          void playLineStep(0, currentRun);
        })();
      } else {
        setLocalPlayingIndex(0);
        setLocalIsPlaying(true);
        void playLineStep(0, currentRun);
      }
    }
  }, [isNarratorEnabled, localIsPlaying, onTogglePlayScene, playLineStep, playSentenceAsync, scene.introAudioSrc, scene.introJa, scene.setting, stopAudio]);

  // Displayed lines:
  // While Narrator Intro plays (`activeSentenceIndex < 0`), render all lines subtly behind the blur overlay.
  // Once normal playback starts (`activeSentenceIndex >= 0`), reveal lines progressively one by one.
  const displayedLines = useMemo(() => {
    if (isPlaying) {
      if (activeSentenceIndex < 0) {
        return scene.lines;
      }
      const count = Math.max(1, activeSentenceIndex + 1);
      return scene.lines.slice(0, count);
    }
    return scene.lines;
  }, [isPlaying, activeSentenceIndex, scene.lines]);

  // Auto-scroll chat box smoothly down as new lines are added during playback
  useEffect(() => {
    if (isPlaying && containerRef.current) {
      if (typeof containerRef.current.scrollTo === "function") {
        containerRef.current.scrollTo({
          top: containerRef.current.scrollHeight,
          behavior: "smooth",
        });
      } else {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    }
  }, [isPlaying, displayedLines.length, activeSentenceIndex]);

  // Cleanup on unmount or scene change
  useEffect(() => {
    return () => {
      playbackRunIdRef.current += 1;
      stopAudio();
    };
  }, [scene.id, stopAudio]);

  // Detect lesson vocabulary words that appear in this dialogue scene
  const matchingVocabItems = useMemo(() => {
    if (!lesson.vocabulary || lesson.vocabulary.length === 0) return [];
    const fullText = scene.lines.map((l) => l.ja).join(" ");
    return lesson.vocabulary.filter((v) => {
      const cleanWord = v.word.trim();
      return cleanWord.length > 0 && fullText.includes(cleanWord);
    });
  }, [lesson.vocabulary, scene.lines]);

  const toggleLineEnglish = (idx: number) => {
    setRevealedEnglishLines((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div
      className={cn(
        "overflow-hidden border border-[var(--tb-border)] rounded-3xl bg-[var(--tb-surface)] shadow-xs transition-all",
        isPlaying && "ring-1 ring-[var(--tb-primary)]/30",
        className
      )}
    >
      {/* ------------------------------------------------------------------ */}
      {/* Dialogue Header                                                    */}
      {/* ------------------------------------------------------------------ */}
      <div className="border-b border-[var(--tb-border)] bg-[var(--surface-overlay)]/70 px-5 sm:px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dialogue Badge */}
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[var(--tb-primary)] to-blue-600 px-3 py-1 text-xs font-black text-white shadow-2xs">
              <Sparkles size={12} />
              <span>Dialogue {scene.sceneNumber}</span>
            </span>

            {/* Total Lines & Level */}
            <span className="text-xs font-bold text-[var(--tb-text-secondary)]">
              {scene.lines.length} lines
            </span>
            {level && <LevelBadge level={level} />}

            {/* Participating Character Portraits Mini Strip */}
            <div className="hidden md:flex items-center gap-1.5 ml-2 border-l border-[var(--tb-border)] pl-3">
              {uniqueSpeakers.map((spk) => {
                const theme = getSpeakerTheme(spk);
                const matchingLine = scene.lines.find((l) => l.speakerJa === spk);
                return (
                  <span
                    key={spk}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-bold font-japanese shadow-2xs transition-all",
                      theme.tag
                    )}
                    title={`${spk}${matchingLine?.speaker ? ` (${matchingLine.speaker})` : ""}`}
                  >
                    <CharacterAvatar
                      speaker={matchingLine?.speaker}
                      speakerJa={spk}
                      bookId={bookId}
                      size="xs"
                      shape="circle"
                      fallbackTheme={theme}
                      className="size-4.5 rounded-full"
                    />
                    <span className="truncate max-w-[70px]">{spk}</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Mark Done Checkbox Button */}
            {onToggleComplete && (
              <button
                type="button"
                onClick={onToggleComplete}
                className={cn(
                  "tb-focus-ring inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
                  isCompleted
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 shadow-2xs"
                    : "border-[var(--tb-border)] bg-[var(--tb-surface)] text-[var(--tb-text-secondary)] hover:border-emerald-500/40 hover:text-emerald-600"
                )}
                aria-label={isCompleted ? "Mark scene as incomplete" : "Mark scene as completed"}
              >
                <CheckCircle2
                  size={14}
                  className={isCompleted ? "text-emerald-500" : "opacity-40"}
                />
                <span className="hidden sm:inline">
                  {isCompleted ? "Completed" : "Mark Done"}
                </span>
              </button>
            )}

            {/* Play / Stop Full Scene Action */}
            <button
              type="button"
              onClick={handlePlayToggle}
              onMouseEnter={() => {
                if (!isPlaying && typeof preloadSentenceAudio === "function") {
                  if (scene.introAudioSrc) {
                    preloadSentenceAudio(scene.introJa || scene.setting || "", scene.introAudioSrc);
                  }
                  for (const line of scene.lines.slice(0, 3)) {
                    preloadSentenceAudio(line.ja, line.audioSrc);
                  }
                }
              }}
              onFocus={() => {
                if (!isPlaying && typeof preloadSentenceAudio === "function") {
                  if (scene.introAudioSrc) {
                    preloadSentenceAudio(scene.introJa || scene.setting || "", scene.introAudioSrc);
                  }
                  for (const line of scene.lines.slice(0, 3)) {
                    preloadSentenceAudio(line.ja, line.audioSrc);
                  }
                }
              }}
              className={cn(
                "tb-focus-ring inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer shadow-2xs",
                isPlaying
                  ? "bg-rose-500 text-white shadow-rose-500/25 animate-pulse"
                  : "border border-[var(--tb-primary)]/40 bg-[var(--tb-accent-soft)] text-[var(--primary-fg)] hover:bg-[var(--tb-primary)] hover:text-white"
              )}
              aria-label={
                isPlaying
                  ? "Stop full scene audio"
                  : "Play full scene audio"
              }
            >
              {isPlaying ? (
                <>
                  <Square size={13} fill="currentColor" />
                  <span>
                    {isNarratingIntro
                      ? "Stop (Intro)"
                      : `Stop (${activeSentenceIndex + 1}/${scene.lines.length})`}
                  </span>
                </>
              ) : (
                <>
                  <Play size={13} fill="currentColor" />
                  <span>Play Full Scene</span>
                </>
              )}
            </button>

            {/* Roleplay Studio Trigger */}
            <button
              type="button"
              onClick={onStartRoleplay}
              className="tb-focus-ring inline-flex items-center gap-1.5 rounded-xl bg-[var(--tb-primary)] px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-[var(--tb-primary-hover)] active:scale-95 transition-all cursor-pointer"
            >
              <Mic size={13} />
              <span>Roleplay & Shadow</span>
            </button>
          </div>
        </div>

        {/* Setting & Narrator ON/OFF Toggle */}
        {(scene.setting || scene.introAudioSrc) && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--tb-text-secondary)]">
            {scene.setting ? (
              <p className="italic flex items-center gap-1.5">
                <span className="font-semibold not-italic text-[var(--tb-text-primary)]">
                  Setting:
                </span>
                <span>{scene.setting}</span>
              </p>
            ) : (
              <span />
            )}
            {scene.introAudioSrc && (
              <button
                type="button"
                role="switch"
                aria-checked={isNarratorEnabled}
                aria-label={isNarratorEnabled ? "Turn narrator off" : "Turn narrator on"}
                onClick={handleToggleNarrator}
                className={cn(
                  "tb-focus-ring inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer shadow-2xs",
                  isNarratorEnabled
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "border-[var(--tb-border)] bg-[var(--tb-surface)] text-[var(--tb-text-secondary)] hover:text-[var(--tb-text-primary)]"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/characters/narrator/neutral.svg"
                  alt=""
                  aria-hidden="true"
                  className="size-3.5 object-contain dark:invert"
                />
                <span>{isNarratorEnabled ? "Narrator: ON" : "Narrator: OFF"}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Mode Special Banners */}
      {learningMode === "listening" && (
        <div className="flex items-center gap-2 border-b border-[var(--tb-border)] bg-amber-500/10 px-5 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-200">
          <Headphones size={15} className="shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>Listening Mode:</strong> English translations are hidden by default to test ear comprehension. Tap <em>Reveal English</em> on any sentence to verify your understanding.
          </span>
        </div>
      )}

      {learningMode === "shadowing" && (
        <div className="flex items-center gap-2 border-b border-[var(--tb-border)] bg-indigo-500/10 px-5 py-2.5 text-xs font-medium text-indigo-800 dark:text-indigo-200">
          <Volume2 size={15} className="shrink-0 text-indigo-600 dark:text-indigo-400" />
          <span>
            <strong>Shadowing Mode:</strong> Listen to the native rhythm and shadow each sentence. Use <em>Roleplay & Shadow</em> to practice recording your own lines.
          </span>
        </div>
      )}

      {learningMode === "roleplay" && (
        <div className="border-b border-[var(--tb-border)] bg-emerald-500/10 px-5 py-2.5 text-xs space-y-2">
          <div className="flex items-center gap-2 font-medium text-emerald-800 dark:text-emerald-200">
            <Users size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong>Roleplay Practice:</strong> Choose a character role below. Your lines will be highlighted with special borders.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="text-[11px] font-bold text-emerald-900 dark:text-emerald-100">
              Practice Role:
            </span>
            {uniqueSpeakers.map((spk) => (
              <button
                key={spk}
                type="button"
                onClick={() => setSelectedRole(spk)}
                className={cn(
                  "tb-focus-ring rounded-lg border px-2.5 py-1 text-xs font-bold font-japanese transition-all cursor-pointer",
                  selectedRole === spk
                    ? "border-emerald-500 bg-emerald-600 text-white shadow-2xs"
                    : "border-emerald-500/30 bg-[var(--tb-surface)] text-[var(--tb-text-primary)] hover:border-emerald-500/60"
                )}
              >
                {spk}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Vocabulary Mentions in this Dialogue */}
      {matchingVocabItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--tb-border)] bg-[var(--surface-overlay)]/30 px-5 py-2 text-xs">
          <span className="flex items-center gap-1 font-bold text-[var(--tb-text-secondary)]">
            <BookOpen size={13} />
            <span>Lesson Words in Scene:</span>
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {matchingVocabItems.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVocab && onSelectVocab(v)}
                className="tb-focus-ring inline-flex items-center gap-1 rounded-md border border-[var(--tb-border)] bg-[var(--tb-surface)] px-2 py-0.5 text-xs font-japanese font-medium text-[var(--tb-text-primary)] hover:border-[var(--tb-primary)] hover:text-[var(--primary-fg)] transition-colors cursor-pointer"
                title={`${v.word} (${v.reading}) - ${v.meaning}`}
              >
                <span>{v.word}</span>
                <span className="text-[10px] font-normal text-[var(--tb-text-secondary)]">
                  {v.reading}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Dialogue Conversation Area: Maintains stable height & background   */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative h-[460px] sm:h-[520px] overflow-hidden bg-[var(--tb-bg)]/40">
        {sceneBackgroundUrl && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 select-none transition-all duration-300",
              isNarratingIntro && "blur-md scale-[1.03] opacity-60"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sceneBackgroundUrl}
              alt=""
              className="size-full object-cover object-center"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-[var(--tb-bg)]/58 dark:bg-slate-950/65 backdrop-blur-[1px]" />
          </div>
        )}

        {/* Centered Narrator Scene-Introduction Card (blurs background & dialogues while active) */}
        {isNarratingIntro && (
          <div
            data-testid="narrator-intro-overlay"
            className="absolute inset-0 z-20 flex items-center justify-center p-4 sm:p-8 bg-slate-950/25 backdrop-blur-sm animate-in fade-in duration-300"
          >
            <div className="w-full max-w-lg rounded-3xl border border-[var(--tb-primary)]/45 bg-[var(--tb-surface)]/95 p-5 sm:p-6 shadow-2xl backdrop-blur-md space-y-3.5 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center gap-3.5">
                <div className="size-14 rounded-full border-2 border-slate-900/80 dark:border-white/85 bg-[var(--tb-bg)] flex items-center justify-center p-1.5 shrink-0 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/characters/narrator/neutral.svg"
                    alt="Narrator"
                    className="size-full object-contain dark:invert"
                  />
                </div>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tb-accent-soft)] px-3 py-0.5 text-xs font-extrabold text-[var(--primary-fg)] font-japanese">
                    <Volume2 size={13} className="animate-pulse" />
                    <span>ナレーター · Narrator</span>
                  </div>
                </div>
              </div>

              <p className="font-japanese text-base sm:text-lg font-bold text-[var(--tb-text-primary)] leading-relaxed">
                {scene.introJa || scene.setting}
              </p>

              {showEnglish && scene.introEn && (
                <p className="text-xs sm:text-sm text-[var(--tb-text-secondary)] leading-relaxed border-t border-[var(--tb-border)]/70 pt-2.5">
                  {scene.introEn}
                </p>
              )}
            </div>
          </div>
        )}

        <div
          ref={containerRef}
          data-testid="dialogue-lines-layer"
          className={cn(
            "relative z-10 h-full overflow-y-auto no-scrollbar overscroll-contain p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-7 scroll-smooth transition-all duration-300",
            isNarratingIntro && "blur-md scale-[0.99] opacity-40 pointer-events-none select-none"
          )}
        >
        {displayedLines.map((line, idx) => {
          const speakerIndex = uniqueSpeakers.indexOf(line.speakerJa);
          const isRightAligned = speakerIndex % 2 === 1;
          const theme = getSpeakerTheme(line.speakerJa);
          const isUserRole =
            learningMode === "roleplay" && selectedRole === line.speakerJa;

          // Character speaks when audio is actively playing for this line
          const isLineActiveSpeaking =
            (isPlaying && activeSentenceIndex === idx) ||
            (isAudioPlaying &&
              activeKey === resolveSentenceAudio(line.ja, line.audioSrc).key);

          const isLineEnglishVisible =
            learningMode === "listening"
              ? showEnglish || !!revealedEnglishLines[idx]
              : showEnglish;

          return (
            <div
              key={idx}
              className={cn(
                "flex items-start gap-3 sm:gap-4 transition-all duration-300",
                isRightAligned ? "flex-row-reverse" : "flex-row",
                isPlaying && "animate-in fade-in slide-in-from-bottom-2 duration-300"
              )}
            >
              {/* Circular Character Avatar (72px on laptop/desktop, 64px tablet, 48px mobile) */}
              <div className="shrink-0 flex flex-col items-center gap-1.5 pt-0.5">
                <CharacterAvatar
                  speaker={line.speaker}
                  speakerJa={line.speakerJa}
                  bookId={bookId}
                  isSpeaking={isLineActiveSpeaking}
                  size="lg"
                  shape="circle"
                  fallbackTheme={theme}
                />
                <span
                  className={cn(
                    "text-[11px] font-bold text-[var(--tb-text-secondary)] max-w-[78px] truncate text-center font-japanese",
                    sceneBackgroundUrl &&
                      "rounded-full bg-[var(--tb-surface)]/85 px-2 py-0.5 text-[var(--tb-text-primary)] backdrop-blur-xs shadow-2xs"
                  )}
                >
                  {line.speakerJa}
                </span>
              </div>

              {/* Chat Message Bubble */}
              <div
                className={cn(
                  "relative max-w-[88%] sm:max-w-[75%] md:max-w-[70%] rounded-3xl p-4 sm:p-5 shadow-xs transition-all duration-300 text-left border backdrop-blur-xs",
                  isRightAligned
                    ? "rounded-tr-xs bg-[var(--tb-surface)]/92"
                    : "rounded-tl-xs bg-[var(--tb-surface)]/92",
                  theme.bubbleBorder,
                  isUserRole &&
                    "border-emerald-500/50 bg-emerald-50/85 dark:bg-emerald-950/75 ring-1 ring-emerald-500/30",
                  isLineActiveSpeaking &&
                    "ring-2 ring-[var(--tb-primary)] shadow-md bg-[var(--tb-accent-soft)]/90 scale-[1.01]"
                )}
              >
                {/* Bubble Top Bar */}
                <div className="flex items-center justify-between gap-3 mb-2 border-b border-[var(--tb-border)]/60 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--tb-text-primary)] font-japanese">
                      {line.speakerJa}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--tb-text-secondary)] opacity-80">
                      ({line.speaker})
                    </span>

                    {isUserRole && (
                      <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                        Your Turn
                      </span>
                    )}

                    {isLineActiveSpeaking && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--primary-fg)] animate-pulse">
                        <Volume2 size={12} />
                        <span>Speaking...</span>
                      </span>
                    )}
                  </div>

                  {/* Individual Audio Button */}
                  <AudioButton
                    text={line.ja}
                    mode="sentence"
                    size="sm"
                    id={line.audioSrc}
                    label={`Listen to ${line.speakerJa}`}
                  />
                </div>

                {/* Primary Japanese Sentence with StoryReader tap-to-lookup */}
                <div className="font-japanese text-base sm:text-lg leading-relaxed text-[var(--tb-text-primary)] font-medium tracking-wide">
                  <StoryReaderLine
                    ja={line.ja}
                    lessonVocab={lesson.vocabulary}
                    lessonKanji={lesson.kanji}
                    dictMaps={dictMaps}
                    kuromojiTokens={kuromojiLineMap[line.ja]}
                    level={level}
                    enabled={tapLookupEnabled}
                  />
                </div>

                {/* English Translation */}
                {isLineEnglishVisible ? (
                  <div className="mt-2.5 border-t border-[var(--tb-border)]/60 pt-2 flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-sm text-[var(--tb-text-secondary)] font-normal leading-snug">
                      {line.en}
                    </p>
                    {learningMode === "listening" && !showEnglish && (
                      <button
                        type="button"
                        onClick={() => toggleLineEnglish(idx)}
                        className="tb-focus-ring shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--tb-text-secondary)] hover:text-[var(--tb-text-primary)] transition-colors cursor-pointer"
                        title="Conceal translation"
                        aria-label="Conceal translation"
                      >
                        <EyeOff size={12} />
                        <span>Hide</span>
                      </button>
                    )}
                  </div>
                ) : (
                  learningMode === "listening" && (
                    <div className="mt-2 border-t border-[var(--tb-border)]/60 pt-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => toggleLineEnglish(idx)}
                        className="tb-focus-ring inline-flex items-center gap-1 text-[11px] font-bold text-[var(--tb-text-secondary)] hover:text-[var(--primary-fg)] transition-colors cursor-pointer"
                        aria-label="Reveal English"
                      >
                        <Eye size={12} />
                        <span>Reveal English</span>
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
