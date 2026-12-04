"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getBookById, getBooksCatalog, type BookReadingFormat } from "@/data/books";
import passageSummariesJson from "@/data/reading-passage-summaries.json";
import {
  detectReadingSpeakers,
  ENGINE_META,
  getReadingVoiceRecommendation,
  READING_VOICE_CATALOG,
  VOICE_ENGINES,
  VOICEVOX_ENGLISH_INFO,
  type AuditionVoiceOption,
  type ReadingSpeakerInfo,
  type ReadingVoicePersona,
  type ReadingVoiceRecommendation,
  type VoiceEngineSource,
} from "@/features/books/engine/readingVoiceRecommendations";

interface ReadingAuditionRow {
  rowKey: string;
  bookId: string;
  bookShortTitle: string;
  lessonNumber: number;
  title: string;
  titleReading?: string;
  format: BookReadingFormat;
  paragraphCount: number;
  sampleExcerpt: string;
  recommendation: ReadingVoiceRecommendation;
  speakerInfo: ReadingSpeakerInfo;
}

type SelectionMap = Record<string, Record<VoiceEngineSource, boolean>>;
type ChosenVoiceMap = Record<string, Record<VoiceEngineSource, string>>;

const PASSAGE_SUMMARIES = passageSummariesJson as Record<
  string,
  { summary: string; idealVoice: string }
>;

const DRAFT_STORAGE_KEY = "reading-voices-audition-draft-v1";

interface ReadingVoicesDraft {
  selections?: SelectionMap;
  chosenVoices?: ChosenVoiceMap;
  notes?: Record<string, string>;
  bookFilter?: string;
  personaFilter?: ReadingVoicePersona | "all";
  multiSpeakerOnly?: boolean;
}

function shortenBookTitle(title: string): string {
  return title.split(":")[0].trim();
}

