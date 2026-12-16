"use client";

import {useLocale} from "@/lib/locale-context";
import {useCopy} from "@/lib/workspace-ja";
import { useEffect, useState } from "react";
import { importSales } from "@/lib/api";
import { datasets, type Dataset } from "@/lib/datasets";
import type { DashboardResponse, DetailResponse } from "@/lib/types";
import { DetailTable } from "./DetailTable";
import { KpiSummaryCards } from "./KpiSummaryCards";
import { TrendChart } from "./TrendChart";
import { ChannelBreakdown } from "./ChannelBreakdown";
import "./workspace.css";

type Preview = { file: Dataset; summary: DashboardResponse; details: DetailResponse };

export function SalesWorkspace() {
  const tr=useCopy();
  const {locale}=useLocale();
  const [saved, setSaved] = useState<Dataset[]>([]);
  const [preview, setPreview] = useState<Preview>();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    datasets().then(setSaved).catch(() => setStatus("Browser storage is unavailable. You can still preview a CSV."));
  }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setStatus("");
    try { await action(); }
    catch (error) { setStatus(error instanceof DOMException && error.name !== "EncodingError"
      ? "Browser storage is unavailable. You can still preview a CSV."
      : error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  }

  async function open(file: Dataset) {
    const [summary, details] = await Promise.all(["preview", "details"].map(async path =>
      (await importSales(path, file.csv)).json()));
    setPreview({ file, summary, details });
    setQuery("");
    setStatus("Loaded " + file.name + " · " + details.totalRows + " rows");
  }

  async function download() {
    if (!preview) return;
    const res = await importSales("report?search=" + encodeURIComponent(query), preview.file.csv);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await res.blob());
    link.download = "sales-report.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  const rows = preview?.details.rows.filter(row =>
    row.channel.toLowerCase().includes(query.trim().toLowerCase()) || row.date.includes(query.trim())) ?? [];
  const savedFile = saved.some(item => item.id === preview?.file.id);

  return <div className="workspace">
    <section className="panel">
      <h2>{tr("Sales datasets")}</h2>
      <p>{tr("Use fictional sales data only. CSV files go to the demo API for calculations. Saved datasets stay in this browser until deleted or site data is cleared.")}</p>
      <div className="dataActions">
        <label className="filePick">{tr("Import CSV")}<input type="file" accept=".csv,text/csv" disabled={busy}
          onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void run(async () => {
              if (!file.size) throw new Error("Choose a non-empty CSV.");
              const csv = new TextDecoder("utf-8", {fatal:true}).decode(await file.arrayBuffer());
              await open({id:crypto.randomUUID(),name:file.name,csv});
            });
          }}/></label>
        <a href="/example-sales.csv" download>{tr("Download example CSV")}</a>
      </div>
      <p>{tr("UTF-8 · USD · one row per date and channel")}</p>
      <code>date,<wbr/>channel,<wbr/>leads,<wbr/>qualified,<wbr/>won,<wbr/>revenue</code>
      <div role="status">{tr(busy ? "Processing…" : status)}</div>
      {saved.length > 0 && <h3>{tr("Saved in this browser")}</h3>}
      {saved.map(item => <div className="dataActions" key={item.id}>
        <button disabled={busy} onClick={() => run(() => open(item))}>{item.name}</button>
        <button disabled={busy} onClick={() => {
          if (window.confirm(locale==="ja" ? item.name+" をこのブラウザから削除しますか？" : "Delete "+item.name+" from this browser?")) void run(async () => {
            setSaved(await datasets(item.id));
            if (preview?.file.id === item.id) setPreview(undefined);
            setStatus("Dataset deleted.");
          });
        }}>{tr("Delete")}</button>
      </div>)}
    </section>
    {preview && <>
      <div className="dataActions">
        <strong>{preview.file.name}</strong>
        <span>{preview.summary.startDate} – {preview.summary.endDate} {tr("· USD")}</span>
        <button disabled={busy || savedFile} onClick={() => run(async () => {
          setSaved(await datasets(preview.file));
          setStatus("Saved in this browser.");
        })}>{tr(savedFile ? "Saved" : "Save dataset")}</button>
      </div>
      <div className="analyticsGrid">
        <KpiSummaryCards kpis={preview.summary.kpis} showComparison={false} />
        <TrendChart points={preview.summary.trend} />
        <ChannelBreakdown imported channels={preview.summary.channelBreakdown} activeChannel={query}
          onChannelSelect={value => setQuery(value ?? "")} />
        <div className="dataActions report">
          <input type="search" aria-label={tr("Search details")} placeholder={tr("Channel or YYYY-MM-DD")}
            value={query} onChange={event => setQuery(event.target.value)} />
          <span>{rows.length} {tr("matching rows")}</span>
          <button disabled={busy || !rows.length} onClick={() => run(download)}>{tr("Export CSV")}</button>
        </div>
        <DetailTable imported rows={rows} />
      </div>
    </>}
  </div>;
}
