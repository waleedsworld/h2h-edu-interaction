import { useCallback, useMemo } from "react";
import {
  getVariant,
  trackConversion,
  trackExposure,
  type Variant,
} from "@/lib/ab-testing";

export interface UseExperiment {
  /** The variant assigned to the current visitor. */
  variant: Variant;
  /** True when the assigned variant matches `name`. */
  isVariant: (name: Variant) => boolean;
  /** Fire an "exposure" event (call once the tested UI is actually rendered). */
  exposure: (props?: Record<string, unknown>) => void;
  /** Fire a "conversion" event for this experiment. */
  convert: (props?: Record<string, unknown>) => void;
}

/**
 * React binding for the A/B harness. The experiment must already be
 * registered via `defineExperiments`. Assignment is deterministic, so the
 * returned variant is stable for the lifetime of the render tree.
 */
export function useExperiment(key: string): UseExperiment {
  const variant = useMemo(() => getVariant(key), [key]);

  const isVariant = useCallback((name: Variant) => variant === name, [variant]);

  const exposure = useCallback(
    (props?: Record<string, unknown>) => trackExposure(key, props),
    [key],
  );

  const convert = useCallback(
    (props?: Record<string, unknown>) => trackConversion(key, props),
    [key],
  );

  return { variant, isVariant, exposure, convert };
}
