"use client";

import { t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale-context";

type InsightPanelProps = {
  insight?: string;
  kpiHint?: string;
};

export function InsightPanel({ insight, kpiHint }: InsightPanelProps) {
  const { locale } = useLocale();

  return (
    <aside className="panel insightPanel">
      <h2>{t(locale, "insightTitle")}</h2>
      <p>
        {insight ||
          (locale === "ja"
            ? "有料チャネルのリードは前期間比で減少しています。広告配分と獲得単価を見直してください。"
            : "Paid leads are down versus the prior period. Review spend allocation and lead quality by campaign.")}
      </p>
      {kpiHint ? <p className="hint">{kpiHint}</p> : null}
    </aside>
  );
}
