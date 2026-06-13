// ── Type Definitions for Virtual Memory Simulator ──
// Extended to include research-based algorithms: LPR, MG-LRU, LLRU

/** Visual state of a memory frame cell */
export type PageState = 'empty' | 'normal' | 'hit' | 'fault' | 'replaced' | 'current';

// ── LPR (Learning-Based Page Replacement) Types ──

/**
 * Records which page was evicted and by which policy,
 * used to compute reward signals for LPR weight updates.
 */
export interface EvictionHistory {
  step: number;
  evictedPage: number;
  policy: 'LRU' | 'MRU';
}

/**
 * Snapshot of LPR adaptive weights at any point in simulation.
 * Both weights always sum to 1.0 (normalized).
 */
export interface LPRWeightSnapshot {
  lruWeight: number;
  mruWeight: number;
  activePolicy: 'LRU' | 'MRU';
}

// ── MG-LRU (Multi-Generational LRU) Types ──

/**
 * A page tracked within MG-LRU generational memory.
 * Generation 0 = youngest (most recently used),
 * Generation 3 = oldest (eviction candidates).
 */
export interface MGPage {
  pageNumber: number;
  generation: number;    // 0..3
  lastAccessTime: number;
}

// ── LLRU (Locality-Aware LRU) Types ──

/**
 * A page tracked within the LLRU algorithm.
 * hot = accessCount >= 2, cold = accessCount < 2.
 * Score combines recency and frequency for victim selection.
 */
export interface LLRUPage {
  pageNumber: number;
  accessCount: number;
  lastAccessTime: number;
  status: 'hot' | 'cold';
}

/** Per-page score snapshot stored in each SimStep for LLRU visualization */
export interface LLRUScoreEntry {
  page: number;
  score: number;
  accessCount: number;
  status: 'hot' | 'cold';
}

/** A single step in the simulation log */
export interface SimStep {
  stepIndex: number;
  page: number;
  type: 'hit' | 'fault';
  memorySnapshot: (number | null)[];
  replaced: number | null;
  /** Reason for replacement — used by Optimal algorithm */
  reason?: string;
  /** Parallel array of last-use timestamps — used by LRU */
  usageSnapshot?: number[];
  /** FIFO queue snapshot — used by FIFO */
  queueSnapshot?: number[];
  /** LPR weight snapshot — used by LPR algorithm */
  lprWeights?: LPRWeightSnapshot;
  /** MG-LRU generation snapshot: array of 4 generation arrays — used by MG-LRU */
  mgGenerations?: number[][];
  /** LLRU score entries for each page in memory — used by LLRU */
  llruScores?: LLRUScoreEntry[];
}

/** Result of running a complete simulation */
export interface SimResult {
  hits: number;
  faults: number;
  total: number;
  log: SimStep[];
}

/** Supported algorithm names — includes research extensions */
export type AlgorithmName = 'FIFO' | 'LRU' | 'Optimal' | 'LPR' | 'MG-LRU' | 'LLRU';

/** State for a single simulator page */
export interface SimState {
  refStr: number[];
  frames: number;
  currentStep: number;
  fullLog: SimStep[];
  isPlaying: boolean;
}

/** Comparison result for a single algorithm */
export interface CompareResult {
  algorithm: AlgorithmName;
  hits: number;
  faults: number;
  hitRate: number;
  faultRate: number;
}

/** A viva question with answer */
export interface VivaQuestion {
  id: number;
  question: string;
  answer: string;
  category: 'basics' | 'algorithms' | 'advanced' | 'practical';
}

/** Navigation page identifiers — extended with research algorithm pages */
export type PageId =
  | 'dashboard'
  | 'demand-paging'
  | 'fifo'
  | 'lru'
  | 'optimal'
  | 'comparison'
  | 'thrashing'
  | 'copy-on-write'
  | 'viva-qa'
  | 'lpr'
  | 'mglru'
  | 'llru'
  | 'research-extensions';
