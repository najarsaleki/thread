import { parsePrice, rialInt } from "../parse";
import type { FetchFn, RateProvider, RateQuote, RateValues } from "../types";
import { getJson, obj } from "./http";

/**
 * tgju.org public JSON feed. Free and keyless, but unofficial: the key names
 * can change without notice. Prices are rial strings like "257,321,000".
 */
export const TGJU_URL = "https://call1.tgju.org/ajax.json";

/** Which tgju `current.*` key feeds each field. */
export const TGJU_KEYS: Record<keyof RateValues, string> = {
  gold18PerGram: "tgju_gold_irg18", // طلای ۱۸ عیار، هر گرم
  meltMesghal: "mesghal", // مثقال طلا (آبشده، پایه‌ی بازار تهران)
  usd: "price_dollar_rl", // دلار بازار آزاد
};

export const parseTgju = (json: unknown, fetchedAt: Date): RateQuote => {
  const current = obj(obj(json, "tgju response").current, "tgju current");
  const pick = (key: string) => rialInt(parsePrice(obj(current[key], `tgju ${key}`).p));
  return {
    gold18PerGram: pick(TGJU_KEYS.gold18PerGram),
    meltMesghal: pick(TGJU_KEYS.meltMesghal),
    usd: pick(TGJU_KEYS.usd),
    source: "tgju",
    fetchedAt,
  };
};

export interface TgjuOptions {
  fetch: FetchFn;
  url?: string;
  timeoutMs?: number;
  now?: () => Date;
}

export const createTgjuProvider = (o: TgjuOptions): RateProvider => ({
  id: "tgju",
  async fetchRates() {
    const json = await getJson(o.fetch, o.url ?? TGJU_URL, o.timeoutMs ?? 10_000);
    return parseTgju(json, (o.now ?? (() => new Date()))());
  },
});
