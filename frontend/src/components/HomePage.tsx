"use client";

import { PilotInvite } from "@/components/PilotInvite";
import {useCopy} from "@/lib/workspace-ja";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChannelBreakdown } from "@/components/ChannelBreakdown";
import { SalesWorkspace } from "@/components/SalesWorkspace";
import { DetailTable } from "@/components/DetailTable";
import { InsightPanel } from "@/components/InsightPanel";
import { KpiSummaryCards } from "@/components/KpiSummaryCards";
import { LanguageToggle } from "@/components/LanguageToggle";
import { PeriodFilter } from "@/components/PeriodFilter";
import { TrendChart } from "@/components/TrendChart";
import { getChannels, getDashboard, getDetails } from "@/lib/api";
import { t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale-context";
import { getDeltaPercent, metricsFromDashboard } from "@/lib/kpi-display";
import type { DashboardFilters, DashboardResponse, DetailResponse, PeriodPreset } from "@/lib/types";

function buildDateRange(period: PeriodPreset): Pick<DashboardFilters, "startDate" | "endDate"> {
  // The published synthetic CSV ends on this UTC date.
  const end = new Date("2026-04-30T00:00:00Z");
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - period + 1);

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

export function HomePage() {
  const tr=useCopy();
  const { locale } = useLocale();
  const [workspace, setWorkspace] = useState(false);
  const [period, setPeriod] = useState<PeriodPreset>(30);
  const [channel, setChannel] = useState<string | undefined>(undefined);

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [details, setDetails] = useState<DetailResponse | null>(null);
  const [channelOptions, setChannelOptions] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filters = useMemo<DashboardFilters>(() => {
    const range = buildDateRange(period);
    return { ...range, channel };
  }, [period, channel]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [dashboardData, detailsData, channels] = await Promise.all([
        getDashboard(filters),
        getDetails(filters),
        getChannels(),
      ]);

      setDashboard(dashboardData);
      setDetails(detailsData);
      setChannelOptions(channels);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    document.title = t(locale, "title");
  }, [locale]);

  const isEmpty =
    !loading &&
    !error &&
    dashboard !== null &&
    dashboard.trend.length === 0 &&
    dashboard.kpis.current.leads === 0;

  const kpiHint = useMemo(() => {
    if (!dashboard) return undefined;

    const metrics = metricsFromDashboard(dashboard.kpis);
    const paid = dashboard.channelBreakdown.find((item) => item.channel === "paid");
    const leadsDelta = getDeltaPercent(metrics.leads.current, metrics.leads.previous);

    if (!paid) return undefined;

    if (locale === "ja") {
      return `広告チャネル： リード ${paid.leads}件。全体リードは前期間比 ${Math.abs(leadsDelta * 100).toFixed(1)}% ${leadsDelta >= 0 ? "増" : "減"} — 広告費効率を確認してください。`;
    }

    return `Paid channel: ${paid.leads} leads. Overall leads ${Math.abs(leadsDelta * 100).toFixed(1)}% ${leadsDelta >= 0 ? "up" : "down"} vs prior period — review spend efficiency.`;
  }, [dashboard, locale]);

  return (
    <main className="dashboardRoot">
      <header className="dashboardHeader">
        <div>
          <h1>{t(locale, "title")}</h1>
          <p>{t(locale, "subtitle")}</p>
        </div>
        <div className="headerActions">
          {!(workspace) && <button type="button" className="mini" onClick={() => void loadData()}>
            {t(locale, "refresh")}
          </button>}
          <LanguageToggle />
        </div>
      </header>
      {<nav className="dataActions" aria-label={tr("Data source")}>
        <button type="button" aria-pressed={!workspace} onClick={() => setWorkspace(false)}>{tr("Sample dashboard")}</button>
        <button type="button" aria-pressed={workspace} onClick={() => setWorkspace(true)}>{tr("CSV workspace")}</button>
      </nav>}
      {workspace ? <SalesWorkspace /> : <>
        {(
          <aside className="demoGuide" aria-label={tr("Sample instructions")}>
            <strong>{tr("Synthetic sales data · Sample period ends April 30, 2026.")}</strong>
            <p>{tr("Try it in 3 steps · No sign-up required")}</p>
            <ol><li>{tr("Compare 30 days with the prior period.")}</li><li>{tr("Switch to 7 days.")}</li><li>{tr("Select a channel to inspect individual rows.")}</li></ol>
            <div role="status">{tr(loading ? "Working… The sample service may take a minute to start." : error ? "If the service is starting, wait a moment and retry." : "Use fictional data only.")}</div>
          </aside>
        )}

      <p style={{ margin: "12px 0" }}>{filters.startDate} – {filters.endDate} {tr("· USD")}</p>
      <PeriodFilter
        selectedPeriod={period}
        onPeriodChange={setPeriod}
        channels={channelOptions}
        selectedChannel={channel}
        onChannelChange={setChannel}
      />

      {loading ? (
        <section className="panel statePanel">
          <p>{t(locale, "loading")}</p>
        </section>
      ) : null}

      {error ? (
        <section className="panel statePanel error">
          <h2>{t(locale, "errorTitle")}</h2>
          <p>{t(locale, "errorBody")}</p>
          <code>{tr(error)}</code>
        </section>
      ) : null}

      {isEmpty ? (
        <section className="panel statePanel">
          <h2>{t(locale, "emptyTitle")}</h2>
          <p>{t(locale, "emptyBody")}</p>
        </section>
      ) : null}

      {!loading && !error && dashboard && !isEmpty ? (
        <div className="analyticsGrid">
          <KpiSummaryCards kpis={dashboard.kpis} />
          <TrendChart points={dashboard.trend} />
          <ChannelBreakdown
            channels={dashboard.channelBreakdown}
            activeChannel={channel}
            onChannelSelect={setChannel}
          />
          <InsightPanel kpiHint={kpiHint} />
          <DetailTable rows={details?.rows ?? []} />
        </div>
      ) : null}

      </>}
        {(
          <nav className="demoLinks" aria-label={tr("Project resources")}>
            <span>{tr("Technology Stack · Next.js, TypeScript, Python, FastAPI")}</span>
            <a href="https://github.com/Sekimosoft/business-dashboard">GitHub</a>
            <a href={locale==="ja"?"https://sekimosoft.com/ja":"https://sekimosoft.com/"}>{tr("Back to Sekimosoft")}</a>
            <a href={locale==="ja"?"https://sekimosoft.com/ja/contact/project":"https://sekimosoft.com/contact/project"}>{tr("Discuss Your Project")}</a>
          </nav>
        )}
    <PilotInvite />
    </main>
  );
}
