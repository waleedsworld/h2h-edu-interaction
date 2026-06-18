import { useCallback, useEffect, useRef, useState } from "react";

/**
 * A drop-in replacement for `useState` that mirrors its value into
 * `localStorage`, so classroom preferences (language, audio source,
 * sensitivity) survive a page reload or a projector power-cycle.
 *
 * The stored value is validated on read: anything malformed — a corrupted
 * entry, an old shape, JSON that no longer parses — is quietly discarded and
 * the supplied `fallback` is used instead. Reads and writes are wrapped so a
 * locked-down browser (private mode, storage disabled) never crashes the app.
 */
export function usePersistentState<T>(
  key: string,
  fallback: T,
  isValid?: (value: unknown) => value is T,
) {
  const readInitial = (): T => {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw) as unknown;
      if (isValid && !isValid(parsed)) return fallback;
      return parsed as T;
    } catch {
      return fallback;
    }
  };

  const [value, setValue] = useState<T>(readInitial);

  // Keep the latest key in a ref so the persist effect never re-subscribes
  // just because the setter identity would otherwise change.
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(keyRef.current, JSON.stringify(value));
    } catch {
      // Storage full or blocked — the app keeps working with in-memory state.
    }
  }, [value]);

  const reset = useCallback(() => setValue(fallback), [fallback]);

  return [value, setValue, reset] as const;
}
