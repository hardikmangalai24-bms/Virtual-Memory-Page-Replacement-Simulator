import type { SimResult, SimStep, LLRUPage, LLRUScoreEntry } from '../types';

/**
 * LLRU — Locality-Aware LRU Page Replacement Algorithm
 *
 * Research Paper:
 *   "Locality-Aware Replacement Algorithm in Flash Memory" (Journal of Information Science
 *   and Engineering, JISE). Originally designed for NAND flash to reduce write wear.
 *
 * Core Idea:
 *   Traditional LRU only considers RECENCY. LLRU additionally considers FREQUENCY
 *   (how many times a page has been accessed) and classifies pages as HOT or COLD:
 *
 *   Hot Page:  accessCount >= 2  — likely to be accessed again (high locality)
 *   Cold Page: accessCount < 2   — accessed infrequently (low locality)
 *
 *   Replacement score combines recency and frequency with weights:
 *     score = (0.7 × recencyScore) + (0.3 × frequencyScore)
 *
 *   The page with the LOWEST score is evicted (least temporally and spatially local).
 *
 * Score Components:
 *   recencyScore  = 1 / (currentStep - lastAccessTime + 1)   [0..1, higher = more recent]
 *   frequencyScore = accessCount / maxAccessCountInMemory     [0..1, higher = more frequent]
 *
 *   Combined score → victim = lowest score page (least likely to be needed)
 *
 * Hot/Cold Classification (simplified from paper):
 *   The paper uses Hot-Clean, Hot-Dirty, Cold-Clean, Cold-Dirty.
 *   For educational clarity, we simplify to Hot / Cold based on access count.
 *
 * Time Complexity:  O(n × f) — scan all frames per fault
 * Space Complexity: O(f) — LLRUPage per frame slot
 *
 * Educational Goal:
 *   Demonstrates how considering BOTH recency AND frequency improves replacement
 *   decisions over pure LRU, especially for workloads with repeated access patterns.
 *
 * @param refStr  - Page reference string (sequence of page numbers)
 * @param frames  - Number of physical memory frames available
 */
export function runLLRU(refStr: number[], frames: number): SimResult {
  /**
   * HOT_THRESHOLD: minimum access count to classify a page as "hot".
   * Pages accessed >= HOT_THRESHOLD times are considered to have high locality.
   */
  const HOT_THRESHOLD = 2;

  /** Weight applied to recency in the combined score formula */
  const RECENCY_WEIGHT = 0.7;
  /** Weight applied to frequency in the combined score formula */
  const FREQUENCY_WEIGHT = 0.3;

  /**
   * In-memory page tracking. null = empty frame slot.
   * Each entry tracks access count, last access time, and hot/cold status.
   */
  const slots: (LLRUPage | null)[] = new Array(frames).fill(null);

  let hits = 0;
  let faults = 0;
  const log: SimStep[] = [];

  /**
   * Compute the replacement score for a page at step `currentStep`.
   * Higher score = more valuable (less likely to be evicted).
   * Lower score = victim candidate.
   *
   * recencyScore:   How recently was the page used? (higher = more recent)
   * frequencyScore: How often has the page been used? (normalized to maxCount)
   */
  function computeScore(
    page: LLRUPage,
    currentStep: number,
    maxAccessCount: number
  ): number {
    const recencyScore = 1 / (currentStep - page.lastAccessTime + 1);
    const frequencyScore = maxAccessCount > 0 ? page.accessCount / maxAccessCount : 0;
    return RECENCY_WEIGHT * recencyScore + FREQUENCY_WEIGHT * frequencyScore;
  }

  /**
   * Build a score snapshot of all pages currently in memory.
   * Used for visualization in the simulator.
   */
  function buildScoreSnapshot(currentStep: number): LLRUScoreEntry[] {
    const loaded = slots.filter((s): s is LLRUPage => s !== null);
    const maxCount = loaded.reduce((m, p) => Math.max(m, p.accessCount), 0);
    return loaded.map((p) => ({
      page: p.pageNumber,
      score: parseFloat(computeScore(p, currentStep, maxCount).toFixed(4)),
      accessCount: p.accessCount,
      status: p.status,
    }));
  }

  for (let i = 0; i < refStr.length; i++) {
    const page = refStr[i];

    // ── Step 1: Check if page is in memory (HIT) ──
    const existingIdx = slots.findIndex((s) => s !== null && s.pageNumber === page);

    if (existingIdx !== -1) {
      // HIT — update access metadata
      hits++;
      const slot = slots[existingIdx]!;
      slot.accessCount += 1;
      slot.lastAccessTime = i;
      slot.status = slot.accessCount >= HOT_THRESHOLD ? 'hot' : 'cold';

      log.push({
        stepIndex: i,
        page,
        type: 'hit',
        memorySnapshot: slots.map((s) => (s !== null ? s.pageNumber : null)),
        replaced: null,
        llruScores: buildScoreSnapshot(i),
      });
    } else {
      // FAULT — page not in memory
      faults++;
      let replaced: number | null = null;

      // ── Step 2: Find empty slot ──
      const emptyIdx = slots.findIndex((s) => s === null);

      if (emptyIdx !== -1) {
        // Free slot — place page
        slots[emptyIdx] = {
          pageNumber: page,
          accessCount: 1,
          lastAccessTime: i,
          status: 'cold', // new pages start cold (accessCount = 1 < HOT_THRESHOLD)
        };
      } else {
        // ── Step 3: All frames full — compute scores and evict lowest-score page ──
        const maxCount = slots
          .filter((s): s is LLRUPage => s !== null)
          .reduce((m, p) => Math.max(m, p.accessCount), 0);

        let victimIdx = 0;
        let lowestScore = Infinity;

        for (let j = 0; j < frames; j++) {
          const s = slots[j]!;
          const score = computeScore(s, i, maxCount);
          if (score < lowestScore) {
            lowestScore = score;
            victimIdx = j;
          }
        }

        replaced = slots[victimIdx]!.pageNumber;

        // Place new page in the evicted slot (starts as cold, access count = 1)
        slots[victimIdx] = {
          pageNumber: page,
          accessCount: 1,
          lastAccessTime: i,
          status: 'cold',
        };
      }

      log.push({
        stepIndex: i,
        page,
        type: 'fault',
        memorySnapshot: slots.map((s) => (s !== null ? s.pageNumber : null)),
        replaced,
        llruScores: buildScoreSnapshot(i),
      });
    }
  }

  return { hits, faults, total: refStr.length, log };
}
