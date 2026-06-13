import React, { useState } from 'react';
import type { AlgorithmName } from '../../types';



interface TheoryPanelProps {
  algorithm: AlgorithmName;
}

type TabId = 'theory' | 'complexity' | 'usecases';

/**
 * Classic algorithm theory content.
 * Research algorithms (LPR, MG-LRU, LLRU) have their own in-page theory panels.
 */
const THEORY_CONTENT: Partial<Record<AlgorithmName, Record<TabId, React.ReactNode>>> = {
  FIFO: {
    theory: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <p style={{ marginBottom: '10px' }}>
          <strong style={{ color: 'var(--text-1)' }}>FIFO (First-In, First-Out)</strong> is the simplest
          page replacement algorithm. It evicts the page that has been in memory the longest — like
          a queue.
        </p>
        <p style={{ marginBottom: '10px' }}>
          A queue tracks insertion order. When all frames are full and a new page is needed, the
          oldest page at the front of the queue is evicted.
        </p>
        <div
          style={{
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '12px',
            color: 'var(--fault)',
          }}
        >
          ⚠ Suffers from <strong>Bélády's Anomaly</strong> — more frames can sometimes cause more
          faults with FIFO.
        </div>
      </div>
    ),
    complexity: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div><strong style={{ color: 'var(--text-1)' }}>Time:</strong> O(n × f) — n page refs, f frames</div>
          <div><strong style={{ color: 'var(--text-1)' }}>Space:</strong> O(f) — stores frame contents + queue</div>
          <div><strong style={{ color: 'var(--text-1)' }}>Overhead:</strong> Very low — simple queue operations</div>
        </div>
      </div>
    ),
    usecases: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <li>Educational baseline for comparing algorithms</li>
          <li>Simple cache implementations where recency doesn't matter</li>
          <li>Not recommended for production OS page replacement</li>
        </ul>
      </div>
    ),
  },
  LRU: {
    theory: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <p style={{ marginBottom: '10px' }}>
          <strong style={{ color: 'var(--text-1)' }}>LRU (Least Recently Used)</strong> exploits
          temporal locality — recently used pages are likely to be used again soon.
        </p>
        <p style={{ marginBottom: '10px' }}>
          Each page tracks its last-used timestamp. On a fault, the page with the oldest timestamp
          (minimum last-use time) is evicted. This is a "stack algorithm" — immune to Bélády's Anomaly.
        </p>
      </div>
    ),
    complexity: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div><strong style={{ color: 'var(--text-1)' }}>Naïve:</strong> O(n × f) — scan all frames for minimum timestamp</div>
          <div><strong style={{ color: 'var(--text-1)' }}>Optimal:</strong> O(1) with HashMap + Doubly Linked List</div>
          <div><strong style={{ color: 'var(--text-1)' }}>Space:</strong> O(f) — frame + timestamp arrays</div>
        </div>
      </div>
    ),
    usecases: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <li>CPU TLB and cache replacement policies</li>
          <li>Database buffer pool management</li>
          <li>Web browser cache eviction</li>
          <li>CDN cache management</li>
        </ul>
      </div>
    ),
  },
  Optimal: {
    theory: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <p style={{ marginBottom: '10px' }}>
          <strong style={{ color: 'var(--text-1)' }}>Optimal (Bélády's Algorithm)</strong> evicts the
          page whose next use is farthest in the future. Pages never used again are the first victims.
        </p>
        <div
          style={{
            background: 'rgba(245, 158, 11, 0.08)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '12px',
            color: 'var(--replaced)',
          }}
        >
          ⚠ Requires <strong>future knowledge</strong> of the reference string — impossible to implement
          in a real OS. Used as a theoretical lower bound only.
        </div>
      </div>
    ),
    complexity: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div><strong style={{ color: 'var(--text-1)' }}>Time:</strong> O(n² × f) — lookahead scan for each fault</div>
          <div><strong style={{ color: 'var(--text-1)' }}>Space:</strong> O(n + f) — entire reference string must be known</div>
          <div><strong style={{ color: 'var(--text-1)' }}>Fault count:</strong> Absolute minimum possible</div>
        </div>
      </div>
    ),
    usecases: (
      <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.7 }}>
        <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <li>Benchmarking other algorithms (theoretical lower bound)</li>
          <li>Offline cache optimization (known workloads)</li>
          <li>Compiler optimization of register allocation</li>
          <li>Measuring how "optimal" LRU is in practice</li>
        </ul>
      </div>
    ),
  },
};

export function TheoryPanel({ algorithm }: TheoryPanelProps) {
  const [activeTab, setActiveTab] = useState<TabId>('theory');
  const tabs: { id: TabId; label: string }[] = [
    { id: 'theory', label: 'Theory' },
    { id: 'complexity', label: 'Complexity' },
    { id: 'usecases', label: 'Use Cases' },
  ];

  // Research algorithms have their own theory panels in their simulator pages
  const content = THEORY_CONTENT[algorithm];
  if (!content) {
    return (
      <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '12px 0' }}>
        See the Theory tab on this algorithm's simulator page for detailed theory.
      </div>
    );
  }

  return (
    <div>
      {/* Tab bar */}
      <div
        style={{
          display: 'flex',
          gap: '2px',
          borderBottom: '1px solid var(--border)',
          marginBottom: '12px',
        }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`theory-tab-${algorithm.toLowerCase()}-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '6px 12px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${isActive ? 'var(--accent)' : 'transparent'}`,
                color: isActive ? 'var(--accent)' : 'var(--text-2)',
                fontSize: '12px',
                fontWeight: isActive ? 600 : 400,
                fontFamily: 'var(--font-sans)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                marginBottom: '-1px',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      {content[activeTab]}
    </div>
  );
}
