from datetime import date, timedelta


def parse_date(value: str, field_name: str) -> date:
    try:
        return date.fromisoformat(value)
    except ValueError as exc:
        raise ValueError(f"Invalid {field_name}. Use YYYY-MM-DD format.") from exc


def validate_date_range(start_date_raw: str, end_date_raw: str) -> tuple[date, date]:
    start_date = parse_date(start_date_raw, "startDate")
    end_date = parse_date(end_date_raw, "endDate")

    if start_date > end_date:
        raise ValueError("startDate must be earlier than or equal to endDate.")

    return start_date, end_date


def previous_period_for(start_date: date, end_date: date) -> tuple[date, date]:
    day_count = (end_date - start_date).days + 1
    previous_end = start_date - timedelta(days=1)
    previous_start = previous_end - timedelta(days=day_count - 1)
    return previous_start, previous_end


def validate_optional_channel(channel: str | None, allowed_channels: list[str]) -> None:
    if channel is None:
        return
    if channel not in allowed_channels:
        raise ValueError("Invalid channel. Use one of: organic, paid, partner, referral.")
