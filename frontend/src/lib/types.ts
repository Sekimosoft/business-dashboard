export type PeriodPreset = 7 | 30 | 90;

export type DashboardFilters = {
  startDate: string;
  endDate: string;
  channel?: string;
};

export type KpiMetricKey = "leads" | "conversionRate" | "qualifiedRate" | "revenue";

export type KpiValues = {
  leads: number;
  qualified: number;
  conversions: number;
  revenue: number;
  conversionRate: number;
};

export type DashboardKPIResponse = {
  current: KpiValues;
  previous: KpiValues;
  delta: KpiValues;
};

export type TrendPoint = {
  date: string;
  leads: number;
  qualified: number;
  conversions: number;
  revenue: number;
};

export type ChannelBreakdownPoint = {
  channel: string;
  leads: number;
  qualified: number;
  conversions: number;
  revenue: number;
  conversionRate: number;
};

export type DashboardResponse = {
  startDate: string;
  endDate: string;
  channel?: string | null;
  kpis: DashboardKPIResponse;
  trend: TrendPoint[];
  channelBreakdown: ChannelBreakdownPoint[];
};

export type DetailRow = {
  date: string;
  channel: string;
  leads: number;
  qualified: number;
  won: number;
  revenue: number;
  conversionRate: number;
};

export type DetailResponse = {
  startDate: string;
  endDate: string;
  channel?: string | null;
  totalRows: number;
  rows: DetailRow[];
};

export type ChannelsResponse = {
  channels: string[];
};

export type KpiMetric = {
  key: KpiMetricKey;
  current: number;
  previous: number;
};
