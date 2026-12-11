import { describe, expect, it } from "vitest";
import {
  gramsToMesghal, gramsToMilligrams, karatToPurity, mesghalToGrams,
  milligramsToGrams, purityToKarat, roundWeight,
} from "../src";

describe("units", () => {
  it("converts mesghal ↔ grams (1 mesghal = 4.608 g)", () => {
    expect(mesghalToGrams(1).toString()).toBe("4.608");
    expect(mesghalToGrams("2.5").toString()).toBe("11.52");
    expect(gramsToMesghal("46.08").toString()).toBe("10");
  });
  it("rounds weight to 3 decimals", () => {
    expect(roundWeight("12.34567").toString()).toBe("12.346");
    expect(roundWeight("0.0004").toString()).toBe("0");
  });
  it("stores weight as integer milligrams", () => {
    expect(gramsToMilligrams("12.3456")).toBe(12346);
    expect(milligramsToGrams(12346).toString()).toBe("12.346");
  });
  it("converts purity ↔ karat", () => {
    expect(purityToKarat(750).toString()).toBe("18");
    expect(purityToKarat(585).toString()).toBe("14.04");
    expect(purityToKarat("999.9").toString()).toBe("23.9976");
    expect(karatToPurity(18).toString()).toBe("750");
  });
});
