import type { CompareResult } from '../types';


/**
 * Exports algorithm comparison results as a print-friendly PDF.
 * Uses the browser's native print API to render as PDF.
 */
export function exportPDF(
  results: CompareResult[],
  refStr: number[],
  frames: number
): void {
  const timestamp = new Date().toLocaleString();
  const refStrDisplay = refStr.join(' ');
  const total = refStr.length;

  const winner = results.reduce((best, r) =>
    r.faults < best.faults ? r : best
  );

  const tableRows = results
    .map(
      (r) => `
    <tr style="border-bottom: 1px solid #ddd; ${r.algorithm === winner.algorithm ? 'background: #e6f9f0;' : ''}">
      <td style="padding: 8px 12px; font-weight: ${r.algorithm === winner.algorithm ? '700' : '400'}">
        ${r.algorithm} ${r.algorithm === winner.algorithm ? '🏆' : ''}
      </td>
      <td style="padding: 8px 12px; text-align: center">${frames}</td>
      <td style="padding: 8px 12px; text-align: center">${total}</td>
      <td style="padding: 8px 12px; text-align: center; color: #16a34a">${r.hits}</td>
      <td style="padding: 8px 12px; text-align: center; color: #dc2626">${r.faults}</td>
      <td style="padding: 8px 12px; text-align: center">${r.hitRate}%</td>
      <td style="padding: 8px 12px; text-align: center">${r.faultRate}%</td>
    </tr>`
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>VM Simulator — Results</title>
      <style>
        body { font-family: system-ui, sans-serif; padding: 32px; color: #111; }
        h1 { font-size: 24px; margin-bottom: 4px; }
        h2 { font-size: 14px; color: #666; margin-top: 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 14px; }
        th { background: #1e293b; color: white; padding: 10px 12px; text-align: left; }
        .meta { margin: 16px 0; font-size: 13px; color: #444; line-height: 1.8; }
        .winner { margin-top: 16px; padding: 12px; background: #e6f9f0; border: 1px solid #16a34a; border-radius: 6px; }
      </style>
    </head>
    <body>
      <h1>Virtual Memory &amp; Page Replacement Simulator</h1>
      <h2>B.Tech Operating Systems — Results Report</h2>
      <div class="meta">
        <strong>Generated:</strong> ${timestamp}<br/>
        <strong>Reference String:</strong> ${refStrDisplay}<br/>
        <strong>Frame Count:</strong> ${frames}<br/>
        <strong>Total Page References:</strong> ${total}
      </div>
      <table>
        <thead>
          <tr>
            <th>Algorithm</th>
            <th>Frames</th>
            <th>Total</th>
            <th>Hits</th>
            <th>Faults</th>
            <th>Hit Rate</th>
            <th>Fault Rate</th>
          </tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
      <div class="winner">
        🏆 <strong>Winner:</strong> ${winner.algorithm} with ${winner.faults} page faults
        (Hit Rate: ${winner.hitRate}%)
      </div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  }
}
