import { dec, D, type Num } from "./decimal";

/** Reference purity of the gold account: 18 karat = 750 thousandths. */
export const BASE_PURITY = new D(750);

/** Weight at any purity → equivalent grams of 750 gold. */
export const toW750 = (weight: Num, purity: Num): D =>
  dec(weight).times(purity).div(BASE_PURITY);

/** Equivalent 750 grams → weight at a target purity. */
export const fromW750 = (w750: Num, purity: Num): D =>
  dec(w750).times(BASE_PURITY).div(purity);

/** Raw gold value in rial: w750 × price per gram of 750. Unrounded. */
export const goldValue = (weight: Num, purity: Num, price750: Num): D =>
  toW750(weight, purity).times(price750);
