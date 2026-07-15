import { describe, it, expect } from "vitest";
import { STRINGS, type Lang } from "./i18n";

const LANGS: Lang[] = ["ur", "en"];

describe("i18n STRINGS", () => {
  it("exposes exactly the supported languages", () => {
    expect(Object.keys(STRINGS).sort()).toEqual(["en", "ur"]);
  });

  it("declares the correct writing direction per language", () => {
    expect(STRINGS.ur.dir).toBe("rtl");
    expect(STRINGS.en.dir).toBe("ltr");
  });

  it("keeps both languages in sync on the same set of keys", () => {
    const ur = Object.keys(STRINGS.ur).sort();
    const en = Object.keys(STRINGS.en).sort();
    expect(ur).toEqual(en);
  });

  it("has a non-empty string for every key in every language", () => {
    for (const lang of LANGS) {
      for (const [key, value] of Object.entries(STRINGS[lang])) {
        expect(typeof value, `${lang}.${key}`).toBe("string");
        expect((value as string).length, `${lang}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("provides distinct translations for the app title", () => {
    expect(STRINGS.en.title).toBe("Human to Human");
    expect(STRINGS.ur.title).not.toBe(STRINGS.en.title);
  });
});
