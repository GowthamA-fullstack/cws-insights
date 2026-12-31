import { PlatformId } from '../types';
import { PLATFORM_MAP } from '../data/platforms';

export function buildCsvTemplateContent(platformId: PlatformId): string {
  const p = PLATFORM_MAP[platformId];
  const header = p.expectedColumns.join(',');

  const sampleRows: Record<PlatformId, string[]> = {
    ga4: [
      '2026-12-01,420,335,980,41.2,148,Wild Seve Relief Drive',
      '2026-12-02,465,372,1105,38.7,162,Wild Shaale School Fund',
    ],
    search_console: [
      '2026-12-01,3200,158,4.9,9.2,Wild Seve Relief Drive',
      '2026-12-02,3450,179,5.2,8.8,Wild Shaale School Fund',
    ],
    youtube: [
      '2026-12-01,640,34.5,14,4100,22,Wild Surakshe Coexistence',
      '2026-12-02,715,41.2,18,4520,26,Monsoon Field Research',
    ],
    instagram: [
      '2026-12-01,43500,2850,4.8,64,Tuesday,Wild Seve Relief Drive',
      '2026-12-02,43525,3420,5.6,82,Wednesday,Wild Shaale School Fund',
    ],
    linkedin: [
      '2026-12-01,19200,1480,3.9,41,Tuesday,Monsoon Field Research',
      '2026-12-02,19218,1620,4.4,52,Wednesday,Wild Surakshe Coexistence',
    ],
    flodesk: [
      '2026-12-01,12150,36.8,4.2,12,510,Wild Shaale School Fund',
      '2026-12-15,12220,38.1,4.5,9,550,Wild Seve Relief Drive',
    ],
    razorpay: [
      '2026-12-01,18500,9,8,87.5,95.2,Wild Seve Relief Drive',
      '2026-12-02,22400,11,10,88.1,96.0,Wild Shaale School Fund',
    ],
    campaigns: [
      '2026-12-01,Wild Seve Relief Drive,Wild Seve,45000,1620,48,92000,5500',
      '2026-12-02,Wild Shaale School Fund,Wild Shaale,32000,1140,34,64500,3800',
    ],
  };

  return [header, ...sampleRows[platformId]].join('\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/csv;charset=utf-8;'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates a sample Razorpay CSV WITH fake PII columns & a drifted column header ("Amount (INR)")
 * so testers can verify PII scrubbing & schema-drift mapping in one click.
 */
export function downloadSampleDirtyRazorpayCsv(): void {
  const content = [
    'date,Amount (INR),donation_count,donor_count,recurring_retention,payment_success_rate,donor_name,email,phone,billing_address,campaign',
    '2026-12-20,24500,12,11,88.2,96.4,Sample Donor One,sample1@example.invalid,+919800000001,"Bengaluru KA",Wild Seve Relief Drive',
    '2026-12-21,19200,9,9,87.9,95.1,Sample Donor Two,sample2@example.invalid,+919800000002,"Mysuru KA",Wild Shaale School Fund',
    '2026-12-22,28900,14,12,89.0,97.2,Sample Donor Three,sample3@example.invalid,+919800000003,"Bengaluru KA",Wild Surakshe Coexistence',
  ].join('\n');
  downloadTextFile('sample-razorpay-with-pii-and-drift.csv', content);
}
