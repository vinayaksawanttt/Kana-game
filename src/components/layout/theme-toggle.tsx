"use client";

import { useEffect, useState } from "react";
import { BookOpen, Leaf, Moon, Palette, Sun } from "lucide-react";

export type ColorPalette = "matcha" | "sakura" | "manga";

const PALETTE_ORDER: ColorPalette[] = ["manga", "matcha", "sakura"];

const PALETTE_META: Record<
  ColorPalette,
  { label: string; dotClass: string; nextLabel: string }
> = {
  matcha: {
    label: "Matcha",
    dotClass: "bg-[#3a6b41]",
    nextLabel: "Sakura",
  },
  sakura: {
    label: "Sakura",
    dotClass: "bg-[#d0104c]",
    nextLabel: "Manga",
  },
  manga: {
    label: "Manga",
    dotClass: "bg-[#111111] ring-1 ring-[#e11d48]",
    nextLabel: "Matcha Green",
  },
};

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [palette, setPalette] = useState<ColorPalette>("manga");

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (typeof document !== "undefined") {
      setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
      const currentPalette = document.documentElement.dataset.palette;
      if (currentPalette === "sakura" || currentPalette === "manga" || currentPalette === "matcha") {
        setPalette(currentPalette);
      } else {
        setPalette("manga");
      }
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  function toggleTheme() {
    const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("kana-theme", next);
    setTheme(next);
  }

  function togglePalette() {
    const raw = document.documentElement.dataset.palette;
    const current: ColorPalette =
      raw === "sakura" || raw === "manga" || raw === "matcha" ? raw : "manga";
    const next = PALETTE_ORDER[(PALETTE_ORDER.indexOf(current) + 1) % PALETTE_ORDER.length];
    document.documentElement.dataset.palette = next;
    localStorage.setItem("kana-palette", next);
    setPalette(next);
  }

  const night = theme === "dark";
  const meta = PALETTE_META[palette];

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={togglePalette}
        className="theme-icon-button inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 text-xs font-bold text-[var(--muted)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary-fg)] cursor-pointer"
        aria-label={`Switch to ${meta.nextLabel} theme`}
        title={`Current theme: ${meta.label} (click for ${meta.nextLabel})`}
      >
        <span aria-hidden="true" className={`size-2.5 rounded-full ${meta.dotClass}`} />
        {palette === "matcha" ? (
          <Leaf key="leaf" size={15} />
        ) : palette === "sakura" ? (
          <Palette key="palette" size={15} />
        ) : (
          <BookOpen key="manga" size={15} />
        )}
        <span className="hidden sm:inline">{meta.label}</span>
      </button>

      <button
        type="button"
        onClick={toggleTheme}
        className="theme-icon-button grid size-11 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:text-[var(--primary-fg)] cursor-pointer"
        aria-label={night ? "Switch to day mode" : "Switch to night mode"}
      >
        {night ? <Sun key="sun" size={18} /> : <Moon key="moon" size={18} />}
      </button>
    </div>
  );
}
