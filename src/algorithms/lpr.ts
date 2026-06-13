import type { SimResult, SimStep, EvictionHistory } from '../types';

/**
 * LPR — Learning-Based Page Replacement Algorithm
 *
 * Inspired by: "Learning-based Page Replacement Scheme for Efficient I/O Processing" (2025)
 *
 * Core Idea:
 *   Dynamically switches between LRU and MRU policies using a reinforcement-learning-inspired
 *   reward/penalty weight system. Both policies are evaluated at each fault; the active policy
 *   (highest weight) selects the victim. If an evicted page is referenced again within a short
 *   window, the opposite policy is rewarded (its weight increases, the active policy decreases).
 *
 * State Variables:
 *   lruWeight — probability-like weight for LRU policy (starts at 0.5)
 *   mruWeight — probability-like weight for MRU policy (starts at 0.5)
 *
 * Behavior:
 *   1. Compute LRU candidate (page with minimum last-use timestamp)
 *   2. Compute MRU candidate (page with maximum last-use timestamp)
 *   3. Use the policy with higher weight to pick the victim
 *   4. Track eviction in history
 *   5. Scan lookahead window (next LOOKAHEAD steps) — if evicted page reappears:
 *      → reward the opposite policy (increase its weight by REWARD_DELTA)
 *      → penalize the active policy (decrease by REWARD_DELTA)
 *   6. Normalize weights so lruWeight + mruWeight = 1.0
 *
 * Time Complexity:  O(n × (f + LOOKAHEAD)) where n = ref length, f = frame count
 * Space Complexity: O(f + n) for frames + eviction history
 *
 * Educational Goal:
 *   Demonstrates how adaptive, feedback-driven algorithms can outperform static policies
 *   by learning from past replacement decisions.
 *
 * @param refStr  - Page reference string (sequence of page numbers)
 * @param frames  - Number of physical memory frames available
 */
export function runLPR(refStr: number[], frames: number): SimResult {
  // ── Configurable learning parameters ──
  /** How far ahead to scan for recently evicted pages (reward window) */
  const LOOKAHEAD = 3;
  /** Weight delta applied on reward/penalty */
  const REWARD_DELTA = 0.1;
  /** Minimum weight floor to prevent a policy from reaching 0 */
  const MIN_WEIGHT = 0.05;

  // ── Memory state ──
  const mem: (number | null)[] = new Array(frames).fill(null);
  /** Parallel array: last-use step index for each memory slot (used for LRU/MRU detection) */
  const lastUsed: number[] = new Array(frames).fill(-1);

  // ── Adaptive learning state ──
  let lruWeight = 0.5;
  let mruWeight = 0.5;
  /** History of all eviction events — used for retroactive reward computation */
  const evictionHistory: EvictionHistory[] = [];

  let hits = 0;
  let faults = 0;
  const log: SimStep[] = [];

  for (let i = 0; i < refStr.length; i++) {
    const page = refStr[i];

    // ── Step 1: Check if page is already in memory ──
    const pageIdx = mem.indexOf(page);

    if (pageIdx !== -1) {
      // HIT — update last-used timestamp, no replacement
      hits++;
      lastUsed[pageIdx] = i;

      log.push({
        stepIndex: i,
        page,
        type: 'hit',
        memorySnapshot: [...mem],
        replaced: null,
        usageSnapshot: [...lastUsed],
        lprWeights: {
          lruWeight: parseFloat(lruWeight.toFixed(3)),
          mruWeight: parseFloat(mruWeight.toFixed(3)),
          activePolicy: lruWeight >= mruWeight ? 'LRU' : 'MRU',
        },
      });
    } else {
      // FAULT — must load page
      faults++;
      let replaced: number | null = null;

      const emptyIdx = mem.indexOf(null);

      if (emptyIdx !== -1) {
        // ── Free slot available — no eviction needed ──
        mem[emptyIdx] = page;
        lastUsed[emptyIdx] = i;
      } else {
        // ── All frames full — use adaptive policy to pick victim ──

        // Find LRU candidate: slot with the MINIMUM lastUsed timestamp
        let lruIdx = 0;
        for (let j = 1; j < frames; j++) {
          if (lastUsed[j] < lastUsed[lruIdx]) lruIdx = j;
        }

        // Find MRU candidate: slot with the MAXIMUM lastUsed timestamp
        let mruIdx = 0;
        for (let j = 1; j < frames; j++) {
          if (lastUsed[j] > lastUsed[mruIdx]) mruIdx = j;
        }

        // ── Active policy selection ──
        const activePolicy: 'LRU' | 'MRU' = lruWeight >= mruWeight ? 'LRU' : 'MRU';
        const victimIdx = activePolicy === 'LRU' ? lruIdx : mruIdx;

        replaced = mem[victimIdx] as number;

        // Record eviction in history for retroactive reward computation
        evictionHistory.push({
          step: i,
          evictedPage: replaced,
          policy: activePolicy,
        });

        // ── Retroactive reward: scan past evictions to see if their victims reappeared ──
        // We check all recent evictions — if the evicted page is referenced again within
        // LOOKAHEAD steps of its eviction, the opposite policy should have been used.
        for (const ev of evictionHistory) {
          const withinWindow = i >= ev.step + 1 && i <= ev.step + LOOKAHEAD;
          if (withinWindow && refStr[i] === ev.evictedPage) {
            // Current page reference IS the page we evicted recently → bad decision!
            // Reward the opposite policy
            if (ev.policy === 'LRU') {
              // LRU evicted this page and it was needed → reward MRU
              mruWeight = Math.min(1 - MIN_WEIGHT, mruWeight + REWARD_DELTA);
              lruWeight = Math.max(MIN_WEIGHT, 1 - mruWeight);
            } else {
              // MRU evicted this page and it was needed → reward LRU
              lruWeight = Math.min(1 - MIN_WEIGHT, lruWeight + REWARD_DELTA);
              mruWeight = Math.max(MIN_WEIGHT, 1 - lruWeight);
            }
          }
        }

        // ── Normalize weights to sum to 1.0 ──
        const total = lruWeight + mruWeight;
        lruWeight = lruWeight / total;
        mruWeight = mruWeight / total;

        // Place new page in victim slot
        mem[victimIdx] = page;
        lastUsed[victimIdx] = i;
      }

      const activePolicy: 'LRU' | 'MRU' = lruWeight >= mruWeight ? 'LRU' : 'MRU';

      log.push({
        stepIndex: i,
        page,
        type: 'fault',
        memorySnapshot: [...mem],
        replaced,
        usageSnapshot: [...lastUsed],
        lprWeights: {
          lruWeight: parseFloat(lruWeight.toFixed(3)),
          mruWeight: parseFloat(mruWeight.toFixed(3)),
          activePolicy,
        },
      });
    }
  }

  return { hits, faults, total: refStr.length, log };
}
