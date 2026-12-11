import { dec, D, type Num } from "./decimal";

/** One row of the party ledger: rial, gold (750 grams) and USD columns. */
export interface LedgerAmounts {
  rialDebit?: Num;
  rialCredit?: Num;
  goldDebit?: Num; // grams of 750
  goldCredit?: Num; // grams of 750
  usdDebit?: Num; // US dollars (cents allowed)
  usdCredit?: Num;
}

export interface PartyBalance {
  rial: D; // positive = party owes the shop
  gold750: D; // positive = party owes the shop gold
  usd: D; // positive = party owes the shop dollars
}

/** Balance = Σ debit − Σ credit, separately for rial, gold and USD. */
export const partyBalance = (entries: readonly LedgerAmounts[]): PartyBalance => {
  let rial = new D(0);
  let gold750 = new D(0);
  let usd = new D(0);
  for (const e of entries) {
    rial = rial.plus(e.rialDebit ?? 0).minus(e.rialCredit ?? 0);
    gold750 = gold750.plus(e.goldDebit ?? 0).minus(e.goldCredit ?? 0);
    usd = usd.plus(e.usdDebit ?? 0).minus(e.usdCredit ?? 0);
  }
  return { rial, gold750, usd };
};

/** Gold balance → rial, only at settlement time with that day's price. */
export const goldBalanceToRial = (gold750: Num, price750: Num): D =>
  dec(gold750).times(price750);

/** USD → rial at the day's rate (rial per dollar), only at settlement time. */
export const usdToRial = (usd: Num, rialPerUsd: Num): D => dec(usd).times(rialPerUsd);

/** Rial → USD at the day's rate, rounded to cents. */
export const rialToUsd = (rial: Num, rialPerUsd: Num): D => {
  const rate = dec(rialPerUsd);
  if (rate.lte(0)) throw new RangeError("USD rate must be positive");
  return dec(rial).div(rate).toDecimalPlaces(2, D.ROUND_HALF_UP);
};
