import { D, dec, type Num } from "@hesabdari/core";
import { outOfBand } from "./parse";
import { RATE_FIELDS, type RateField, type RateProvider, type RateQuote, type RateValues } from "./types";

export interface RateServiceOptions {
  /** Tried in order; the first that answers wins. */
  providers: RateProvider[];
  /** How long a live quote is reused before refetching. */
  ttlMs: number;
  /** Reject a quote that moved more than this fraction from the last good one (null = off). */
  maxJump?: Num | null;
  now?: () => Date;
}

export interface CurrentRates {
  values: RateValues;
  /** Where each field came from: a provider id or "manual". */
  sources: Record<RateField, string>;
  /** When the live part was fetched; undefined if everything is manual. */
  fetchedAt: Date | undefined;
  /** True when providers failed and an older cached quote is being served. */
  stale: boolean;
  /** Provider errors from the last refresh attempt. */
  errors: string[];
}

export class RatesUnavailableError extends Error {
  constructor(public readonly errors: string[]) {
    super(`no rates available: ${errors.join("; ") || "no providers"}`);
  }
}

export const createRateService = (o: RateServiceOptions) => {
  const now = o.now ?? (() => new Date());
  const maxJump = o.maxJump === null ? null : dec(o.maxJump ?? "0.25");
  let cached: RateQuote | undefined;
  let errors: string[] = [];
  let inflight: Promise<void> | undefined;
  const manual: Partial<RateValues> = {};

  const fresh = () => !!cached && now().getTime() - cached.fetchedAt.getTime() < o.ttlMs;

  const doRefresh = async () => {
    const errs: string[] = [];
    for (const p of o.providers) {
      try {
        const q = await p.fetchRates();
        const jumped = maxJump ? outOfBand(q, cached, maxJump) : [];
        if (jumped.length) throw new Error(`jumped too far: ${jumped.join(", ")}`);
        cached = q;
        errors = errs;
        return;
      } catch (e) {
        errs.push(`${p.id}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    errors = errs;
  };

  /** Force a refetch, sharing one request between concurrent callers. */
  const refresh = async () => {
    inflight ??= doRefresh().finally(() => (inflight = undefined));
    await inflight;
  };

  const current = async (): Promise<CurrentRates> => {
    const allManual = RATE_FIELDS.every((f) => manual[f]);
    if (!allManual && !fresh()) await refresh();
    const values = {} as RateValues;
    const sources = {} as Record<RateField, string>;
    for (const f of RATE_FIELDS) {
      const m = manual[f];
      const v = m ?? cached?.[f];
      if (!v) throw new RatesUnavailableError(errors);
      values[f] = v;
      sources[f] = m ? "manual" : cached!.source;
    }
    const usesLive = RATE_FIELDS.some((f) => !manual[f]);
    return {
      values,
      sources,
      fetchedAt: usesLive ? cached?.fetchedAt : undefined,
      stale: usesLive && !fresh(),
      errors: [...errors],
    };
  };

  /** Pin one or more fields to a manual value (integer rial); wins over live data. */
  const setManual = (values: Partial<Record<RateField, Num>>) => {
    for (const f of RATE_FIELDS) {
      const v = values[f];
      if (v === undefined) continue;
      const d = dec(v);
      if (d.lte(0) || !d.isInteger()) throw new RangeError(`${f} must be a positive whole rial`);
      manual[f] = d as D;
    }
  };

  /** Drop the manual value of the given fields (all if none given). */
  const clearManual = (...fields: RateField[]) => {
    for (const f of fields.length ? fields : RATE_FIELDS) delete manual[f];
  };

  return { current, refresh, setManual, clearManual };
};

export type RateService = ReturnType<typeof createRateService>;
