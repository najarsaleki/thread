import { describe, expect, it } from "vitest";
import { cdrToCall, pbxTimeToUtc, recordingPath } from "../src";

const opt = { utcOffsetMinutes: 210, extensionMaxDigits: 4 };
const base = { uniqueid: "1765440000.12", calldate: "2026-12-11 12:30:00", billsec: "95", disposition: "ANSWERED" };

describe("Asterisk/Issabel CDR", () => {
  it("converts Tehran local time to UTC", () => {
    expect(pbxTimeToUtc("2026-12-11 12:30:00", 210).toISOString()).toBe("2026-12-11T09:00:00.000Z");
  });
  it("incoming call with recording", () => {
    const c = cdrToCall({ ...base, src: "09121234567", dst: "101", recordingfile: "in-101-09121234567-20261211-123000.wav" }, opt);
    expect(c).toMatchObject({ id: "1765440000.12", number: "09121234567", direction: "in", durationSec: 95 });
    expect(c?.recordingRef).toBe("/var/spool/asterisk/monitor/2026/12/11/in-101-09121234567-20261211-123000.wav");
  });
  it("outgoing call without recording", () => {
    const c = cdrToCall({ ...base, src: "101", dst: "02166778899" }, opt);
    expect(c).toMatchObject({ number: "02166778899", direction: "out" });
    expect(c?.recordingRef).toBeUndefined();
  });
  it("skips unanswered and internal calls", () => {
    expect(cdrToCall({ ...base, src: "0912", dst: "101", disposition: "NO ANSWER" }, opt)).toBeUndefined();
    expect(cdrToCall({ ...base, src: "102", dst: "101" }, opt)).toBeUndefined();
  });
  it("keeps a full recording path as is", () => {
    expect(recordingPath("/data/rec/a.wav", "2026-12-11 12:30:00")).toBe("/data/rec/a.wav");
  });
});
