import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { runLPR } from '../algorithms/lpr';
import { Card } from '../components/ui/Card';
import { SimConfig } from '../components/simulator/SimConfig';
import { SimControls } from '../components/simulator/SimControls';
import { RefStringRow } from '../components/simulator/RefStringRow';
import { FrameRow } from '../components/simulator/FrameRow';
import { StepLog } from '../components/simulator/StepLog';
import { useSimulatorControls } from '../hooks/useSimulatorControls';

// ── Custom tooltip for weight chart ──
function WeightTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'var(--bg-3)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        padding: '8px 12px',
        fontSize: '12px',
        color: 'var(--text-1)',
      }}
    >
      <div style={{ marginBottom: '4px', color: 'var(--text-3)' }}>Step {label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} style={{ color: p.color, fontFamily: 'var(--font-mono)' }}>
          {p.name}: {(p.value * 100).toFixed(1)}%
        </div>
      ))}
    </div>
  );
}

export function LPRSimulator() {
  const sim = useSimulatorControls();
  const [activeTab, setActiveTab] = useState<'simulation' | 'weights' | 'theory'>('simulation');

  function handleRun(refStr: number[], frames: number) {
    const result = runLPR(refStr, frames);
    sim.run(result);
    setActiveTab('simulation');
  }

  const displayLog = sim.result ? sim.result.log.slice(0, sim.currentStep + 1) : [];
  const memory = sim.currentEntry?.memorySnapshot ?? [];
  const frames = sim.result?.log[0]?.memorySnapshot.length ?? 3;
  const hits = displayLog.filter((s) => s.type === 'hit').length;
  const faults = displayLog.filter((s) => s.type === 'fault').length;
  const hitRate = displayLog.length > 0 ? ((hits / displayLog.length) * 100).toFixed(1) : '—';

  // Current LPR weights
  const currentWeights = sim.currentEntry?.lprWeights ?? {
    lruWeight: 0.5,
    mruWeight: 0.5,
    activePolicy: 'LRU' as const,
  };

  // Weight chart data: one entry per completed step
  const weightChartData = sim.result
    ? sim.result.log
        .slice(0, sim.currentStep + 1)
        .map((step, idx) => ({
          step: idx + 1,
          LRU: step.lprWeights?.lruWeight ?? 0.5,
          MRU: step.lprWeights?.mruWeight ?? 0.5,
          policy: step.lprWeights?.activePolicy ?? 'LRU',
        }))
    : [];

  // Policy switch events (when policy changes between consecutive steps)
  const policyChanges: number[] = [];
  for (let i = 1; i < weightChartData.length; i++) {
    if (weightChartData[i].policy !== weightChartData[i - 1].policy) {
      policyChanges.push(weightChartData[i].step);
    }
  }

  const tabs = [
    { id: 'simulation' as const, label: 'Simulation' },
    { id: 'weights' as const, label: 'Weight Graph' },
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
              background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.3))',
              borderRadius: '8px',
              border: '1px solid rgba(139,92,246,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Brain size={16} color="#8b5cf6" />
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-1)' }}>
              LPR — Learning-Based Page Replacement
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '1px' }}>
              Research Paper: "Learning-based Page Replacement for Efficient I/O Processing" (2025)
            </div>
          </div>
        </div>

        {/* Live weight indicators */}
        {sim.result && (
          <div
            style={{
              display: 'flex',
              gap: '12px',
              marginTop: '14px',
              padding: '10px 14px',
              background: 'rgba(139,92,246,0.06)',
              border: '1px solid rgba(139,92,246,0.2)',
              borderRadius: '8px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <TrendingDown size={13} color="#60a5fa" />
              <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>LRU Weight:</span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: currentWeights.activePolicy === 'LRU' ? '#60a5fa' : 'var(--text-2)',
                }}
              >
                {(currentWeights.lruWeight * 100).toFixed(1)}%
              </span>
            </div>
            <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <TrendingUp size={13} color="#f472b6" />
              <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>MRU Weight:</span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: currentWeights.activePolicy === 'MRU' ? '#f472b6' : 'var(--text-2)',
                }}
              >
                {(currentWeights.mruWeight * 100).toFixed(1)}%
              </span>
            </div>
            <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Activity size={13} color="#10b981" />
              <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>Active Policy:</span>
              <span
                style={{
                  background: currentWeights.activePolicy === 'LRU'
                    ? 'rgba(96,165,250,0.15)'
                    : 'rgba(244,114,182,0.15)',
                  color: currentWeights.activePolicy === 'LRU' ? '#60a5fa' : '#f472b6',
                  border: `1px solid ${currentWeights.activePolicy === 'LRU' ? 'rgba(96,165,250,0.3)' : 'rgba(244,114,182,0.3)'}`,
                  borderRadius: '999px',
                  padding: '1px 8px',
                  fontSize: '11px',
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {currentWeights.activePolicy}
              </span>
            </div>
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
              id={`lpr-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${isActive ? '#8b5cf6' : 'transparent'}`,
                color: isActive ? '#8b5cf6' : 'var(--text-2)',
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
            {/* Reference string + Results */}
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

                {/* Policy switches count */}
                {policyChanges.length > 0 && (
                  <div
                    style={{
                      marginTop: '14px',
                      padding: '8px 12px',
                      background: 'rgba(139,92,246,0.08)',
                      border: '1px solid rgba(139,92,246,0.2)',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  >
                    <span style={{ color: 'var(--text-3)' }}>Policy switches: </span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: '#8b5cf6', fontWeight: 700 }}>
                      {policyChanges.length}
                    </span>
                    <span style={{ color: 'var(--text-3)', marginLeft: '8px' }}>
                      (at steps {policyChanges.slice(0, 5).join(', ')}{policyChanges.length > 5 ? '…' : ''})
                    </span>
                  </div>
                )}
              </Card>
            </div>

            {/* Frame state + Step log */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <Card>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
                  Frame State
                </div>
                {sim.result ? (
                  <FrameRow
                    memorySnapshot={memory}
                    currentStep={sim.currentStep}
                    log={sim.result.log}
                    frameCount={frames}
                  />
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
            </div>
          </motion.div>
        )}

        {activeTab === 'weights' && (
          <motion.div
            key="weights"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '4px' }}>
                Adaptive Weight Evolution
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '16px' }}>
                Tracks how LRU and MRU weights change over time as the algorithm learns from eviction outcomes.
                Vertical dashed lines mark policy switches.
              </div>

              {weightChartData.length === 0 ? (
                <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '40px', textAlign: 'center' }}>
                  Run the simulation to see the weight evolution graph.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={weightChartData} margin={{ top: 10, right: 20, bottom: 5, left: -10 }}>
                    <XAxis
                      dataKey="step"
                      stroke="var(--text-2)"
                      fontSize={11}
                      label={{ value: 'Step', position: 'insideBottom', offset: -2, fontSize: 10, fill: 'var(--text-3)' }}
                    />
                    <YAxis
                      stroke="var(--text-2)"
                      fontSize={11}
                      domain={[0, 1]}
                      tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
                    />
                    <Tooltip content={<WeightTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: '12px', color: 'var(--text-2)' }}
                    />
                    {/* Reference line at 50% (equal weights) */}
                    <ReferenceLine y={0.5} stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
                    {/* Policy switch markers */}
                    {policyChanges.map((step) => (
                      <ReferenceLine
                        key={step}
                        x={step}
                        stroke="rgba(245,158,11,0.5)"
                        strokeDasharray="3 3"
                        label={{ value: '⇄', position: 'top', fontSize: 10, fill: '#f59e0b' }}
                      />
                    ))}
                    <Line
                      type="monotone"
                      dataKey="LRU"
                      stroke="#60a5fa"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: '#60a5fa' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="MRU"
                      stroke="#f472b6"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: '#f472b6' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </Card>

            {/* Policy switching timeline */}
            {policyChanges.length > 0 && (
              <Card>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
                  Policy Switching Timeline
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {weightChartData.map((d, idx) => {
                    const prevPolicy = idx > 0 ? weightChartData[idx - 1].policy : null;
                    const switched = prevPolicy !== null && d.policy !== prevPolicy;
                    return (
                      <div
                        key={d.step}
                        title={`Step ${d.step}: ${d.policy} active`}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '4px',
                          background: d.policy === 'LRU' ? 'rgba(96,165,250,0.15)' : 'rgba(244,114,182,0.15)',
                          border: switched
                            ? '2px solid #f59e0b'
                            : `1px solid ${d.policy === 'LRU' ? 'rgba(96,165,250,0.3)' : 'rgba(244,114,182,0.3)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '9px',
                          fontWeight: 700,
                          color: d.policy === 'LRU' ? '#60a5fa' : '#f472b6',
                          fontFamily: 'var(--font-mono)',
                          cursor: 'default',
                          position: 'relative',
                        }}
                      >
                        {d.policy}
                        {switched && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '-8px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              fontSize: '8px',
                              color: '#f59e0b',
                            }}
                          >
                            ⇄
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--text-3)' }}>
                  <span style={{ color: '#60a5fa' }}>■ LRU</span>
                  <span style={{ marginLeft: '12px', color: '#f472b6' }}>■ MRU</span>
                  <span style={{ marginLeft: '12px', color: '#f59e0b' }}>⇄ = policy switch event</span>
                </div>
              </Card>
            )}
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
              <LPRTheoryContent />
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function LPRTheoryContent() {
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
              id={`lpr-theory-${t.id}`}
              onClick={() => setTab(t.id)}
              style={{
                padding: '6px 12px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${isActive ? '#8b5cf6' : 'transparent'}`,
                color: isActive ? '#8b5cf6' : 'var(--text-2)',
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
            <strong style={{ color: '#8b5cf6' }}>LPR (Learning-Based Page Replacement)</strong> is a
            reinforcement-learning-inspired algorithm that dynamically selects between{' '}
            <strong style={{ color: 'var(--text-1)' }}>LRU</strong> and{' '}
            <strong style={{ color: 'var(--text-1)' }}>MRU</strong> policies based on past performance.
          </p>
          <div style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
            <strong style={{ color: '#8b5cf6', display: 'block', marginBottom: '6px' }}>Core Insight from Paper:</strong>
            <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>LRU works well for workloads with temporal locality (sequential access)</li>
              <li>MRU works better for cyclic/repetitive access patterns (scanning)</li>
              <li>No single policy dominates all workloads — adaptability is key</li>
            </ul>
          </div>
          <p style={{ marginBottom: '8px' }}>
            <strong style={{ color: 'var(--text-1)' }}>Reward Mechanism:</strong> When a recently evicted
            page is referenced again within a short window (lookahead = 3 steps), the algorithm concludes
            it made a bad eviction decision. It penalizes the policy that evicted the page and rewards the
            opposite policy by adjusting weights.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px' }}>
            <div style={{ padding: '10px', background: 'rgba(96,165,250,0.06)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: '6px' }}>
              <div style={{ color: '#60a5fa', fontWeight: 600, marginBottom: '4px', fontSize: '12px' }}>LRU Favored When:</div>
              <div style={{ fontSize: '12px' }}>Pages not recently used are unlikely to be needed again (temporal locality)</div>
            </div>
            <div style={{ padding: '10px', background: 'rgba(244,114,182,0.06)', border: '1px solid rgba(244,114,182,0.2)', borderRadius: '6px' }}>
              <div style={{ color: '#f472b6', fontWeight: 600, marginBottom: '4px', fontSize: '12px' }}>MRU Favored When:</div>
              <div style={{ fontSize: '12px' }}>Most recently used pages in a scan pattern won't be needed again soon</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'complexity' && (
        <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Time Complexity', value: 'O(n × (f + L))', note: 'n = ref length, f = frames, L = lookahead window' },
              { label: 'Space Complexity', value: 'O(f + n)', note: 'frame array + eviction history buffer' },
              { label: 'Learning Overhead', value: 'O(H) per step', note: 'H = eviction history size (bounded by n)' },
              { label: 'Weight Update', value: 'O(1)', note: 'constant time normalization' },
            ].map((item) => (
              <div key={item.label} style={{ padding: '10px', background: 'var(--bg-3)', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-1)', fontWeight: 600 }}>{item.label}</span>
                  <code style={{ color: '#8b5cf6', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>{item.value}</code>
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
              { q: 'What is the core innovation of LPR?', a: 'It uses adaptive weight-based policy selection — dynamically switching between LRU and MRU based on a reward signal from re-accessed evicted pages.' },
              { q: 'When does LPR prefer MRU over LRU?', a: 'When MRU\'s weight exceeds LRU\'s weight — typically after workloads show cyclic/scanning patterns where recently-used pages won\'t be needed again soon.' },
              { q: 'What is the "reward mechanism" in LPR?', a: 'If an evicted page is referenced again within the lookahead window, the opposite policy gets its weight increased (it would have kept that page), and the policy that evicted it gets penalized.' },
              { q: 'How are weights normalized?', a: 'After every weight update, divide each weight by (lruWeight + mruWeight) so they always sum to 1.0. This keeps them as probability-like values.' },
            ].map((item, i) => (
              <div key={i} style={{ padding: '10px 12px', background: 'rgba(139,92,246,0.04)', border: '1px solid rgba(139,92,246,0.15)', borderRadius: '6px' }}>
                <div style={{ color: '#8b5cf6', fontWeight: 600, marginBottom: '4px' }}>Q: {item.q}</div>
                <div style={{ color: 'var(--text-2)' }}>A: {item.a}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
