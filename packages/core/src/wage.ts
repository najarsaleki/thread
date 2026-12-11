import { dec, D, type Num } from "./decimal";

/** How the making charge (اجرت) of an item is defined. */
export type WageRule =
  | { kind: "percent"; rate: Num } // fraction of gold value, 0.15 = 15%
  | { kind: "perGram"; amount: Num } // rial per gram of actual weight
  | { kind: "fixed"; amount: Num }; // rial for the whole item

export interface WageInput {
  rule: WageRule;
  weight: Num; // grams, actual weight
  goldValue: Num; // rial
}

/** اجرت in rial, unrounded. */
export const computeWage = ({ rule, weight, goldValue }: WageInput): D => {
  switch (rule.kind) {
    case "percent":
      return dec(goldValue).times(rule.rate);
    case "perGram":
      return dec(weight).times(rule.amount);
    case "fixed":
      return dec(rule.amount);
  }
};
