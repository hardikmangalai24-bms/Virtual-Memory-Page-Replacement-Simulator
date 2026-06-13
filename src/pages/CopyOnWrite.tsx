import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { InfoBox } from '../components/ui/InfoBox';


type PageColor = 'private' | 'shared' | 'cow' | 'write';

interface MemPage {
  label: string;
  parentColor: PageColor;
  childColor: PageColor;
}

const STEPS: {
  title: string;
  description: string;
  pages: MemPage[];
  hasChild: boolean;
}[] = [
  {
    title: 'Step 0 — Initial State',
    description: 'Parent process owns 5 memory pages (A–E). All pages are private to the parent. No child process exists yet.',
    hasChild: false,
    pages: [
      { label: 'A', parentColor: 'private', childColor: 'private' },
      { label: 'B', parentColor: 'private', childColor: 'private' },
      { label: 'C', parentColor: 'private', childColor: 'private' },
      { label: 'D', parentColor: 'private', childColor: 'private' },
      { label: 'E', parentColor: 'private', childColor: 'private' },
    ],
  },
  {
    title: 'Step 1 — fork() Called',
    description: 'Child process is created. Both parent and child now share the same physical pages (marked read-only). No copy is made — fork() is nearly instant.',
    hasChild: true,
    pages: [
      { label: 'A', parentColor: 'shared', childColor: 'shared' },
      { label: 'B', parentColor: 'shared', childColor: 'shared' },
      { label: 'C', parentColor: 'shared', childColor: 'shared' },
      { label: 'D', parentColor: 'shared', childColor: 'shared' },
      { label: 'E', parentColor: 'shared', childColor: 'shared' },
    ],
  },
  {
    title: 'Step 2 — Child Attempts Write to Page C',
    description: 'Child tries to write to Page C. Since the page is marked read-only (shared), this generates a protection fault. The OS intercepts.',
    hasChild: true,
    pages: [
      { label: 'A', parentColor: 'shared', childColor: 'shared' },
      { label: 'B', parentColor: 'shared', childColor: 'shared' },
      { label: 'C', parentColor: 'shared', childColor: 'write' },
      { label: 'D', parentColor: 'shared', childColor: 'shared' },
      { label: 'E', parentColor: 'shared', childColor: 'shared' },
    ],
  },
  {
    title: 'Step 3 — OS Copies Page C (COW)',
    description: 'The OS allocates a new physical frame and copies Page C into it. The child gets its own private copy. The parent\'s Page C is unchanged. 4 pages still shared.',
    hasChild: true,
    pages: [
      { label: 'A', parentColor: 'shared', childColor: 'shared' },
      { label: 'B', parentColor: 'shared', childColor: 'shared' },
      { label: 'C', parentColor: 'shared', childColor: 'cow' },
      { label: 'D', parentColor: 'shared', childColor: 'shared' },
      { label: 'E', parentColor: 'shared', childColor: 'shared' },
    ],
  },
  {
    title: 'Step 4 — Child Also Writes Page E',
    description: 'Child writes to Page E. Another COW copy is made. Now the child has 2 private pages (C, E) and 3 pages still shared with the parent.',
    hasChild: true,
    pages: [
      { label: 'A', parentColor: 'shared', childColor: 'shared' },
      { label: 'B', parentColor: 'shared', childColor: 'shared' },
      { label: 'C', parentColor: 'shared', childColor: 'cow' },
      { label: 'D', parentColor: 'shared', childColor: 'shared' },
      { label: 'E', parentColor: 'shared', childColor: 'cow' },
    ],
  },
];

