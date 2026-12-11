import { parsePrice, tomanToRialInt } from "../parse";
import type { FetchFn, RateProvider, RateQuote, RateValues } from "../types";
import { getJson, obj } from "./http";

/**
 * navasan.tech: needs an API key (free plan is ~120 calls/month, so use a long
 * cache TTL). Values are toman strings under `{ key: { value } }`.
 * Key names are configurable because they are not verified against a live key yet.
 */
export const NAVASAN_URL = "https://api.navasan.tech/latest/";

export const NAVASAN_KEYS: Record<keyof RateValues, string> = {
  gold18PerGram: "18ayar",
  meltMesghal: "abshodeh",
  usd: "usd_sell",
};

export const parseNavasan = (
  json: unknown,
  fetchedAt: Date,
  keys: Record<keyof RateValues, string> = NAVASAN_KEYS,
): RateQuote => {
  const root = obj(json, "navasan response");
  const pick = (key: string) => tomanToRialInt(parsePrice(obj(root[key], `navasan ${key}`).value));
  return {
    gold18PerGram: pick(keys.gold18PerGram),
    meltMesghal: pick(keys.meltMesghal),
    usd: pick(keys.usd),
    source: "navasan",
    fetchedAt,
  };
};

export interface NavasanOptions {
  fetch: FetchFn;
  apiKey: string;
  keys?: Record<keyof RateValues, string>;
  timeoutMs?: number;
  now?: () => Date;
}

export const createNavasanProvider = (o: NavasanOptions): RateProvider => {
  if (!o.apiKey) throw new Error("navasan needs an API key");
  return {
    id: "navasan",
    async fetchRates() {
      const url = `${NAVASAN_URL}?api_key=${encodeURIComponent(o.apiKey)}`;
      const json = await getJson(o.fetch, url, o.timeoutMs ?? 10_000);
      return parseNavasan(json, (o.now ?? (() => new Date()))(), o.keys);
    },
  };
};
