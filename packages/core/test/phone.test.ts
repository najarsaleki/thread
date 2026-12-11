import { describe, expect, it } from "vitest";
import { matchTradeCall, normalizePhone, phoneTradeTotals, type CallRecord } from "../src";

describe("normalizePhone", () => {
  it.each([
    ["+98 912 123 4567", "09121234567"],
    ["00989121234567", "09121234567"],
    ["9121234567", "09121234567"],
    ["۰۹۱۲-۱۲۳-۴۵۶۷", "09121234567"],
    ["021 6677 8899", "02166778899"],
  ])("%s → %s", (raw, want) => expect(normalizePhone(raw)).toBe(want));
});

const at = (iso: string) => new Date(iso);
const calls: CallRecord[] = [
  { id: "a", number: "+989121234567", direction: "in", startedAt: at("2026-12-11T09:00:00Z"), durationSec: 120 },
  { id: "b", number: "09121234567", direction: "out", startedAt: at("2026-12-11T09:10:00Z"), durationSec: 60 },
  { id: "c", number: "09350000000", direction: "in", startedAt: at("2026-12-11T09:14:00Z"), durationSec: 60 },
];

describe("matchTradeCall", () => {
  it("picks the party's call ending closest to the trade", () => {
    expect(matchTradeCall(at("2026-12-11T09:15:00Z"), ["0912 123 4567"], calls, 30)?.id).toBe("b");
  });
  it("matches a call still in progress", () => {
    expect(matchTradeCall(at("2026-12-11T09:01:00Z"), ["09121234567"], calls, 30)?.id).toBe("a");
  });
  it("ignores calls outside the window or after the trade", () => {
    expect(matchTradeCall(at("2026-12-11T10:00:00Z"), ["09121234567"], calls, 30)).toBeUndefined();
    expect(matchTradeCall(at("2026-12-11T08:59:00Z"), ["09121234567"], calls, 30)).toBeUndefined();
  });
});

describe("phoneTradeTotals", () => {
  it("shop buys on mesghal price at base 705", () => {
    const r = phoneTradeTotals({
      side: "buy", weight: 100, assay: 740,
      rate: { kind: "mesghal", price: 200_000_000, base: 705 },
    });
    expect(r.amount.toString()).toBe("4555752561");
    expect(r.rialDelta.toString()).toBe("4555752561");
    expect(r.goldDelta.toFixed(3)).toBe("-98.667");
  });
  it("shop sells on the 750 gram price", () => {
    const r = phoneTradeTotals({ side: "sell", weight: 150, assay: 740, rate: { kind: "gram750", price: 50_000_000 } });
    expect(r.w750.toString()).toBe("148");
    expect(r.rialDelta.toString()).toBe("-7400000000");
    expect(r.goldDelta.toString()).toBe("148");
  });
  it("rejects bad input", () => {
    expect(() => phoneTradeTotals({ side: "buy", weight: 0, assay: 740, rate: { kind: "gram750", price: 1 } })).toThrow();
  });
});
