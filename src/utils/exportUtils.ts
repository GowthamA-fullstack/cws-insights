import { MetricRecord, SourceRegisterEntry } from '../types';
import { downloadTextFile } from './templates';

export function exportRecordsToCsv(records: MetricRecord[], filename = 'cws-insights-export.csv'): void {
  const header = 'date,platform,metric,value,campaign,source_type,updated_at';
  const rows = records.map((r) =>
    [
      r.date,
      r.platform,
      r.metric,
      r.value,
      `"${(r.campaign ?? '').replace(/"/g, '""')}"`,
      r.source_type,
      r.updated_at,
    ].join(',')
  );
  downloadTextFile(filename, [header, ...rows].join('\n'));
}

export function exportSourceRegisterToCsv(entries: SourceRegisterEntry[]): void {
  const header =
    'Measure,Period,Source Reference,Value,Refresh Route,Owner,Date Entered,Evidence Confirms,Evidence Does Not Confirm,Duplicate/Counting Notes';
  const rows = entries.map((e) =>
    [
      e.measure,
      e.period,
      e.sourceReference,
      e.value,
      e.refreshRoute,
      e.owner,
      e.dateEntered,
      e.evidenceConfirms,
      e.evidenceDoesNotConfirm,
      e.duplicateNotes,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',')
  );
  downloadTextFile('cws-ts2596-source-register.csv', [header, ...rows].join('\n'));
}

/**
 * Exports an SVG chart inside a container element as a PNG file (zero external dependencies).
 */
export function exportContainerChartToPng(containerEl: HTMLElement | null, filename = 'cws-chart.png'): boolean {
  if (!containerEl) return false;
  const svg = containerEl.querySelector('svg');
  if (!svg) return false;

  const serializer = new XMLSerializer();
  const rect = svg.getBoundingClientRect();
  const width = Math.max(rect.width, 600);
  const height = Math.max(rect.height, 320);

  const cloned = svg.cloneNode(true) as SVGSVGElement;
  cloned.setAttribute('width', String(width));
  cloned.setAttribute('height', String(height));
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const svgString = serializer.serializeToString(cloned);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const a = document.createElement('a');
      a.download = filename;
      a.href = canvas.toDataURL('image/png');
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
  return true;
}