const COLOR_STYLE: Record<PageColor, { bg: string; border: string; color: string; label: string }> = {
  private: { bg: 'rgba(124,58,237,0.15)', border: 'var(--accent2)', color: 'var(--accent2)', label: 'Private' },
  shared:  { bg: 'rgba(79,110,247,0.15)', border: 'var(--accent)',  color: 'var(--accent)',  label: 'Shared' },
  cow:     { bg: 'rgba(245,158,11,0.15)', border: 'var(--replaced)',color: 'var(--replaced)',label: 'COW Copy' },
  write:   { bg: 'rgba(239,68,68,0.15)',  border: 'var(--fault)',   color: 'var(--fault)',   label: 'Write!' },
};

function MemBlock({ label, color, isAnimating }: { label: string; color: PageColor; isAnimating?: boolean }) {
  const style = COLOR_STYLE[color];
  return (
    <motion.div
      animate={{ scale: isAnimating ? [1, 1.1, 1] : 1 }}
      transition={{ duration: 0.4 }}
      style={{
        width: '44px',
        height: '44px',
        borderRadius: '8px',
        background: style.bg,
        border: `2px solid ${style.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: '14px',
        fontWeight: 700,
        color: style.color,
        boxShadow: color === 'write' ? '0 0 10px rgba(239,68,68,0.4)' : 'none',
      }}
    >
      {label}
    </motion.div>
  );
}

export function CopyOnWrite() {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
    >
      {/* Main visualization */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>
              {current.title}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>
              Step {step + 1} / {STEPS.length}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              id="btn-cow-next"
              variant="primary"
              icon={<ChevronRight size={14} />}
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              disabled={step === STEPS.length - 1}
            >
              Next Step
            </Button>
            <Button
              id="btn-cow-reset"
              variant="ghost"
              icon={<RotateCcw size={14} />}
              onClick={() => setStep(0)}
            >
              Reset
            </Button>
          </div>
        </div>

        {/* Memory blocks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px 0' }}>
          {/* Parent process */}
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
              PARENT PROCESS
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {current.pages.map((page) => (
                <MemBlock key={page.label} label={page.label} color={page.parentColor} />
              ))}
            </div>
          </div>

          {/* Connection line */}
          {current.hasChild && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '20px' }}>
              <div style={{ height: '1px', flex: 1, background: 'var(--border)' }} />
              <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                fork()
              </span>
              <div style={{ height: '1px', flex: 1, background: 'var(--border)' }} />
            </div>
          )}

          {/* Child process */}
          <AnimatePresence>
            {current.hasChild && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                  CHILD PROCESS
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {current.pages.map((page) => (
                    <MemBlock
                      key={page.label}
                      label={page.label}
                      color={page.childColor}
                      isAnimating={page.childColor === 'write' || page.childColor === 'cow'}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Description */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <InfoBox type={step === 0 ? 'info' : step === 2 ? 'error' : step >= 3 ? 'warning' : 'success'}>
              {current.description}
            </InfoBox>
          </motion.div>
        </AnimatePresence>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '16px', marginTop: '14px', flexWrap: 'wrap' }}>
          {Object.entries(COLOR_STYLE).map(([key, val]) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: val.bg, border: `1px solid ${val.border}` }} />
              <span style={{ fontSize: '11px', color: 'var(--text-2)' }}>{val.label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Real-world examples */}
      <Card>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-1)', marginBottom: '12px' }}>
          COW in the Real World
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
          {[
            { tech: 'Linux fork()', desc: 'COW used in fork() since kernel 2.0 — child shares parent pages until first write' },
            { tech: 'Docker Layers', desc: 'Image layers use COW filesystem (overlayfs) — each layer reads from base, writes to private layer' },
            { tech: 'Git Branching', desc: 'Git object store uses COW — branching is O(1), files only copied on modification' },
            { tech: 'Windows DLLs', desc: 'DLLs mapped read-only and shared; writable sections use COW per-process' },
          ].map((item) => (
            <div
              key={item.tech}
              style={{
                padding: '10px 12px',
                background: 'var(--bg-3)',
                borderRadius: '8px',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent2)', marginBottom: '4px' }}>
                • {item.tech}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.5 }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}
