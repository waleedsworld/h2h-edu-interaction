import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SettingsPanel, { type AudioMode } from "./SettingsPanel";
import { STRINGS } from "@/lib/i18n";
import type { MicStatus } from "@/hooks/use-mic-level";

type Overrides = {
  lang?: "ur" | "en";
  mode?: AudioMode;
  sensitivity?: number;
  micStatus?: MicStatus;
};

const renderPanel = (overrides: Overrides = {}) => {
  const lang = overrides.lang ?? "en";
  const handlers = {
    onOpenChange: vi.fn(),
    onLangChange: vi.fn(),
    onModeChange: vi.fn(),
    onSensitivityChange: vi.fn(),
  };
  render(
    <SettingsPanel
      open
      t={STRINGS[lang]}
      lang={lang}
      mode={overrides.mode ?? "demo"}
      sensitivity={overrides.sensitivity ?? 1.4}
      micStatus={overrides.micStatus ?? "idle"}
      {...handlers}
    />,
  );
  return handlers;
};

describe("SettingsPanel", () => {
  it("renders the settings heading and section labels when open", () => {
    renderPanel();
    expect(
      screen.getByRole("heading", { name: STRINGS.en.settings }),
    ).toBeInTheDocument();
    expect(screen.getByText(STRINGS.en.audioSource)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.en.language)).toBeInTheDocument();
  });

  it("marks the active audio mode with aria-pressed", () => {
    renderPanel({ mode: "demo" });
    expect(
      screen.getByRole("button", { name: STRINGS.en.demoMode }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: STRINGS.en.micMode }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("calls onModeChange when a different mode card is clicked", async () => {
    const user = userEvent.setup();
    const { onModeChange } = renderPanel({ mode: "demo" });
    await user.click(screen.getByRole("button", { name: STRINGS.en.micMode }));
    expect(onModeChange).toHaveBeenCalledWith("mic");
  });

  it("calls onLangChange when the other language is selected", async () => {
    const user = userEvent.setup();
    const { onLangChange } = renderPanel({ lang: "en" });
    await user.click(screen.getByRole("button", { name: "اردو" }));
    expect(onLangChange).toHaveBeenCalledWith("ur");
  });

  it("shows the live listening indicator only in mic mode when the mic is live", () => {
    renderPanel({ mode: "mic", micStatus: "live" });
    expect(screen.getByText(`${STRINGS.en.listening}…`)).toBeInTheDocument();
  });

  it("hides the listening indicator while the mic is not live", () => {
    renderPanel({ mode: "mic", micStatus: "requesting" });
    expect(screen.queryByText(`${STRINGS.en.listening}…`)).toBeNull();
  });

  it("renders the current sensitivity value", () => {
    renderPanel({ sensitivity: 2.3 });
    expect(screen.getByText("2.3×")).toBeInTheDocument();
  });
});
