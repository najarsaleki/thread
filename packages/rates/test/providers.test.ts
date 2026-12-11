import { describe, expect, it } from "vitest";
import tgju from "./fixtures/tgju.json";
import navasan from "./fixtures/navasan.json";
import { createNavasanProvider, createTgjuProvider, parseNavasan, parseTgju, type FetchFn } from "../src";

const at = new Date("2026-12-11T12:56:14Z");
const fakeFetch = (body: unknown, status = 200): FetchFn & { urls: string[] } => {
  const urls: string[] = [];
  const f = async (url: string) => {
    urls.push(url);
    return { ok: status < 400, status, json: async () => body };
  };
  return Object.assign(f, { urls });
};

describe("tgju", () => {
  it("maps current.* keys to rial values", () => {
    const q = parseTgju(tgju, at);
    expect(q.gold18PerGram.toString()).toBe("257321000");
    expect(q.meltMesghal.toString()).toBe("1140980000");
    expect(q.usd.toString()).toBe("2910000");
    expect(q.source).toBe("tgju");
  });
  it("throws when a key disappears", () => {
    expect(() => parseTgju({ current: { mesghal: { p: "1" } } }, at)).toThrow(/tgju_gold_irg18/);
  });
  it("fetches and surfaces HTTP errors", async () => {
    const ok = createTgjuProvider({ fetch: fakeFetch(tgju), now: () => at });
    expect((await ok.fetchRates()).fetchedAt).toBe(at);
    const bad = createTgjuProvider({ fetch: fakeFetch({}, 503) });
    await expect(bad.fetchRates()).rejects.toThrow(/HTTP 503/);
  });
});

describe("navasan", () => {
  it("converts toman to rial", () => {
    const q = parseNavasan(navasan, at);
    expect(q.gold18PerGram.toString()).toBe("257321000");
    expect(q.meltMesghal.toString()).toBe("1140980000");
    expect(q.usd.toString()).toBe("2910000");
  });
  it("needs a key and sends it", async () => {
    expect(() => createNavasanProvider({ fetch: fakeFetch(navasan), apiKey: "" })).toThrow();
    const f = fakeFetch(navasan);
    await createNavasanProvider({ fetch: f, apiKey: "k 1" }).fetchRates();
    expect(f.urls[0]).toBe("https://api.navasan.tech/latest/?api_key=k%201");
  });
});
