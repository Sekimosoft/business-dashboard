"use client";

import { t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale-context";
import { formatKpiValue, getDeltaPercent, metricsFromDashboard } from "@/lib/kpi-display";
import type { DashboardKPIResponse } from "@/lib/types";

type KpiSummaryCardsProps = {
  kpis: DashboardKPIResponse;
  showComparison?: boolean;
};

export function KpiSummaryCards({ kpis, showComparison = true }: KpiSummaryCardsProps) {
  const { locale } = useLocale();
  const normalized = metricsFromDashboard(kpis);

  const cards = [
    { key: "leads", label: t(locale, "leads") },
    { key: "conversionRate", label: t(locale, "conversionRate") },
    { key: "qualifiedRate", label: t(locale, "qualifiedRate") },
    { key: "revenue", label: t(locale, "revenue") },
  ] as const;

  return (
    <section className="kpiGrid">
      {cards.map((card) => {
        const metric = normalized[card.key];
        const delta = getDeltaPercent(metric.current, metric.previous);
        const isPositive = delta >= 0;

        return (
          <article className="panel kpiCard" key={card.key}>
            <p className="label">{card.label}</p>
            <p className="kpiValue">{formatKpiValue(locale, card.key, metric.current)}</p>
            {showComparison && <p className={`delta ${isPositive ? "positive" : "negative"}`}>
              <span aria-hidden="true">{isPositive ? "▲" : "▼"}</span>
              {Math.abs(delta * 100).toFixed(1)}% {t(locale, "percentVsPrior")}
            </p>}
          </article>
        );
      })}
    </section>
  );
}
