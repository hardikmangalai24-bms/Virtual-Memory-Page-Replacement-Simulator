import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Layers, Target, BookOpen, ChevronRight } from 'lucide-react';
import { Card } from '../components/ui/Card';

type ResearchTab = 'lpr' | 'mglru' | 'llru';

// ── SVG Workflow Diagrams ──

function LPRWorkflowDiagram() {
  return (
    <svg viewBox="0 0 500 200" style={{ width: '100%', maxWidth: '500px', fontFamily: 'var(--font-mono)' }}>
      {/* Step boxes */}
      {[
        { x: 10, label: 'Page Fault', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
        { x: 120, label: 'Get LRU &\nMRU Cand.', color: '#60a5fa', bg: 'rgba(96,165,250,0.15)' },
        { x: 240, label: 'Compare\nWeights', color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
        { x: 360, label: 'Evict\nVictim', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
      ].map((box, i) => (
        <g key={i}>
          <rect x={box.x} y={70} width={100} height={50} rx="6"
            fill={box.bg} stroke={box.color} strokeWidth="1" />
          {box.label.split('\n').map((line, li) => (
            <text key={li} x={box.x + 50} y={90 + li * 14} textAnchor="middle"
              fill={box.color} fontSize="10" fontWeight="600">
              {line}
            </text>
          ))}
          {i < 3 && (
            <path d={`M${box.x + 100},95 L${box.x + 118},95`}
              stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" markerEnd="url(#arr)" />
          )}
        </g>
      ))}
      {/* Reward feedback arrow */}
      <path d="M460,120 Q460,160 310,170 Q200,178 160,130"
        fill="none" stroke="rgba(16,185,129,0.6)" strokeWidth="1.5" strokeDasharray="4 3"
        markerEnd="url(#arr-green)" />
      <text x="310" y="185" textAnchor="middle" fill="rgba(16,185,129,0.8)" fontSize="9">
        Reward opposite if evicted page reappears
      </text>
      {/* Arrow markers */}
      <defs>
        <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="rgba(255,255,255,0.3)" />
        </marker>
        <marker id="arr-green" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="rgba(16,185,129,0.6)" />
        </marker>
      </defs>
      {/* Labels */}
      <text x="250" y="20" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11">
        LPR Algorithm Workflow
      </text>
    </svg>
  );
}

function MGLRUWorkflowDiagram() {
  const gens = ['Gen 0\n(Youngest)', 'Gen 1', 'Gen 2', 'Gen 3\n(Oldest)'];
  const colors = ['#10b981', '#60a5fa', '#f59e0b', '#ef4444'];
  const bgs = ['rgba(16,185,129,0.12)', 'rgba(96,165,250,0.12)', 'rgba(245,158,11,0.12)', 'rgba(239,68,68,0.12)'];
  return (
    <svg viewBox="0 0 500 200" style={{ width: '100%', maxWidth: '500px', fontFamily: 'var(--font-mono)' }}>
      <text x="250" y="18" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11">
        MG-LRU Generational Memory Structure
      </text>
      {gens.map((g, i) => (
        <g key={i}>
          <rect x={20 + i * 115} y={30} width={100} height={120} rx="6"
            fill={bgs[i]} stroke={colors[i]} strokeWidth="1" />
          {g.split('\n').map((line, li) => (
            <text key={li} x={70 + i * 115} y={50 + li * 14} textAnchor="middle"
              fill={colors[i]} fontSize="10" fontWeight="600">
              {line}
            </text>
          ))}
          {/* Page slots */}
          {[0, 1, 2].map((slot) => (
            <rect key={slot} x={30 + i * 115} y={80 + slot * 22} width={80} height={16} rx="3"
              fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          ))}
          {i < 3 && (
            <path d={`M${120 + i * 115},90 L${133 + i * 115},90`}
              stroke="rgba(255,255,255,0.2)" strokeWidth="1.5"
              markerEnd="url(#arr2)" />
          )}
        </g>
      ))}
      {/* Promotion arrow */}
      <path d="M70,30 Q70,10 150,10 Q250,10 300,10 L300,30"
        fill="none" stroke="rgba(16,185,129,0.5)" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="185" y="9" textAnchor="middle" fill="rgba(16,185,129,0.7)" fontSize="8">
        On HIT → promoted to Gen 0
      </text>
      {/* Eviction arrow */}
      <path d="M460,145 L490,145 L490,175 L10,175 L10,145"
        fill="none" stroke="rgba(239,68,68,0.4)" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="250" y="188" textAnchor="middle" fill="rgba(239,68,68,0.7)" fontSize="8">
        Eviction from Gen 3 (oldest) first
      </text>
      <defs>
        <marker id="arr2" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="rgba(255,255,255,0.2)" />
        </marker>
      </defs>
    </svg>
  );
}

function LLRUWorkflowDiagram() {
  return (
    <svg viewBox="0 0 500 200" style={{ width: '100%', maxWidth: '500px', fontFamily: 'var(--font-mono)' }}>
      <text x="250" y="18" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11">
        LLRU Score Computation Flow
      </text>
      {/* Score formula box */}
      <rect x="140" y="30" width="220" height="60" rx="6"
        fill="rgba(245,158,11,0.08)" stroke="rgba(245,158,11,0.3)" strokeWidth="1" />
      <text x="250" y="52" textAnchor="middle" fill="#f59e0b" fontSize="11" fontWeight="700">Score Formula</text>
      <text x="250" y="68" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="9">0.7 × recency + 0.3 × frequency</text>
      <text x="250" y="82" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8">Victim = page with lowest score</text>

      {/* Hot/Cold classification */}
      <rect x="30" y="120" width="160" height="50" rx="6"
        fill="rgba(245,158,11,0.08)" stroke="rgba(245,158,11,0.3)" strokeWidth="1" />
      <text x="110" y="140" textAnchor="middle" fill="#f59e0b" fontSize="10" fontWeight="700">🔥 Hot Page</text>
      <text x="110" y="155" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="9">accessCount ≥ 2</text>
      <text x="110" y="165" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8">Higher score → protected</text>

      <rect x="310" y="120" width="160" height="50" rx="6"
        fill="rgba(96,165,250,0.08)" stroke="rgba(96,165,250,0.3)" strokeWidth="1" />
      <text x="390" y="140" textAnchor="middle" fill="#60a5fa" fontSize="10" fontWeight="700">❄ Cold Page</text>
      <text x="390" y="155" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="9">accessCount &lt; 2</text>
      <text x="390" y="165" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8">Lower score → evict first</text>

      {/* Arrows */}
      <path d="M250,90 L150,120" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <path d="M250,90 L350,120" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
    </svg>
  );
}

// ── Research paper summary data ──
const RESEARCH_DATA = {
  lpr: {
    icon: <Brain size={18} color="#8b5cf6" />,
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.08)',
    border: 'rgba(139,92,246,0.25)',
    title: 'LPR — Learning-Based Page Replacement',
    paper: 'Learning-based Page Replacement Scheme for Efficient I/O Processing (2025)',
    journal: 'International Research Journal (2025)',
    keyIdea: 'Dynamically selects between LRU and MRU policies using adaptive weights updated by a reward/penalty mechanism. When an evicted page is re-referenced within a short window, the opposite policy is rewarded.',
    workflow: <LPRWorkflowDiagram />,
    contributions: [
      'No static policy assumption — adapts to any access pattern',
      'Reward signal based on eviction outcome (retroactive learning)',
      'Normalized weights ensure probabilistic policy selection',
      'O(LOOKAHEAD) extra overhead — negligible for small windows',
    ],
    pseudocode: `Init: lruWeight = mruWeight = 0.5
On page fault:
  lruCandidate = page with min lastUsed
  mruCandidate = page with max lastUsed
  policy = (lruWeight ≥ mruWeight) ? LRU : MRU
  victim = policy.candidate
  evict(victim), load(newPage)
  for each recent eviction within LOOKAHEAD:
    if evicted page == current page:
      reward opposite policy (weight += DELTA)
      penalize active policy (weight -= DELTA)
  normalize(lruWeight, mruWeight)`,
  },
  mglru: {
    icon: <Layers size={18} color="#10b981" />,
    color: '#10b981',
    bg: 'rgba(16,185,129,0.08)',
    border: 'rgba(16,185,129,0.25)',
    title: 'MG-LRU — Multi-Generational LRU',
    paper: 'Linux Multi-Generational LRU (Linux Kernel 6.1, 2022)',
    journal: 'Linux Kernel Development — Yu Zhao (Google)',
    keyIdea: 'Organizes memory pages into generations (0=youngest, 3=oldest). Page accesses promote pages to Gen 0. Background aging shifts pages toward Gen 3. Victims selected from oldest non-empty generation.',
    workflow: <MGLRUWorkflowDiagram />,
    contributions: [
      'Avoids O(n) full-list scan by confining eviction to oldest generation',
      'Lazy aging reduces per-access overhead significantly',
      'Natural separation of hot and cold pages across generations',
      'Scales linearly with memory size — critical for large RAM systems',
    ],
    pseudocode: `Init: 4 generations, agingInterval = n/5
On hit: promote page → Gen 0
Every agingInterval references:
  for each page in memory:
    page.generation = min(3, page.generation + 1)
On fault:
  if empty slot: load to Gen 0
  else: find victim in highest non-empty generation
         (LRU within generation as tiebreaker)
         evict victim, load new page to Gen 0`,
  },
  llru: {
    icon: <Target size={18} color="#f59e0b" />,
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.25)',
    title: 'LLRU — Locality-Aware LRU',
    paper: 'Locality-Aware Replacement Algorithm in Flash Memory',
    journal: 'Journal of Information Science and Engineering (JISE)',
    keyIdea: 'Combines recency and frequency into a single replacement score. Pages are classified as Hot (access ≥ 2) or Cold (access < 2). The page with the lowest score — indicating poor temporal and spatial locality — is evicted.',
    workflow: <LLRUWorkflowDiagram />,
    contributions: [
      'Addresses LRU\'s weakness against one-time scans (cache pollution)',
      'Frequency component protects repeatedly-accessed hot pages',
      '0.7/0.3 weight gives recency priority but prevents frequency starvation',
      'Hot/Cold classification improves prediction accuracy for real workloads',
    ],
    pseudocode: `On hit: page.accessCount++; page.lastAccess = step
            page.status = count ≥ 2 ? hot : cold
On fault:
  if empty slot: load page (count=1, status=cold)
  else:
    maxCount = max(p.accessCount for p in memory)
    for each page p in memory:
      recency = 1 / (step - p.lastAccess + 1)
      freq = p.accessCount / maxCount
      score = 0.7 × recency + 0.3 × freq
    victim = page with minimum score
    evict victim, load new page`,
  },
};

export function ResearchExtensions() {
  const [activeTab, setActiveTab] = useState<ResearchTab>('lpr');
  const data = RESEARCH_DATA[activeTab];

  const tabs: { id: ResearchTab; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'lpr', label: 'LPR', icon: <Brain size={13} />, color: '#8b5cf6' },
    { id: 'mglru', label: 'MG-LRU', icon: <Layers size={13} />, color: '#10b981' },
    { id: 'llru', label: 'LLRU', icon: <Target size={13} />, color: '#f59e0b' },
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(16,185,129,0.2), rgba(245,158,11,0.2))',
              borderRadius: '10px',
              border: '1px solid rgba(139,92,246,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BookOpen size={18} color="#8b5cf6" />
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-1)' }}>
              Research Extensions
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '2px' }}>
              Three research-paper-based page replacement algorithms — theory, workflows, and analysis
            </div>
          </div>
        </div>

        {/* Algorithm quick-nav cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginTop: '16px' }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`research-nav-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px',
                  background: isActive ? RESEARCH_DATA[tab.id].bg : 'var(--bg-3)',
                  border: `1px solid ${isActive ? RESEARCH_DATA[tab.id].border : 'var(--border)'}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.15s ease',
                  color: isActive ? tab.color : 'var(--text-2)',
                }}
              >
                <span style={{ color: tab.color }}>{tab.icon}</span>
                <span style={{ fontSize: '13px', fontWeight: isActive ? 700 : 400 }}>{tab.label}</span>
                {isActive && <ChevronRight size={12} style={{ marginLeft: 'auto', color: tab.color }} />}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Algorithm content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          {/* Paper info */}
          <Card>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  background: data.bg,
                  borderRadius: '10px',
                  border: `1px solid ${data.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {data.icon}
              </div>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: data.color, marginBottom: '4px' }}>
                  {data.title}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '2px' }}>
                  📄 {data.paper}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>
                  Published in: {data.journal}
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: '16px',
                padding: '12px 16px',
                background: data.bg,
                border: `1px solid ${data.border}`,
                borderRadius: '8px',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700, color: data.color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                Key Idea
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.7 }}>
                {data.keyIdea}
              </div>
            </div>
          </Card>

          {/* Workflow diagram */}
          <Card>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '16px' }}>
              Algorithm Workflow Diagram
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
              {data.workflow}
            </div>
          </Card>

          {/* Contributions + Pseudocode */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
                Key Contributions
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {data.contributions.map((c, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: '8px',
                      padding: '8px 10px',
                      background: data.bg,
                      border: `1px solid ${data.border}`,
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: 'var(--text-2)',
                      lineHeight: 1.5,
                    }}
                  >
                    <span style={{ color: data.color, flexShrink: 0, marginTop: '1px' }}>✦</span>
                    {c}
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
                Pseudocode
              </div>
              <pre
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: 'var(--text-2)',
                  background: 'var(--bg-3)',
                  border: '1px solid var(--border)',
                  borderLeft: `3px solid ${data.color}`,
                  borderRadius: '6px',
                  padding: '12px',
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.6,
                  overflowX: 'auto',
                }}
              >
                {data.pseudocode}
              </pre>
            </Card>
          </div>

          {/* Comparison overview */}
          <Card>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '14px' }}>
              Algorithm Comparison Overview
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Algorithm', 'Approach', 'Complexity', 'Best For', 'Weakness'].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: '8px 10px',
                          textAlign: 'left',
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
                  {[
                    {
                      algo: 'LPR',
                      color: '#8b5cf6',
                      approach: 'Adaptive LRU/MRU switching',
                      complexity: 'O(n × (f + L))',
                      best: 'Mixed workloads',
                      weak: 'Overhead of lookahead',
                    },
                    {
                      algo: 'MG-LRU',
                      color: '#10b981',
                      approach: 'Generational aging',
                      complexity: 'O(n × f)',
                      best: 'Large memories, mixed hot/cold',
                      weak: 'Aging interval tuning',
                    },
                    {
                      algo: 'LLRU',
                      color: '#f59e0b',
                      approach: 'Recency + frequency score',
                      complexity: 'O(n × f)',
                      best: 'Repeated access patterns',
                      weak: 'Score weight tuning needed',
                    },
                  ].map((row) => (
                    <tr key={row.algo} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px', fontWeight: 700, color: row.color }}>
                        {row.algo}
                      </td>
                      <td style={{ padding: '10px', color: 'var(--text-2)' }}>{row.approach}</td>
                      <td style={{ padding: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-2)' }}>{row.complexity}</td>
                      <td style={{ padding: '10px', color: 'var(--text-2)' }}>{row.best}</td>
                      <td style={{ padding: '10px', color: 'var(--text-3)' }}>{row.weak}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
