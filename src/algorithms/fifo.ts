import type { SimResult, SimStep } from '../types';


/**
 * FIFO (First-In, First-Out) Page Replacement Algorithm
 *
 * Evicts the page that was loaded into memory earliest.
 * Uses a queue to track insertion order.
 *
 * Time Complexity: O(n * f) where n = reference string length, f = frame count
 * Space Complexity: O(f)
 */
export function runFIFO(refStr: number[], frames: number): SimResult {
  // Current pages in memory frames
  const mem: (number | null)[] = new Array(frames).fill(null);
  // Queue tracking insertion order (oldest first)
  const queue: number[] = [];

  let hits = 0;
  let faults = 0;
  const log: SimStep[] = [];

  for (let i = 0; i < refStr.length; i++) {
    const page = refStr[i];

    // Check if page is already in memory (HIT)
    const pageInMem = mem.includes(page);

    if (pageInMem) {
      // ── HIT: page already loaded, no replacement needed ──
      hits++;
      log.push({
        stepIndex: i,
        page,
        type: 'hit',
        memorySnapshot: [...mem],
        replaced: null,
        queueSnapshot: [...queue],
      });
    } else {
      // ── FAULT: page not in memory, must load it ──
      faults++;
      let replaced: number | null = null;

      // Find the first empty frame
      const emptyIdx = mem.indexOf(null);

      if (emptyIdx !== -1) {
        // There's a free frame — place page directly
        mem[emptyIdx] = page;
        queue.push(page);
      } else {
        // All frames full — evict the oldest page (front of queue)
        const victim = queue.shift()!;
        replaced = victim;

        // Find victim's position in memory and replace it
        const victimIdx = mem.indexOf(victim);
        mem[victimIdx] = page;

        // Add new page to back of queue
        queue.push(page);
      }

      log.push({
        stepIndex: i,
        page,
        type: 'fault',
        memorySnapshot: [...mem],
        replaced,
        queueSnapshot: [...queue],
      });
    }
  }

  return { hits, faults, total: refStr.length, log };
}
