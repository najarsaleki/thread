import type { CallRecord } from "./call-match";

/**
 * One row of an Asterisk/Issabel CDR (table asteriskcdrdb.cdr, or Master.csv).
 * Only the fields we use. Times are the PBX's local wall-clock time.
 */
export interface CdrRow {
  uniqueid: string;
  src: string;
  dst: string;
  /** "YYYY-MM-DD HH:mm:ss", PBX local time. */
  calldate: string;
  billsec: number | string;
  disposition: string;
  /** Issabel/FreePBX recording file name, empty when not recorded. */
  recordingfile?: string;
}

export interface CdrOptions {
  /** PBX UTC offset in minutes, from settings (Tehran: 210). */
  utcOffsetMinutes: number;
  /** Internal extensions are at most this many digits (e.g. 4). */
  extensionMaxDigits: number;
}

const isExtension = (n: string, maxDigits: number): boolean =>
  /^\d+$/.test(n) && n.length <= maxDigits;

/** Local PBX time → UTC Date. */
export const pbxTimeToUtc = (local: string, utcOffsetMinutes: number): Date => {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(local.trim());
  if (!m) throw new Error(`bad CDR time: ${local}`);
  const [, y, mo, d, h, mi, s] = m.map(Number);
  return new Date(Date.UTC(y!, mo! - 1, d!, h!, mi!, s!) - utcOffsetMinutes * 60_000);
};

/**
 * Turn a CDR row into a CallRecord. Returns undefined for calls that were not
 * answered, or that are internal (extension to extension).
 */
export const cdrToCall = (row: CdrRow, opt: CdrOptions): CallRecord | undefined => {
  if (row.disposition.toUpperCase() !== "ANSWERED") return undefined;
  const srcExt = isExtension(row.src, opt.extensionMaxDigits);
  const dstExt = isExtension(row.dst, opt.extensionMaxDigits);
  if (srcExt === dstExt) return undefined;
  const call: CallRecord = {
    id: row.uniqueid,
    number: srcExt ? row.dst : row.src,
    direction: srcExt ? "out" : "in",
    startedAt: pbxTimeToUtc(row.calldate, opt.utcOffsetMinutes),
    durationSec: Number(row.billsec),
  };
  if (row.recordingfile) call.recordingRef = recordingPath(row.recordingfile, row.calldate);
  return call;
};

/**
 * Issabel/FreePBX keep recordings under monitor/YYYY/MM/DD/<file>. The CDR
 * holds the bare file name (older versions) or the full path (kept as is).
 */
export const recordingPath = (file: string, calldate: string): string => {
  if (file.startsWith("/")) return file;
  const [y, m, d] = calldate.trim().slice(0, 10).split("-");
  return `/var/spool/asterisk/monitor/${y}/${m}/${d}/${file}`;
};
