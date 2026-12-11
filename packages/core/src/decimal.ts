import Decimal from "decimal.js";

/** Decimal configured for money/weight math. Never use JS floats for these. */
export const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type D = InstanceType<typeof D>;

/** Anything a formula accepts as a number: string, number or Decimal. */
export type Num = string | number | Decimal;

export const dec = (v: Num): D => new D(v);

/** Rates are fractions: 0.10 means 10%. */
export type Rate = Num;
