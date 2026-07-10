import csv
from dataclasses import dataclass
from datetime import date
from functools import lru_cache
from pathlib import Path


@dataclass(frozen=True)
class SalesRow:
    date: date
    channel: str
    leads: int
    qualified: int
    won: int
    revenue: float


def _data_path() -> Path:
    return Path(__file__).resolve().parent.parent / "data" / "synthetic_sales.csv"


@lru_cache(maxsize=1)
def load_sales_data() -> tuple[SalesRow, ...]:
    rows: list[SalesRow] = []
    with _data_path().open("r", encoding="utf-8", newline="") as csv_file:
        reader = csv.DictReader(csv_file)
        for raw_row in reader:
            rows.append(
                SalesRow(
                    date=date.fromisoformat(raw_row["date"]),
                    channel=raw_row["channel"],
                    leads=int(raw_row["leads"]),
                    qualified=int(raw_row["qualified"]),
                    won=int(raw_row["won"]),
                    revenue=float(raw_row["revenue"]),
                )
            )
    return tuple(rows)
