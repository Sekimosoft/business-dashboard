import type {
  ChannelsResponse,
  DashboardFilters,
  DashboardResponse,
  DetailResponse,
} from "@/lib/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function toQuery(filters: DashboardFilters): string {
  const params = new URLSearchParams({
    startDate: filters.startDate,
    endDate: filters.endDate,
  });
  if (filters.channel) {
    params.set("channel", filters.channel);
  }
  return params.toString();
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getDashboard(filters: DashboardFilters): Promise<DashboardResponse> {
  const query = toQuery(filters);
  return fetchJson<DashboardResponse>(`/api/v1/dashboard?${query}`);
}

export async function getDetails(filters: DashboardFilters): Promise<DetailResponse> {
  const query = toQuery(filters);
  return fetchJson<DetailResponse>(`/api/v1/details?${query}`);
}

export async function getChannels(): Promise<string[]> {
  const response = await fetchJson<ChannelsResponse>(`/api/v1/channels`);
  return response.channels;
}
