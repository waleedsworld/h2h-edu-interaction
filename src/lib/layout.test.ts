import { describe, it, expect } from "vitest";
import {
  MIN_ICON,
  MAX_PANEL,
  PANEL_GAP,
  computeMaxUsers,
  getGridDimensions,
  getGridLayout,
} from "./layout";

describe("computeMaxUsers", () => {
  it("scales with the available canvas area", () => {
    // A 720×720 area fits (720*720)/(72*72) = 100 panels.
    expect(computeMaxUsers(720, 720)).toBe(100);
  });

  it("never returns less than one, even for a tiny or empty canvas", () => {
    expect(computeMaxUsers(0, 0)).toBe(1);
    expect(computeMaxUsers(10, 10)).toBe(1);
  });

  it("floors fractional capacity rather than rounding up", () => {
    // 100×100 -> 10000/5184 = 1.92 -> 1
    expect(computeMaxUsers(100, 100)).toBe(1);
    // 150×100 -> 15000/5184 = 2.89 -> 2
    expect(computeMaxUsers(150, 100)).toBe(2);
  });
});

describe("getGridDimensions", () => {
  it("always yields at least one row and one column", () => {
    const { cols, rows } = getGridDimensions(0, 1024, 700);
    expect(cols).toBeGreaterThanOrEqual(1);
    expect(rows).toBeGreaterThanOrEqual(1);
  });

  it("has enough cells to hold every user", () => {
    for (const n of [1, 2, 5, 7, 12, 25, 40]) {
      const { cols, rows } = getGridDimensions(n, 1280, 720);
      expect(cols * rows).toBeGreaterThanOrEqual(n);
    }
  });

  it("uses more columns than rows on a wide (landscape) canvas", () => {
    const { cols, rows } = getGridDimensions(12, 1920, 600);
    expect(cols).toBeGreaterThanOrEqual(rows);
  });

  it("uses a single cell for one user on a square canvas", () => {
    const { cols, rows } = getGridDimensions(1, 800, 800);
    expect(cols).toBe(1);
    expect(rows).toBe(1);
  });

  it("clamps panel size within the MIN_ICON..MAX_PANEL band", () => {
    // Huge canvas, one user -> would be enormous, clamp to MAX_PANEL.
    expect(getGridDimensions(1, 5000, 5000).size).toBe(MAX_PANEL);
    // Cramped canvas, many users -> clamp up to MIN_ICON.
    expect(getGridDimensions(200, 400, 400).size).toBe(MIN_ICON);
  });

  it("trims the inter-panel gap from the raw available size", () => {
    // 4 users in 620×620: 2 cols/2 rows -> 310 available - gap -> 302, but
    // that exceeds MAX_PANEL so it clamps; use a mid-range size instead.
    const { size } = getGridDimensions(4, 360, 360);
    // 2×2 grid, 180 per cell, minus the gap.
    expect(size).toBe(180 - PANEL_GAP);
  });
});

describe("getGridLayout", () => {
  it("produces repeat() track templates matching the dimensions", () => {
    const { cols, rows, size } = getGridDimensions(6, 1200, 800);
    const layout = getGridLayout(6, 1200, 800);
    expect(layout.gridTemplateColumns).toBe(
      `repeat(${cols}, minmax(0, ${size}px))`,
    );
    expect(layout.gridTemplateRows).toBe(
      `repeat(${rows}, minmax(0, ${size}px))`,
    );
  });

  it("centres content on both axes and applies the shared gap", () => {
    const layout = getGridLayout(3, 800, 600);
    expect(layout.justifyContent).toBe("center");
    expect(layout.alignContent).toBe("center");
    expect(layout.gap).toBe(`${PANEL_GAP}px`);
  });
});
