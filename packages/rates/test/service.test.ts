import { describe, expect, it } from "vitest";
import { dec } from "@hesabdari/core";
import { createRateService, RatesUnavailableError, type RateProvider, type RateQuote } from "../src";

let clock = 0;
const now = () => new Date(clock);
const quote = (source: string, gold: number): RateQuote => ({
  gold18PerGram: dec(gold), meltMesghal: dec(gold * 4), usd: dec(100), source, fetchedAt: now(),
});
const provider = (id: string, answers: Array<number | Error>): RateProvider & { calls: number } => {
  const p = {
    id, calls: 0,
    async fetchRates() {
      const a = answers[Math.min(p.calls++, answers.length - 1)]!;
      if (a instanceof Error) throw a;
      return quote(id, a);
    },
  };
  return p;
};

describe("rate service", () => {
  it("caches within the TTL and refetches after", async () => {
    clock = 0;
    const p = provider("a", [1000, 1100]);
    const s = createRateService({ providers: [p], ttlMs: 60_000, now });
    expect((await s.current()).values.gold18PerGram.toNumber()).toBe(1000);
    clock = 59_000;
    await s.current();
    expect(p.calls).toBe(1);
    clock = 61_000;
    expect((await s.current()).values.gold18PerGram.toNumber()).toBe(1100);
  });

  it("falls back to the next provider", async () => {
    clock = 0;
    const s = createRateService({ providers: [provider("a", [new Error("down")]), provider("b", [1000])], ttlMs: 1, now });
    const r = await s.current();
    expect(r.sources.usd).toBe("b");
    expect(r.errors).toEqual(["a: down"]);
  });

  it("serves the old quote as stale when every provider fails", async () => {
    clock = 0;
    const s = createRateService({ providers: [provider("a", [1000, new Error("down")])], ttlMs: 10, now });
    await s.current();
    clock = 100;
    const r = await s.current();
    expect(r.stale).toBe(true);
    expect(r.values.gold18PerGram.toNumber()).toBe(1000);
  });

  it("throws when nothing is available", async () => {
    const s = createRateService({ providers: [provider("a", [new Error("down")])], ttlMs: 10, now });
    await expect(s.current()).rejects.toBeInstanceOf(RatesUnavailableError);
  });

  it("rejects a quote that jumps too far", async () => {
    clock = 0;
    const s = createRateService({ providers: [provider("a", [1000, 2000])], ttlMs: 10, now });
    await s.current();
    clock = 100;
    const r = await s.current();
    expect(r.stale).toBe(true);
    expect(r.errors[0]).toMatch(/jumped too far: gold18PerGram, meltMesghal/);
  });

  it("manual values win per field and can be cleared", async () => {
    clock = 0;
    const s = createRateService({ providers: [provider("a", [1000])], ttlMs: 1e9, now });
    s.setManual({ usd: "3000000" });
    let r = await s.current();
    expect(r.values.usd.toString()).toBe("3000000");
    expect(r.sources).toEqual({ gold18PerGram: "a", meltMesghal: "a", usd: "manual" });
    s.clearManual("usd");
    r = await s.current();
    expect(r.values.usd.toNumber()).toBe(100);
    expect(() => s.setManual({ usd: "12.5" })).toThrow();
    expect(() => s.setManual({ usd: 0 })).toThrow();
  });

  it("works offline when every field is manual", async () => {
    const p = provider("a", [new Error("offline")]);
    const s = createRateService({ providers: [p], ttlMs: 10, now });
    s.setManual({ gold18PerGram: 257321000, meltMesghal: 1140980000, usd: 2910000 });
    const r = await s.current();
    expect(p.calls).toBe(0);
    expect(r.stale).toBe(false);
    expect(r.fetchedAt).toBeUndefined();
  });

  it("shares one request between concurrent callers", async () => {
    clock = 0;
    const p = provider("a", [1000]);
    const s = createRateService({ providers: [p], ttlMs: 10, now });
    await Promise.all([s.current(), s.current(), s.current()]);
    expect(p.calls).toBe(1);
  });
});
