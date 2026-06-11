import type { CSSProperties } from "react";

/** Height of the fixed app header, in CSS pixels. */
export const HEADER_H = 64;
/** Smallest a learner panel is ever allowed to shrink to. */
export const MIN_ICON = 72;
/** Largest a learner panel is ever allowed to grow to. */
export const MAX_PANEL = 300;
/** Gap reserved between panels (px), also trimmed from the computed size. */
export const PANEL_GAP = 8;

/**
 * How many learner panels can reasonably fit on a canvas of the given size,
 * assuming each panel occupies at least MIN_ICON × MIN_ICON pixels.
 * Always returns at least 1 so the UI never advertises a limit of zero.
 */
export const computeMaxUsers = (width: number, height: number): number =>
  Math.max(1, Math.floor((width * height) / (MIN_ICON * MIN_ICON)));

export interface GridDimensions {
  cols: number;
  rows: number;
  size: number;
}

/**
 * Pick a column/row count and per-panel pixel size that packs `userCount`
 * panels into a `w × h` area while respecting the MIN_ICON / MAX_PANEL clamps.
 * Pure and side-effect free so it can be reasoned about and unit-tested.
 */
export const getGridDimensions = (
  userCount: number,
  w: number,
  h: number,
): GridDimensions => {
  const aspectRatio = w / Math.max(h, 1);
  const cols = Math.max(1, Math.ceil(Math.sqrt(userCount * aspectRatio)));
  const rows = Math.max(1, Math.ceil(userCount / cols));
  const availableWidth = w / cols;
  const availableHeight = h / rows;
  const size = Math.min(
    MAX_PANEL,
    Math.max(MIN_ICON, Math.min(availableWidth, availableHeight) - PANEL_GAP),
  );
  return { cols, rows, size };
};

/**
 * CSS grid style object derived from {@link getGridDimensions}, centred both
 * axes so a partially-filled last row still looks balanced.
 */
export const getGridLayout = (
  userCount: number,
  w: number,
  h: number,
): CSSProperties => {
  const { cols, rows, size } = getGridDimensions(userCount, w, h);
  return {
    gridTemplateColumns: `repeat(${cols}, minmax(0, ${size}px))`,
    gridTemplateRows: `repeat(${rows}, minmax(0, ${size}px))`,
    gap: `${PANEL_GAP}px`,
    justifyContent: "center",
    alignContent: "center",
  };
};
