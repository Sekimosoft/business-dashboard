from collections import defaultdict
from datetime import date

from app.models.schemas import (
    ChannelBreakdownPoint,
    DashboardKPIResponse,
    DashboardResponse,
    DetailRow,
    DetailsResponse,
    KPIValues,
    TrendPoint,
)
from app.services.data_loader import SalesRow, load_sales_data
from app.validation.rules import previous_period_for


def list_channels() -> list[str]:
    channels = sorted({row.channel for row in load_sales_data()})
    return channels


def _filter_rows(rows: tuple[SalesRow, ...], start_date: date, end_date: date, channel: str | None) -> list[SalesRow]:
    return [
        row
        for row in rows
        if start_date <= row.date <= end_date and (channel is None or row.channel == channel)
    ]


def _kpi_from_rows(rows: list[SalesRow]) -> KPIValues:
    leads = sum(row.leads for row in rows)
    qualified = sum(row.qualified for row in rows)
    conversions = sum(row.won for row in rows)
    revenue = round(sum(row.revenue for row in rows), 2)
    conversion_rate = round((conversions / leads) if leads > 0 else 0.0, 4)
    return KPIValues(
        leads=leads,
        qualified=qualified,
        conversions=conversions,
        revenue=revenue,
        conversion_rate=conversion_rate,
    )


def _delta(current: KPIValues, previous: KPIValues) -> KPIValues:
    return KPIValues(
        leads=current.leads - previous.leads,
        qualified=current.qualified - previous.qualified,
        conversions=current.conversions - previous.conversions,
        revenue=round(current.revenue - previous.revenue, 2),
        conversion_rate=round(current.conversion_rate - previous.conversion_rate, 4),
    )


def _trend(rows: list[SalesRow]) -> list[TrendPoint]:
    per_day: dict[date, dict[str, float]] = defaultdict(
        lambda: {"leads": 0, "qualified": 0, "conversions": 0, "revenue": 0.0}
    )

    for row in rows:
        bucket = per_day[row.date]
        bucket["leads"] += row.leads
        bucket["qualified"] += row.qualified
        bucket["conversions"] += row.won
        bucket["revenue"] += row.revenue

    points: list[TrendPoint] = []
    for day in sorted(per_day):
        bucket = per_day[day]
        points.append(
            TrendPoint(
                date=day,
                leads=int(bucket["leads"]),
                qualified=int(bucket["qualified"]),
                conversions=int(bucket["conversions"]),
                revenue=round(float(bucket["revenue"]), 2),
            )
        )
    return points


def _channel_breakdown(rows: list[SalesRow]) -> list[ChannelBreakdownPoint]:
    per_channel: dict[str, list[SalesRow]] = defaultdict(list)
    for row in rows:
        per_channel[row.channel].append(row)

    breakdown: list[ChannelBreakdownPoint] = []
    for channel in sorted(per_channel):
        metrics = _kpi_from_rows(per_channel[channel])
        breakdown.append(
            ChannelBreakdownPoint(
                channel=channel,
                leads=metrics.leads,
                qualified=metrics.qualified,
                conversions=metrics.conversions,
                revenue=metrics.revenue,
                conversion_rate=metrics.conversion_rate,
            )
        )
    return breakdown


def get_dashboard(
    start_date: date, end_date: date, channel: str | None = None,
    *, rows: tuple[SalesRow, ...] | None = None,
) -> DashboardResponse:
    if rows is None:
        rows = load_sales_data()
    current_rows = _filter_rows(rows, start_date, end_date, channel)

    previous_start, previous_end = previous_period_for(start_date, end_date)
    previous_rows = _filter_rows(rows, previous_start, previous_end, channel)

    current_kpis = _kpi_from_rows(current_rows)
    previous_kpis = _kpi_from_rows(previous_rows)

    return DashboardResponse(
        start_date=start_date,
        end_date=end_date,
        channel=channel,
        kpis=DashboardKPIResponse(
            current=current_kpis,
            previous=previous_kpis,
            delta=_delta(current_kpis, previous_kpis),
        ),
        trend=_trend(current_rows),
        channel_breakdown=_channel_breakdown(current_rows if channel is None else current_rows),
    )


def get_details(
    start_date: date, end_date: date, channel: str | None = None,
    *, rows: tuple[SalesRow, ...] | None = None,
) -> DetailsResponse:
    if rows is None:
        rows = load_sales_data()
    filtered_rows = _filter_rows(rows, start_date, end_date, channel)
    detail_rows = [
        DetailRow(
            date=row.date,
            channel=row.channel,
            leads=row.leads,
            qualified=row.qualified,
            won=row.won,
            revenue=round(row.revenue, 2),
            conversion_rate=round((row.won / row.leads) if row.leads > 0 else 0.0, 4),
        )
        for row in sorted(filtered_rows, key=lambda row: (row.date, row.channel))
    ]
    return DetailsResponse(
        start_date=start_date,
        end_date=end_date,
        channel=channel,
        total_rows=len(detail_rows),
        rows=detail_rows,
    )
