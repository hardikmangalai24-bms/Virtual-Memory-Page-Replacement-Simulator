import type { CompareResult } from '../types';


/** Returns hit rate as a percentage rounded to 1 decimal place */
export function hitRate(hits: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((hits / total) * 1000) / 10;
}

/** Returns fault rate as a percentage rounded to 1 decimal place */
export function faultRate(faults: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((faults / total) * 1000) / 10;
}

/**
 * Returns the best-performing algorithm (fewest faults).
 * Tiebreak order: Optimal > LRU > FIFO
 */
export function getWinner(results: CompareResult[]): CompareResult {
  const tiebreakOrder = ['Optimal', 'LRU', 'FIFO'];
  return results.reduce((best, current) => {
    if (current.faults < best.faults) return current;
    if (current.faults === best.faults) {
      // Lower tiebreak index = preferred
      const bestRank = tiebreakOrder.indexOf(best.algorithm);
      const currRank = tiebreakOrder.indexOf(current.algorithm);
      return currRank < bestRank ? current : best;
    }
    return best;
  });
}
