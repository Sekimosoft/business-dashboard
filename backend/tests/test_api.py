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


@pytest.mark.asyncio
async def test_csv_preview_keeps_sample_isolated(client):
    before = (await client.get("/api/v1/channels")).json()
    response = await client.post(
        "/api/v1/imports/preview",
        headers={"Content-Type": "text/csv"},
        content=b"date,channel,leads,qualified,won,revenue\n"
                b"2026-12-14,custom,7,4,2,20.50\n2026-12-13,custom,5,3,1,12.25",
    )
    assert response.status_code == 200
    data = response.json()
    assert data["startDate"] == "2026-12-13"
    assert data["endDate"] == "2026-12-14"
    assert data["kpis"]["current"]["revenue"] == 32.75
    assert data["kpis"]["current"]["conversions"] == 3
    assert (await client.get("/api/v1/channels")).json() == before


@pytest.mark.asyncio
@pytest.mark.parametrize("data", [b"\xff", b"wrong,columns", b"date,channel,leads,qualified,won,revenue\n0001-01-01,x,1,1,1,0"])
async def test_csv_preview_rejects_invalid_input(client, data):
    response = await client.post(
        "/api/v1/imports/preview", headers={"Content-Type": "text/csv"}, content=data,
    )
    assert response.status_code == 400
    assert response.json()["detail"]["error"]
