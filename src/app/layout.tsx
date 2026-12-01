import type { Metadata, Viewport } from "next";
import { appFontVariables } from "@/lib/fonts";
import { PwaRegister } from "@/components/layout/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "Japanese Practice — Kana and Kanji Games",
  description: "Practice Japanese kana and kanji with focused, interactive games.",
  openGraph: {
    title: "Japanese Practice — Kana and Kanji Games",
    description: "Practice Japanese kana and kanji with focused, interactive games.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf6f1" },
    { media: "(prefers-color-scheme: dark)", color: "#150a0e" },
  ],
};

const themeScript = `
  try {
    const saved = localStorage.getItem("kana-theme");
    const theme = saved === "light" || saved === "dark" ? saved : "light";
    document.documentElement.dataset.theme = theme;
    const savedPalette = localStorage.getItem("kana-palette");
    const palette =
      savedPalette === "sakura" || savedPalette === "matcha" || savedPalette === "manga"
        ? savedPalette
        : "manga";
    document.documentElement.dataset.palette = palette;
  } catch {}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={appFontVariables}>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
