from datetime import date

import pytest

from app.services.data_loader import load_sales_data
from app.services.kpi_engine import get_dashboard, get_details
from app.validation.rules import validate_date_range


def test_kpi_calculation_matches_detail_rows():
    dashboard = get_dashboard(date(2026, 2, 1), date(2026, 2, 7))
    details = get_details(date(2026, 2, 1), date(2026, 2, 7))

    assert dashboard.kpis.current.leads == sum(row.leads for row in details.rows)
    assert dashboard.kpis.current.qualified == sum(row.qualified for row in details.rows)
    assert dashboard.kpis.current.conversions == sum(row.won for row in details.rows)
    assert dashboard.kpis.current.revenue == round(sum(row.revenue for row in details.rows), 2)


def test_date_filter_and_optional_channel():
    details = get_details(date(2026, 3, 1), date(2026, 3, 3), channel="paid")

    assert details.total_rows == 3
    assert {row.channel for row in details.rows} == {"paid"}
    assert details.rows[0].date == date(2026, 3, 1)
    assert details.rows[-1].date == date(2026, 3, 3)


def test_period_comparison_previous_window_exists():
    dashboard = get_dashboard(date(2026, 1, 15), date(2026, 1, 21))
    assert dashboard.kpis.previous.leads > 0
    assert dashboard.kpis.delta.leads == dashboard.kpis.current.leads - dashboard.kpis.previous.leads


def test_empty_dataset(monkeypatch):
    monkeypatch.setattr("app.services.kpi_engine.load_sales_data", lambda: tuple())

    dashboard = get_dashboard(date(2026, 1, 1), date(2026, 1, 3))
    details = get_details(date(2026, 1, 1), date(2026, 1, 3))

    assert dashboard.kpis.current.leads == 0
    assert dashboard.kpis.current.conversion_rate == 0.0
    assert details.total_rows == 0
    assert details.rows == []


def test_invalid_dates():
    with pytest.raises(ValueError):
        validate_date_range("2026-13-01", "2026-01-10")

    with pytest.raises(ValueError):
        validate_date_range("2026-01-11", "2026-01-10")


def test_data_loader_has_required_channels_and_min_days():
    rows = load_sales_data()
    assert rows
    channels = {row.channel for row in rows}
    assert channels == {"organic", "paid", "partner", "referral"}

    unique_days = {row.date for row in rows}
    assert len(unique_days) >= 90
