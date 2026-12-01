import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nihongo Master — Kana, Kanji & JLPT",
    short_name: "Nihongo",
    description:
      "Local-first Japanese learning platform for Kana, Kanji, Vocabulary, Grammar, Graded Stories, and FSRS Spaced Repetition.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F9F4",
    theme_color: "#3A6B41",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

