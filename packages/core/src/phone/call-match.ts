import { samePhone } from "./number";

/** One entry of a call log, whatever the source (manual, Issabel/Asterisk CDR…). */
export interface CallRecord {
  id: string;
  number: string;
  direction: "in" | "out";
  /** UTC start of the call. */
  startedAt: Date;
  durationSec: number;
  recordingRef?: string;
}

/**
 * Pick the call a phone trade was agreed on: a call with one of the party's
 * numbers that was going on at, or ended shortly before, the trade time.
 * Among candidates the one ending closest to the trade time wins.
 */
export const matchTradeCall = (
  tradeAt: Date,
  partyPhones: readonly string[],
  calls: readonly CallRecord[],
  windowMinutes: number,
): CallRecord | undefined => {
  const windowMs = windowMinutes * 60_000;
  const t = tradeAt.getTime();
  let best: CallRecord | undefined;
  let bestGap = Infinity;
  for (const c of calls) {
    if (!partyPhones.some((p) => samePhone(p, c.number))) continue;
    const start = c.startedAt.getTime();
    const end = start + c.durationSec * 1000;
    if (start > t) continue;
    const gap = Math.max(0, t - end);
    if (gap > windowMs) continue;
    if (gap < bestGap) {
      best = c;
      bestGap = gap;
    }
  }
  return best;
};
