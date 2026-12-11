import { describe, expect, it } from "vitest";
import { fromW750, goldValue, toW750 } from "../src";

describe("purity conversion to 750", () => {
  it("750 stays the same", () => {
    expect(toW750(10, 750).toString()).toBe("10");
  });
  it("converts other purities", () => {
    expect(toW750(10, "999.9").toString()).toBe("13.332");
    expect(toW750(10, 585).toString()).toBe("7.8");
    expect(toW750(10, 900).toString()).toBe("12");
  });
  it("round-trips through fromW750", () => {
    expect(fromW750(toW750("7.123", 585), 585).toString()).toBe("7.123");
  });
  it("gold value = w750 × price750", () => {
    expect(goldValue(10, 750, 50_000_000).toString()).toBe("500000000");
    expect(goldValue(10, 585, 50_000_000).toString()).toBe("390000000");
  });
  it("has no float drift", () => {
    expect(toW750("0.1", 750).plus(toW750("0.2", 750)).toString()).toBe("0.3");
  });
});
