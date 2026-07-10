import { describe, expect, it } from "vitest";
import { formatKpiValue, getDeltaPercent, metricsFromDashboard } from "@/lib/kpi-display";
import type { DashboardKPIResponse } from "@/lib/types";

describe("kpi display helpers", () => {
  it("calculates delta with zero-safe behavior", () => {
    expect(getDeltaPercent(120, 100)).toBeCloseTo(0.2);
    expect(getDeltaPercent(50, 0)).toBe(1);
    expect(getDeltaPercent(0, 0)).toBe(0);
  });

  it("formats KPI values by metric type", () => {
    expect(formatKpiValue("en", "leads", 1000)).toBe("1,000");
    expect(formatKpiValue("en", "conversionRate", 0.2)).toContain("20");
    expect(formatKpiValue("en", "revenue", 12000)).toContain("12,000");
  });

  it("maps dashboard KPI response to display metrics", () => {
    const source: DashboardKPIResponse = {
      current: { leads: 10, qualified: 6, conversions: 2, revenue: 500, conversionRate: 0.2 },
      previous: { leads: 8, qualified: 4, conversions: 1, revenue: 400, conversionRate: 0.125 },
      delta: { leads: 2, qualified: 2, conversions: 1, revenue: 100, conversionRate: 0.075 },
    };
    const metrics = metricsFromDashboard(source);

    expect(metrics.leads.current).toBe(10);
    expect(metrics.qualifiedRate.current).toBeCloseTo(0.6);
    expect(metrics.revenue.previous).toBe(400);
  });
});
