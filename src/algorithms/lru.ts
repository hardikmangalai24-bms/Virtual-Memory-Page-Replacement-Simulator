import type { SimResult, SimStep } from '../types';


/**
 * LRU (Least Recently Used) Page Replacement Algorithm
 *
 * Evicts the page that has not been used for the longest time.
 * Tracks a "last used" timestamp for each page in memory.
 *
 * Time Complexity: O(n * f) where n = reference string length, f = frame count
 * Space Complexity: O(f)
 */
export function runLRU(refStr: number[], frames: number): SimResult {
  // Current pages in memory frames (null = empty slot)
  const mem: (number | null)[] = new Array(frames).fill(null);
  // Parallel array: last-used step index for each slot in mem
  const usage: number[] = new Array(frames).fill(-1);

  let hits = 0;
  let faults = 0;
  const log: SimStep[] = [];

  for (let i = 0; i < refStr.length; i++) {
    const page = refStr[i];

    // Check if page is already in memory
    const pageIdx = mem.indexOf(page);

    if (pageIdx !== -1) {
      // ── HIT: page found in memory, update its last-used timestamp ──
      hits++;
      usage[pageIdx] = i; // mark as most recently used

      log.push({
        stepIndex: i,
        page,
        type: 'hit',
        memorySnapshot: [...mem],
        replaced: null,
        usageSnapshot: [...usage],
      });
    } else {
      // ── FAULT: page not in memory, must load it ──
      faults++;
      let replaced: number | null = null;

      // Find the first empty frame slot
      const emptyIdx = mem.indexOf(null);

      if (emptyIdx !== -1) {
        // Free slot available — place page there
        mem[emptyIdx] = page;
        usage[emptyIdx] = i;
      } else {
        // All frames full — find the LRU page (minimum usage timestamp)
        let lruIdx = 0;
        for (let j = 1; j < frames; j++) {
          if (usage[j] < usage[lruIdx]) {
            lruIdx = j;
          }
        }
        // Evict LRU page and place new page in its slot
        replaced = mem[lruIdx];
        mem[lruIdx] = page;
        usage[lruIdx] = i;
      }

      log.push({
        stepIndex: i,
        page,
        type: 'fault',
        memorySnapshot: [...mem],
        replaced,
        usageSnapshot: [...usage],
      });
    }
  }

  return { hits, faults, total: refStr.length, log };
}
