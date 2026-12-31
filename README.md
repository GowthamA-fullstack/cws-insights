# CWS Insights — Communications Analytics Dashboard

Built for the **Centre for Wildlife Studies (CWS)**, Bengaluru · **ATRIA SIP 2026 • ProjeX**.

> **Tagline:** *Turning Scattered Communication Data into Actionable Insights*

CWS Insights replaces the manual monthly spreadsheet across **8 disconnected communication silos** (GA4, Google Search Console, Instagram, LinkedIn, YouTube, Flodesk, Razorpay, Campaigns) with a **zero recurring cost**, **privacy-first**, **non-programmer friendly** web dashboard.

For non-technical daily staff operations, see **[HANDOVER.md](./HANDOVER.md)**.

---

## Key Features & Constraints Enforced

- **PII Protection (DPDP Act awareness):** Every uploaded Razorpay or Flodesk CSV passes through `src/utils/piiScrubber.ts` in browser memory *before* preview or storage. Columns matching name, email, phone, address, PAN, UPI, and value-level email/phone patterns are permanently dropped, displaying a `"PII removed: N columns"` report.
- **Source Transparency:** Every KPI card and chart displays `"Live API Feed"` (green) or `"Manual data updated on DD/MM/YYYY"` (amber/red when stale past configurable threshold, default 35 days).
- **Schema Drift Detection:** `src/utils/csvValidator.ts` flags renamed CSV headers in plain English (e.g., `'gross_amount'` → `'Amount (INR)'`) with a one-click column mapper.
- **Written Metric Definitions:** Every KPI tile includes an info tooltip and links to a searchable glossary with formulas, sources, refresh types, and owners.
- **Annual Report Prototype (TS2596):** Includes all 6 verified FY2024–25 measures from *CWS Annual Report 2025 – Rewild India* (printed pages 2–3, 64, 66, 68) plus an editable Source Register persisted locally.
- **Honest Empty States:** When Switched to Uploaded Data mode with no records for a platform, guidance is shown instead of fake zeros.
- **Zero Credentials:** No API keys, secrets, or tokens anywhere in code. See `.env.example` for optional published Google Sheets CSV staging URLs.

---

## Tech Stack

- React 18 + Vite 6 + TypeScript (strict)
- Tailwind CSS (forest green, warm earth, soft cream, amber; light/dark mode)
- Recharts (accessible, colour-blind-safe palette)
- React Router v6
- PapaParse (client-side CSV parsing)
- IndexedDB with `localStorage` fallback (no backend required)
- Vitest (unit tests)

---

## Local Setup & Run

```bash
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

### Run Tests & Production Build

```bash
npm test
npm run build
npm run preview
```

---

## Static Deployment (₹0 Hosting)

Build produces a static `dist/` folder deployable with zero server config to:
- **Vercel / Netlify:** Connect repository, build command `npm run build`, output directory `dist`. Add SPA rewrite (`/* -> /index.html`).
- **GitHub Pages:** Serve the built `dist/` folder via GitHub Actions.

---

## Optional: Google Sheets Staging URL

If CWS maintains a staging tab in Google Sheets:
1. Ensure **zero donor PII** exists in that sheet.
2. Open **File → Share → Publish to web → CSV**.
3. Paste the published CSV link in **Data Upload Center → Optional: Google Sheets CSV URL** (or set `VITE_SHEETS_*_CSV_URL` in `.env` following `.env.example`).

---

## How to Add a New Platform or Metric

1. **Platform:** Add an entry to `PLATFORMS` in `src/data/platforms.ts` with `id`, `name`, `expectedColumns`, `requiredColumns`, `columnAliases`, and `numericColumns`.
2. **Metric Definition:** Add its written definition, formula, source, refresh type, and owner to `METRIC_DEFINITIONS` in `src/data/metrics.ts`.
3. **Demo Seed (optional):** Add deterministic seed generation in `src/utils/demoData.ts`.

---

## Troubleshooting

- **Columns won't map on CSV upload:** Use the 1-click suggestion dropdown in Data Upload Center, or add the new header name to `columnAliases` in `src/data/platforms.ts`.
- **Browser data reset:** Restore your latest monthly snapshot via **Settings → Restore JSON Backup**.
- **Google Sheets fetch blocked by CORS:** Download the tab as `.csv` and drag it directly into the dropzone.

---

## Team (ATRIA SIP 2026)

Gowtham A · Vikas M · Poorvi R · Vaishnavi D Urs · Srushti S Y · Sneha T
