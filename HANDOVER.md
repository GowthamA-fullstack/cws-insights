# CWS Insights — Handover Guide (For Non-Programmers)

Welcome! This guide explains how to keep **CWS Insights** running every month with **zero coding**, **zero terminal commands**, and **₹0 monthly software cost**.

---

## Your Monthly Routine (~10 Minutes)

Do this on the **first Monday or 2nd of each month**:

### Step 1 — Download Standard CSV Exports
Log in to the 4 platforms that require manual CSV uploads and export the month's data as a `.csv` file:
- **Instagram Insights** (1st Monday)
- **LinkedIn Analytics** (1st Monday)
- **Flodesk** (2nd of month)
- **Razorpay Dashboard** (weekly or monthly)

*(Tip: GA4, Google Search Console, and YouTube connect automatically in the Looker Studio setup without needing monthly CSVs.)*

### Step 2 — Drop Each File into CWS Insights
1. Open **CWS Insights** in your browser.
2. Click **Data Upload Center** in the left sidebar.
3. Click the matching platform tile (for example, **Razorpay**).
4. Drag the `.csv` file straight into the dashed box (or click it to pick the file).

### Step 3 — Check the Privacy Shield Banner
For **Razorpay** and **Flodesk**, you will automatically see a banner saying:
> **PII removed: N columns**

This confirms donor names, email addresses, phone numbers, and billing addresses were **automatically deleted** before anything was saved or shown on charts.

### Step 4 — Fix Any Renamed Columns (1 Click)
Sometimes platforms rename a column (for example changing `gross_amount` to `Amount (INR)`). If that happens, CWS Insights shows a plain-English message with a **one-click mapping button**. Click it, review the safe preview table, and click **Import Safe Rows**.

### Step 5 — Check Freshness Badges & Save Your Monthly Report
1. Open **Dashboard Overview** and confirm the amber source badges show today's date.
2. Open **Alerts & Insights** to check for donation drops, email open-rate declines, or stale data.
3. Open **Monthly Report** and click **Print / Save PDF** to share with trustees or leadership.
4. *(Recommended)* Open **Settings → Download JSON Backup** and save the file into your CWS Google Drive folder as a monthly safety copy.

---

## Rules to Always Remember

- **Never share raw Razorpay or Flodesk donor lists** in public links or email attachments. Only upload them through the dashboard scrubber or store aggregated numbers in Google Sheets.
- **Keep live vs. manual honest:** Green badges mean Live API Feed; amber/red badges mean Manual CSV (and red warns you when it's older than 35 days).
- **Use the Annual Report (TS2596) Source Register** whenever updating yearly figures like Wild Science blogs, webinars, media features, or talks & panels — always record the source page/URL and date entered.

---

## Quick Troubleshooting

| Problem | Simple Fix |
|---|---|
| A badge turned **red ("Stale")** | Upload the newest CSV for that platform in **Data Upload Center**. |
| A column name isn't recognized | Select the matching column from the dropdown next to the starred required field. |
| Someone accidentally cleared the browser history | Go to **Settings → Restore JSON Backup** and pick last month's backup file from Google Drive. |
| You want to see how the dashboard looks with sample numbers | Use the **Demo data / Uploaded data** toggle at the top of the Dashboard filter bar. |
| You want a blank template for a platform | Click **Download CSV Template** inside **Data Upload Center**. |
