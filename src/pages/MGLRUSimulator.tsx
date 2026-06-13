import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ArrowDown } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { runMGLRU } from '../algorithms/mglru';
import { Card } from '../components/ui/Card';
import { SimConfig } from '../components/simulator/SimConfig';
import { SimControls } from '../components/simulator/SimControls';
import { RefStringRow } from '../components/simulator/RefStringRow';
import { StepLog } from '../components/simulator/StepLog';
import { useSimulatorControls } from '../hooks/useSimulatorControls';

/** Color scheme for 4 generations (youngest → oldest) */
const GEN_COLORS = ['#10b981', '#60a5fa', '#f59e0b', '#ef4444'];
const GEN_LABELS = ['Gen 0 (Youngest)', 'Gen 1', 'Gen 2', 'Gen 3 (Oldest)'];
const GEN_BG = [
  'rgba(16,185,129,0.08)',
  'rgba(96,165,250,0.08)',
  'rgba(245,158,11,0.08)',
  'rgba(239,68,68,0.08)',
];
const GEN_BORDER = [
  'rgba(16,185,129,0.25)',
  'rgba(96,165,250,0.25)',
  'rgba(245,158,11,0.25)',
  'rgba(239,68,68,0.25)',
];

export function MGLRUSimulator() {
  const sim = useSimulatorControls();
  const [activeTab, setActiveTab] = useState<'simulation' | 'generations' | 'theory'>('simulation');

  function handleRun(refStr: number[], frames: number) {
    const result = runMGLRU(refStr, frames);
    sim.run(result);
    setActiveTab('simulation');
  }

  const displayLog = sim.result ? sim.result.log.slice(0, sim.currentStep + 1) : [];
  const hits = displayLog.filter((s) => s.type === 'hit').length;
  const faults = displayLog.filter((s) => s.type === 'fault').length;
  const hitRate = displayLog.length > 0 ? ((hits / displayLog.length) * 100).toFixed(1) : '—';

  // Current generation snapshot
  const currentGenSnapshot = sim.currentEntry?.mgGenerations ?? [[], [], [], []];

  // Generation distribution chart data
  const genChartData = currentGenSnapshot.map((pages, i) => ({
    name: `Gen ${i}`,
    pages: pages.length,
  }));

  const tabs = [
    { id: 'simulation' as const, label: 'Simulation' },
    { id: 'generations' as const, label: 'Generation View' },
    { id: 'theory' as const, label: 'Theory' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
    >
      {/* Header */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, rgba(16,185,129,0.3), rgba(96,165,250,0.3))',
              borderRadius: '8px',
              border: '1px solid rgba(16,185,129,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Layers size={16} color="#10b981" />
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-1)' }}>
              MG-LRU — Multi-Generational LRU
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '1px' }}>
              Linux Kernel Inspiration: Multi-Gen LRU (Linux 6.1, Yu Zhao, Google, 2022)
            </div>
          </div>
        </div>

        {/* Live generation summary */}
        {sim.result && (
          <div
            style={{
              display: 'flex',
              gap: '8px',
              marginTop: '14px',
              flexWrap: 'wrap',
            }}
          >
            {currentGenSnapshot.map((pages, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  minWidth: '80px',
                  padding: '8px 10px',
                  background: GEN_BG[i],
                  border: `1px solid ${GEN_BORDER[i]}`,
                  borderRadius: '6px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: GEN_COLORS[i] }}>
                  {pages.length}
                </div>
                <div style={{ fontSize: '9px', color: GEN_COLORS[i], opacity: 0.8, marginTop: '2px' }}>
                  GEN {i}
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: '14px' }}>
          <SimConfig onRun={handleRun} onReset={sim.reset} />
        </div>
      </Card>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: '2px', borderBottom: '1px solid var(--border)' }}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`mglru-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${isActive ? '#10b981' : 'transparent'}`,
                color: isActive ? '#10b981' : 'var(--text-2)',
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

      <AnimatePresence mode="wait">
        {activeTab === 'simulation' && (
          <motion.div
            key="simulation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <Card>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '10px' }}>
                  Reference String
                </div>
                {sim.result ? (
                  <>
                    <RefStringRow
                      refStr={sim.result.log.map((s) => s.page)}
                      currentStep={sim.currentStep}
                      log={sim.result.log}
                    />
                    <div style={{ marginTop: '12px' }}>
                      <SimControls
                        onNext={sim.nextStep}
                        onPlay={sim.play}
                        onPause={sim.pause}
                        onReset={sim.reset}
                        isPlaying={sim.isPlaying}
                        isFinished={sim.isFinished}
                        currentStep={sim.currentStep}
                        totalSteps={sim.result.log.length}
                      />
                    </div>
                  </>
                ) : (
                  <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '20px 0' }}>
                    Configure and run the simulation above to start.
                  </div>
                )}
              </Card>

              <Card>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
                  Results
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, color: 'var(--hit)' }}>{hits}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hits</div>
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, color: 'var(--fault)' }}>{faults}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Faults</div>
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, color: 'var(--text-1)' }}>{hitRate}{typeof hitRate === 'string' && hitRate !== '—' ? '%' : ''}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hit Rate</div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Generation containers */}
            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
                Generation Containers
              </div>
              {sim.result ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {currentGenSnapshot.map((pages, genIdx) => (
                    <div
                      key={genIdx}
                      style={{
                        padding: '10px 14px',
                        background: GEN_BG[genIdx],
                        border: `1px solid ${GEN_BORDER[genIdx]}`,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <div style={{ minWidth: '120px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: GEN_COLORS[genIdx] }}>
                          {GEN_LABELS[genIdx]}
                        </div>
                        {genIdx === 3 && (
                          <div style={{ fontSize: '9px', color: 'var(--fault)', marginTop: '2px' }}>← Eviction candidates</div>
                        )}
                        {genIdx === 0 && (
                          <div style={{ fontSize: '9px', color: GEN_COLORS[0], marginTop: '2px' }}>← Most recently used</div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flex: 1, flexWrap: 'wrap' }}>
                        {pages.length === 0 ? (
                          <span style={{ fontSize: '11px', color: 'var(--text-3)', fontStyle: 'italic' }}>empty</span>
                        ) : (
                          pages.map((p) => (
                            <motion.div
                              key={p}
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              style={{
                                padding: '4px 10px',
                                background: GEN_COLORS[genIdx] + '22',
                                border: `1px solid ${GEN_COLORS[genIdx]}44`,
                                borderRadius: '4px',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '12px',
                                fontWeight: 700,
                                color: GEN_COLORS[genIdx],
                              }}
                            >
                              P{p}
                            </motion.div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                  {/* Aging direction indicator */}
                  <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: '6px', padding: '4px 14px' }}>
                    <ArrowDown size={12} color="var(--text-3)" />
                    <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>
                      Aging direction: pages shift downward toward Gen 3 (eviction zone)
                    </span>
                  </div>
                </div>
              ) : (
                <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '20px 0' }}>
                  Awaiting simulation…
                </div>
              )}
            </Card>

            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
                Step Log
              </div>
              <StepLog log={displayLog} />
            </Card>
          </motion.div>
        )}

        {activeTab === 'generations' && (
          <motion.div
            key="generations"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '4px' }}>
                Generation Distribution
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '16px' }}>
                Page count per generation at the current simulation step. Gen 0 = youngest (most recently accessed).
              </div>
              {sim.result ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={genChartData} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
                    <XAxis dataKey="name" stroke="var(--text-2)" fontSize={12} />
                    <YAxis stroke="var(--text-2)" fontSize={12} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-1)', fontSize: '12px' }}
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    />
                    <Bar dataKey="pages" radius={[4, 4, 0, 0]} label={{ position: 'top', fontSize: 11, fill: 'var(--text-2)' }}>
                      {genChartData.map((_, i) => (
                        <Cell key={i} fill={GEN_COLORS[i]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '40px', textAlign: 'center' }}>
                  Run the simulation to see generation distribution.
                </div>
              )}
            </Card>

            {/* Generation flow diagram */}
            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '16px' }}>
                Generational Aging Flow
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0', flexWrap: 'wrap' }}>
                {[
                  { label: 'Gen 0', sub: 'Page Access\n(Promotion)', color: '#10b981' },
                  { label: 'Gen 1', sub: 'After 1 aging\npass', color: '#60a5fa' },
                  { label: 'Gen 2', sub: 'After 2 aging\npasses', color: '#f59e0b' },
                  { label: 'Gen 3', sub: 'Eviction\nCandidates', color: '#ef4444' },
                ].map((g, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                    <div
                      style={{
                        padding: '12px 16px',
                        background: GEN_BG[i],
                        border: `1px solid ${GEN_BORDER[i]}`,
                        borderRadius: '8px',
                        textAlign: 'center',
                        minWidth: '100px',
                      }}
                    >
                      <div style={{ fontSize: '14px', fontWeight: 700, color: g.color }}>{g.label}</div>
                      <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '4px', whiteSpace: 'pre-line' }}>{g.sub}</div>
                    </div>
                    {i < 3 && (
                      <div style={{ padding: '0 8px', color: 'var(--text-3)', fontSize: '18px' }}>→</div>
                    )}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '14px', fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--text-2)' }}>Hit:</strong> page moves back to Gen 0 (promotion). &nbsp;
                <strong style={{ color: 'var(--text-2)' }}>Aging:</strong> all pages shift Gen+1 periodically. &nbsp;
                <strong style={{ color: 'var(--text-2)' }}>Eviction:</strong> victim chosen from highest gen (LRU within gen).
              </div>
            </Card>
          </motion.div>
        )}

        {activeTab === 'theory' && (
          <motion.div
            key="theory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card>
              <MGLRUTheoryContent />
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function MGLRUTheoryContent() {
  const [tab, setTab] = useState<'theory' | 'complexity' | 'viva'>('theory');
  const tabs = [
    { id: 'theory' as const, label: 'Theory' },
    { id: 'complexity' as const, label: 'Complexity' },
    { id: 'viva' as const, label: 'Viva Points' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', gap: '2px', borderBottom: '1px solid var(--border)', marginBottom: '14px' }}>
        {tabs.map((t) => {
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              id={`mglru-theory-${t.id}`}
              onClick={() => setTab(t.id)}
              style={{
                padding: '6px 12px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${isActive ? '#10b981' : 'transparent'}`,
                color: isActive ? '#10b981' : 'var(--text-2)',
                fontSize: '12px',
                fontWeight: isActive ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 0.15s',
                marginBottom: '-1px',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'theory' && (
        <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.8 }}>
          <p style={{ marginBottom: '12px' }}>
            <strong style={{ color: '#10b981' }}>MG-LRU (Multi-Generational LRU)</strong> was introduced into
            the Linux kernel (v6.1) to address the O(n) scalability bottleneck of traditional LRU for systems
            with large amounts of memory.
          </p>
          <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
            <strong style={{ color: '#10b981', display: 'block', marginBottom: '6px' }}>Key Advantage Over LRU:</strong>
            <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Traditional LRU must scan entire list to find the LRU page — expensive for large memories</li>
              <li>MG-LRU only scans the oldest generation — much smaller working set per pass</li>
              <li>Background aging runs lazily — not triggered on every page access</li>
              <li>Better adapted to mixed hot/cold workloads common in real systems</li>
            </ul>
          </div>
          <p style={{ marginBottom: '8px' }}>
            <strong style={{ color: 'var(--text-1)' }}>Promotion:</strong> When a page is accessed (hit), it
            is immediately promoted to Generation 0 (youngest). This prevents recently-used pages from being
            evicted due to stale timestamps.
          </p>
          <p>
            <strong style={{ color: 'var(--text-1)' }}>Aging:</strong> Periodically, all pages shift one
            generation older. This is done lazily (every N references) rather than on every access, reducing
            overhead. Pages that survive multiple aging passes end up in Gen 3 and become eviction candidates.
          </p>
        </div>
      )}

      {tab === 'complexity' && (
        <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Time per Access (Hit)', value: 'O(1)', note: 'Move page to Gen 0 — direct slot update' },
              { label: 'Time per Fault (Eviction)', value: 'O(f)', note: 'Scan all frames to find oldest-gen LRU page' },
              { label: 'Aging Pass', value: 'O(f)', note: 'Increment generation of all loaded pages' },
              { label: 'Aging Frequency', value: 'O(n/k)', note: 'k = aging interval (every k references)' },
              { label: 'Space Complexity', value: 'O(f)', note: 'One MGPage record per frame slot' },
              { label: 'Total Time', value: 'O(n × f)', note: 'Dominant factor is fault-time frame scan' },
            ].map((item) => (
              <div key={item.label} style={{ padding: '10px', background: 'var(--bg-3)', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-1)', fontWeight: 600 }}>{item.label}</span>
                  <code style={{ color: '#10b981', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>{item.value}</code>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '4px' }}>{item.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'viva' && (
        <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { q: 'What problem does MG-LRU solve that traditional LRU cannot?', a: 'Traditional LRU requires an O(n) scan of all pages to find the LRU victim. MG-LRU limits eviction search to the oldest generation, which is much smaller, making it O(f/4) on average.' },
              { q: 'What happens to a page when it is accessed (cache hit) in MG-LRU?', a: 'The page is immediately promoted to Generation 0 (the youngest generation), resetting its "age" and protecting it from eviction.' },
              { q: 'What is the aging mechanism and why is it done lazily?', a: 'Aging shifts all pages one generation older (Gen 0→1, 1→2, 2→3). It\'s done lazily (every N references) rather than on every access to reduce per-access overhead — the same philosophy used in Linux\'s background kswapd daemon.' },
              { q: 'From which generation are victims selected, and how is a tie broken?', a: 'Victims are selected from the oldest non-empty generation (Gen 3 first, then Gen 2, etc.). Within a generation, LRU order (minimum lastAccessTime) breaks ties.' },
            ].map((item, i) => (
              <div key={i} style={{ padding: '10px 12px', background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '6px' }}>
                <div style={{ color: '#10b981', fontWeight: 600, marginBottom: '4px' }}>Q: {item.q}</div>
                <div style={{ color: 'var(--text-2)' }}>A: {item.a}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
