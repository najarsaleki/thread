import { describe, expect, it } from "vitest";
import { meltValueBy750, meltValueByMesghal, meltW750 } from "../src";

describe("melted gold (آبشده)", () => {
  it("w750 from assay", () => {
    expect(meltW750(100, 750).toString()).toBe("100");
    expect(meltW750(150, 740).toString()).toBe("148");
  });
  it("priced on the 750 gram price", () => {
    expect(meltValueBy750(100, 740, 50_000_000).toFixed(2)).toBe("4933333333.33");
  });
  it("priced on the mesghal price at a 705 base", () => {
    expect(meltValueByMesghal(100, 740, 200_000_000, 705).toFixed(2)).toBe("4555752561.07");
  });
  it("one mesghal at base purity costs exactly the mesghal price", () => {
    expect(meltValueByMesghal("4.608", 705, 200_000_000, 705).toString()).toBe("200000000");
  });
});
