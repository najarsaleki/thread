import { dec, D, type Num, type Rate } from "./decimal";
import { toW750 } from "./purity";
import { computeWage, type WageRule } from "./wage";

export interface SaleLineInput {
  weight: Num; // grams
  purity: Num; // thousandths, e.g. 750
  price750: Num; // rial per gram of 750, copied from the day's price
  wage: WageRule;
  profitRate: Rate; // fraction of (gold value + wage)
  vatRate: Rate; // from settings; applies to wage + profit only
  stoneValue?: Num; // rial, priced separately
  stoneVatRate?: Rate; // from settings; default 0 (no VAT on stones)
  vatExempt?: boolean; // e.g. melted gold, bank coins: no VAT
}

export interface SaleLine {
  w750: D;
  goldValue: D;
  wage: D;
  profit: D;
  stoneValue: D;
  vat: D;
  total: D;
}

/**
 * One sale invoice line, unrounded (round only the invoice total).
 * vat = (wage + profit) × vatRate (+ stone × stoneVatRate); gold value is never taxed.
 */
export const computeSaleLine = (i: SaleLineInput): SaleLine => {
  const w750 = toW750(i.weight, i.purity);
  const goldValue = w750.times(i.price750);
  const wage = computeWage({ rule: i.wage, weight: i.weight, goldValue });
  const profit = goldValue.plus(wage).times(i.profitRate);
  const stoneValue = dec(i.stoneValue ?? 0);
  const vat = i.vatExempt
    ? new D(0)
    : wage.plus(profit).times(i.vatRate).plus(stoneValue.times(i.stoneVatRate ?? 0));
  const total = goldValue.plus(wage).plus(profit).plus(stoneValue).plus(vat);
  return { w750, goldValue, wage, profit, stoneValue, vat, total };
};
