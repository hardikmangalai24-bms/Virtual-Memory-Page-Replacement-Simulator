import type { SimResult, SimStep, MGPage } from '../types';

/**
 * MG-LRU — Multi-Generational LRU Page Replacement Algorithm
 *
 * Research Inspiration:
 *   Linux Multi-Generational LRU (introduced in Linux kernel 6.1, 2022)
 *   by Yu Zhao (Google) — designed for better scalability and memory efficiency.
 *
 * Core Idea:
 *   Traditional LRU maintains a single ordered list. MG-LRU organizes pages into
 *   GENERATIONS (0 = youngest, 3 = oldest). Recently accessed pages move to generation 0.
 *   Pages that are not accessed gradually "age" into older generations. Victims are selected
 *   from the oldest generation first (LRU within that generation).
 *
 * Generation Structure:
 *   Gen 0 (Youngest) — most recently used pages
 *   Gen 1            — pages that survived one aging pass
 *   Gen 2            — pages that survived two aging passes
 *   Gen 3 (Oldest)   — eviction candidates
 *
 * Aging Mechanism:
 *   Every `agingInterval` page references, all pages shift one generation older:
 *   Gen 0 → Gen 1, Gen 1 → Gen 2, Gen 2 → Gen 3, Gen 3 stays (or gets evicted).
 *
 * Replacement Policy:
 *   - Victim = oldest page in the highest-numbered non-empty generation
 *   - Tie-break within a generation: use LRU (minimum lastAccessTime)
 *
 * Time Complexity:  O(n × f) — each step scans frames for victim selection
 * Space Complexity: O(f) — f MGPage entries track generation and access time
 *
 * Educational Goal:
 *   Demonstrates how modern Linux-style page management avoids the scalability
 *   limits of a single LRU list by using generational organization with lazy aging.
 *
 * @param refStr  - Page reference string (sequence of page numbers)
 * @param frames  - Number of physical memory frames available
 */
export function runMGLRU(refStr: number[], frames: number): SimResult {
  /** Total number of generations (0 = youngest, NUM_GENS-1 = oldest) */
  const NUM_GENS = 4;

  /**
   * Aging interval: how many page references between aging passes.
   * Smaller reference strings age more frequently to demonstrate the concept.
   */
  const agingInterval = Math.max(3, Math.floor(refStr.length / 5));

  /**
   * In-memory page tracking: each slot has a page number, generation, and lastAccessTime.
   * null means the slot is empty.
   */
  const slots: (MGPage | null)[] = new Array(frames).fill(null);

  let hits = 0;
  let faults = 0;
  const log: SimStep[] = [];

  /**
   * Helper: build the 4-generation snapshot for a log entry.
   * Returns an array of 4 arrays, each containing page numbers in that generation.
   */
  function buildGenerationSnapshot(): number[][] {
    const gens: number[][] = [[], [], [], []];
    for (const slot of slots) {
      if (slot !== null) {
        gens[slot.generation].push(slot.pageNumber);
      }
    }
    return gens;
  }

  /**
   * Aging pass: shift all pages one generation older.
   * Called every `agingInterval` references to simulate background aging.
   */
  function performAging(): void {
    for (let j = 0; j < frames; j++) {
      if (slots[j] !== null) {
        // Cap at NUM_GENS - 1 (oldest generation)
        slots[j]!.generation = Math.min(NUM_GENS - 1, slots[j]!.generation + 1);
      }
    }
  }

  for (let i = 0; i < refStr.length; i++) {
    const page = refStr[i];

    // ── Periodic Aging: simulate background kernel aging task ──
    if (i > 0 && i % agingInterval === 0) {
      performAging();
    }

    // ── Step 1: Check if page is already in memory (HIT) ──
    const existingSlot = slots.findIndex((s) => s !== null && s.pageNumber === page);

    if (existingSlot !== -1) {
      // HIT — promote page to youngest generation (generation 0)
      hits++;
      slots[existingSlot]!.generation = 0;
      slots[existingSlot]!.lastAccessTime = i;

      log.push({
        stepIndex: i,
        page,
        type: 'hit',
        memorySnapshot: slots.map((s) => (s !== null ? s.pageNumber : null)),
        replaced: null,
        mgGenerations: buildGenerationSnapshot(),
      });
    } else {
      // FAULT — page not in memory, must load it
      faults++;
      let replaced: number | null = null;

      // ── Step 2: Find an empty slot ──
      const emptyIdx = slots.findIndex((s) => s === null);

      if (emptyIdx !== -1) {
        // Free slot — place in generation 0 (youngest)
        slots[emptyIdx] = { pageNumber: page, generation: 0, lastAccessTime: i };
      } else {
        // ── Step 3: All frames full — find victim from oldest generation ──
        // Find the highest-numbered generation that has pages
        let victimIdx = -1;
        let victimGen = -1;
        let victimTime = Infinity;

        for (let j = 0; j < frames; j++) {
          const slot = slots[j]!;
          if (
            slot.generation > victimGen ||
            (slot.generation === victimGen && slot.lastAccessTime < victimTime)
          ) {
            victimGen = slot.generation;
            victimTime = slot.lastAccessTime;
            victimIdx = j;
          }
        }

        replaced = slots[victimIdx]!.pageNumber;
        // Replace with new page in youngest generation
        slots[victimIdx] = { pageNumber: page, generation: 0, lastAccessTime: i };
      }

      log.push({
        stepIndex: i,
        page,
        type: 'fault',
        memorySnapshot: slots.map((s) => (s !== null ? s.pageNumber : null)),
        replaced,
        mgGenerations: buildGenerationSnapshot(),
      });
    }
  }

  return { hits, faults, total: refStr.length, log };
}
