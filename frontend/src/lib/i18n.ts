export type Locale = "en" | "ja";

export const DEFAULT_LOCALE: Locale = "en";

const messages = {
  en: {
    title: "Business Performance Dashboard",
    subtitle: "Monitor lead flow, revenue quality, and channel efficiency in one place.",
    refresh: "Refresh",
    loading: "Loading dashboard data...",
    errorTitle: "Unable to load dashboard",
    errorBody: "The sample service may still be starting. Wait a moment and select Refresh.",
    emptyTitle: "No analytics data available",
    emptyBody: "No sample rows match this period and channel. Choose All channels or a different period.",
    periodLabel: "Period",
    channelLabel: "Channel",
    allChannels: "All channels",
    last7: "Last 7 days",
    last30: "Last 30 days",
    last90: "Last 90 days",
    current: "Current",
    previous: "Previous",
    leads: "Leads",
    conversionRate: "Conversion Rate",
    qualifiedRate: "Qualified Rate",
    revenue: "Revenue",
    trendTitle: "Performance Trend",
    channelBreakdownTitle: "Channel Breakdown",
    detailsTitle: "Lead Details",
    insightTitle: "Decision Insight",
    drillHint: "Click channel bars to filter details",
    noRows: "No detail rows for selected filters.",
    tableDate: "Date",
    tableChannel: "Channel",
    tableLeads: "Leads",
    tableQualified: "Qualified",
    tableWon: "Won",
    tableAmount: "Revenue",
    tableConversion: "Conv. rate",
    localeEnglish: "EN",
    localeJapanese: "JP",
    percentVsPrior: "vs prior period",
  },
  ja: {
    title: "業務パフォーマンスダッシュボード",
    subtitle: "リード流入、売上品質、チャネル効率を一画面で把握します。",
    refresh: "再読み込み",
    loading: "ダッシュボードデータを読み込み中...",
    errorTitle: "ダッシュボードを読み込めません",
    errorBody: "API 接続を確認して再試行してください。",
    emptyTitle: "分析データがありません",
    emptyBody: "期間やチャネルを変更するか、バックエンドデータを確認してください。",
    periodLabel: "期間",
    channelLabel: "チャネル",
    allChannels: "全チャネル",
    last7: "直近7日",
    last30: "直近30日",
    last90: "直近90日",
    current: "現在",
    previous: "前期間",
    leads: "リード数",
    conversionRate: "成約率",
    qualifiedRate: "有効率",
    revenue: "売上",
    trendTitle: "推移",
    channelBreakdownTitle: "チャネル別内訳",
    detailsTitle: "詳細データ",
    insightTitle: "示唆",
    drillHint: "チャネルバーをクリックして詳細を絞り込み",
    noRows: "選択条件に一致する明細がありません。",
    tableDate: "日付",
    tableLeads: "リード",
    tableQualified: "有効",
    tableWon: "成約",
    tableConversion: "成約率",
    tableChannel: "チャネル",
    tableAmount: "売上",
    localeEnglish: "EN",
    localeJapanese: "JP",
    percentVsPrior: "前期間比",
  },
} as const;

export type MessageKey = keyof (typeof messages)["en"];

export function isLocale(value: string): value is Locale {
  return value === "en" || value === "ja";
}

export function t(locale: Locale, key: MessageKey): string {
  return messages[locale][key] ?? messages.en[key];
}

export function formatNumber(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatCurrency(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    style: "currency",
    currency: "USD",
    currencyDisplay: locale === "ja" ? "code" : "symbol",
    maximumFractionDigits: 0,
  }).format(value);
}

// Only sample fixtures have a fixed set of channels. Imported CSV values are user data.
const channelLabels:Record<string,string> = { organic:"自然流入", paid:"広告", partner:"提携先", referral:"紹介" };
export function sampleChannel(locale:Locale,key:string){
  return locale === "ja" && Object.prototype.hasOwnProperty.call(channelLabels,key) ? channelLabels[key] : key;
}
