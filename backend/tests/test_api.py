import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_dashboard_endpoint_returns_expected_shape(client):
    response = await client.get(
        "/api/v1/dashboard",
        params={"startDate": "2026-02-01", "endDate": "2026-02-10"},
    )
    assert response.status_code == 200

    payload = response.json()
    assert payload["startDate"] == "2026-02-01"
    assert payload["endDate"] == "2026-02-10"
    assert payload["kpis"]["current"]["leads"] > 0
    assert payload["kpis"]["current"]["conversionRate"] >= 0
    assert len(payload["trend"]) == 10
    assert payload["channelBreakdown"]


@pytest.mark.asyncio
async def test_dashboard_endpoint_channel_filter(client):
    response = await client.get(
        "/api/v1/dashboard",
        params={"startDate": "2026-02-01", "endDate": "2026-02-05", "channel": "organic"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["channel"] == "organic"
    assert len(payload["channelBreakdown"]) == 1
    assert payload["channelBreakdown"][0]["channel"] == "organic"


@pytest.mark.asyncio
async def test_dashboard_endpoint_invalid_date_error(client):
    response = await client.get(
        "/api/v1/dashboard",
        params={"startDate": "2026-99-01", "endDate": "2026-02-05"},
    )
    assert response.status_code == 400
    assert response.json()["detail"]["error"] == "Invalid startDate. Use YYYY-MM-DD format."
