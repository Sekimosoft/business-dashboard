import { formatCurrency, formatNumber, formatPercent, type Locale } from "@/lib/i18n";
import type { DashboardKPIResponse, KpiMetric, KpiMetricKey } from "@/lib/types";

export function getDeltaPercent(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 1 : 0;
  }
  return (current - previous) / Math.abs(previous);
}

export function formatKpiValue(locale: Locale, key: KpiMetricKey, value: number): string {
  if (key === "revenue") return formatCurrency(locale, value);
  if (key === "conversionRate" || key === "qualifiedRate") return formatPercent(locale, value);
  return formatNumber(locale, value);
}

function qualifiedRate(values: { leads: number; qualified: number }): number {
  return values.leads > 0 ? values.qualified / values.leads : 0;
}

export function metricsFromDashboard(kpis: DashboardKPIResponse): Record<KpiMetricKey, KpiMetric> {
  return {
    leads: {
      key: "leads",
      current: kpis.current.leads,
      previous: kpis.previous.leads,
    },
    conversionRate: {
      key: "conversionRate",
      current: kpis.current.conversionRate,
      previous: kpis.previous.conversionRate,
    },
    qualifiedRate: {
      key: "qualifiedRate",
      current: qualifiedRate(kpis.current),
      previous: qualifiedRate(kpis.previous),
    },
    revenue: {
      key: "revenue",
      current: kpis.current.revenue,
      previous: kpis.previous.revenue,
    },
  };
}

/** @deprecated use metricsFromDashboard */
export function normalizeKpis(input: KpiMetric[]): Record<KpiMetricKey, KpiMetric> {
  const fallback: Record<KpiMetricKey, KpiMetric> = {
    leads: { key: "leads", current: 0, previous: 0 },
    conversionRate: { key: "conversionRate", current: 0, previous: 0 },
    qualifiedRate: { key: "qualifiedRate", current: 0, previous: 0 },
    revenue: { key: "revenue", current: 0, previous: 0 },
  };

  for (const metric of input) {
    fallback[metric.key] = metric;
  }

  return fallback;
}
