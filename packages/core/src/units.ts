import { dec, D, type Num } from "./decimal";

/** 1 mesghal = 4.608 grams (display/input only; storage is always grams). */
export const MESGHAL_GRAMS = new D("4.608");
/** Weights are stored with 3 decimals (milligram precision). */
export const WEIGHT_DECIMALS = 3;

export const mesghalToGrams = (mesghal: Num): D => dec(mesghal).times(MESGHAL_GRAMS);
export const gramsToMesghal = (grams: Num): D => dec(grams).div(MESGHAL_GRAMS);

/** Round a weight to 3 decimals (grams). */
export const roundWeight = (grams: Num): D =>
  dec(grams).toDecimalPlaces(WEIGHT_DECIMALS, D.ROUND_HALF_UP);

/** Grams → integer milligrams, the DB storage format. */
export const gramsToMilligrams = (grams: Num): number =>
  dec(grams).times(1000).toDecimalPlaces(0, D.ROUND_HALF_UP).toNumber();
export const milligramsToGrams = (mg: Num): D => dec(mg).div(1000);

/** Purity in thousandths (750) → karat (18). Display only. */
export const purityToKarat = (purity: Num): D => dec(purity).times(24).div(1000);
export const karatToPurity = (karat: Num): D => dec(karat).times(1000).div(24);
