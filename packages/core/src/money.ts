import { dec, D, type Num } from "./decimal";

/** Default rounding step for final rial totals (configurable in settings). */
export const DEFAULT_RIAL_ROUNDING_STEP = 1000;

/** Round rial to the nearest step (default 1000). Apply only to final totals. */
export const roundRial = (rial: Num, step: Num = DEFAULT_RIAL_ROUNDING_STEP): D => {
  const s = dec(step);
  if (s.lte(0)) throw new RangeError("rounding step must be positive");
  return dec(rial).div(s).toDecimalPlaces(0, D.ROUND_HALF_UP).times(s);
};

/** Rial → toman (display only). */
export const rialToToman = (rial: Num): D => dec(rial).div(10);