export default function ReadingVoicesAuditionPage() {
  const [rows, setRows] = useState<ReadingAuditionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selections, setSelections] = useState<SelectionMap>({});
  const [chosenVoices, setChosenVoices] = useState<ChosenVoiceMap>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [voicevoxCatalog, setVoicevoxCatalog] = useState<AuditionVoiceOption[]>(
    READING_VOICE_CATALOG.voicevox
  );

  const [bookFilter, setBookFilter] = useState<string>("all");
  const [personaFilter, setPersonaFilter] = useState<ReadingVoicePersona | "all">("all");
  const [multiSpeakerOnly, setMultiSpeakerOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasHydratedDraftRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadAllReadingSections() {
      try {
        const catalog = await getBooksCatalog();
        const details = await Promise.all(catalog.map((entry) => getBookById(entry.id)));
        if (!active) return;

        const loadedRows: ReadingAuditionRow[] = [];
        const initSelections: SelectionMap = {};
        const initChosen: ChosenVoiceMap = {};

        for (const book of details) {
          if (!book) continue;
          const shortTitle = shortenBookTitle(book.title);
          for (const lesson of book.lessons) {
            if (!lesson.reading) continue;
            const reading = lesson.reading;
            const rowKey = `${book.id}:l${lesson.lessonNumber}`;
            const recommendation = getReadingVoiceRecommendation(reading);
            const speakerInfo = detectReadingSpeakers(reading);
            const firstText = reading.paragraphs[0]?.ja ?? "";

            loadedRows.push({
              rowKey,
              bookId: book.id,
              bookShortTitle: shortTitle,
              lessonNumber: lesson.lessonNumber,
              title: reading.title,
              titleReading: reading.titleReading,
              format: reading.format ?? "article",
              paragraphCount: reading.paragraphs.length,
              sampleExcerpt: firstText.slice(0, 110) + (firstText.length > 110 ? "…" : ""),
              recommendation,
              speakerInfo,
            });

            initSelections[rowKey] = {
              gemini: true,
              aivis: false,
              voicevox: false,
              edge: false,
            };
            initChosen[rowKey] = { ...recommendation.defaults };
          }
        }

        // Restore saved localStorage draft if present
        let restoredNotes: Record<string, string> = {};
        if (typeof window !== "undefined") {
          try {
            const rawDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY);
            if (rawDraft) {
              const draft = JSON.parse(rawDraft) as ReadingVoicesDraft;
              if (draft.selections) {
                for (const [k, v] of Object.entries(draft.selections)) {
                  if (initSelections[k]) initSelections[k] = { ...initSelections[k], ...v };
                }
              }
              if (draft.chosenVoices) {
                for (const [k, v] of Object.entries(draft.chosenVoices)) {
                  if (initChosen[k]) initChosen[k] = { ...initChosen[k], ...v };
                }
              }
              if (draft.notes) restoredNotes = draft.notes;
              if (typeof draft.bookFilter === "string") setBookFilter(draft.bookFilter);
              if (draft.personaFilter) setPersonaFilter(draft.personaFilter);
              if (typeof draft.multiSpeakerOnly === "boolean") {
                setMultiSpeakerOnly(draft.multiSpeakerOnly);
              }
            }
          } catch {
            // Ignore malformed draft
          }
        }

        setRows(loadedRows);
        setSelections(initSelections);
        setChosenVoices(initChosen);
        setNotes(restoredNotes);
        hasHydratedDraftRef.current = true;
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAllReadingSections();

    return () => {
      active = false;
    };
  }, []);

  // Automatically save progress to localStorage whenever selections, voices, notes, or filters change
  useEffect(() => {
    if (loading || !hasHydratedDraftRef.current || typeof window === "undefined") return;
    try {
      const payload: ReadingVoicesDraft = {
        selections,
        chosenVoices,
        notes,
        bookFilter,
        personaFilter,
        multiSpeakerOnly,
      };
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [loading, selections, chosenVoices, notes, bookFilter, personaFilter, multiSpeakerOnly]);

  const clearSavedDraft = () => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
    const initSel: SelectionMap = {};
    const initCh: ChosenVoiceMap = {};
    for (const r of rows) {
      initSel[r.rowKey] = { gemini: true, aivis: false, voicevox: false, edge: false };
      initCh[r.rowKey] = { ...r.recommendation.defaults };
    }
    setSelections(initSel);
    setChosenVoices(initCh);
    setNotes({});
  };

  useEffect(() => {
    let active = true;
    fetch("/audio/tmp/voicevox-model-samples/speakers.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Array<{ id: string; name?: string; label: string; demoUrl: string }> | null) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        setVoicevoxCatalog(
          data.map((d) => ({
            id: d.id,
            label: (d.name && VOICEVOX_ENGLISH_INFO[d.name]) || d.label || d.id,
            demoUrl: d.demoUrl,
          }))
        );
      })
      .catch(() => {
        // Fallback to built-in VOICEVOX catalog
      });
    return () => {
      active = false;
    };
  }, []);

  const bookOptions = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const row of rows) {
      const existing = map.get(row.bookId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(row.bookId, { id: row.bookId, label: row.bookShortTitle, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [rows]);

  const personaOptions = useMemo(() => {
    const map = new Map<ReadingVoicePersona, { persona: ReadingVoicePersona; label: string; count: number }>();
    for (const row of rows) {
      const existing = map.get(row.recommendation.persona);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(row.recommendation.persona, {
          persona: row.recommendation.persona,
          label: row.recommendation.personaLabel,
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (bookFilter !== "all" && row.bookId !== bookFilter) return false;
      if (personaFilter !== "all" && row.recommendation.persona !== personaFilter) return false;
      if (multiSpeakerOnly && !row.speakerInfo.isMultiSpeaker) return false;
      if (!q) return true;
      return (
        row.title.toLowerCase().includes(q) ||
        (row.titleReading ?? "").toLowerCase().includes(q) ||
        row.bookShortTitle.toLowerCase().includes(q) ||
        row.sampleExcerpt.toLowerCase().includes(q) ||
        row.recommendation.personaLabel.toLowerCase().includes(q) ||
        `l${row.lessonNumber}`.includes(q)
      );
    });
  }, [rows, bookFilter, personaFilter, multiSpeakerOnly, searchQuery]);

  const multiSpeakerCount = useMemo(
    () => rows.filter((r) => r.speakerInfo.isMultiSpeaker).length,
    [rows]
  );

  const playSpeakerClip = (playKey: string, url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingKey === playKey) {
      setPlayingKey(null);
      return;
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingKey(playKey);
    audio.onended = () => setPlayingKey(null);
    audio.onerror = () => {
      setPlayingKey(null);
    };
    void audio.play().catch(() => setPlayingKey(null));
  };

  const toggleEngine = (rowKey: string, engine: VoiceEngineSource) => {
    setSelections((prev) => ({
      ...prev,
      [rowKey]: {
        ...prev[rowKey],
        [engine]: !prev[rowKey]?.[engine],
      },
    }));
  };

  const changeVoice = (rowKey: string, engine: VoiceEngineSource, voiceId: string) => {
    setChosenVoices((prev) => ({
      ...prev,
      [rowKey]: {
        ...prev[rowKey],
        [engine]: voiceId,
      },
    }));
  };

  const setAllToEngine = (engine: VoiceEngineSource) => {
    setSelections((prev) => {
      const next: SelectionMap = { ...prev };
      for (const row of filteredRows) {
        next[row.rowKey] = {
          gemini: engine === "gemini",
          aivis: engine === "aivis",
          voicevox: engine === "voicevox",
          edge: engine === "edge",
        };
      }
      return next;
    });
  };

  const resetToRecommended = () => {
    setChosenVoices((prev) => {
      const next: ChosenVoiceMap = { ...prev };
      for (const row of filteredRows) {
        next[row.rowKey] = { ...row.recommendation.defaults };
      }
      return next;
    });
  };

  const buildSummary = () => {
    const out: Record<
      string,
      {
        bookId: string;
        lessonNumber: number;
        title: string;
        format: BookReadingFormat;
        persona: ReadingVoicePersona;
        allowedEngines: VoiceEngineSource[];
        selectedVoices: Partial<Record<VoiceEngineSource, string>>;
        multiSpeaker?: boolean;
        detectedSpeakers?: string[];
        note?: string;
      }
    > = {};

    const exportRows = bookFilter === "all" ? rows : rows.filter((r) => r.bookId === bookFilter);
    for (const row of exportRows) {
      const sel = selections[row.rowKey];
      const allowed = VOICE_ENGINES.filter((e) => sel?.[e]);
      const finalEngines = allowed.length > 0 ? allowed : (["gemini"] as VoiceEngineSource[]);
      const selectedVoices: Partial<Record<VoiceEngineSource, string>> = {};
      for (const eng of finalEngines) {
        selectedVoices[eng] =
          chosenVoices[row.rowKey]?.[eng] ?? row.recommendation.defaults[eng];
      }
      out[row.rowKey] = {
        bookId: row.bookId,
        lessonNumber: row.lessonNumber,
        title: row.title,
        format: row.format,
        persona: row.recommendation.persona,
        allowedEngines: finalEngines,
        selectedVoices,
        ...(row.speakerInfo.isMultiSpeaker
          ? {
              multiSpeaker: true,
              ...(row.speakerInfo.speakers.length > 0
                ? { detectedSpeakers: row.speakerInfo.speakers }
                : {}),
            }
          : {}),
        ...(notes[row.rowKey]?.trim() ? { note: notes[row.rowKey].trim() } : {}),
      };
    }

    return out;
  };

  const copyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(buildSummary(), null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const engineCounts = VOICE_ENGINES.reduce(
    (acc, eng) => {
      acc[eng] = filteredRows.filter((r) => selections[r.rowKey]?.[eng]).length;
      return acc;
    },
    {} as Record<VoiceEngineSource, number>
  );

  return (
    <div style={{ maxWidth: 1480, margin: "0 auto", padding: "28px 20px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <div>
          <Link href="/books" style={{ fontSize: 13, color: "#64748b", textDecoration: "none" }}>
            ← Back to Textbook Companion
          </Link>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: "6px 0 4px" }}>
            All Textbooks Reading — Voice Audition &amp; Casting
          </h1>
          <p style={{ color: "#475569", fontSize: 14, margin: 0 }}>
            Audition voices for all <strong>{rows.length} reading passages</strong> across Genki, Minna no Nihongo, and QUARTET.
            Each dropdown highlights <strong>★ Recommended</strong> voices matched to the passage genre (e.g. elder / storyteller voices for folk stories).
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          {!loading && (
            <span
              style={{
                padding: "6px 10px",
                borderRadius: 8,
                background: "#ecfdf5",
                border: "1px solid #a7f3d0",
                color: "#065f46",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              ✓ Progress auto-saved
            </span>
          )}
          <button
            type="button"
            onClick={clearSavedDraft}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #fecaca",
              background: "#fff5f5",
              color: "#991b1b",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Clear Saved Draft
          </button>
          <button
            type="button"
            onClick={resetToRecommended}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "#fff",
              color: "#0f172a",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Reset Visible to ★ Recommended
          </button>
          <button
            type="button"
            onClick={copyJson}
            style={{
              padding: "10px 18px",
              borderRadius: 10,
              border: "none",
              background: copied ? "#16a34a" : "#0f172a",
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            {copied
              ? "Copied Reading Cast JSON!"
              : bookFilter === "all"
              ? "Copy Reading Cast JSON"
              : `Copy Cast JSON (${bookOptions.find((b) => b.id === bookFilter)?.label ?? bookFilter})`}
          </button>
        </div>
      </div>

      {/* Filters & Bulk Engine Controls */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: "14px 16px",
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: 12,
          marginBottom: 18,
          fontSize: 13,
        }}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontWeight: 700, color: "#334155", marginRight: 4 }}>Book:</span>
          <button
            type="button"
            onClick={() => setBookFilter("all")}
            style={{
              padding: "5px 11px",
              borderRadius: 8,
              border: `1px solid ${bookFilter === "all" ? "#0f172a" : "#cbd5e1"}`,
              background: bookFilter === "all" ? "#0f172a" : "#fff",
              color: bookFilter === "all" ? "#fff" : "#334155",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            All Books ({rows.length})
          </button>
          {bookOptions.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBookFilter(b.id)}
              style={{
                padding: "5px 11px",
                borderRadius: 8,
                border: `1px solid ${bookFilter === b.id ? "#0f172a" : "#cbd5e1"}`,
                background: bookFilter === b.id ? "#0f172a" : "#fff",
                color: bookFilter === b.id ? "#fff" : "#334155",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {b.label} ({b.count})
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMultiSpeakerOnly((prev) => !prev)}
            style={{
              padding: "5px 11px",
              borderRadius: 8,
              border: `1px solid ${multiSpeakerOnly ? "#7c3aed" : "#ddd6fe"}`,
              background: multiSpeakerOnly ? "#7c3aed" : "#f5f3ff",
              color: multiSpeakerOnly ? "#fff" : "#5b21b6",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            🎭 Multi-Speaker Only ({multiSpeakerCount})
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontWeight: 700, color: "#334155", marginRight: 4 }}>Genre / Persona:</span>
          <button
            type="button"
            onClick={() => setPersonaFilter("all")}
            style={{
              padding: "4px 10px",
              borderRadius: 8,
              border: `1px solid ${personaFilter === "all" ? "#2563eb" : "#cbd5e1"}`,
              background: personaFilter === "all" ? "#eff6ff" : "#fff",
              color: personaFilter === "all" ? "#1d4ed8" : "#475569",
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            All Personas
          </button>
          {personaOptions.map((p) => (
            <button
              key={p.persona}
              type="button"
              onClick={() => setPersonaFilter(p.persona)}
              style={{
                padding: "4px 10px",
                borderRadius: 8,
                border: `1px solid ${personaFilter === p.persona ? "#2563eb" : "#cbd5e1"}`,
                background: personaFilter === p.persona ? "#eff6ff" : "#fff",
                color: personaFilter === p.persona ? "#1d4ed8" : "#475569",
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {p.label} ({p.count})
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontWeight: 700, color: "#334155" }}>Set visible to:</span>
            {VOICE_ENGINES.map((eng) => {
              const meta = ENGINE_META[eng];
              return (
                <button
                  key={eng}
                  type="button"
                  onClick={() => setAllToEngine(eng)}
                  style={{
                    padding: "5px 11px",
                    borderRadius: 8,
                    border: `1px solid ${meta.border}`,
                    background: meta.activeBg,
                    color: meta.text,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {meta.label} ({engineCounts[eng]}/{filteredRows.length})
                </button>
              );
            })}
          </div>

          <input
            type="search"
            aria-label="Search reading passages"
            placeholder="Search title, book, or excerpt..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: "7px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              background: "#fff",
              color: "#0f172a",
              fontSize: 13,
              minWidth: 260,
            }}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 48, textAlign: "center", color: "#64748b", fontSize: 14 }}>
          Loading reading sections across all textbooks...
        </div>
      ) : filteredRows.length === 0 ? (
        <div style={{ padding: 48, textAlign: "center", color: "#64748b", fontSize: 14, border: "1px solid #e2e8f0", borderRadius: 14 }}>
          No reading passages match your current filters.
        </div>
      ) : (
        <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 14, background: "#fff" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
                <th style={{ padding: "12px 14px", borderBottom: "1px solid #e2e8f0", minWidth: 280 }}>
                  Book, Lesson &amp; Reading Passage
                </th>
                {VOICE_ENGINES.map((eng) => (
                  <th
                    key={eng}
                    style={{
                      padding: "12px 14px",
                      borderBottom: "1px solid #e2e8f0",
                      background: ENGINE_META[eng].headerBg,
                      color: ENGINE_META[eng].headerText,
                      minWidth: 235,
                    }}
                  >
                    {ENGINE_META[eng].label} ({eng === "voicevox" ? voicevoxCatalog.length : READING_VOICE_CATALOG[eng].length})
                  </th>
                ))}
                <th style={{ padding: "12px 14px", borderBottom: "1px solid #e2e8f0", minWidth: 150 }}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.rowKey} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "12px 14px", verticalAlign: "top" }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 4 }}>
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: 6,
                          background: "#0f172a",
                          color: "#fff",
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {row.bookShortTitle} · L{row.lessonNumber}
                      </span>
                      <span
                        style={{
                          padding: "2px 7px",
                          borderRadius: 6,
                          background: "#f1f5f9",
                          color: "#475569",
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: "uppercase",
                        }}
                      >
                        {row.format}
                      </span>
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: 6,
                          background: row.recommendation.persona === "folktale" ? "#fef3c7" : "#e0f2fe",
                          color: row.recommendation.persona === "folktale" ? "#92400e" : "#075985",
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        ★ {row.recommendation.personaLabel}
                      </span>
                      {row.speakerInfo.isMultiSpeaker && (
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: 6,
                            background: "#f3e8ff",
                            color: "#6b21a8",
                            border: "1px solid #d8b4fe",
                            fontSize: 11,
                            fontWeight: 800,
                          }}
                        >
                          🎭 MULTI-SPEAKER ({row.speakerInfo.speakers.length || "2+"} voices)
                        </span>
                      )}
                    </div>
                    {row.speakerInfo.isMultiSpeaker && row.speakerInfo.speakers.length > 0 && (
                      <div style={{ fontSize: 11, color: "#6b21a8", fontWeight: 600, marginBottom: 4 }}>
                        Speakers: {row.speakerInfo.speakers.join(" · ")}
                      </div>
                    )}

                    <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>
                      <Link
                        href={`/books/${row.bookId}/${row.lessonNumber}?tab=reading`}
                        style={{ color: "#0f172a", textDecoration: "none" }}
                      >
                        {row.title}
                      </Link>
                    </div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                      {row.recommendation.recommendationReason} · {row.paragraphCount} paragraphs
                    </div>
                    {PASSAGE_SUMMARIES[row.rowKey] && (
                      <div
                        style={{
                          marginTop: 6,
                          padding: "6px 8px",
                          borderRadius: 8,
                          background: "#f8fafc",
                          border: "1px solid #e2e8f0",
                          fontSize: 11.5,
                          lineHeight: 1.45,
                          color: "#1e293b",
                        }}
                      >
                        <div>
                          <strong>About:</strong> {PASSAGE_SUMMARIES[row.rowKey].summary}
                        </div>
                        <div style={{ color: "#475569", marginTop: 2 }}>
                          <strong>Ideal voice:</strong> {PASSAGE_SUMMARIES[row.rowKey].idealVoice}
                        </div>
                      </div>
                    )}
                    {row.sampleExcerpt && (
                      <div style={{ fontSize: 12, color: "#334155", marginTop: 6, lineHeight: 1.45 }}>
                        「{row.sampleExcerpt}」
                      </div>
                    )}
                  </td>

                  {VOICE_ENGINES.map((eng) => {
                    const meta = ENGINE_META[eng];
                    const selected = Boolean(selections[row.rowKey]?.[eng]);
                    const catalog = eng === "voicevox" ? voicevoxCatalog : READING_VOICE_CATALOG[eng];
                    const recommendedIds = row.recommendation.recommendedIds[eng];
                    const recommendedSet = new Set(recommendedIds);
                    const recommendedOptions = recommendedIds
                      .map((id) => catalog.find((v) => v.id === id))
                      .filter((v): v is AuditionVoiceOption => Boolean(v));

                    const remaining = catalog.filter((v) => !recommendedSet.has(v.id));
                    const males = remaining.filter((o) => /\(Male\b/i.test(o.label));
                    const females = remaining.filter((o) => /\(Female\b/i.test(o.label));
                    const others = remaining.filter(
                      (o) => !/\(Male\b/i.test(o.label) && !/\(Female\b/i.test(o.label)
                    );

                    const currentVoiceId =
                      chosenVoices[row.rowKey]?.[eng] ?? row.recommendation.defaults[eng];
                    const currentOption =
                      catalog.find((v) => v.id === currentVoiceId) ??
                      recommendedOptions[0] ??
                      catalog[0];
                    const playKey = `${row.rowKey}:${eng}:${currentOption.id}`;
                    const isPlaying = playingKey === playKey;
                    const isRecommendedPick = recommendedSet.has(currentOption.id);

                    return (
                      <td
                        key={eng}
                        style={{
                          padding: "12px 14px",
                          verticalAlign: "top",
                          background: selected ? meta.activeBg : "transparent",
                        }}
                      >
                        <select
                          aria-label={`${row.bookShortTitle} L${row.lessonNumber} ${meta.label} voice`}
                          value={currentOption.id}
                          onChange={(e) => changeVoice(row.rowKey, eng, e.target.value)}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            borderRadius: 7,
                            border: `1px solid ${selected ? meta.border : "#cbd5e1"}`,
                            background: "#fff",
                            color: "#0f172a",
                            fontSize: 12,
                            fontWeight: 600,
                            marginBottom: 8,
                          }}
                        >
                          {recommendedOptions.length > 0 && (
                            <optgroup label={`★ Recommended (${row.recommendation.personaLabel})`}>
                              {recommendedOptions.map((opt) => (
                                <option key={`rec-${opt.id}`} value={opt.id}>
                                  ★ {opt.label}
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {males.length > 0 && (
                            <optgroup label="── Male Voices ──">
                              {males.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {females.length > 0 && (
                            <optgroup label="── Female Voices ──">
                              {females.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {others.length > 0 && (
                            <optgroup label="── Neutral / Character ──">
                              {others.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </select>

                        <div style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "space-between" }}>
                          <button
                            type="button"
                            onClick={() => playSpeakerClip(playKey, currentOption.demoUrl)}
                            style={{
                              padding: "5px 10px",
                              borderRadius: 7,
                              border: `1px solid ${isPlaying ? meta.btnActive : "#cbd5e1"}`,
                              background: isPlaying ? meta.btnActive : "#fff",
                              color: isPlaying ? "#fff" : "#0f172a",
                              fontSize: 11,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            {isPlaying ? "⏹ Stop" : "▶ Play Sample"}
                          </button>

                          <label style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: selected ? meta.text : "#64748b", cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleEngine(row.rowKey, eng)}
                            />
                            <span>{isRecommendedPick ? "Use (★)" : "Use"}</span>
                          </label>
                        </div>
                      </td>
                    );
                  })}

                  <td style={{ padding: "12px 14px", verticalAlign: "top" }}>
                    <input
                      type="text"
                      aria-label={`Notes for ${row.bookShortTitle} L${row.lessonNumber}`}
                      placeholder="Casting note..."
                      value={notes[row.rowKey] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [row.rowKey]: e.target.value }))
                      }
                      style={{
                        width: "100%",
                        padding: "6px 8px",
                        borderRadius: 7,
                        border: "1px solid #cbd5e1",
                        fontSize: 12,
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
