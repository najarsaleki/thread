import { describe, expect, it } from "vitest";
import { computeBuyValue } from "../src";

describe("buying old gold", () => {
  it("no deduction", () => {
    const r = computeBuyValue({ weight: 20, purity: 750, price750: 50_000_000 });
    expect(r.value.toString()).toBe("1000000000");
  });
  it("with wastage deduction and lower purity", () => {
    expect(computeBuyValue({ weight: 20, purity: 750, price750: 50_000_000, deductionRate: "0.02" }).value.toString()).toBe("980000000");
    const r = computeBuyValue({ weight: 10, purity: 585, price750: 50_000_000, deductionRate: "0.01" });
    expect(r.w750.toString()).toBe("7.8");
    expect(r.value.toString()).toBe("386100000");
  });
});
