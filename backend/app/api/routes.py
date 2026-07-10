from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import ChannelsResponse, DashboardResponse, DetailsResponse, HealthResponse
from app.services import kpi_engine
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
