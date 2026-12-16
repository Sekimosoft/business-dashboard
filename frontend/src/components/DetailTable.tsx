"use client";

import { sampleChannel, formatCurrency, formatNumber, formatPercent, t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale-context";
import type { DetailRow } from "@/lib/types";

type DetailTableProps = {
  imported?: boolean;
  rows: DetailRow[];
};

export function DetailTable({ imported, rows }: DetailTableProps) {
  const { locale } = useLocale();

  return (
    <section className="panel tablePanel">
      <h2>{t(locale, "detailsTitle")}</h2>
      {rows.length === 0 ? (
        <p className="emptyText">{t(locale, "noRows")}</p>
      ) : (
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>{t(locale, "tableDate")}</th>
                <th>{t(locale, "tableChannel")}</th>
                <th>{t(locale, "tableLeads")}</th>
                <th>{t(locale, "tableQualified")}</th>
                <th>{t(locale, "tableWon")}</th>
                <th>{t(locale, "tableAmount")}</th>
                <th>{t(locale, "tableConversion")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.date}-${row.channel}`}>
                  <td>{new Date(row.date).toLocaleDateString(locale === "ja" ? "ja-JP" : "en-US", { timeZone: "UTC" })}</td>
                  <td>{imported ? row.channel : sampleChannel(locale, row.channel)}</td>
                  <td>{formatNumber(locale, row.leads)}</td>
                  <td>{formatNumber(locale, row.qualified)}</td>
                  <td>{formatNumber(locale, row.won)}</td>
                  <td>{formatCurrency(locale, row.revenue)}</td>
                  <td>{formatPercent(locale, row.conversionRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
