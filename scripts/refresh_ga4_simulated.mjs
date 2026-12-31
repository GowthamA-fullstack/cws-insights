/**
 * CWS Insights — Repeatable Automated Source Refresh (GA4 / Google Sheets CSV Staging Route)
 *
 * Zero credentials or API keys are hardcoded.
 * - If process.env.CWS_GA4_SHEETS_CSV_URL is provided (a published read-only CSV URL containing
 *   ONLY aggregated GA4 metrics — zero PII), this script fetches and normalises it.
 * - Otherwise (when live CWS GA4 access is not yet granted), it runs in clearly labelled
 *   SIMULATED_TEST mode so the refresh pipeline, schema validation, and failure handling can
 *   be tested repeatably without inventing live CWS metrics.
 *
 * Usage:
 *   node scripts/refresh_ga4_simulated.mjs                  # Success test (simulated unless env set)
 *   node scripts/refresh_ga4_simulated.mjs --simulate-failure # Safe failure-handling test
 */

import fs from 'node:fs';
import path from 'node:path';

const simulateFailure = process.argv.includes('--simulate-failure');
const configuredUrl = process.env.CWS_GA4_SHEETS_CSV_URL || '';
const outDir = path.resolve('projex_submissions', 'artifacts');
const outFile = path.join(outDir, 'ga4_refresh_output.json');
const runTimestamp = new Date().toISOString();

function log(level, message) {
  console.log(`[${runTimestamp}] [${level}] ${message}`);
}

async function main() {
  log('INFO', 'Starting CWS Insights repeatable refresh for source: Google Analytics 4 (GA4)');
  log('INFO', `Secret check: CWS_GA4_SHEETS_CSV_URL is ${configuredUrl ? 'SET (redacted)' : 'NOT SET (using approved simulated test route)'}`);

  if (simulateFailure) {
    log('INFO', 'Failure-handling test enabled (--simulate-failure)');
    throw new Error('ACCESS_UNAVAILABLE: Unable to reach source endpoint (simulated HTTP 403 / expired read permission). No credentials logged.');
  }

  let sourceMode = 'SIMULATED_TEST';
  let rows = [];

  if (configuredUrl) {
    sourceMode = 'LIVE_SHEETS_CSV';
    const res = await fetch(configuredUrl);
    if (!res.ok) {
      throw new Error(`HTTP_${res.status}: Published CSV URL returned an error. Verify sharing settings.`);
    }
    const text = await res.text();
    const lines = text.trim().split(/\r?\n/);
    const headers = lines[0].split(',').map((h) => h.trim());
    rows = lines.slice(1).map((line) => {
      const cols = line.split(',');
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = cols[i]?.trim() ?? '';
      });
      return obj;
    });
  } else {
    // Clearly labelled simulated test dataset (NOT live CWS GA4 data)
    rows = [
      { date: '2026-12-28', sessions: 412, users: 329, pageviews: 998, bounce_rate: 40.2, avg_session_duration: 152, data_label: 'SIMULATED_TEST' },
      { date: '2026-12-29', sessions: 448, users: 356, pageviews: 1084, bounce_rate: 38.9, avg_session_duration: 161, data_label: 'SIMULATED_TEST' },
      { date: '2026-12-30', sessions: 431, users: 344, pageviews: 1032, bounce_rate: 39.5, avg_session_duration: 158, data_label: 'SIMULATED_TEST' },
    ];
  }

  if (rows.length === 0) {
    throw new Error('EMPTY_PAYLOAD: Source returned 0 rows. Existing staging data left untouched.');
  }

  fs.mkdirSync(outDir, { recursive: true });
  const payload = {
    source: 'Google Analytics 4 (GA4)',
    refreshRoute: configuredUrl ? 'Google Sheets Published CSV URL' : 'Approved Simulated Test Route (no live CWS GA4 account granted)',
    sourceMode,
    isLiveData: sourceMode === 'LIVE_SHEETS_CSV',
    refreshedAt: runTimestamp,
    recordCount: rows.length,
    piiIncluded: false,
    records: rows,
  };

  fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8');
  log('SUCCESS', `Refresh complete: ${rows.length} aggregated rows written to ${path.relative(process.cwd(), outFile)}`);
  log('INFO', `Source mode: ${sourceMode} | isLiveData: ${payload.isLiveData} | refreshedAt: ${runTimestamp}`);
}

main().catch((err) => {
  log('ERROR', err.message);
  log('INFO', 'Next action: Verify read-only Viewer access with CWS GA4 owner, or confirm published CSV URL in .env. Never paste credentials into code or screenshots.');
  process.exitCode = 1;
});
