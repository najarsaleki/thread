import { D, type Num, type Rate } from "./decimal";
import { toW750 } from "./purity";

export interface BuyOldGoldInput {
  weight: Num;
  purity: Num;
  price750: Num;
  deductionRate?: Rate; // optional wastage / purity-loss deduction, 0.02 = 2%
}

/** Buying old gold from a customer: no wage, no VAT. Unrounded rial. */
export const computeBuyValue = (i: BuyOldGoldInput): { w750: D; value: D } => {
  const w750 = toW750(i.weight, i.purity);
  const value = w750.times(i.price750).times(new D(1).minus(i.deductionRate ?? 0));
  return { w750, value };
};
