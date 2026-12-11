import { describe, expect, it } from "vitest";
import { computeSaleLine, roundRial, type SaleLineInput } from "../src";

const ring: SaleLineInput = {
  weight: 10,
  purity: 750,
  price750: 50_000_000,
  wage: { kind: "percent", rate: "0.15" },
  profitRate: "0.07",
  vatRate: "0.10",
};

describe("sale line", () => {
  it("computes gold, wage, profit, VAT on wage+profit only, total", () => {
    const l = computeSaleLine(ring);
    expect(l.w750.toString()).toBe("10");
    expect(l.goldValue.toString()).toBe("500000000");
    expect(l.wage.toString()).toBe("75000000");
    expect(l.profit.toString()).toBe("40250000"); // 7% × (500M + 75M)
    expect(l.vat.toString()).toBe("11525000"); // 10% × (75M + 40.25M)
    expect(l.total.toString()).toBe("626775000");
  });
  it("VAT rate is a parameter, not hard-coded", () => {
    const l = computeSaleLine({ ...ring, vatRate: "0.09" });
    expect(l.vat.toString()).toBe("10372500");
  });
  it("adds stone value; stone untaxed unless a stone VAT rate is set", () => {
    expect(computeSaleLine({ ...ring, stoneValue: 20_000_000 }).total.toString()).toBe("646775000");
    const taxed = computeSaleLine({ ...ring, stoneValue: 20_000_000, stoneVatRate: "0.10" });
    expect(taxed.vat.toString()).toBe("13525000");
  });
  it("exempt categories (melted gold, bank coin) get zero VAT", () => {
    const l = computeSaleLine({ ...ring, wage: { kind: "fixed", amount: 0 }, profitRate: 0, vatExempt: true });
    expect(l.vat.toString()).toBe("0");
    expect(l.total.toString()).toBe("500000000");
  });
  it("per-gram wage on a non-750 piece, rounded only at the end", () => {
    const l = computeSaleLine({ ...ring, weight: "5.2", wage: { kind: "perGram", amount: 2_000_000 } });
    expect(l.total.toString()).toBe("292260800");
    expect(roundRial(l.total).toString()).toBe("292261000");
    const k24 = computeSaleLine({ ...ring, purity: "999.9", wage: { kind: "fixed", amount: 0 }, profitRate: 0 });
    expect(k24.goldValue.toString()).toBe("666600000");
  });
});
