"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";

type CurrentEngine = "aivis" | "gemini" | "voicevox" | "edge" | "pending";
type BookGroup = "MNN 1–2" | "MNN 3" | "MNN 4 (New)" | "Genki 1–2";

interface AivisModelInfo {
  id: string;
  englishName: string;
  japaneseName: string;
  gender: "female" | "male";
  styleCount: number;
  defaultStyleId: number;
  toneHint: string;
  sampleUrl: string;
}

interface CharacterVoiceRow {
  character: string;
  japanese: string;
  book: BookGroup;
  roleInfo: string;
  currentEngine: CurrentEngine;
  currentVoiceLabel: string;
  currentAivisKey?: string;
  existingAudioUrl?: string;
  recommendedAivis?: string;
}

const AIVIS_MODELS: AivisModelInfo[] = [
  // Female Models
  { id: "honoka", englishName: "Honoka (20s Woman)", japaneseName: "ほのか(~現実20代女子)", gender: "female", styleCount: 6, defaultStyleId: 808373280, toneHint: "Realistic 20s woman, natural", sampleUrl: "/audio/tmp/aivis-model-samples/05df32d1-1c20-48d3-860d-83310004e046.opus" },
  { id: "wakana", englishName: "Wakana (20s Woman)", japaneseName: "わかな(現実20代女子)", gender: "female", styleCount: 6, defaultStyleId: 1138003200, toneHint: "Realistic 20s woman, expressive", sampleUrl: "/audio/tmp/aivis-model-samples/ef92118d-eda3-49d9-858d-1e9ae4dae714.opus" },
  { id: "rena", englishName: "Rena (20s Woman)", japaneseName: "れな(現実20代女子)", gender: "female", styleCount: 6, defaultStyleId: 1929056672, toneHint: "Realistic 20s woman, conversational", sampleUrl: "/audio/tmp/aivis-model-samples/4a43610f-8ace-4fe2-9541-eb26255f1927.opus" },
  { id: "michinoku_airi", englishName: "Michinoku Airi", japaneseName: "みちのくあいり", gender: "female", styleCount: 7, defaultStyleId: 1717361472, toneHint: "Official clear woman, 7 styles", sampleUrl: "/audio/tmp/aivis-model-samples/b01070b1-7243-4d5b-825f-a56ab2eb2bc2.opus" },
  { id: "rinne_l", englishName: "Rinne L", japaneseName: "凛音エル", gender: "female", styleCount: 5, defaultStyleId: 1388823424, toneHint: "Young woman, 5 styles", sampleUrl: "/audio/tmp/aivis-model-samples/d2c99ca6-73e5-486c-994e-ee0ce2d74928.opus" },
  { id: "mao", englishName: "Mao", japaneseName: "まお", gender: "female", styleCount: 6, defaultStyleId: 888753760, toneHint: "Calm/warm adult woman (has おちつき)", sampleUrl: "/audio/tmp/aivis-model-samples/e756b8e4-b606-4e15-99b1-3f9c6a1b2317.opus" },
  { id: "kohaku", englishName: "Kohaku", japaneseName: "コハク", gender: "female", styleCount: 4, defaultStyleId: 1878365376, toneHint: "Young bright voice (also used for boys)", sampleUrl: "/audio/tmp/aivis-model-samples/5680ac39-43c9-487a-bc3e-018c0d29cc38.opus" },
  { id: "kanae", englishName: "Kanae", japaneseName: "金苗(かなえ)", gender: "female", styleCount: 6, defaultStyleId: 1238228481, toneHint: "Friendly young woman, clear", sampleUrl: "/audio/tmp/aivis-model-samples/08845b19-25d5-4f7e-b88f-b04acc80320d.opus" },
  { id: "mai", englishName: "Mai", japaneseName: "まい", gender: "female", styleCount: 1, defaultStyleId: 1431611904, toneHint: "Youthful light female", sampleUrl: "/audio/tmp/aivis-model-samples/41b7785f-35cc-4089-a360-dd8a63da5e75.opus" },
  { id: "morioki", englishName: "Morioki", japaneseName: "morioki", gender: "female", styleCount: 1, defaultStyleId: 497929760, toneHint: "Mature / middle-aged woman", sampleUrl: "/audio/tmp/aivis-model-samples/396a746d-742f-4e43-b722-1182a7fab9af.opus" },
  { id: "f1", englishName: "F1", japaneseName: "F1", gender: "female", styleCount: 7, defaultStyleId: 1236214272, toneHint: "Neutral polite woman", sampleUrl: "/audio/tmp/aivis-model-samples/d60b4ea8-dc91-4b9f-99df-2a9fd480db6c.opus" },
  { id: "f2", englishName: "F2", japaneseName: "F2", gender: "female", styleCount: 7, defaultStyleId: 1670137088, toneHint: "Soft adult woman", sampleUrl: "/audio/tmp/aivis-model-samples/a8e3a11e-82ee-4ad9-925d-bdf6c2c2e43c.opus" },

  // Male Models
  { id: "flow", englishName: "Flow", japaneseName: "Flow", gender: "male", styleCount: 21, defaultStyleId: 1467191392, toneHint: "Rich male, 21 styles (explain/announce/joy)", sampleUrl: "/audio/tmp/aivis-model-samples/7bf1264c-7e3d-4b51-bfb5-1272bb55527e.opus" },
  { id: "nise", englishName: "Nise", japaneseName: "にせ", gender: "male", styleCount: 1, defaultStyleId: 1937616896, toneHint: "Casual young/adult male", sampleUrl: "/audio/tmp/aivis-model-samples/bf56410a-d8e6-430d-a477-f789e16206d3.opus" },
  { id: "lux", englishName: "Lux", japaneseName: "Lux", gender: "male", styleCount: 1, defaultStyleId: 2031733024, toneHint: "Light young male", sampleUrl: "/audio/tmp/aivis-model-samples/d1597f96-c12c-4349-9c0e-2342559f30a7.opus" },
  { id: "kokuren_3rd", englishName: "kokuren_3rd", japaneseName: "kokuren_3rd", gender: "male", styleCount: 1, defaultStyleId: 1069147200, toneHint: "Natural male voice", sampleUrl: "/audio/tmp/aivis-model-samples/38d7216c-e595-4d8f-b06c-1fc376e47c0a.opus" },
  { id: "markn", englishName: "MarkN", japaneseName: "MarkN", gender: "male", styleCount: 1, defaultStyleId: 258599616, toneHint: "Young male", sampleUrl: "/audio/tmp/aivis-model-samples/a54fff2e-9a33-466b-b56b-526089d5ab2f.opus" },
  { id: "rakumayue", englishName: "RakumaYue", japaneseName: "RakumaYue", gender: "male", styleCount: 1, defaultStyleId: 819864768, toneHint: "Youthful male", sampleUrl: "/audio/tmp/aivis-model-samples/d9d78be2-f536-41c9-be87-413aca12ba36.opus" },
  { id: "aida", englishName: "Shigeru Aida", japaneseName: "阿井田 茂", gender: "male", styleCount: 3, defaultStyleId: 1310138976, toneHint: "Calm adult / middle-aged man", sampleUrl: "/audio/tmp/aivis-model-samples/561e4e59-3bc9-4726-9028-44a3c12a6f1d.opus" },
  { id: "fumifumi", englishName: "fumifumi", japaneseName: "fumifumi", gender: "male", styleCount: 1, defaultStyleId: 606865152, toneHint: "Warm friendly adult man", sampleUrl: "/audio/tmp/aivis-model-samples/754d769b-7128-4172-964e-b10945d55e39.opus" },
  { id: "sawabaru", englishName: "Genjiro Sawahara", japaneseName: "澤原 玄二郎", gender: "male", styleCount: 2, defaultStyleId: 2029042368, toneHint: "Cool young/adult man", sampleUrl: "/audio/tmp/aivis-model-samples/accf08c8-0237-485f-98af-20b71cf2121b.opus" },
  { id: "ginga", englishName: "Ginga", japaneseName: "銀芽(ぎんが)", gender: "male", styleCount: 4, defaultStyleId: 38453057, toneHint: "Firm adult male", sampleUrl: "/audio/tmp/aivis-model-samples/90b0a81e-8da4-4a42-93b7-71f675722be9.opus" },
  { id: "shoujou", englishName: "Dr. Shojo", japaneseName: "猩々博士", gender: "male", styleCount: 1, defaultStyleId: 5306848, toneHint: "Mature / professor male", sampleUrl: "/audio/tmp/aivis-model-samples/6dd8366d-b928-4d60-ac41-b3010c85c08e.opus" },
  { id: "shinjou", englishName: "Shinjou Tomoharu", japaneseName: "Shinjou Tomoharu", gender: "male", styleCount: 1, defaultStyleId: 562825248, toneHint: "Real-person adult male", sampleUrl: "/audio/tmp/aivis-model-samples/85b2a5f7-ef71-4c4c-846d-71fe8d7b6fa9.opus" },
  { id: "yukyu", englishName: "yukyu", japaneseName: "yukyu", gender: "male", styleCount: 1, defaultStyleId: 1099751712, toneHint: "Young male student", sampleUrl: "/audio/tmp/aivis-model-samples/0bdd27c6-4b80-4f0f-a8b3-7a603e317f45.opus" },
  { id: "tanaka", englishName: "TANAKA", japaneseName: "TANAKA", gender: "male", styleCount: 7, defaultStyleId: 1628969216, toneHint: "Clear standard male", sampleUrl: "/audio/tmp/aivis-model-samples/e7b467ab-3947-4876-892f-fea9a75fd9e4.opus" },
  { id: "rotejin", englishName: "Lottajin (Elder)", japaneseName: "ろてじん（長老ボイス）", gender: "male", styleCount: 1, defaultStyleId: 391794336, toneHint: "Elderly man", sampleUrl: "/audio/tmp/aivis-model-samples/452fee2b-d102-4053-bccd-c0f8c265c147.opus" },
  { id: "m1", englishName: "M1", japaneseName: "M1", gender: "male", styleCount: 7, defaultStyleId: 2051283136, toneHint: "Neutral adult male", sampleUrl: "/audio/tmp/aivis-model-samples/e824adad-993c-4d2f-8415-0f551ccbe548.opus" },
  { id: "m2", englishName: "M2", japaneseName: "M2", gender: "male", styleCount: 7, defaultStyleId: 1368642336, toneHint: "Soft adult male", sampleUrl: "/audio/tmp/aivis-model-samples/6c831a4b-a90c-4a88-9083-b473c25f69ec.opus" },
];

