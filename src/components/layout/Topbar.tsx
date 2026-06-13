import { useState, useEffect } from 'react';
import { Zap, Download } from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';
import { Button } from '../ui/Button';
import { exportCSV } from '../../utils/exportCSV';
import type { PageId } from '../../types';

const PAGE_TITLES: Record<PageId, { title: string; subtitle: string }> = {
  dashboard:              { title: 'Dashboard',               subtitle: 'Algorithm overview with demo reference string' },
  'demand-paging':        { title: 'Demand Paging',            subtitle: 'Step-through page fault handling flow' },
  fifo:                   { title: 'FIFO Simulator',           subtitle: 'First-In, First-Out page replacement' },
  lru:                    { title: 'LRU Simulator',            subtitle: 'Least Recently Used page replacement' },
  optimal:                { title: 'Optimal Simulator',        subtitle: "Bélády's Optimal algorithm (theoretical lower bound)" },
  comparison:             { title: 'Algorithm Comparison',     subtitle: 'Side-by-side comparison of all 6 algorithms' },
  thrashing:              { title: 'Thrashing Visualization',  subtitle: 'Interactive CPU utilization simulator' },
  'copy-on-write':        { title: 'Copy-On-Write',            subtitle: 'fork() + COW memory management visualization' },
  'viva-qa':              { title: 'Viva Q&A',                 subtitle: '22 exam questions with expandable answers' },
  // ── Research Algorithm Pages ──
  lpr:                    { title: 'LPR Simulator',            subtitle: 'Learning-Based Page Replacement (2025 research)' },
  mglru:                  { title: 'MG-LRU Simulator',         subtitle: 'Multi-Generational LRU (Linux Kernel 6.1)' },
  llru:                   { title: 'LLRU Simulator',           subtitle: 'Locality-Aware LRU (Flash Memory research)' },
  'research-extensions':  { title: 'Research Extensions',      subtitle: 'Paper summaries, workflows, and analysis' },
};

export function Topbar() {
  const { activePage, triggerQuickDemo, demoRefStr, demoFrames, runAllAlgorithms } = useSimulator();
  const { title, subtitle } = PAGE_TITLES[activePage];
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  function handleExportCSV() {
    const results = runAllAlgorithms(demoRefStr, demoFrames);
    exportCSV(results, demoRefStr, demoFrames);
  }

  return (
    <header
      style={{
        height: '56px',
        background: 'rgba(13, 17, 23, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border)',
        boxShadow: '0 1px 0 rgba(0,212,255,0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Left — breadcrumb */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              color: 'var(--accent)',
              fontWeight: 600,
            }}
          >
            &gt;_
          </span>
          <span
            style={{
              fontSize: '16px',
              fontWeight: 700,
              color: 'var(--text-1)',
              fontFamily: 'var(--font-sans)',
              letterSpacing: '0.02em',
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{
            fontSize: '11px',
            color: 'var(--text-3)',
            fontFamily: 'var(--font-mono)',
            marginTop: '1px',
          }}
        >
          // {subtitle}
          <span className="cursor-blink"> |</span>
        </div>
      </div>

      {/* Center — decorative system status */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '20px',
          zIndex: 1,
        }}
      >
        {[
          { label: 'CPU UTIL', value: '97%' },
          { label: 'MEM', value: 'ACTIVE' },
          { label: 'FRAMES', value: `${demoFrames}` },
        ].map((stat) => (
          <div key={stat.label} style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                color: 'var(--text-3)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              {stat.label}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--accent)',
                fontWeight: 600,
              }}
            >
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Right — actions + clock */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative', zIndex: 1 }}>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--text-3)',
            letterSpacing: '0.06em',
            marginRight: '4px',
          }}
        >
          {time.toLocaleTimeString('en-US', { hour12: false })}
        </div>
        <Button
          id="btn-quick-demo"
          variant="ghost"
          icon={<Zap size={13} />}
          onClick={triggerQuickDemo}
        >
          Quick Demo
        </Button>
        <Button
          id="btn-export-csv"
          variant="primary"
          icon={<Download size={13} />}
          onClick={handleExportCSV}
        >
          Export CSV
        </Button>
      </div>
    </header>
  );
}
