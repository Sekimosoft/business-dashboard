import csv
from datetime import date
from io import StringIO

from app.services.csv_import import parse_sales_csv
from app.services.csv_report import export_details
from app.services.kpi_engine import get_details


def test_report_search_and_export():
    rows = parse_sales_csv(
        b'date,channel,leads,qualified,won,revenue\n'
        b'2026-12-13,"Trade, Show",8,5,2,50\n'
        b'2026-12-14,=sample,0,0,0,0\n'
    )
    details = get_details(date(2026, 12, 13), date(2026, 12, 14), rows=rows)

    def report(query):
        text = export_details(details, query).decode("utf-8-sig")
        return list(csv.DictReader(StringIO(text)))

    assert len(report("")) == 2
    assert report("trade")[0]["Channel"] == "Trade, Show"
    assert report("TRADE")[0]["Conversion rate"] == "25.00%"
    assert report("2026-12-13")[0]["Revenue"] == "50.00"
    assert report("12-14")[0]["Channel"] == "'=sample"
    assert report("sample")[0]["Conversion rate"] == "0.00%"
    assert report("other") == []
