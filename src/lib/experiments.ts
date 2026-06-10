import { defineExperiments } from "@/lib/ab-testing";

/**
 * Central registry of active experiments. Import this module once at app
 * start so every `useExperiment` call resolves against the same definitions.
 *
 * Keys are exported as constants to avoid stringly-typed drift across the app.
 */
export const EXPERIMENTS = {
  /**
   * Does keeping the "add learner" label visible on small screens lift the
   * number of panels created in a session?
   *   - control: label hidden on mobile (icon only)
   *   - always:  label always shown
   */
  ADD_CTA_LABEL: "add_cta_label",
} as const;

defineExperiments({
  key: EXPERIMENTS.ADD_CTA_LABEL,
  variants: ["control", "always"],
  weights: [1, 1],
});
