import { dec, D, type Num } from "../decimal";
import { meltValueBy750, meltValueByMesghal, meltW750 } from "../melt";

/** A melted-gold trade agreed over the phone (معامله‌ی تلفنی آبشده). */
export interface PhoneTradeInput {
  /** "buy": the shop buys gold from the party; "sell": the shop sells. */
  side: "buy" | "sell";
  weight: Num;
  assay: Num;
  rate:
    | { kind: "mesghal"; price: Num; base: Num }
    | { kind: "gram750"; price: Num };
}

export interface PhoneTradeTotals {
  w750: D;
  /** Rial value, rounded to an integer rial (final total). */
  amount: D;
  /** Effect on the party's balances: positive = the shop owes the party. */
  goldDelta: D;
  rialDelta: D;
}

export const phoneTradeTotals = (t: PhoneTradeInput): PhoneTradeTotals => {
  if (dec(t.weight).lte(0)) throw new Error("weight must be positive");
  if (dec(t.assay).lte(0) || dec(t.assay).gt(1000)) throw new Error("assay out of range");
  const w750 = meltW750(t.weight, t.assay);
  const raw =
    t.rate.kind === "mesghal"
      ? meltValueByMesghal(t.weight, t.assay, t.rate.price, t.rate.base)
      : meltValueBy750(t.weight, t.assay, t.rate.price);
  const amount = raw.toDecimalPlaces(0, D.ROUND_HALF_UP);
  // Shop buys: receives gold (owes nothing in gold), owes rial. Sells: the reverse.
  const sign = t.side === "buy" ? 1 : -1;
  return {
    w750,
    amount,
    goldDelta: w750.times(-sign),
    rialDelta: amount.times(sign),
  };
};
