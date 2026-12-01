import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeToggle } from "./theme-toggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = "light";
    document.documentElement.dataset.palette = "manga";
  });

  it("starts on Manga Light and cycles Manga -> Matcha -> Sakura independently of light/dark mode", () => {
    render(<ThemeToggle />);

    const paletteBtn = screen.getByRole("button", { name: /Switch to Matcha Green theme/i });
    expect(paletteBtn.textContent).toContain("Manga");

    // Manga -> Matcha
    fireEvent.click(paletteBtn);
    expect(document.documentElement.dataset.palette).toBe("matcha");
    expect(localStorage.getItem("kana-palette")).toBe("matcha");
    expect(screen.getByRole("button", { name: /Switch to Sakura theme/i }).textContent).toContain(
      "Matcha"
    );

    // Matcha -> Sakura
    fireEvent.click(screen.getByRole("button", { name: /Switch to Sakura theme/i }));
    expect(document.documentElement.dataset.palette).toBe("sakura");
    expect(localStorage.getItem("kana-palette")).toBe("sakura");
    expect(screen.getByRole("button", { name: /Switch to Manga theme/i }).textContent).toContain(
      "Sakura"
    );

    // Toggle dark mode while on Sakura
    fireEvent.click(screen.getByRole("button", { name: /Switch to night mode/i }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.palette).toBe("sakura");

    // Sakura -> Manga while keeping dark mode
    fireEvent.click(screen.getByRole("button", { name: /Switch to Manga theme/i }));
    expect(document.documentElement.dataset.palette).toBe("manga");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
