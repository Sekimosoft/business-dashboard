import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, sampleChannel, formatCurrency, formatNumber, formatPercent, isLocale, t } from "@/lib/i18n";

describe("i18n", () => {
  it("returns localized title", () => {
    expect(t("en", "title")).toBe("Business Performance Dashboard");
    expect(t("ja", "title")).toBe("業務パフォーマンスダッシュボード");
  });

  it("validates locale", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("ja")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(DEFAULT_LOCALE).toBe("en");
  });

  it("formats numbers and percentages", () => {
    expect(formatNumber("en", 12345)).toBe("12,345");
    expect(formatPercent("en", 0.123)).toContain("12.3");
    expect(formatCurrency("ja", 1000)).toMatch(/USD\s*1,000/);
    expect(sampleChannel("ja","paid")).toBe("広告");
    expect(sampleChannel("en","paid")).toBe("paid");
  });
});
