/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * Responsibilities:
 *  - Assign a stable visitor id (persisted in localStorage).
 *  - Deterministically bucket that visitor into a variant per experiment,
 *    so the same person always sees the same thing across reloads.
 *  - Support weighted splits and QA overrides via the URL (?ab_<key>=variant).
 *  - Emit exposure / conversion events to pluggable sinks (dataLayer,
 *    a window CustomEvent, and a console line in dev by default).
 *
 * There is no network layer and no external dependency: everything runs in
 * the browser and degrades gracefully when storage is unavailable (SSR,
 * private mode, blocked cookies).
 */

export type Variant = string;

export interface ExperimentConfig {
  /** Stable, unique identifier for the experiment. */
  key: string;
  /** Candidate variants. The first entry is treated as the control. */
  variants: Variant[];
  /**
   * Optional relative weights, aligned with `variants`. Defaults to an even
   * split. Values are normalised, so [3, 1] means a 75/25 split.
   */
  weights?: number[];
}

export interface AbEvent {
  /** Event name, e.g. "exposure" or "conversion". */
  type: string;
  /** Experiment this event belongs to. */
  experiment: string;
  /** Variant the visitor is in. */
  variant: Variant;
  /** Visitor identifier. */
  visitorId: string;
  /** Arbitrary extra context. */
  props?: Record<string, unknown>;
  /** Epoch milliseconds. */
  ts: number;
}

export type AbSink = (event: AbEvent) => void;

const VISITOR_KEY = "ab.visitor";
const ASSIGN_PREFIX = "ab.assign.";
const OVERRIDE_PREFIX = "ab_";

const experiments = new Map<string, ExperimentConfig>();
const sinks = new Set<AbSink>();

const hasWindow = typeof window !== "undefined";

function safeStorage(): Storage | null {
  try {
    if (!hasWindow || !window.localStorage) return null;
    // Touch storage to surface SecurityError in blocked contexts.
    const probe = "__ab_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Small, fast, deterministic string hash (FNV-1a, 32-bit). */
function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Force to an unsigned 32-bit integer.
  return h >>> 0;
}

function randomId(): string {
  if (hasWindow && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Return the persistent visitor id, creating and storing one on first call.
 * When storage is unavailable a fresh id is generated per session so the
 * harness still works (assignment simply won't persist across reloads).
 */
export function getVisitorId(): string {
  const store = safeStorage();
  if (!store) return randomId();
  let id = store.getItem(VISITOR_KEY);
  if (!id) {
    id = randomId();
    store.setItem(VISITOR_KEY, id);
  }
  return id;
}

/** Register (or replace) one or more experiment definitions. */
export function defineExperiments(...configs: ExperimentConfig[]): void {
  for (const config of configs) {
    if (!config.variants.length) {
      throw new Error(`Experiment "${config.key}" must declare at least one variant.`);
    }
    experiments.set(config.key, config);
  }
}

/** Look up a registered experiment. */
export function getExperiment(key: string): ExperimentConfig | undefined {
  return experiments.get(key);
}

function readOverride(key: string): Variant | null {
  if (!hasWindow) return null;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get(`${OVERRIDE_PREFIX}${key}`);
  } catch {
    return null;
  }
}

function pickWeighted(config: ExperimentConfig, visitorId: string): Variant {
  const { variants, weights } = config;
  const w = weights && weights.length === variants.length ? weights : variants.map(() => 1);
  const total = w.reduce((sum, n) => sum + Math.max(0, n), 0) || variants.length;
  // Map the hash into [0, total) deterministically per visitor + experiment.
  const point = (hash(`${visitorId}:${config.key}`) / 0xffffffff) * total;
  let cursor = 0;
  for (let i = 0; i < variants.length; i++) {
    cursor += Math.max(0, w[i]);
    if (point < cursor) return variants[i];
  }
  return variants[variants.length - 1];
}

/**
 * Resolve the variant for the given experiment.
 *
 * Precedence: URL override (QA) > previously persisted assignment >
 * deterministic weighted bucketing. Falls back to the config's control
 * (first variant) if anything is off.
 */
export function getVariant(key: string, visitorId: string = getVisitorId()): Variant {
  const config = experiments.get(key);
  if (!config) {
    throw new Error(`Unknown experiment "${key}". Call defineExperiments() first.`);
  }

  const override = readOverride(key);
  if (override && config.variants.includes(override)) {
    return override;
  }

  const store = safeStorage();
  const assignKey = `${ASSIGN_PREFIX}${key}`;
  if (store) {
    const saved = store.getItem(assignKey);
    // Honour a saved assignment only if it is still a valid variant.
    if (saved && config.variants.includes(saved)) return saved;
  }

  const variant = pickWeighted(config, visitorId);
  store?.setItem(assignKey, variant);
  return variant;
}

/** Register an event sink. Returns an unsubscribe function. */
export function addSink(sink: AbSink): () => void {
  sinks.add(sink);
  return () => sinks.delete(sink);
}

const dataLayerSink: AbSink = (event) => {
  if (!hasWindow) return;
  const w = window as unknown as { dataLayer?: unknown[] };
  if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({ event: `ab.${event.type}`, ...event });
  }
  window.dispatchEvent(new CustomEvent("ab:event", { detail: event }));
  if (import.meta.env?.DEV) {
    console.debug("[ab]", event.type, event.experiment, event.variant, event.props ?? {});
  }
};

sinks.add(dataLayerSink);

/**
 * Record an A/B event and fan it out to every registered sink. Never throws:
 * a broken sink can't take the UI down.
 */
export function track(
  type: string,
  key: string,
  props?: Record<string, unknown>,
): void {
  const event: AbEvent = {
    type,
    experiment: key,
    variant: getVariant(key),
    visitorId: getVisitorId(),
    props,
    ts: Date.now(),
  };
  for (const sink of sinks) {
    try {
      sink(event);
    } catch {
      /* a misbehaving sink must not break tracking or the app */
    }
  }
}

/** Convenience helpers for the two most common event types. */
export const trackExposure = (key: string, props?: Record<string, unknown>) =>
  track("exposure", key, props);

export const trackConversion = (key: string, props?: Record<string, unknown>) =>
  track("conversion", key, props);
