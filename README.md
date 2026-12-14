# Business Performance Dashboard

### English walkthrough

[Open the sample](https://business-dashboard-web.onrender.com/) · Synthetic sales data · Sample period ends April 30, 2026.

1. Compare 30 days with the prior period.
2. Switch to 7 days.
3. Select a channel to inspect individual rows.

Use fictional data only. On a cold start, wait for the service to wake up and retry once. No sign-up required. The date filters use the last fixture date, independent of the device clock. The public build uses https://business-dashboard-api-zwix.onrender.com.

**See whether lead flow and revenue are improving — and where to focus next.**

A portfolio demo by [Sekimosoft](https://sekimosoft.com) from the BizDXAI platform.

**Status** · v2 · Synthetic data only, no API keys

Open **CSV workspace** in English, download the example, import it and save the dataset.
Reload the page, open the saved dataset and filter the detail rows by channel or ISO date.
Export the matching rows or remove the dataset using Delete. KPI cards cover the full file.
Use fictional records only. The demo API processes uploaded CSV files for calculations.
IndexedDB stores saved files in the current browser profile. They do not sync between devices.
**Repository:** https://github.com/Sekimosoft/business-dashboard  
**Languages:** EN / JP toggle (default EN)

Copyright © Sekimosoft. No license is granted for reuse.

---

## 1. What it helps decide

For a fictional Demo SaaS sales team, this dashboard answers:

- Are we generating enough **leads** this period?
- Is **conversion rate** improving vs the prior period?
- Which **channels** deserve more or less focus?
- Where should sales leadership **drill down** first?

---

## 2. Business problem

Operators receive rows of sales data but lack a single view that compares periods, surfaces trends, and highlights channel shifts.

Spreadsheets hide change. This demo shows **KPI modeling + period comparison + drill-down** in one decision-ready screen — not a universal BI platform.

---

## 3. Live demo

**URL:** https://business-dashboard-web.onrender.com/

**Run locally:**

```bash
cp .env.example .env
cd backend && pip install -r requirements.txt && uvicorn app.main:app --port 8000
cd frontend && npm install && npm run dev
```

Open http://localhost:3000

---

## 4. Screenshots

_(Add after Live Demo deploy)_

---

## 5. Dashboard workflow

```text
Synthetic CSV → Normalize → Calculate KPIs → Compare prior period
  → Trend + channel breakdown → Drill-down table → Decision insight
```

---

## 6. KPI definitions

| KPI | Definition |
|---|---|
| **Leads** | Sum of daily lead counts in range |
| **Qualified rate** | Qualified ÷ Leads |
| **Conversion rate** | Won ÷ Leads |
| **Revenue** | Sum of won revenue in range |

Period comparison uses the **previous equal-length window** immediately before the selected range.

---

## 7. Architecture

```text
frontend/     Next.js dashboard (EN/JP)
backend/
  app/data/   synthetic_sales.csv (fictional)
  app/services/  data_loader + kpi_engine
  app/api/    REST endpoints
```

No database. No AI. No auth.

---

## 8. Design decisions

| Decision | Why |
|---|---|
| **These four KPIs** | Match common SMB sales reviews — volume, quality, conversion, revenue |
| **Period comparison** | Executives need direction, not isolated numbers |
| **Synthetic CSV only** | Customer-safe public demo; no PII |
| **No AI in V1** | Prove deterministic analytics before adding interpretation |
| **Limited density** | One trend chart + breakdown — avoid chart clutter |

---

## 9. Data and privacy

- Fictional demo data only (built-in sample or imported UTF-8 CSV)
- No real customer names, emails, or revenue
- No arbitrary formula execution
- No external paid data sources

---

## 10. How to run

See `.env.example`:

| Variable | Default |
|---|---|
| `CORS_ORIGINS` | `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` |

---

## 11. Testing

```bash
cd backend && pytest -v
cd frontend && npm test && npm run lint && npm run build
```

---

## Deploy (Render)

1. **New → Blueprint** → connect repository
2. Confirm **actual issued URLs** in dashboard
3. Set `CORS_ORIGINS` and `NEXT_PUBLIC_API_URL`
4. Redeploy frontend after setting API URL (build-time)

Smoke: KPI cards load, period filter works, channel drill-down updates table.
