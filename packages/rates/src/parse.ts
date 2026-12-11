import { D, dec } from "@hesabdari/core";
import type { RateField, RateValues } from "./types";

const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC = "٠١٢٣٤٥٦٧٨٩";

/**
 * Parse a price string as rate sites publish it: "1,140,980,000", "۲۵۷٬۳۲۱٬۰۰۰"
 * or a plain number. Throws on anything that is not a positive number.
 */
export const parsePrice = (raw: unknown): D => {
  if (typeof raw === "number") return positive(dec(raw), String(raw));
  if (typeof raw !== "string") throw new TypeError(`price is not a string: ${String(raw)}`);
  const latin = [...raw.trim()]
    .map((c) => {
      const p = PERSIAN.indexOf(c);
      if (p >= 0) return String(p);
      const a = ARABIC.indexOf(c);
      return a >= 0 ? String(a) : c;
    })
    .join("")
    .replace(/[,٬،\s]/g, "")
    .replace(/٫/g, ".");
  if (!/^\d+(\.\d+)?$/.test(latin)) throw new TypeError(`not a price: "${raw}"`);
  return positive(dec(latin), raw);
};

const positive = (v: D, raw: string): D => {
  if (v.lte(0)) throw new RangeError(`price must be positive: "${raw}"`);
  return v;
};

/** Toman → rial, rounded to whole rials. */
export const tomanToRialInt = (toman: D): D => toman.times(10).toDecimalPlaces(0, D.ROUND_HALF_UP);
export const rialInt = (rial: D): D => rial.toDecimalPlaces(0, D.ROUND_HALF_UP);

/**
 * Sanity band: reject a quote whose field moved more than `maxJump` (fraction)
 * from a reference, to catch a provider renaming a key or changing units.
 */
export const outOfBand = (
  next: RateValues,
  ref: RateValues | undefined,
  maxJump: D,
): RateField[] => {
  if (!ref) return [];
  const fields: RateField[] = ["gold18PerGram", "meltMesghal", "usd"];
  return fields.filter((f) => next[f].minus(ref[f]).abs().div(ref[f]).gt(maxJump));
};
