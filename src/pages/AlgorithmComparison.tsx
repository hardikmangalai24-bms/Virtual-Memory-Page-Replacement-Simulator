import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Scale, Trophy } from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Legend,
} from 'recharts';
import { useSimulator } from '../context/SimulatorContext';
import type { CompareResult } from '../types';
import { Card } from '../components/ui/Card';
import { SimConfig } from '../components/simulator/SimConfig';


/**
 * 6-algorithm color palette — each algorithm gets a distinct hue.
 * Order matches the order returned by runAllAlgorithms():
 * FIFO, LRU, Optimal, LPR, MG-LRU, LLRU
 */
const ALGO_COLORS = [
  '#00d4ff', // FIFO  — cyan (existing accent)
  '#b344ff', // LRU   — purple (existing accent3)
  '#10b981', // Optimal — emerald (existing hit)
  '#8b5cf6', // LPR   — violet
  '#3b82f6', // MG-LRU — blue
  '#f59e0b', // LLRU  — amber
];

const ALGO_DESCRIPTIONS: Record<string, string> = {
  FIFO: 'First-In, First-Out — classic queue-based eviction',
  LRU: 'Least Recently Used — timestamp-based eviction',
  Optimal: 'Bélády\'s Algorithm — theoretical lower bound',
  LPR: 'Learning-Based — adaptive LRU/MRU switching (2025)',
  'MG-LRU': 'Multi-Generational — Linux kernel-inspired (2022)',
  LLRU: 'Locality-Aware — recency + frequency scoring',
};

