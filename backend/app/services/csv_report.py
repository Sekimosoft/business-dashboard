"""Build a spreadsheet-friendly report from the filtered dashboard details."""

import csv
from io import StringIO

from app.models.schemas import DetailsResponse


def export_details(details: DetailsResponse, search: str = "") -> bytes:
    output = StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(["Date", "Channel", "Leads", "Qualified", "Won", "Revenue", "Conversion rate"])
    query = search.strip().casefold()
    for row in details.rows:
        if query not in row.channel.casefold() and query not in row.date.isoformat():
            continue
        channel = row.channel
        if channel.lstrip().startswith(("=", "+", "-", "@")):
            channel = "'" + channel
        writer.writerow([
            row.date.isoformat(), channel, row.leads, row.qualified, row.won,
            f"{row.revenue:.2f}", f"{row.conversion_rate:.2%}",
        ])
    return output.getvalue().encode("utf-8-sig")
