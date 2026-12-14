from datetime import date

import pytest

from app.services.csv_import import parse_sales_csv
from app.services.data_loader import load_sales_data
from app.services.kpi_engine import get_dashboard, get_details

HEADER = "date,channel,leads,qualified,won,revenue\r\n"


def test_import_is_isolated_and_drives_both_views():
    original = load_sales_data()
    data = HEADER + ('2026-12-13,organic,4,3,1,12.34\r\n'
                     '2026-12-14,"trade, show",10,6,2,30.12\r\n'
                     '2026-12-14,organic,3,2,1,5.01\r\n')
    rows = parse_sales_csv(data.encode("utf-8-sig"))
    day = date(2026, 12, 14)
    result = get_dashboard(day, day, rows=rows)
    assert result.kpis.current.revenue == 35.13
    assert result.kpis.current.conversions == 3
    assert result.kpis.previous.revenue == 12.34
    assert get_details(day, day, "trade, show", rows=rows).rows[0].leads == 10
    assert load_sales_data() is original
    assert get_details(day, day).total_rows == 0


@pytest.mark.parametrize("row", [
    "2026-02-30,x,1,1,1,1", "2026-02-14,,1,1,1,1",
    "2026-02-14,x,1,2,1,1", "2026-02-14,x,1,0,1,1",
    "2026-02-14,x,-1,0,0,1", "2026-02-14,x,1,1,1,NaN",
    "2026-02-14,x,1,1,1,1.999", "2026-02-14,x,1,1",
    "2026-02-13,x,1,1,1,1", '2026-02-14,"unterminated',
])
def test_invalid_import_rejects_entire_dataset(row):
    with pytest.raises(ValueError, match="Line 3"):
        parse_sales_csv((HEADER + "2026-02-13,x,1,1,1,1\n" + row).encode())


@pytest.mark.parametrize("data", [b"", b"wrong,columns", HEADER.encode(), b"\xff"])
def test_rejects_empty_or_unknown_format(data):
    with pytest.raises(ValueError):
        parse_sales_csv(data)
