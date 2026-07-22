import { describe, expect, it } from "vitest";
import { getApprovedConsent } from "./consent";

describe("localized consent guard", () => {
  it("blocks sending when the client's approved language is missing", () => {
    expect(() => getApprovedConsent([{ locale: "en-US", body: "Approved terms", approvedAt: "2026-07-21", active: true }], "es-US")).toThrow("CONSENT_TRANSLATION_REQUIRED:es-US");
  });
});
