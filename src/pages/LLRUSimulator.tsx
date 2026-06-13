import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Snowflake, Target } from 'lucide-react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ZAxis,
} from 'recharts';
import { runLLRU } from '../algorithms/llru';
import { Card } from '../components/ui/Card';
import { SimConfig } from '../components/simulator/SimConfig';
import { SimControls } from '../components/simulator/SimControls';
import { RefStringRow } from '../components/simulator/RefStringRow';
import { FrameRow } from '../components/simulator/FrameRow';
import { StepLog } from '../components/simulator/StepLog';
import { useSimulatorControls } from '../hooks/useSimulatorControls';
import type { LLRUScoreEntry } from '../types';

// ── Score bar component for each page ──
function ScoreBar({
  entry,
  maxScore,
  isVictim,
}: {
  entry: LLRUScoreEntry;
  maxScore: number;
  isVictim: boolean;
}) {
  const pct = maxScore > 0 ? (entry.score / maxScore) * 100 : 0;
  const isHot = entry.status === 'hot';
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      style={{
        padding: '8px 12px',
        background: isVictim
          ? 'rgba(239,68,68,0.08)'
          : isHot
          ? 'rgba(245,158,11,0.06)'
          : 'rgba(96,165,250,0.06)',
        border: `1px solid ${
          isVictim
            ? 'rgba(239,68,68,0.3)'
            : isHot
            ? 'rgba(245,158,11,0.25)'
            : 'rgba(96,165,250,0.25)'
        }`,
        borderRadius: '6px',
        marginBottom: '6px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isHot ? (
            <Flame size={11} color="#f59e0b" />
          ) : (
            <Snowflake size={11} color="#60a5fa" />
          )}
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              fontWeight: 700,
              color: isHot ? '#f59e0b' : '#60a5fa',
            }}
          >
            P{entry.page}
          </span>
          <span
            style={{
              background: isHot ? 'rgba(245,158,11,0.15)' : 'rgba(96,165,250,0.15)',
              color: isHot ? '#f59e0b' : '#60a5fa',
              border: `1px solid ${isHot ? 'rgba(245,158,11,0.3)' : 'rgba(96,165,250,0.3)'}`,
              borderRadius: '999px',
              padding: '1px 6px',
              fontSize: '9px',
              fontWeight: 700,
              textTransform: 'uppercase' as const,
            }}
          >
            {entry.status}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '12px', fontSize: '11px' }}>
          <span style={{ color: 'var(--text-3)' }}>
            Accesses: <span style={{ color: 'var(--text-1)', fontFamily: 'var(--font-mono)' }}>{entry.accessCount}</span>
          </span>
          <span style={{ color: 'var(--text-3)' }}>
            Score: <span style={{ color: 'var(--text-1)', fontFamily: 'var(--font-mono)' }}>{entry.score.toFixed(4)}</span>
          </span>
          {isVictim && (
            <span style={{ color: 'var(--fault)', fontWeight: 700 }}>← VICTIM</span>
          )}
        </div>
      </div>
      {/* Score bar */}
      <div
        style={{
          height: '4px',
          background: 'rgba(255,255,255,0.06)',
          borderRadius: '2px',
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.3 }}
          style={{
            height: '100%',
            background: isVictim
              ? 'var(--fault)'
              : isHot
              ? '#f59e0b'
              : '#60a5fa',
            borderRadius: '2px',
          }}
        />
      </div>
    </motion.div>
  );
}

