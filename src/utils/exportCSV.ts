import type { CompareResult } from '../types';


/**
 * Exports algorithm comparison results as a CSV file.
 * Triggers a browser download automatically.
 */
export function exportCSV(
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

  const rows = [
    ['Algorithm Comparison Results'],
    [`Generated: ${timestamp}`],
    [],
    [`Reference String: ${refStrDisplay}`],
    [`Frames: ${frames}`],
    [`Total Pages: ${total}`],
    [],
    ['Algorithm', 'Frames', 'Total Pages', 'Hits', 'Faults', 'Hit Rate', 'Fault Rate'],
    ...results.map((r) => [
      r.algorithm,
      frames,
      total,
      r.hits,
      r.faults,
      `${r.hitRate}%`,
      `${r.faultRate}%`,
    ]),
    [],
    [`Winner: ${winner.algorithm} (${winner.faults} faults)`],
  ];

  const csvContent = rows
    .map((row) => (Array.isArray(row) ? row.join(',') : row))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'vm_simulation_results.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
