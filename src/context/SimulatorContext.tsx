import React, { createContext, useCallback, useContext, useState } from 'react';
import { runFIFO } from '../algorithms/fifo';
import { runLRU } from '../algorithms/lru';
import { runOptimal } from '../algorithms/optimal';
import { runLPR } from '../algorithms/lpr';
import { runMGLRU } from '../algorithms/mglru';
import { runLLRU } from '../algorithms/llru';
import { hitRate, faultRate } from '../utils/stats';
import type { CompareResult, PageId, SimState } from '../types';


// ── Default demo reference string and frame count ──
export const DEMO_REF_STR = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2];
export const DEMO_FRAMES = 3;

const DEFAULT_SIM_STATE: SimState = {
  refStr: DEMO_REF_STR,
  frames: DEMO_FRAMES,
  currentStep: -1,
  fullLog: [],
  isPlaying: false,
};

interface SimulatorContextValue {
  // Active page navigation
  activePage: PageId;
  setActivePage: (page: PageId) => void;

  // Demo reference string (shared)
  demoRefStr: number[];
  demoFrames: number;

  // Per-algorithm states (classic algorithms)
  fifoState: SimState;
  lruState: SimState;
  optState: SimState;

  // State setters
  setFifoState: (s: Partial<SimState>) => void;
  setLruState: (s: Partial<SimState>) => void;
  setOptState: (s: Partial<SimState>) => void;

  // Global actions
  /** Runs all 6 algorithms (FIFO, LRU, Optimal, LPR, MG-LRU, LLRU) and returns comparison results */
  runAllAlgorithms: (refStr: number[], frames: number) => CompareResult[];
  resetAll: () => void;
  triggerQuickDemo: () => void;
}

const SimulatorContext = createContext<SimulatorContextValue | null>(null);

export function SimulatorProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [fifoState, setFifoStateRaw] = useState<SimState>(DEFAULT_SIM_STATE);
  const [lruState, setLruStateRaw] = useState<SimState>(DEFAULT_SIM_STATE);
  const [optState, setOptStateRaw] = useState<SimState>(DEFAULT_SIM_STATE);

  const setFifoState = useCallback((s: Partial<SimState>) => {
    setFifoStateRaw((prev) => ({ ...prev, ...s }));
  }, []);

  const setLruState = useCallback((s: Partial<SimState>) => {
    setLruStateRaw((prev) => ({ ...prev, ...s }));
  }, []);

  const setOptState = useCallback((s: Partial<SimState>) => {
    setOptStateRaw((prev) => ({ ...prev, ...s }));
  }, []);

  /**
   * Runs all 6 page replacement algorithms on the given reference string and frame count.
   * Returns a comparison array for the dashboard and comparison page.
   *
   * Algorithms included:
   *  1. FIFO       — First-In, First-Out (classic)
   *  2. LRU        — Least Recently Used (classic)
   *  3. Optimal    — Bélády's theoretical algorithm (classic)
   *  4. LPR        — Learning-Based Page Replacement (research 2025)
   *  5. MG-LRU     — Multi-Generational LRU (Linux-inspired research)
   *  6. LLRU       — Locality-Aware LRU (flash memory research)
   */
  const runAllAlgorithms = useCallback(
    (refStr: number[], frames: number): CompareResult[] => {
      const fifo = runFIFO(refStr, frames);
      const lru = runLRU(refStr, frames);
      const opt = runOptimal(refStr, frames);
      const lpr = runLPR(refStr, frames);
      const mglru = runMGLRU(refStr, frames);
      const llru = runLLRU(refStr, frames);

      return [
        {
          algorithm: 'FIFO',
          hits: fifo.hits,
          faults: fifo.faults,
          hitRate: hitRate(fifo.hits, fifo.total),
          faultRate: faultRate(fifo.faults, fifo.total),
        },
        {
          algorithm: 'LRU',
          hits: lru.hits,
          faults: lru.faults,
          hitRate: hitRate(lru.hits, lru.total),
          faultRate: faultRate(lru.faults, lru.total),
        },
        {
          algorithm: 'Optimal',
          hits: opt.hits,
          faults: opt.faults,
          hitRate: hitRate(opt.hits, opt.total),
          faultRate: faultRate(opt.faults, opt.total),
        },
        {
          algorithm: 'LPR',
          hits: lpr.hits,
          faults: lpr.faults,
          hitRate: hitRate(lpr.hits, lpr.total),
          faultRate: faultRate(lpr.faults, lpr.total),
        },
        {
          algorithm: 'MG-LRU',
          hits: mglru.hits,
          faults: mglru.faults,
          hitRate: hitRate(mglru.hits, mglru.total),
          faultRate: faultRate(mglru.faults, mglru.total),
        },
        {
          algorithm: 'LLRU',
          hits: llru.hits,
          faults: llru.faults,
          hitRate: hitRate(llru.hits, llru.total),
          faultRate: faultRate(llru.faults, llru.total),
        },
      ];
    },
    []
  );

  const resetAll = useCallback(() => {
    setFifoStateRaw(DEFAULT_SIM_STATE);
    setLruStateRaw(DEFAULT_SIM_STATE);
    setOptStateRaw(DEFAULT_SIM_STATE);
  }, []);

  const triggerQuickDemo = useCallback(() => {
    setActivePage('comparison');
  }, []);

  return (
    <SimulatorContext.Provider
      value={{
        activePage,
        setActivePage,
        demoRefStr: DEMO_REF_STR,
        demoFrames: DEMO_FRAMES,
        fifoState,
        lruState,
        optState,
        setFifoState,
        setLruState,
        setOptState,
        runAllAlgorithms,
        resetAll,
        triggerQuickDemo,
      }}
    >
      {children}
    </SimulatorContext.Provider>
  );
}

export function useSimulator(): SimulatorContextValue {
  const ctx = useContext(SimulatorContext);
  if (!ctx) throw new Error('useSimulator must be used within SimulatorProvider');
  return ctx;
}
