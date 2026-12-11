import { describe, expect, it } from "vitest";
import { goldBalanceToRial, partyBalance, rialToUsd, usdToRial } from "../src";

describe("customer rial and gold balances", () => {
  it("sums debit − credit for both columns", () => {
    const b = partyBalance([
      { rialDebit: 626_775_000 },
      { rialCredit: 600_000_000 },
      { goldDebit: 2 },
      { goldCredit: "5.5" },
      { usdDebit: "1200.50" },
      { usdCredit: 200 },
    ]);
    expect(b.rial.toString()).toBe("26775000");
    expect(b.gold750.toString()).toBe("-3.5"); // shop owes customer 3.5 g of 750
    expect(b.usd.toString()).toBe("1000.5");
  });
  it("empty ledger is zero", () => {
    const b = partyBalance([]);
    expect(b.rial.isZero() && b.gold750.isZero() && b.usd.isZero()).toBe(true);
  });
  it("converts gold balance to rial at settlement price", () => {
    expect(goldBalanceToRial("-3.5", 50_000_000).toString()).toBe("-175000000");
  });
  it("converts USD ↔ rial at a given daily rate", () => {
    expect(usdToRial("1000.5", 1_000_000).toString()).toBe("1000500000");
    expect(rialToUsd(1_000_000_000, 1_030_000).toString()).toBe("970.87");
    expect(() => rialToUsd(1, 0)).toThrow(RangeError);
  });
});
