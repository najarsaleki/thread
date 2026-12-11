import type { FetchFn } from "../types";

/** GET a JSON document with a timeout. Throws on HTTP errors. */
export const getJson = async (fetchFn: FetchFn, url: string, timeoutMs: number): Promise<unknown> => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
};

export const obj = (v: unknown, what: string): Record<string, unknown> => {
  if (typeof v !== "object" || v === null) throw new TypeError(`${what} missing`);
  return v as Record<string, unknown>;
};
