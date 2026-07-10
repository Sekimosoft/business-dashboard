from datetime import date

from pydantic import BaseModel, ConfigDict, Field


def to_camel(value: str) -> str:
    parts = value.split("_")
    return parts[0] + "".join(part.capitalize() for part in parts[1:])


class CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, alias_generator=to_camel)


class KPIValues(CamelModel):
    leads: int
    qualified: int
    conversions: int
    revenue: float
    conversion_rate: float


class DashboardKPIResponse(CamelModel):
    current: KPIValues
    previous: KPIValues
    delta: KPIValues


class TrendPoint(CamelModel):
    date: date
    leads: int
    qualified: int
    conversions: int
    revenue: float


class ChannelBreakdownPoint(CamelModel):
    channel: str
    leads: int
    qualified: int
    conversions: int
    revenue: float
    conversion_rate: float


class DashboardResponse(CamelModel):
    start_date: date
    end_date: date
    channel: str | None = None
    kpis: DashboardKPIResponse
    trend: list[TrendPoint]
    channel_breakdown: list[ChannelBreakdownPoint]


class DetailRow(CamelModel):
    date: date
    channel: str
    leads: int
    qualified: int
    won: int
    revenue: float
    conversion_rate: float = Field(description="won / leads for the day and channel")


class DetailsResponse(CamelModel):
    start_date: date
    end_date: date
    channel: str | None = None
    total_rows: int
    rows: list[DetailRow]


class ChannelsResponse(CamelModel):
    channels: list[str]


class HealthResponse(CamelModel):
    status: str
