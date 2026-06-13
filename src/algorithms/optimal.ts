import type { SimResult, SimStep } from '../types';


/**
 * Optimal (Bélády's) Page Replacement Algorithm
 *
 * Evicts the page whose next use is farthest in the future.
 * If a page will never be used again, it is the ideal victim.
 *
 * NOTE: This is THEORETICAL — requires future knowledge of access pattern.
 * Used as a lower-bound benchmark only.
 *
 * Time Complexity: O(n * f) where n = reference string length, f = frame count
 * Space Complexity: O(f)
 */
export function runOptimal(refStr: number[], frames: number): SimResult {
  // Current pages in memory frames
  const mem: (number | null)[] = new Array(frames).fill(null);

  let hits = 0;
  let faults = 0;
  const log: SimStep[] = [];

  for (let i = 0; i < refStr.length; i++) {
    const page = refStr[i];

    // Check if page is already in memory (HIT)
    if (mem.includes(page)) {
      // ── HIT: page found in memory ──
      hits++;
      log.push({
        stepIndex: i,
        page,
        type: 'hit',
        memorySnapshot: [...mem],
        replaced: null,
        reason: `Page ${page} is already in memory (hit)`,
      });
    } else {
      // ── FAULT: page not in memory, must load it ──
      faults++;
      let replaced: number | null = null;
      let reason = '';

      // Find the first empty slot
      const emptyIdx = mem.indexOf(null);

      if (emptyIdx !== -1) {
        // Free slot — place page directly
        mem[emptyIdx] = page;
        reason = `Page ${page} loaded into empty frame ${emptyIdx}`;
      } else {
        // All frames full — find the optimal victim using future lookahead
        let victimIdx = -1;
        let farthestUse = -1;

        for (let j = 0; j < frames; j++) {
          const p = mem[j] as number;

          // Find next occurrence of page p in the remaining reference string
          let nextUse = Infinity;
          for (let k = i + 1; k < refStr.length; k++) {
            if (refStr[k] === p) {
              nextUse = k;
              break;
            }
          }

          if (nextUse > farthestUse) {
            farthestUse = nextUse;
            victimIdx = j;
          }
        }

        const victim = mem[victimIdx] as number;
        replaced = victim;

        // Build reason string for visualization
        if (farthestUse === Infinity) {
          reason = `Replacing Page ${victim} — never used again (∞)`;
        } else {
          const distance = farthestUse - i;
          reason = `Replacing Page ${victim} — next use in ${distance} step${distance !== 1 ? 's' : ''}`;
        }

        mem[victimIdx] = page;
      }

      log.push({
        stepIndex: i,
        page,
        type: 'fault',
        memorySnapshot: [...mem],
        replaced,
        reason,
      });
    }
  }

  return { hits, faults, total: refStr.length, log };
}
