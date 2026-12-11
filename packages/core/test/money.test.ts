import { describe, expect, it } from "vitest";
import { rialToToman, roundRial } from "../src";

describe("money", () => {
  it("rounds rial to the nearest 1000 by default", () => {
    expect(roundRial("292260800").toString()).toBe("292261000");
    expect(roundRial(1499).toString()).toBe("1000");
    expect(roundRial(1500).toString()).toBe("2000");
  });
  it("supports a configurable step", () => {
    expect(roundRial(123456, 10000).toString()).toBe("120000");
    expect(roundRial(123456, 1).toString()).toBe("123456");
  });
  it("rejects a non-positive step", () => {
    expect(() => roundRial(1, 0)).toThrow(RangeError);
  });
  it("converts rial to toman", () => {
    expect(rialToToman(10_000).toString()).toBe("1000");
  });
});
