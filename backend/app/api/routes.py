from fastapi import APIRouter, Body, HTTPException, Query

from app.models.schemas import ChannelsResponse, DashboardResponse, DetailsResponse, HealthResponse
from app.services import kpi_engine
from app.services.csv_import import parse_sales_csv
from app.validation.rules import validate_date_range, validate_optional_channel

router = APIRouter(prefix="/api/v1")


def _raise_bad_request(message: str) -> None:
    raise HTTPException(status_code=400, detail={"error": message})


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok")


@router.get("/dashboard", response_model=DashboardResponse)
async def dashboard(
    start_date: str = Query(..., alias="startDate"),
    end_date: str = Query(..., alias="endDate"),
    channel: str | None = Query(default=None),
) -> DashboardResponse:
    channels = kpi_engine.list_channels()

    try:
        start, end = validate_date_range(start_date, end_date)
        validate_optional_channel(channel, channels)
    except ValueError as exc:
        _raise_bad_request(str(exc))

    return kpi_engine.get_dashboard(start, end, channel)


@router.get("/details", response_model=DetailsResponse)
async def details(
    start_date: str = Query(..., alias="startDate"),
    end_date: str = Query(..., alias="endDate"),
    channel: str | None = Query(default=None),
) -> DetailsResponse:
    channels = kpi_engine.list_channels()

    try:
        start, end = validate_date_range(start_date, end_date)
        validate_optional_channel(channel, channels)
    except ValueError as exc:
        _raise_bad_request(str(exc))

    return kpi_engine.get_details(start, end, channel)


@router.get("/channels", response_model=ChannelsResponse)
async def channels() -> ChannelsResponse:
    return ChannelsResponse(channels=kpi_engine.list_channels())


@router.post("/imports/preview", response_model=DashboardResponse)
def preview_sales(content: bytes = Body(..., media_type="text/csv")) -> DashboardResponse:
    """Preview the complete CSV in isolation without replacing the public sample."""
    try:
        rows = parse_sales_csv(content)
        start = min(row.date for row in rows)
        end = max(row.date for row in rows)
        return kpi_engine.get_dashboard(start, end, rows=rows)
    except UnicodeDecodeError:
        _raise_bad_request("Use UTF-8 CSV.")
    except OverflowError:
        _raise_bad_request("The previous comparison period is outside the date range.")
    except ValueError as exc:
        _raise_bad_request(str(exc))
