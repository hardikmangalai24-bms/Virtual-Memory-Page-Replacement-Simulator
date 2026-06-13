import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { useSimulator } from '../context/SimulatorContext';
import { StatCard } from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import type { CompareResult } from '../types';


/**
 * 6-algorithm color palette — matches AlgorithmComparison.tsx order:
 * FIFO, LRU, Optimal, LPR, MG-LRU, LLRU
 */
const ALGO_COLORS = [
  '#00d4ff', // FIFO  — cyan
  '#00ff9d', // LRU   — green
  '#b344ff', // Optimal — purple
  '#8b5cf6', // LPR   — violet
  '#3b82f6', // MG-LRU — blue
  '#f59e0b', // LLRU  — amber
];

export function Dashboard() {
  const { demoRefStr, demoFrames, runAllAlgorithms } = useSimulator();
  const [results, setResults] = useState<CompareResult[]>([]);

  useEffect(() => {
    const r = runAllAlgorithms(demoRefStr, demoFrames);
    setResults(r);
  }, []);

  if (results.length === 0) return null;

  const winner = results.reduce((b, r) => (r.faults < b.faults ? r : b));

  const chartData = results.map((r) => ({ name: r.algorithm, faults: r.faults }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      {/* Row 1 — Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        <StatCard value={demoRefStr.length} label="Total Pages" index={0} />
        <StatCard value={winner.hits} label="Best Algo Hits" color="#00ff9d" index={1} />
        <StatCard value={winner.faults} label="Best Algo Faults" color="#ff6b6b" index={2} />
        <StatCard value={winner.algorithm} label="Best Algorithm" color="#00d4ff" index={3} />
      </div>


      {/* Row 2 — Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {/* Fault Comparison Bar Chart */}
        <Card>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '14px' }}>
            Fault Count Comparison
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
              <XAxis dataKey="name" stroke="var(--text-2)" fontSize={12} />
              <YAxis stroke="var(--text-2)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-3)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-1)',
                  fontSize: '12px',
                }}
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              />
              <Bar dataKey="faults" radius={[4, 4, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={ALGO_COLORS[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Hit Ratios */}
        <Card>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '14px' }}>
            Hit Rates
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '8px' }}>
            {results.map((r, i) => (
              <ProgressBar
                key={r.algorithm}
                value={r.hitRate}
                label={r.algorithm}
                color={ALGO_COLORS[i]}
              />
            ))}
          </div>
        </Card>
      </div>

      {/* Row 3 — Per-algorithm summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
        {results.map((r, i) => (
          <motion.div
            key={r.algorithm}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.08 }}
          >
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: ALGO_COLORS[i] }}>
                  {r.algorithm}
                </span>
                {r.algorithm === winner.algorithm && (
                  <span
                    style={{
                      background: 'rgba(16,185,129,0.15)',
                      color: 'var(--hit)',
                      border: '1px solid rgba(16,185,129,0.3)',
                      borderRadius: '999px',
                      padding: '2px 8px',
                      fontSize: '10px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    WINNER
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: 'var(--fault)' }}>
                    {r.faults}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Faults</div>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: 'var(--hit)' }}>
                    {r.hits}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hits</div>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: 'var(--text-1)' }}>
                    {r.hitRate}%
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hit Rate</div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Demo string info */}
      <Card>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
              Demo Reference String
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent)', letterSpacing: '0.05em' }}>
              {demoRefStr.join(' · ')}
            </div>
          </div>
          <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '16px' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
              Frames
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: 'var(--text-1)' }}>
              {demoFrames}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
