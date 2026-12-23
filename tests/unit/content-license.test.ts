import { describe, expect, it } from "vitest";
import { isOpenLicenseApproved } from "@/lib/content-license.mjs";
import { normalizeContentBatch } from "@/lib/import-normalizer";

describe("content import license preflight", () => {
  it.each(["MIT", "CC0 1.0", "CC BY 2.0 FR", "CC-BY-4.0", "CC BY-SA 4.0", "EDRDG Licence"])("accepts explicit supported label %s", (label) => {
    expect(isOpenLicenseApproved(label)).toBe(true);
  });
  it.each([undefined, "", "Unknown", "CC BY-NC 4.0", "CC BY-ND 4.0", "CC-BY-NC-SA-4.0", "not MIT", "CC BY-SA 4.0 (asset dependent)", "CC BY 4.0 / CC0"])("rejects unverified or restrictive label %s", (label) => {
    expect(isOpenLicenseApproved(label)).toBe(false);
  });
  it("does not expose import rows without an explicit valid license and passing quality gate", () => {
    const row = { term: "学生", reading: "がくせい", meaning: "student", jlpt_level: "N5" };
    const absent = normalizeContentBatch("vocabulary", [row]);
    expect(absent.report.licenseApproved).toBe(false);
    expect(absent.rows).toEqual([]);
    const lowQuality = normalizeContentBatch("vocabulary", [row, null, null], { sourceLicense: "MIT" });
    expect(lowQuality.report.qualityGatePassed).toBe(false);
    expect(lowQuality.rows).toEqual([]);
    const valid = normalizeContentBatch("vocabulary", [row], { sourceLicense: "MIT" });
    expect(valid.report.qualityGatePassed).toBe(true);
    expect(valid.rows).toEqual([{ ...row, tags: [] }]);
  });
});
