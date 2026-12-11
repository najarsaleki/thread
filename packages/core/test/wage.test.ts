import { describe, expect, it } from "vitest";
import { computeWage } from "../src";

describe("wage (اجرت)", () => {
  const base = { weight: "5.2", goldValue: 260_000_000 };
  it("percent of gold value", () => {
    expect(computeWage({ ...base, rule: { kind: "percent", rate: "0.15" } }).toString()).toBe("39000000");
  });
  it("per gram of actual weight", () => {
    expect(computeWage({ ...base, rule: { kind: "perGram", amount: 2_000_000 } }).toString()).toBe("10400000");
  });
  it("fixed amount", () => {
    expect(computeWage({ ...base, rule: { kind: "fixed", amount: 8_000_000 } }).toString()).toBe("8000000");
  });
});