export function AlgorithmComparison() {
  const { runAllAlgorithms, demoRefStr, demoFrames } = useSimulator();

  const [results, setResults] = useState<CompareResult[] | null>(null);
  const [currentRefStr, setCurrentRefStr] = useState(demoRefStr);
  const [currentFrames, setCurrentFrames] = useState(demoFrames);
  const [ranDemo, setRanDemo] = useState(false);

  // When navigated here via Quick Demo, auto-run
  useEffect(() => {
    if (!ranDemo) {
      const r = runAllAlgorithms(demoRefStr, demoFrames);
      setResults(r);
      setRanDemo(true);
    }
  }, []);

  function handleCompare(refStr: number[], frames: number) {
    setCurrentRefStr(refStr);
    setCurrentFrames(frames);
    const r = runAllAlgorithms(refStr, frames);
    setResults(r);
  }

  // Winner = fewest faults; tie-break = highest hit rate
  const winner = results
    ? results.reduce((b, r) =>
        r.faults < b.faults || (r.faults === b.faults && r.hitRate > b.hitRate) ? r : b
      )
    : null;

  const faultChart = results?.map((r) => ({ name: r.algorithm, faults: r.faults })) ?? [];
  const hitChart = results?.map((r) => ({ name: r.algorithm, hits: r.hitRate })) ?? [];

  // Radar chart: normalize each metric to 0–100 scale
  const radarData = results
    ? [
        {
          metric: 'Hit Rate',
          ...Object.fromEntries(results.map((r) => [r.algorithm, r.hitRate])),
        },
        {
          metric: 'Efficiency',
          ...Object.fromEntries(
            results.map((r) => [
              r.algorithm,
              // Efficiency = 100 - fault rate (higher is better)
              parseFloat((100 - r.faultRate).toFixed(1)),
            ])
          ),
        },
        {
          metric: 'Hits',
          ...Object.fromEntries(
            results.map((r) => [
              r.algorithm,
              results!.length > 0
                ? parseFloat(((r.hits / Math.max(...results!.map((x) => x.hits || 1))) * 100).toFixed(1))
                : 0,
            ])
          ),
        },
      ]
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
    >
      {/* Config */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Scale size={16} color="var(--accent)" />
          <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>
            Compare All 6 Algorithms
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-3)', marginLeft: '4px' }}>
            FIFO · LRU · Optimal · LPR · MG-LRU · LLRU
          </span>
        </div>
        <SimConfig
          onRun={handleCompare}
          onReset={() => setResults(null)}
        />
      </Card>

      {results && (
        <>
          {/* Best algorithm recommendation banner */}
          {winner && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                padding: '14px 18px',
                background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(16,185,129,0.04))',
                border: '1px solid rgba(16,185,129,0.3)',
                borderLeft: '4px solid var(--hit)',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <Trophy size={20} color="var(--hit)" />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--hit)' }}>
                  🏆 Best Algorithm: {winner.algorithm}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '2px' }}>
                  {ALGO_DESCRIPTIONS[winner.algorithm]} — {winner.faults} faults, {winner.hitRate}% hit rate
                </div>
              </div>
            </motion.div>
          )}

          {/* Algorithm cards — responsive grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: '12px',
            }}
          >
            {results.map((r, i) => (
              <motion.div
                key={r.algorithm}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  style={{
                    borderColor:
                      r.algorithm === winner?.algorithm
                        ? 'rgba(16,185,129,0.4)'
                        : undefined,
                    boxShadow:
                      r.algorithm === winner?.algorithm
                        ? '0 0 16px rgba(16,185,129,0.12)'
                        : undefined,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ fontSize: '14px', fontWeight: 700, color: ALGO_COLORS[i] }}>
                      {r.algorithm}
                    </span>
                    {r.algorithm === winner?.algorithm && (
                      <span
                        style={{
                          background: 'rgba(16,185,129,0.15)',
                          color: 'var(--hit)',
                          border: '1px solid rgba(16,185,129,0.3)',
                          borderRadius: '999px',
                          padding: '2px 8px',
                          fontSize: '9px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                        }}
                      >
                        🏆 BEST
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-3)', marginBottom: '10px', lineHeight: 1.4 }}>
                    {ALGO_DESCRIPTIONS[r.algorithm]}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[
                      { label: 'Faults', value: r.faults, color: 'var(--fault)' },
                      { label: 'Hits', value: r.hits, color: 'var(--hit)' },
                      { label: 'Hit Rate', value: `${r.hitRate}%`, color: 'var(--text-1)' },
                      { label: 'Fault Rate', value: `${r.faultRate}%`, color: 'var(--replaced)' },
                    ].map((stat) => (
                      <div key={stat.label}>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '18px',
                            fontWeight: 700,
                            color: stat.color,
                          }}
                        >
                          {stat.value}
                        </div>
                        <div
                          style={{
                            fontSize: '9px',
                            color: 'var(--text-3)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                          }}
                        >
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Charts — 3-column: fault bar, hit bar, radar */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            {/* Fault Count Bar */}
            <Card>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-1)',
                  marginBottom: '12px',
                }}
              >
                Fault Count
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={faultChart}
                  margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
                >
                  <XAxis dataKey="name" stroke="var(--text-2)" fontSize={10} />
                  <YAxis stroke="var(--text-2)" fontSize={10} />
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
                    {faultChart.map((_, i) => (
                      <Cell key={i} fill={ALGO_COLORS[i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Hit Rate Bar */}
            <Card>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-1)',
                  marginBottom: '12px',
                }}
              >
                Hit Rate %
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={hitChart}
                  margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
                >
                  <XAxis dataKey="name" stroke="var(--text-2)" fontSize={10} />
                  <YAxis stroke="var(--text-2)" fontSize={10} domain={[0, 100]} />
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
                  <Bar dataKey="hits" radius={[4, 4, 0, 0]}>
                    {hitChart.map((_, i) => (
                      <Cell key={i} fill={ALGO_COLORS[i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Radar Chart */}
            <Card>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-1)',
                  marginBottom: '12px',
                }}
              >
                Multi-Metric Radar
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="metric" stroke="var(--text-2)" fontSize={10} />
                  {results.map((r, i) => (
                    <Radar
                      key={r.algorithm}
                      name={r.algorithm}
                      dataKey={r.algorithm}
                      stroke={ALGO_COLORS[i]}
                      fill={ALGO_COLORS[i]}
                      fillOpacity={0.08}
                      strokeWidth={1.5}
                    />
                  ))}
                  <Legend wrapperStyle={{ fontSize: '9px', color: 'var(--text-2)' }} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-3)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      color: 'var(--text-1)',
                      fontSize: '11px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Detailed comparison table */}
          <Card>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--text-1)',
                marginBottom: '12px',
              }}
            >
              Detailed Comparison Table
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {[
                      'Algorithm',
                      'Type',
                      'Frames',
                      'Total',
                      'Faults',
                      'Hits',
                      'Hit Rate',
                      'Fault Rate',
                      'Verdict',
                    ].map((h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: 'left',
                          padding: '8px 10px',
                          fontSize: '10px',
                          fontWeight: 600,
                          color: 'var(--text-3)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => {
                    const isWinner = r.algorithm === winner?.algorithm;
                    const isResearch = ['LPR', 'MG-LRU', 'LLRU'].includes(r.algorithm);
                    return (
                      <tr
                        key={r.algorithm}
                        style={{
                          borderBottom: '1px solid var(--border)',
                          borderLeft: isWinner
                            ? '3px solid var(--hit)'
                            : '3px solid transparent',
                          background: isWinner
                            ? 'rgba(16,185,129,0.04)'
                            : 'transparent',
                        }}
                      >
                        <td
                          style={{
                            padding: '10px 10px',
                            fontWeight: 700,
                            color: ALGO_COLORS[i],
                          }}
                        >
                          {r.algorithm}
                        </td>
                        <td style={{ padding: '10px', fontSize: '10px' }}>
                          <span
                            style={{
                              background: isResearch
                                ? 'rgba(139,92,246,0.12)'
                                : 'rgba(255,255,255,0.06)',
                              color: isResearch ? '#8b5cf6' : 'var(--text-3)',
                              border: `1px solid ${isResearch ? 'rgba(139,92,246,0.2)' : 'var(--border)'}`,
                              borderRadius: '4px',
                              padding: '2px 6px',
                            }}
                          >
                            {isResearch ? 'Research' : 'Classic'}
                          </span>
                        </td>
                        <td
                          style={{
                            padding: '10px',
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--text-2)',
                          }}
                        >
                          {currentFrames}
                        </td>
                        <td
                          style={{
                            padding: '10px',
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--text-2)',
                          }}
                        >
                          {currentRefStr.length}
                        </td>
                        <td
                          style={{
                            padding: '10px',
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--fault)',
                            fontWeight: 700,
                          }}
                        >
                          {r.faults}
                        </td>
                        <td
                          style={{
                            padding: '10px',
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--hit)',
                            fontWeight: 700,
                          }}
                        >
                          {r.hits}
                        </td>
                        <td
                          style={{
                            padding: '10px',
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--text-1)',
                          }}
                        >
                          {r.hitRate}%
                        </td>
                        <td
                          style={{
                            padding: '10px',
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--replaced)',
                          }}
                        >
                          {r.faultRate}%
                        </td>
                        <td style={{ padding: '10px' }}>
                          {isWinner ? (
                            <span
                              style={{
                                color: 'var(--hit)',
                                fontWeight: 700,
                                fontSize: '12px',
                              }}
                            >
                              🏆 Best
                            </span>
                          ) : (
                            <span
                              style={{ color: 'var(--text-3)', fontSize: '12px' }}
                            >
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </motion.div>
  );
}