export function LLRUSimulator() {
  const sim = useSimulatorControls();
  const [activeTab, setActiveTab] = useState<'simulation' | 'scores' | 'theory'>('simulation');

  function handleRun(refStr: number[], frames: number) {
    const result = runLLRU(refStr, frames);
    sim.run(result);
    setActiveTab('simulation');
  }

  const displayLog = sim.result ? sim.result.log.slice(0, sim.currentStep + 1) : [];
  const memory = sim.currentEntry?.memorySnapshot ?? [];
  const frames = sim.result?.log[0]?.memorySnapshot.length ?? 3;
  const hits = displayLog.filter((s) => s.type === 'hit').length;
  const faults = displayLog.filter((s) => s.type === 'fault').length;
  const hitRate = displayLog.length > 0 ? ((hits / displayLog.length) * 100).toFixed(1) : '—';

  // Current score snapshot
  const scores: LLRUScoreEntry[] = sim.currentEntry?.llruScores ?? [];
  const maxScore = scores.reduce((m, s) => Math.max(m, s.score), 0);
  const hotPages = scores.filter((s) => s.status === 'hot');
  const coldPages = scores.filter((s) => s.status === 'cold');

  // Victim = page with lowest score (only when all frames full)
  const victimPage = sim.currentEntry?.type === 'fault' && sim.currentEntry.replaced !== null
    ? sim.currentEntry.replaced
    : null;

  // Build score history for scatter plot
  const scatterData = sim.result
    ? sim.result.log
        .slice(0, sim.currentStep + 1)
        .flatMap((step) =>
          (step.llruScores ?? []).map((e) => ({
            step: step.stepIndex,
            page: e.page,
            score: e.score,
            hot: e.status === 'hot' ? 1 : 0,
          }))
        )
    : [];

  const hotScatter = scatterData.filter((d) => d.hot === 1);
  const coldScatter = scatterData.filter((d) => d.hot === 0);

  const tabs = [
    { id: 'simulation' as const, label: 'Simulation' },
    { id: 'scores' as const, label: 'Score Analysis' },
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
              background: 'linear-gradient(135deg, rgba(245,158,11,0.3), rgba(96,165,250,0.3))',
              borderRadius: '8px',
              border: '1px solid rgba(245,158,11,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Target size={16} color="#f59e0b" />
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-1)' }}>
              LLRU — Locality-Aware LRU
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '1px' }}>
              Research Paper: "Locality-Aware Replacement Algorithm in Flash Memory" (JISE)
            </div>
          </div>
        </div>

        {/* Live hot/cold summary */}
        {sim.result && (
          <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
            <div
              style={{
                flex: 1,
                padding: '8px 12px',
                background: 'rgba(245,158,11,0.06)',
                border: '1px solid rgba(245,158,11,0.2)',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Flame size={14} color="#f59e0b" />
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: '#f59e0b' }}>{hotPages.length}</div>
                <div style={{ fontSize: '9px', color: 'var(--text-3)', textTransform: 'uppercase' }}>Hot Pages</div>
              </div>
            </div>
            <div
              style={{
                flex: 1,
                padding: '8px 12px',
                background: 'rgba(96,165,250,0.06)',
                border: '1px solid rgba(96,165,250,0.2)',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Snowflake size={14} color="#60a5fa" />
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: '#60a5fa' }}>{coldPages.length}</div>
                <div style={{ fontSize: '9px', color: 'var(--text-3)', textTransform: 'uppercase' }}>Cold Pages</div>
              </div>
            </div>
            <div
              style={{
                flex: 1,
                padding: '8px 12px',
                background: 'var(--bg-3)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
              }}
            >
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: 'var(--text-1)' }}>
                {scores.length > 0 ? (scores.reduce((s, e) => s + e.score, 0) / scores.length).toFixed(4) : '—'}
              </div>
              <div style={{ fontSize: '9px', color: 'var(--text-3)', textTransform: 'uppercase' }}>Avg Score</div>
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
              id={`llru-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${isActive ? '#f59e0b' : 'transparent'}`,
                color: isActive ? '#f59e0b' : 'var(--text-2)',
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

                {/* Score formula reminder */}
                <div style={{ marginTop: '14px', padding: '8px 12px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '6px', fontSize: '11px' }}>
                  <div style={{ color: 'var(--text-3)', marginBottom: '3px' }}>Replacement Score Formula:</div>
                  <code style={{ color: '#f59e0b', fontFamily: 'var(--font-mono)' }}>
                    score = 0.7 × recency + 0.3 × frequency
                  </code>
                  <div style={{ color: 'var(--text-3)', marginTop: '3px', fontSize: '10px' }}>Lowest score = eviction victim</div>
                </div>
              </Card>
            </div>

            {/* Frame state */}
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

            {/* Hot/Cold page panels */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <Card>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                  <Flame size={13} color="#f59e0b" />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#f59e0b' }}>Hot Pages</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>(access ≥ 2)</span>
                </div>
                {scores.length === 0 ? (
                  <div style={{ color: 'var(--text-3)', fontSize: '12px' }}>No pages yet.</div>
                ) : hotPages.length === 0 ? (
                  <div style={{ color: 'var(--text-3)', fontSize: '12px' }}>No hot pages at this step.</div>
                ) : (
                  hotPages.map((e) => (
                    <ScoreBar key={e.page} entry={e} maxScore={maxScore} isVictim={e.page === victimPage} />
                  ))
                )}
              </Card>
              <Card>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                  <Snowflake size={13} color="#60a5fa" />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#60a5fa' }}>Cold Pages</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>(access &lt; 2)</span>
                </div>
                {scores.length === 0 ? (
                  <div style={{ color: 'var(--text-3)', fontSize: '12px' }}>No pages yet.</div>
                ) : coldPages.length === 0 ? (
                  <div style={{ color: 'var(--text-3)', fontSize: '12px' }}>No cold pages at this step.</div>
                ) : (
                  coldPages.map((e) => (
                    <ScoreBar key={e.page} entry={e} maxScore={maxScore} isVictim={e.page === victimPage} />
                  ))
                )}
              </Card>
            </div>

            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
                Step Log
              </div>
              <StepLog log={displayLog} />
            </Card>
          </motion.div>
        )}

        {activeTab === 'scores' && (
          <motion.div
            key="scores"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '4px' }}>
                Score Distribution (Step × Score)
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '16px' }}>
                Scatter plot showing each page's score over time. Hot pages (orange) generally have higher scores and are protected from eviction.
              </div>
              {scatterData.length === 0 ? (
                <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '40px', textAlign: 'center' }}>
                  Run the simulation to see score distribution.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="step" name="Step" stroke="var(--text-2)" fontSize={11} label={{ value: 'Step', position: 'insideBottom', offset: -2, fontSize: 10, fill: 'var(--text-3)' }} />
                    <YAxis dataKey="score" name="Score" stroke="var(--text-2)" fontSize={11} tickFormatter={(v) => v.toFixed(2)} />
                    <ZAxis range={[30, 30]} />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-1)', fontSize: '12px' }}
                      formatter={(v: any, name: any): [string, string] => [
                        name === 'Score' ? Number(v).toFixed(4) : `P${v}`,
                        String(name),
                      ]}
                    />
                    <Scatter name="Hot Pages" data={hotScatter} fill="#f59e0b" opacity={0.8} />
                    <Scatter name="Cold Pages" data={coldScatter} fill="#60a5fa" opacity={0.8} />
                  </ScatterChart>
                </ResponsiveContainer>
              )}
              <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-3)' }}>
                <span style={{ color: '#f59e0b' }}>● Hot Pages</span>
                <span style={{ marginLeft: '12px', color: '#60a5fa' }}>● Cold Pages</span>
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
              <LLRUTheoryContent />
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function LLRUTheoryContent() {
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
              id={`llru-theory-${t.id}`}
              onClick={() => setTab(t.id)}
              style={{
                padding: '6px 12px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${isActive ? '#f59e0b' : 'transparent'}`,
                color: isActive ? '#f59e0b' : 'var(--text-2)',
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
            <strong style={{ color: '#f59e0b' }}>LLRU (Locality-Aware LRU)</strong> extends traditional LRU
            by incorporating{' '}
            <strong style={{ color: 'var(--text-1)' }}>frequency</strong> (how often a page is accessed)
            alongside{' '}
            <strong style={{ color: 'var(--text-1)' }}>recency</strong> (how recently it was accessed).
          </p>
          <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
            <strong style={{ color: '#f59e0b', display: 'block', marginBottom: '6px' }}>Replacement Score Formula:</strong>
            <code style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-1)', display: 'block' }}>
              score = (0.7 × recencyScore) + (0.3 × frequencyScore)
            </code>
            <div style={{ marginTop: '8px', fontSize: '12px' }}>
              <div>recencyScore = 1 / (currentStep − lastAccessTime + 1)</div>
              <div>frequencyScore = accessCount / maxAccessCountInMemory</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
            <div style={{ padding: '10px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <Flame size={12} color="#f59e0b" />
                <span style={{ color: '#f59e0b', fontWeight: 600, fontSize: '12px' }}>Hot Pages</span>
              </div>
              <div style={{ fontSize: '12px' }}>accessCount ≥ 2. High locality — likely to be re-accessed. Protected from early eviction by higher frequency score.</div>
            </div>
            <div style={{ padding: '10px', background: 'rgba(96,165,250,0.06)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <Snowflake size={12} color="#60a5fa" />
                <span style={{ color: '#60a5fa', fontWeight: 600, fontSize: '12px' }}>Cold Pages</span>
              </div>
              <div style={{ fontSize: '12px' }}>accessCount &lt; 2. Low locality — first-access pages that may not be needed again. Primary eviction candidates.</div>
            </div>
          </div>
          <p>
            <strong style={{ color: 'var(--text-1)' }}>Paper Origin:</strong> Originally designed for NAND
            Flash memory where write operations are expensive. Hot/Cold classification minimized write wear.
            For educational purposes, we simplify by ignoring actual disk writes and focus on the
            recency+frequency scoring concept.
          </p>
        </div>
      )}

      {tab === 'complexity' && (
        <div style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: 1.8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Time Complexity', value: 'O(n × f)', note: 'Scan all frames per fault to compute scores' },
              { label: 'Space Complexity', value: 'O(f)', note: 'One LLRUPage record per frame slot' },
              { label: 'Score Computation', value: 'O(f)', note: 'Compute score for all f pages, find minimum' },
              { label: 'Hot/Cold Classification', value: 'O(1)', note: 'Simple threshold comparison per access' },
              { label: 'Frequency Normalization', value: 'O(f)', note: 'Find maxAccessCount across all loaded pages' },
            ].map((item) => (
              <div key={item.label} style={{ padding: '10px', background: 'var(--bg-3)', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-1)', fontWeight: 600 }}>{item.label}</span>
                  <code style={{ color: '#f59e0b', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>{item.value}</code>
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
              { q: 'How does LLRU differ from standard LRU?', a: 'LRU only considers recency (last access time). LLRU combines recency (weight 0.7) AND frequency (weight 0.3) into a single score, protecting frequently-accessed hot pages even if they weren\'t accessed most recently.' },
              { q: 'Why is recency weighted more heavily (0.7) than frequency (0.3)?', a: 'Temporal locality (recency) is the dominant predictor of future access in most workloads. Frequency provides a secondary signal to protect hot pages from single-flush scenarios where all pages are accessed once.' },
              { q: 'What is the significance of the hot/cold classification threshold (accessCount ≥ 2)?', a: 'Pages accessed only once are likely one-time accesses (scanning behavior). Pages accessed twice or more show evidence of temporal locality — they are "warm" enough to be classified as hot and given higher scores.' },
              { q: 'How is the victim page selected in LLRU?', a: 'The page with the LOWEST combined score is evicted. Low recency (old access) and low frequency (few accesses) both reduce the score. A new page (accessCount=1, cold) typically has the lowest score if several pages are competing.' },
            ].map((item, i) => (
              <div key={i} style={{ padding: '10px 12px', background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: '6px' }}>
                <div style={{ color: '#f59e0b', fontWeight: 600, marginBottom: '4px' }}>Q: {item.q}</div>
                <div style={{ color: 'var(--text-2)' }}>A: {item.a}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
