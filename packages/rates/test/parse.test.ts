import { describe, expect, it } from "vitest";
import { dec } from "@hesabdari/core";
import { outOfBand, parsePrice, tomanToRialInt } from "../src";

describe("parsePrice", () => {
  it("reads comma, Persian-digit and plain forms", () => {
    expect(parsePrice("1,140,980,000").toString()).toBe("1140980000");
    expect(parsePrice("۲۵۷٬۳۲۱٬۰۰۰").toString()).toBe("257321000");
    expect(parsePrice(" 2910000 ").toString()).toBe("2910000");
    expect(parsePrice(291000).toString()).toBe("291000");
  });
  it("rejects junk, zero and negatives", () => {
    expect(() => parsePrice("")).toThrow();
    expect(() => parsePrice("N/A")).toThrow();
    expect(() => parsePrice("0")).toThrow();
    expect(() => parsePrice("-5")).toThrow();
    expect(() => parsePrice(undefined)).toThrow();
  });
  it("toman → rial", () => {
    expect(tomanToRialInt(dec("291000")).toString()).toBe("2910000");
  });
});

describe("outOfBand", () => {
  const ref = { gold18PerGram: dec(100), meltMesghal: dec(400), usd: dec(10) };
  it("flags only fields that moved too far", () => {
    const next = { gold18PerGram: dec(120), meltMesghal: dec(600), usd: dec(10) };
    expect(outOfBand(next, ref, dec("0.25"))).toEqual(["meltMesghal"]);
  });
  it("passes with no reference", () => {
    expect(outOfBand(ref, undefined, dec("0.01"))).toEqual([]);
  });
});
