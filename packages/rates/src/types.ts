import type { D } from "@hesabdari/core";

/** The three daily rates the app needs. All amounts are integer rials. */
export type RateField = "gold18PerGram" | "meltMesghal" | "usd";
export const RATE_FIELDS: readonly RateField[] = ["gold18PerGram", "meltMesghal", "usd"];

export interface RateValues {
  /** Price of one gram of 18k (750) gold, rial. */
  gold18PerGram: D;
  /** Price of one mesghal of melted gold (آبشده) at the market base purity, rial. */
  meltMesghal: D;
  /** Free-market US dollar, rial per dollar. */
  usd: D;
}

/** One snapshot of rates from a single provider. */
export interface RateQuote extends RateValues {
  source: string;
  /** When the quote was fetched (UTC). */
  fetchedAt: Date;
}

/** A live rate source. Must throw on network/parse failure, never return junk. */
export interface RateProvider {
  readonly id: string;
  fetchRates(): Promise<RateQuote>;
}

/** Minimal fetch signature so providers can be tested without the network. */
export type FetchFn = (url: string, init?: { signal?: AbortSignal }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;
