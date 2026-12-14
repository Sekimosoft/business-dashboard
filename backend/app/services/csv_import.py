"""Validate a complete sales dataset before making it available to the KPI engine."""

import csv
import re
from datetime import date
from io import StringIO

from app.services.data_loader import SalesRow

HEADER = ["date", "channel", "leads", "qualified", "won", "revenue"]


def parse_sales_csv(content: bytes) -> tuple[SalesRow, ...]:
    stream = StringIO(content.decode("utf-8-sig"), newline="")
    reader = csv.reader(stream, strict=True)
    rows: list[SalesRow] = []
    seen: set[tuple[date, str]] = set()
    try:
        if next(reader, None) != HEADER:
            raise ValueError("Expected header " + ",".join(HEADER))
        for fields in reader:
            if not fields:
                continue
            location = f"Line {reader.line_num}"
            if len(fields) != len(HEADER):
                raise ValueError(f"{location}: expected six columns")
            raw_date, channel, *counts, revenue = (value.strip() for value in fields)
            try:
                day = date.fromisoformat(raw_date)
                if day.isoformat() != raw_date:
                    raise ValueError
            except ValueError as exc:
                raise ValueError(f"{location}: expected a valid YYYY-MM-DD date") from exc
            if not channel or not channel.isprintable():
                raise ValueError(f"{location}: missing or invalid channel")
            if (day, channel) in seen:
                raise ValueError(f"{location}: duplicate date and channel")
            if not all(re.fullmatch(r"[0-9]{1,12}", value) for value in counts):
                raise ValueError(f"{location}: expected nonnegative integer counts")
            leads, qualified, won = map(int, counts)
            if not won <= qualified <= leads:
                raise ValueError(f"{location}: expected won <= qualified <= leads")
            if not re.fullmatch(r"[0-9]{1,12}(?:[.][0-9]{1,2})?", revenue):
                raise ValueError(f"{location}: invalid revenue amount")
            rows.append(SalesRow(day, channel, leads, qualified, won, float(revenue)))
            seen.add((day, channel))
    except csv.Error as exc:
        raise ValueError(f"Line {reader.line_num}: malformed CSV") from exc
    if not rows:
        raise ValueError("Expected at least one sales row")
    return tuple(rows)
