import { useCallback, useEffect, useState } from "react";

/**
 * Presentation-mode helper: toggles the whole document in and out of the
 * browser's native fullscreen so the classroom canvas can fill a projector or
 * TV with no chrome around it.
 *
 * `isFullscreen` tracks the real fullscreen state — including the user pressing
 * Esc or exiting via the OS — so the trigger button always shows the right
 * icon. When the Fullscreen API is missing (older/embedded webviews) the hook
 * reports `supported: false` and callers can hide the control.
 */
type FullscreenElement = Element & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

export function useFullscreen() {
  const doc = typeof document !== "undefined" ? (document as FullscreenDocument) : null;

  const supported =
    !!doc &&
    (!!doc.documentElement.requestFullscreen ||
      !!(doc.documentElement as FullscreenElement).webkitRequestFullscreen);

  const readState = () =>
    !!doc && !!(doc.fullscreenElement || doc.webkitFullscreenElement);

  const [isFullscreen, setIsFullscreen] = useState(readState);

  useEffect(() => {
    if (!doc) return;
    const sync = () => setIsFullscreen(readState());
    doc.addEventListener("fullscreenchange", sync);
    doc.addEventListener("webkitfullscreenchange", sync);
    return () => {
      doc.removeEventListener("fullscreenchange", sync);
      doc.removeEventListener("webkitfullscreenchange", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = useCallback(async () => {
    if (!doc) return;
    try {
      if (readState()) {
        await (doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.());
      } else {
        const el = doc.documentElement as FullscreenElement;
        await (el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.());
      }
    } catch {
      // A denied request (e.g. not triggered by a user gesture) is non-fatal.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { isFullscreen, toggle, supported };
}
