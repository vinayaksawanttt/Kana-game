import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ReadingVoicesAuditionPage from "./page";

describe("ReadingVoicesAuditionPage (/reading-voices)", () => {
  it("loads reading sections across books and shows Recommended optgroup in dropdowns", async () => {
    render(<ReadingVoicesAuditionPage />);

    // Wait for reading passages from real book JSONs to load
    expect(await screen.findByText("かさじぞう")).toBeTruthy();
    expect(screen.getByText("畳")).toBeTruthy();

    // Verify Folk Story persona badge & Recommended optgroup for かさじぞう (Genki I L10)
    const aivisSelect = screen.getByLabelText("Genki I L10 AivisSpeech voice") as HTMLSelectElement;
    expect(aivisSelect.value).toContain("ろてじん");

    const optgroups = within(aivisSelect).getAllByRole("group");
    expect(optgroups[0].getAttribute("label")).toContain("★ Recommended");
    expect(optgroups[0].getAttribute("label")).toContain("Folk Story / Legend");

    // Verify filtering by Folk Story / Legend narrows the list
    fireEvent.click(screen.getByRole("button", { name: /Folk Story \/ Legend/i }));
    await waitFor(() => {
      expect(screen.queryByText("畳")).toBeNull();
      expect(screen.getByText("かさじぞう")).toBeTruthy();
    });
  });
});
