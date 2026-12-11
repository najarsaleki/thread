import { describe, expect, it } from "vitest";
import { addToAvgCost, D, grossProfit, removeFromAvgCost } from "../src";

describe("weighted average cost and gross profit", () => {
  it("tracks the weighted average cost per gram of 750", () => {
    let s = { w750: new D(0), avgCost750: new D(0) };
    s = addToAvgCost(s, 10, 480_000_000);
    expect(s.avgCost750.toString()).toBe("48000000");
    s = addToAvgCost(s, 10, 520_000_000);
    expect(s.avgCost750.toString()).toBe("50000000");
    s = removeFromAvgCost(s, 5);
    expect(s.w750.toString()).toBe("15");
    expect(s.avgCost750.toString()).toBe("50000000");
  });
  it("gross profit = (sale gold − cost) + wage + profit", () => {
    const p = grossProfit({
      saleGoldValue: 500_000_000, costW750: 10, avgCost750: 48_000_000,
      wage: 75_000_000, profit: 40_250_000,
    });
    expect(p.toString()).toBe("135250000");
  });
});
