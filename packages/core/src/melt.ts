import { dec, D, type Num } from "./decimal";
import { toW750 } from "./purity";
import { MESGHAL_GRAMS } from "./units";

/** Melted gold (آبشده): equivalent 750 grams from the assayed purity. */
export const meltW750 = (weight: Num, assay: Num): D => toW750(weight, assay);

/** Melted gold priced on the 750 gram price. */
export const meltValueBy750 = (weight: Num, assay: Num, price750: Num): D =>
  meltW750(weight, assay).times(price750);

/**
 * Melted gold priced on the local mesghal price quoted at a base purity
 * (commonly 705; configurable in settings):
 * weight / 4.608 × assay / base × mesghalPrice
 */
export const meltValueByMesghal = (
  weight: Num,
  assay: Num,
  mesghalPrice: Num,
  base: Num,
): D => dec(weight).div(MESGHAL_GRAMS).times(assay).div(base).times(mesghalPrice);