const CHARACTER_ROWS: CharacterVoiceRow[] = [
  // Already using AivisSpeech (Recommended to keep / tweak)
  { character: "Karina", japanese: "カリナ", book: "MNN 1–2", roleInfo: "Female (Indonesia) — Fuji Univ. Student", currentEngine: "aivis", currentVoiceLabel: "Mai (まい)", currentAivisKey: "mai", existingAudioUrl: "/audio/books/dialogues/mnn-1/l1-scene-ii-4.opus", recommendedAivis: "wakana" },
  { character: "Ichiro Yamada", japanese: "山田一郎", book: "MNN 1–2", roleInfo: "Male (Japan) — IMC Employee", currentEngine: "aivis", currentVoiceLabel: "Ginga (銀芽)", currentAivisKey: "ginga", existingAudioUrl: "/audio/books/dialogues/mnn-1/l2-scene-i-0.opus" },
  { character: "Taro Yamada", japanese: "山田太郎", book: "MNN 1–2", roleInfo: "Boy (Japan) — Yamada's Son", currentEngine: "aivis", currentVoiceLabel: "Kohaku (コハク)", currentAivisKey: "kohaku", existingAudioUrl: "/audio/books/dialogues/mnn-1/l6-scene-iii-5.opus" },
  { character: "Karl Schmidt", japanese: "シュミット", book: "MNN 1–2", roleInfo: "Male (Germany) — Power Electric", currentEngine: "aivis", currentVoiceLabel: "Dr. Shojo (猩々博士)", currentAivisKey: "shoujou", existingAudioUrl: "/audio/books/dialogues/mnn-1/l1-scene-iv-6.opus" },
  { character: "Suzuki", japanese: "鈴木", book: "MNN 1–2", roleInfo: "Male (Japan) — Colleague (L27)", currentEngine: "aivis", currentVoiceLabel: "Genjiro Sawahara (澤原)", currentAivisKey: "sawabaru", existingAudioUrl: "/audio/books/dialogues/mnn-2/l27-scene-i-1.opus" },
  { character: "Nakamura", japanese: "中村", book: "MNN 1–2", roleInfo: "Male (Japan) — Section Chief", currentEngine: "aivis", currentVoiceLabel: "Genjiro Sawahara (澤原)", currentAivisKey: "sawabaru", existingAudioUrl: "/audio/books/dialogues/mnn-2/l39-scene-i-1.opus" },
  { character: "Old Man", japanese: "おじいさん", book: "Genki 1–2", roleInfo: "Elderly Male (L20)", currentEngine: "aivis", currentVoiceLabel: "Lottajin Elder (ろてじん)", currentAivisKey: "rotejin", existingAudioUrl: "/audio/books/dialogues/genki-2/l20-scene-ii-1.opus" },
  { character: "Electronics Clerk", japanese: "店員", book: "MNN 3", roleInfo: "Female — Electronics Store (L9)", currentEngine: "aivis", currentVoiceLabel: "Kanae (金苗)", currentAivisKey: "kanae", existingAudioUrl: "/audio/books/dialogues/mnn-3/l8-scene-i-1.opus" },
  { character: "Caretaker", japanese: "管理人", book: "MNN 3", roleInfo: "Male — Dorm Caretaker (L10)", currentEngine: "aivis", currentVoiceLabel: "Shigeru Aida (阿井田茂)", currentAivisKey: "aida", existingAudioUrl: "/audio/books/dialogues/mnn-3/l10-scene-i-0.opus" },
  { character: "Passerby", japanese: "通行人", book: "MNN 3", roleInfo: "Male — Street Directions (L5)", currentEngine: "aivis", currentVoiceLabel: "yukyu", currentAivisKey: "yukyu", existingAudioUrl: "/audio/books/dialogues/mnn-3/l5-scene-ii-1.opus" },
  { character: "Speaker A", japanese: "A / 客 / 後輩", book: "MNN 3", roleInfo: "Male Generic Role", currentEngine: "aivis", currentVoiceLabel: "Ginga (銀芽)", currentAivisKey: "ginga", existingAudioUrl: "/audio/books/dialogues/mnn-3/l1-scene-ii-0.opus" },
  { character: "Speaker B", japanese: "B / 同僚 / 友人", book: "MNN 3", roleInfo: "Female Generic Role", currentEngine: "aivis", currentVoiceLabel: "Mai (まい)", currentAivisKey: "mai", existingAudioUrl: "/audio/books/dialogues/mnn-3/l1-scene-ii-1.opus" },
  { character: "University Staff", japanese: "大学職員", book: "MNN 1–2", roleInfo: "Male — University Office (L33)", currentEngine: "aivis", currentVoiceLabel: "Shigeru Aida (阿井田茂)", currentAivisKey: "aida", existingAudioUrl: "/audio/books/dialogues/mnn-2/l33-scene-i-2.opus" },
  { character: "Hairdresser", japanese: "美容師", book: "MNN 1–2", roleInfo: "Female — Hair Salon (L44)", currentEngine: "aivis", currentVoiceLabel: "Kanae (金苗)", currentAivisKey: "kanae", existingAudioUrl: "/audio/books/dialogues/mnn-2/l44-scene-i-0.opus" },
  { character: "Tour Guide", japanese: "ガイド", book: "MNN 1–2", roleInfo: "Female — Sightseeing Guide (L37)", currentEngine: "aivis", currentVoiceLabel: "F1", currentAivisKey: "f1", existingAudioUrl: "/audio/books/dialogues/mnn-2/l37-scene-i-0.opus" },

  // MNN 1-2 & 3 on Gemini / VOICEVOX / Edge
  { character: "Mike Miller", japanese: "マイク・ミラー", book: "MNN 1–2", roleInfo: "Male (USA) — IMC Employee", currentEngine: "gemini", currentVoiceLabel: "Gemini: Charon", existingAudioUrl: "/audio/books/dialogues/mnn-1/l1-scene-i-2.opus", recommendedAivis: "fumifumi" },
  { character: "Keiko Sato", japanese: "佐藤けい子", book: "MNN 1–2", roleInfo: "Female (Japan) — IMC Employee", currentEngine: "gemini", currentVoiceLabel: "Gemini: Sulafat", existingAudioUrl: "/audio/books/dialogues/mnn-1/l1-scene-i-0.opus", recommendedAivis: "honoka" },
  { character: "Tomoko Yamada", japanese: "山田友子", book: "MNN 1–2", roleInfo: "Female (Japan) — Homemaker", currentEngine: "voicevox", currentVoiceLabel: "VOICEVOX: 16 (九州そら)", existingAudioUrl: "/audio/books/dialogues/mnn-1/l6-scene-iii-5.opus", recommendedAivis: "mao" },
  { character: "Maria Santos", japanese: "マリア・サントス", book: "MNN 1–2", roleInfo: "Female (Brazil) — Homemaker", currentEngine: "gemini", currentVoiceLabel: "Gemini: Callirrhoe", existingAudioUrl: "/audio/books/dialogues/mnn-1/l3-scene-i-1.opus", recommendedAivis: "rena" },
  { character: "Jose Santos", japanese: "ジョゼ・サントス", book: "MNN 1–2", roleInfo: "Male (Brazil) — Brazil Air", currentEngine: "gemini", currentVoiceLabel: "Gemini: Orus", existingAudioUrl: "/audio/books/dialogues/mnn-1/l1-scene-ii-2.opus", recommendedAivis: "flow" },
  { character: "Wang Xue", japanese: "ワン", book: "MNN 1–2", roleInfo: "Male (China) — Kobe Hospital Doctor", currentEngine: "gemini", currentVoiceLabel: "Gemini: Enceladus", existingAudioUrl: "/audio/books/dialogues/mnn-1/l2-scene-iii-4.opus", recommendedAivis: "yukyu" },
  { character: "Izumi Kimura", japanese: "木村いずみ", book: "MNN 1–2", roleInfo: "Female (Japan) — Watt's Wife", currentEngine: "gemini", currentVoiceLabel: "Gemini: Zephyr", existingAudioUrl: "/audio/books/dialogues/mnn-1/l8-scene-iv-9.opus", recommendedAivis: "michinoku_airi" },
  { character: "John Watt", japanese: "ジョン・ワット", book: "MNN 1–2", roleInfo: "Male (UK) — Sakura Univ. Prof", currentEngine: "gemini", currentVoiceLabel: "Gemini: Rasalgethi", existingAudioUrl: "/audio/books/dialogues/mnn-1/l4-scene-iii-1.opus", recommendedAivis: "shinjou" },
  { character: "Lee Jin-joo", japanese: "イー・ジンジュ", book: "MNN 1–2", roleInfo: "Female (Korea) — AKC Researcher", currentEngine: "voicevox", currentVoiceLabel: "VOICEVOX: 14 (冥鳴ひまり)", existingAudioUrl: "/audio/books/dialogues/mnn-1/l1-scene-iii-1.opus", recommendedAivis: "wakana" },
  { character: "Thawaphon", japanese: "タワポン", book: "MNN 1–2", roleInfo: "Male (Thailand) — Student", currentEngine: "voicevox", currentVoiceLabel: "VOICEVOX: 12 (白上虎太郎)", existingAudioUrl: "/audio/books/dialogues/mnn-1/l1-scene-iii-5.opus", recommendedAivis: "nise" },
  { character: "Gupta", japanese: "グプタ", book: "MNN 1–2", roleInfo: "Male (India) — IMC Employee", currentEngine: "gemini", currentVoiceLabel: "Gemini: Umbriel", existingAudioUrl: "/audio/books/dialogues/mnn-1/l5-scene-iii-10.opus", recommendedAivis: "kokuren_3rd" },
  { character: "Tanaka", japanese: "田中", book: "MNN 1–2", roleInfo: "Male (Japan) — Teacher/Clerk", currentEngine: "gemini", currentVoiceLabel: "Gemini: Alnilam", existingAudioUrl: "/audio/books/dialogues/mnn-1/l1-scene-iv-1.opus", recommendedAivis: "tanaka" },
  { character: "Matsumoto", japanese: "松本", book: "MNN 1–2", roleInfo: "Male (Japan) — IMC Dept Manager", currentEngine: "voicevox", currentVoiceLabel: "VOICEVOX: 53 (麒ヶ島宗麟)", existingAudioUrl: "/audio/books/dialogues/mnn-2/l41-scene-i-3.opus", recommendedAivis: "aida" },
  { character: "Prof. Mori", japanese: "森", book: "MNN 3", roleInfo: "Male (Japan) — Sakura Univ. Prof", currentEngine: "gemini", currentVoiceLabel: "Gemini: Rasalgethi", existingAudioUrl: "/audio/books/dialogues/mnn-3/l3-scene-i-3.opus", recommendedAivis: "shoujou" },
  { character: "Hirota", japanese: "広田", book: "MNN 3", roleInfo: "Male (Japan) — Sakura Univ. Student", currentEngine: "gemini", currentVoiceLabel: "Gemini: Puck", existingAudioUrl: "/audio/books/dialogues/mnn-3/l7-scene-ii-0.opus", recommendedAivis: "lux" },
  { character: "Sano", japanese: "佐野", book: "MNN 3", roleInfo: "Female Older — Homemaker", currentEngine: "gemini", currentVoiceLabel: "Gemini: Gacrux", existingAudioUrl: "/audio/books/dialogues/mnn-3/l1-scene-i-1.opus", recommendedAivis: "mao" },
  { character: "Nomura", japanese: "野村", book: "MNN 3", roleInfo: "Female — Neighbor (L12)", currentEngine: "gemini", currentVoiceLabel: "Gemini: Callirrhoe", existingAudioUrl: "/audio/books/dialogues/mnn-3/l12-scene-i-7.opus", recommendedAivis: "f2" },
  { character: "Ikeda", japanese: "池田", book: "MNN 3", roleInfo: "Male — Brazil Air Employee", currentEngine: "voicevox", currentVoiceLabel: "VOICEVOX: 11 (玄野武宏)", existingAudioUrl: "/audio/books/dialogues/mnn-3/l5-scene-i-1.opus", recommendedAivis: "sawabaru" },
  { character: "Linlin", japanese: "リンリン", book: "MNN 3", roleInfo: "Girl (6, China) — Niece (L8)", currentEngine: "gemini", currentVoiceLabel: "Gemini: Leda", existingAudioUrl: "/audio/tmp/mnn3-voice-demos/linlin-gemini.opus", recommendedAivis: "mai" },
  { character: "Supermarket Clerk", japanese: "係員", book: "MNN 3", roleInfo: "Female — Service Counter (L8)", currentEngine: "voicevox", currentVoiceLabel: "VOICEVOX: 30 (No.7)", existingAudioUrl: "/audio/books/dialogues/mnn-3/l8-scene-i-1.opus", recommendedAivis: "f1" },
  { character: "Secretary", japanese: "秘書", book: "MNN 3", roleInfo: "Female — Prof. Mori's Office (L3)", currentEngine: "edge", currentVoiceLabel: "Edge: NanamiNeural", existingAudioUrl: "/audio/books/dialogues/mnn-3/l3-scene-i-0.opus", recommendedAivis: "michinoku_airi" },
  { character: "Section Chief", japanese: "課長", book: "MNN 3", roleInfo: "Female/Male — Office Manager (L6)", currentEngine: "edge", currentVoiceLabel: "Edge: NanamiNeural", existingAudioUrl: "/audio/books/dialogues/mnn-3/l6-scene-i-1.opus", recommendedAivis: "morioki" },

  // Genki 1-2 Core Cast
  { character: "Mary Hart", japanese: "メアリー・ハート", book: "Genki 1–2", roleInfo: "Female (USA) — Exchange Student", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l1-scene-i-1.opus", recommendedAivis: "honoka" },
  { character: "Takeshi Kimura", japanese: "木村たけし", book: "Genki 1–2", roleInfo: "Male (Japan) — Univ. Student", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l1-scene-i-0.opus", recommendedAivis: "nise" },
  { character: "Robert", japanese: "ロバート", book: "Genki 1–2", roleInfo: "Male (UK) — Exchange Student", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l5-scene-i-0.opus", recommendedAivis: "flow" },
  { character: "Ken", japanese: "けん", book: "Genki 1–2", roleInfo: "Male (Japan) — Univ. Student", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l5-scene-i-1.opus", recommendedAivis: "markn" },
  { character: "Yui", japanese: "ゆい", book: "Genki 1–2", roleInfo: "Female (Japan) — Univ. Student", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l7-scene-i-0.opus", recommendedAivis: "rinne_l" },
  { character: "Sora", japanese: "そら", book: "Genki 1–2", roleInfo: "Female/Male (Japan) — Student", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l6-scene-ii-0.opus", recommendedAivis: "kanae" },
  { character: "John", japanese: "ジョン", book: "Genki 1–2", roleInfo: "Male — Exchange Student", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l11-scene-ii-1.opus", recommendedAivis: "rakumayue" },
  { character: "Prof. Yamashita", japanese: "山下先生", book: "Genki 1–2", roleInfo: "Male — University Professor", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l6-scene-i-0.opus", recommendedAivis: "shoujou" },
  { character: "Host Mother", japanese: "ホストマザー", book: "Genki 1–2", roleInfo: "Female — Host Family", currentEngine: "gemini", currentVoiceLabel: "Gemini: Vindemiatrix", existingAudioUrl: "/audio/books/dialogues/genki-1/l3-scene-ii-1.opus", recommendedAivis: "mao" },
  { character: "Host Father", japanese: "ホストファーザー", book: "Genki 1–2", roleInfo: "Male — Host Family", currentEngine: "gemini", currentVoiceLabel: "Gemini (Genki Cast)", existingAudioUrl: "/audio/books/dialogues/genki-1/l4-scene-ii-1.opus", recommendedAivis: "aida" },

  // MNN 4 New Cast (Pending selection)
  { character: "Ilwan", japanese: "イルワン", book: "MNN 4 (New)", roleInfo: "Male (Turkey) — Osman Carpets (L15)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "flow" },
  { character: "Jean", japanese: "ジャン", book: "MNN 4 (New)", roleInfo: "Male (France) — Sakura Univ. (L14,22,24)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "nise" },
  { character: "Ogawa (Student)", japanese: "小川", book: "MNN 4 (New)", roleInfo: "Male (Japan) — Sakura Univ. (L14,22)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "kokuren_3rd" },
  { character: "Yamaguchi", japanese: "山口", book: "MNN 4 (New)", roleInfo: "Female (Japan) — Sakura Univ. (L19,22)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "honoka" },
  { character: "Zhang", japanese: "張", book: "MNN 4 (New)", roleInfo: "Female (China) — Sakura Univ. (L22)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "wakana" },
  { character: "Yuta", japanese: "優太", book: "MNN 4 (New)", roleInfo: "Boy (6–8, Japan) — Ikeda's Son (L17)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "mai" },
  { character: "Miranda", japanese: "ミランダ", book: "MNN 4 (New)", roleInfo: "Female (Mexico) — Ikeda's Wife (L17)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "rena" },
  { character: "Aoki", japanese: "青木", book: "MNN 4 (New)", roleInfo: "Male (Japan) — Fuji Univ. Student (L16)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "lux" },
  { character: "Minami", japanese: "南", book: "MNN 4 (New)", roleInfo: "Male — Drama Club President (L19)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "ginga" },
  { character: "Furuta", japanese: "古田", book: "MNN 4 (New)", roleInfo: "Male — 7th-Year Drama Senior (L19)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "sawabaru" },
  { character: "Mayolan", japanese: "マヨラン", book: "MNN 4 (New)", roleInfo: "Male — Engineering / Robocon (L19)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "markn" },
  { character: "Matsushita", japanese: "松下", book: "MNN 4 (New)", roleInfo: "Male — Economics Student (L19)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "rakumayue" },
  { character: "Anne", japanese: "アンヌ", book: "MNN 4 (New)", roleInfo: "Female — Medicine / Rakugo (L19)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "michinoku_airi" },
  { character: "Gagamaru", japanese: "臥牙丸", book: "MNN 4 (New)", roleInfo: "Male (Georgia) — Sumo Wrestler (L20)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "shoujou" },
  { character: "Interviewer", japanese: "面接担当者", book: "MNN 4 (New)", roleInfo: "Male — Job Interviewer (L24)", currentEngine: "pending", currentVoiceLabel: "Not assigned yet", recommendedAivis: "aida" },
];

const ENGINE_BADGE: Record<CurrentEngine, { bg: string; text: string; label: string }> = {
  aivis: { bg: "#dcfce7", text: "#166534", label: "AivisSpeech" },
  gemini: { bg: "#dbeafe", text: "#1e40af", label: "Gemini" },
  voicevox: { bg: "#f3e8ff", text: "#5b21b6", label: "VOICEVOX" },
  edge: { bg: "#e0f2fe", text: "#075985", label: "Edge TTS" },
  pending: { bg: "#fef3c7", text: "#92400e", label: "Unassigned" },
};

export default function AivisVoicesComparisonPage() {
  const [modelGenderFilter, setModelGenderFilter] = useState<"all" | "female" | "male">("all");
  const [charFilter, setCharFilter] = useState<string>("all");
  const [replacements, setReplacements] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const modelById = useMemo(() => {
    const m = new Map<string, AivisModelInfo>();
    for (const mod of AIVIS_MODELS) m.set(mod.id, mod);
    return m;
  }, []);

  const filteredModels = useMemo(
    () => AIVIS_MODELS.filter((m) => modelGenderFilter === "all" || m.gender === modelGenderFilter),
    [modelGenderFilter]
  );

  const filteredCharacters = useMemo(() => {
    return CHARACTER_ROWS.filter((c) => {
      if (charFilter === "aivis") return c.currentEngine === "aivis";
      if (charFilter === "non-aivis") return c.currentEngine !== "aivis";
      if (charFilter === "mnn12") return c.book === "MNN 1–2";
      if (charFilter === "mnn3") return c.book === "MNN 3";
      if (charFilter === "mnn4") return c.book === "MNN 4 (New)";
      if (charFilter === "genki") return c.book === "Genki 1–2";
      return true;
    });
  }, [charFilter]);

  const playClip = (url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingUrl === url) {
      setPlayingUrl(null);
      return;
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingUrl(url);
    audio.onended = () => setPlayingUrl(null);
    audio.onerror = () => {
      setPlayingUrl(null);
      alert(`Audio not found: ${url}`);
    };
    void audio.play().catch(() => setPlayingUrl(null));
  };

  const applyRecommendedAllNew = () => {
    setReplacements((prev) => {
      const next = { ...prev };
      for (const row of CHARACTER_ROWS) {
        if (row.currentEngine === "pending" && row.recommendedAivis && !next[row.character]) {
          next[row.character] = row.recommendedAivis;
        }
      }
      return next;
    });
  };

  const buildPayload = () => {
    const out: Record<string, { action: "keep" | "replace"; currentEngine: CurrentEngine; aivisModelId?: string; aivisModelName?: string; aivisStyleId?: number; note?: string }> = {};
    for (const row of CHARACTER_ROWS) {
      const repId = replacements[row.character];
      const note = notes[row.character]?.trim();
      if (!repId && !note) continue;
      const mod = repId ? modelById.get(repId) : undefined;
      out[row.character] = {
        action: mod ? "replace" : "keep",
        currentEngine: row.currentEngine,
        ...(mod ? { aivisModelId: mod.id, aivisModelName: mod.englishName, aivisStyleId: mod.defaultStyleId } : {}),
        ...(note ? { note } : {}),
      };
    }
    return JSON.stringify(out, null, 2);
  };

  const copyPayload = () => {
    void navigator.clipboard.writeText(buildPayload());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const alreadyAivisCount = CHARACTER_ROWS.filter((c) => c.currentEngine === "aivis").length;

  return (
    <div style={{ padding: "24px", fontFamily: "system-ui, sans-serif", maxWidth: "1600px", margin: "0 auto", color: "#111827" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "18px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "bold", margin: "0 0 6px 0", color: "#ffffff" }}>
            AivisSpeech Voice Audition &amp; Textbook Companion Replacer ({AIVIS_MODELS.length} Models · {CHARACTER_ROWS.length} Characters)
          </h1>
          <p style={{ fontSize: "14px", color: "#d1d5db", margin: 0 }}>
            Preview all {AIVIS_MODELS.length} installed AivisSpeech models, compare against every character&apos;s currently used voice ({alreadyAivisCount} already use AivisSpeech), and pick replacements or keep existing voices.
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <Link href="/mnn4-voices" style={{ padding: "8px 14px", fontSize: "13px", fontWeight: 600, borderRadius: "6px", background: "#374151", color: "#ffffff", textDecoration: "none" }}>
            MNN 4 Voices
          </Link>
          <Link href="/mnn3-voices" style={{ padding: "8px 14px", fontSize: "13px", fontWeight: 600, borderRadius: "6px", background: "#374151", color: "#ffffff", textDecoration: "none" }}>
            MNN 3 Voices
          </Link>
        </div>
      </div>

      {/* Part 1: All 29 Installed AivisSpeech Models */}
      <div style={{ background: "#f9fafb", border: "1px solid #d1d5db", borderRadius: "10px", padding: "16px", marginBottom: "24px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "bold", margin: 0 }}>
            1. Installed AivisSpeech Models ({filteredModels.length})
          </h2>
          <div style={{ display: "flex", gap: "6px" }}>
            {(["all", "female", "male"] as const).map((g) => (
              <button
                key={g}
                onClick={() => setModelGenderFilter(g)}
                style={{
                  padding: "5px 12px",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: "6px",
                  border: "1px solid #d1d5db",
                  cursor: "pointer",
                  background: modelGenderFilter === g ? "#16a34a" : "#ffffff",
                  color: modelGenderFilter === g ? "#ffffff" : "#111827",
                }}
              >
                {g === "all" ? `All (${AIVIS_MODELS.length})` : g === "female" ? "Female (12)" : "Male (17)"}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "10px" }}>
          {filteredModels.map((mod) => {
            const isPlaying = playingUrl === mod.sampleUrl;
            return (
              <div
                key={mod.id}
                style={{
                  background: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  padding: "10px 12px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "6px",
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                    <strong style={{ fontSize: "13px", color: "#111827" }}>{mod.englishName}</strong>
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: 700,
                        padding: "2px 6px",
                        borderRadius: "999px",
                        background: mod.gender === "female" ? "#fce7f3" : "#e0f2fe",
                        color: mod.gender === "female" ? "#9d174d" : "#075985",
                      }}
                    >
                      {mod.gender === "female" ? "F" : "M"} · {mod.styleCount}st
                    </span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#4b5563" }}>{mod.japaneseName}</div>
                  <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>{mod.toneHint}</div>
                </div>
                <button
                  onClick={() => playClip(mod.sampleUrl)}
                  style={{
                    padding: "5px 10px",
                    fontSize: "12px",
                    fontWeight: 600,
                    borderRadius: "6px",
                    border: "1px solid #16a34a",
                    cursor: "pointer",
                    background: isPlaying ? "#16a34a" : "#f0fdf4",
                    color: isPlaying ? "#ffffff" : "#15803d",
                  }}
                >
                  {isPlaying ? "■ Stop Sample" : "▶ Play Aivis Sample"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Part 2: Character Comparison & Replacement Table */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "12px" }}>
        {[
          { key: "all", label: `All (${CHARACTER_ROWS.length})` },
          { key: "aivis", label: `Already AivisSpeech (${alreadyAivisCount})` },
          { key: "non-aivis", label: `Other / Unassigned (${CHARACTER_ROWS.length - alreadyAivisCount})` },
          { key: "mnn4", label: "MNN 4 (New)" },
          { key: "mnn3", label: "MNN 3" },
          { key: "mnn12", label: "MNN 1–2" },
          { key: "genki", label: "Genki 1–2" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setCharFilter(f.key)}
            style={{
              padding: "6px 12px",
              fontSize: "12px",
              fontWeight: 600,
              borderRadius: "6px",
              border: "1px solid #d1d5db",
              cursor: "pointer",
              background: charFilter === f.key ? "#2563eb" : "#f3f4f6",
              color: charFilter === f.key ? "#ffffff" : "#111827",
            }}
          >
            {f.label}
          </button>
        ))}

        <button
          onClick={applyRecommendedAllNew}
          style={{
            padding: "6px 12px",
            fontSize: "12px",
            fontWeight: 600,
            borderRadius: "6px",
            border: "1px solid #16a34a",
            cursor: "pointer",
            background: "#f0fdf4",
            color: "#15803d",
          }}
        >
          Auto-Fill Recommended for MNN 4
        </button>

        <button
          onClick={copyPayload}
          style={{
            padding: "6px 14px",
            fontSize: "13px",
            fontWeight: "bold",
            borderRadius: "6px",
            border: "none",
            cursor: "pointer",
            background: copied ? "#16a34a" : "#2563eb",
            color: "#ffffff",
            marginLeft: "auto",
          }}
        >
          {copied ? "✓ Copied JSON!" : "Copy Changes JSON"}
        </button>
      </div>

      <div style={{ overflowX: "auto", border: "1px solid #d1d5db", borderRadius: "8px", background: "#ffffff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
          <thead>
            <tr style={{ background: "#1f2937", color: "#ffffff" }}>
              <th style={{ padding: "10px", width: "36px" }}>#</th>
              <th style={{ padding: "10px", minWidth: "200px" }}>Character</th>
              <th style={{ padding: "10px", minWidth: "240px" }}>Existing / Current Voice</th>
              <th style={{ padding: "10px", minWidth: "340px", background: "#dcfce7", color: "#14532d" }}>
                Replace With AivisSpeech Model (or Keep Existing)
              </th>
              <th style={{ padding: "10px", minWidth: "160px" }}>Note</th>
            </tr>
          </thead>
          <tbody>
            {filteredCharacters.map((row, idx) => {
              const badge = ENGINE_BADGE[row.currentEngine];
              const selectedId = replacements[row.character] || "";
              const previewId = selectedId || row.currentAivisKey || row.recommendedAivis || "";
              const previewModel = previewId ? modelById.get(previewId) : undefined;
              const isPlayingExisting = !!row.existingAudioUrl && playingUrl === row.existingAudioUrl;
              const isPlayingPreview = !!previewModel && playingUrl === previewModel.sampleUrl;

              return (
                <tr key={`${row.book}-${row.character}`} style={{ borderBottom: "1px solid #e5e7eb", background: selectedId ? "#f0fdf4" : "#ffffff" }}>
                  <td style={{ padding: "10px", color: "#4b5563", fontWeight: 600 }}>{idx + 1}</td>
                  <td style={{ padding: "10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "14px", color: "#111827" }}>{row.character}</strong>
                      <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 6px", borderRadius: "4px", background: "#f3f4f6", color: "#374151" }}>
                        {row.book}
                      </span>
                    </div>
                    <div style={{ fontSize: "12px", color: "#374151" }}>{row.japanese}</div>
                    <div style={{ fontSize: "11px", color: "#6b7280" }}>{row.roleInfo}</div>
                  </td>

                  <td style={{ padding: "10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 7px", borderRadius: "999px", background: badge.bg, color: badge.text }}>
                        {badge.label}
                      </span>
                      <span style={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>{row.currentVoiceLabel}</span>
                    </div>
                    {row.existingAudioUrl ? (
                      <button
                        onClick={() => playClip(row.existingAudioUrl!)}
                        style={{
                          padding: "4px 9px",
                          fontSize: "11px",
                          fontWeight: 600,
                          borderRadius: "4px",
                          border: "1px solid #9ca3af",
                          cursor: "pointer",
                          background: isPlayingExisting ? "#111827" : "#f9fafb",
                          color: isPlayingExisting ? "#ffffff" : "#111827",
                        }}
                      >
                        {isPlayingExisting ? "■ Stop Existing" : "▶ Play Existing"}
                      </button>
                    ) : (
                      <span style={{ fontSize: "11px", color: "#9ca3af" }}>No dialogue clip yet</span>
                    )}
                  </td>

                  <td style={{ padding: "10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <select
                        value={selectedId}
                        onChange={(e) => setReplacements((prev) => ({ ...prev, [row.character]: e.target.value }))}
                        style={{
                          flex: 1,
                          padding: "6px 8px",
                          fontSize: "12px",
                          border: "1px solid #9ca3af",
                          borderRadius: "6px",
                          background: "#ffffff",
                          color: "#111827",
                        }}
                      >
                        <option value="">— Keep Existing ({row.currentVoiceLabel}) —</option>
                        {AIVIS_MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            [{m.gender === "female" ? "F" : "M"}] {m.englishName} ({m.japaneseName})
                            {row.recommendedAivis === m.id ? " ★ Recommended" : ""}
                          </option>
                        ))}
                      </select>
                      {previewModel && (
                        <button
                          onClick={() => playClip(previewModel.sampleUrl)}
                          style={{
                            padding: "5px 10px",
                            fontSize: "11px",
                            fontWeight: 600,
                            borderRadius: "5px",
                            border: "1px solid #16a34a",
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                            background: isPlayingPreview ? "#16a34a" : "#f0fdf4",
                            color: isPlayingPreview ? "#ffffff" : "#15803d",
                          }}
                        >
                          {isPlayingPreview ? "■ Stop" : `▶ ${previewModel.englishName.split(" ")[0]}`}
                        </button>
                      )}
                    </div>
                  </td>

                  <td style={{ padding: "10px" }}>
                    <input
                      type="text"
                      placeholder="optional note..."
                      value={notes[row.character] || ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [row.character]: e.target.value }))}
                      style={{
                        width: "100%",
                        padding: "6px 8px",
                        fontSize: "12px",
                        border: "1px solid #9ca3af",
                        borderRadius: "4px",
                        background: "#ffffff",
                        color: "#111827",
                      }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Live JSON Output */}
      <div style={{ marginTop: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "bold", margin: 0, color: "#ffffff" }}>
            Selected Replacements JSON (Paste back when done)
          </h2>
          <button
            onClick={copyPayload}
            style={{
              padding: "7px 14px",
              fontSize: "13px",
              fontWeight: "bold",
              borderRadius: "6px",
              border: "none",
              cursor: "pointer",
              background: copied ? "#16a34a" : "#2563eb",
              color: "#ffffff",
            }}
          >
            {copied ? "✓ Copied!" : "Copy Changes JSON"}
          </button>
        </div>
        <textarea
          readOnly
          value={buildPayload()}
          rows={12}
          style={{
            width: "100%",
            fontFamily: "monospace",
            fontSize: "12px",
            padding: "12px",
            border: "1px solid #9ca3af",
            borderRadius: "6px",
            background: "#111827",
            color: "#f9fafb",
          }}
        />
      </div>
    </div>
  );
}
