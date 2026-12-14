import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.mark.asyncio
async def test_imported_details_and_filtered_report():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        data = b"date,channel,leads,qualified,won,revenue\n2026-06-01,email,10,5,2,150\n2026-06-02,partner,5,2,1,15"
        headers = {"Content-Type": "text/csv"}
        details = await client.post("/api/v1/imports/details", content=data, headers=headers)
        assert details.json()["totalRows"] == 2
        report = await client.post("/api/v1/imports/report?search=EMAIL", content=data, headers=headers)
        assert report.status_code == 200
        assert "150.00" in report.text and "partner" not in report.text
        for path in ["details", "report"]:
            invalid = await client.post("/api/v1/imports/" + path, content=b"bad", headers=headers)
            assert invalid.status_code == 400
