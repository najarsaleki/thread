import { dec, D, type Num } from "./decimal";

/** Running weighted-average cost of one gram of 750 in stock. */
export interface AvgCost {
  w750: D; // grams of 750 on hand
  avgCost750: D; // rial per gram of 750
}

/** Add a purchase (w750 grams for `cost` rial) to the weighted average. */
export const addToAvgCost = (state: AvgCost, inW750: Num, cost: Num): AvgCost => {
  const total = state.w750.plus(inW750);
  if (total.lte(0)) return { w750: new D(0), avgCost750: new D(0) };
  const value = state.w750.times(state.avgCost750).plus(cost);
  return { w750: total, avgCost750: value.div(total) };
};

/** Remove sold/melted grams; the average stays the same. */
export const removeFromAvgCost = (state: AvgCost, outW750: Num): AvgCost => ({
  w750: state.w750.minus(outW750),
  avgCost750: state.avgCost750,
});

export interface GrossProfitInput {
  saleGoldValue: Num; // rial gold value on the sale line
  costW750: Num; // grams of 750 that left stock
  avgCost750: Num; // weighted-average cost per gram of 750
  wage: Num;
  profit: Num;
}

/** (sale gold value − cost w750 × avg cost) + wage + profit. */
export const grossProfit = (i: GrossProfitInput): D =>
  dec(i.saleGoldValue)
    .minus(dec(i.costW750).times(i.avgCost750))
    .plus(i.wage)
    .plus(i.profit);
