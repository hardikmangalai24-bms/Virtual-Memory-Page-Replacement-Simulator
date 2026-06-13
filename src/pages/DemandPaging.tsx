import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, CheckCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { InfoBox } from '../components/ui/InfoBox';
import { Divider } from '../components/ui/Divider';

interface FlowNode {
  id: number;
  label: string;
  sublabel?: string;
  type: 'normal' | 'decision' | 'success' | 'fault';
  description: string;
}

const FLOW_NODES: FlowNode[] = [
  {
    id: 1,
    label: 'CPU Request',
    sublabel: 'Process accesses virtual address',
    type: 'normal',
    description: 'A process generates a memory access request using a virtual address. The CPU sends this to the MMU (Memory Management Unit) for translation.',
  },
  {
    id: 2,
    label: 'MMU Lookup',
    sublabel: 'Check page table for mapping',
    type: 'normal',
    description: 'The MMU checks the TLB (Translation Lookaside Buffer) first for a cached mapping. On a TLB miss, it walks the page table to find the virtual→physical mapping.',
  },
  {
    id: 3,
    label: 'Page in RAM?',
    sublabel: 'Valid bit in page table entry',
    type: 'decision',
    description: 'The MMU checks the valid bit in the page table entry. If set (1), the page is in physical RAM. If clear (0), the page is on disk — a page fault occurs.',
  },
  {
    id: 4,
    label: 'HIT → Execute',
    sublabel: 'Physical address returned to CPU',
    type: 'success',
    description: 'Page is found in RAM. The MMU returns the physical address. The CPU executes the instruction normally. No disk I/O — extremely fast (nanoseconds).',
  },
  {
    id: 5,
    label: 'Page Fault! Trap',
    sublabel: 'OS kernel takes control',
    type: 'fault',
    description: 'A page fault trap is raised. The CPU saves all registers and the program counter. Control transfers to the OS page fault handler in kernel mode.',
  },
  {
    id: 6,
    label: 'Find Free Frame',
    sublabel: 'Check free frame list',
    type: 'normal',
    description: 'The OS checks its free frame list. If no free frame exists, a page replacement algorithm (FIFO/LRU/Optimal) selects a victim page to evict. Dirty pages must be written back to disk first.',
  },
  {
    id: 7,
    label: 'Load Page from Disk',
    sublabel: 'DMA transfer ~10ms',
    type: 'normal',
    description: 'The required page is read from secondary storage (SSD/HDD) into the selected physical frame via DMA. This is ~100,000× slower than RAM access — the bottleneck of demand paging.',
  },
  {
    id: 8,
    label: 'Update Page Table → Resume',
    sublabel: 'Set valid bit, retry instruction',
    type: 'success',
    description: "The page table entry is updated: valid bit = 1, frame number = new frame. The OS restores the process's saved state and retries the faulting instruction — now succeeds.",
  },
];

export function DemandPaging() {
  const [step, setStep] = useState(0);
  const currentNode = FLOW_NODES[step];

  function getNodeStyle(node: FlowNode, isActive: boolean, isDone: boolean) {
    const base = {
      borderRadius: node.type === 'decision' ? '8px' : '10px',
      padding: node.type === 'decision' ? '8px 16px' : '10px 14px',
      fontSize: '12px',
      fontWeight: 600,
      border: '1px solid',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      position: 'relative' as const,
    };

    if (isActive) {
      return {
        ...base,
        background: 'rgba(79, 110, 247, 0.15)',
        borderColor: 'var(--accent)',
        color: 'var(--accent)',
        boxShadow: '0 0 16px rgba(79,110,247,0.2)',
      };
    }
    if (isDone) {
      return {
        ...base,
        background: 'rgba(16, 185, 129, 0.08)',
        borderColor: 'rgba(16,185,129,0.3)',
        color: 'var(--hit)',
      };
    }

    const typeColors = {
      normal:   { bg: 'transparent', border: 'var(--border)', color: 'var(--text-3)' },
      decision: { bg: 'transparent', border: 'var(--border)', color: 'var(--text-3)' },
      success:  { bg: 'transparent', border: 'var(--border)', color: 'var(--text-3)' },
      fault:    { bg: 'transparent', border: 'var(--border)', color: 'var(--text-3)' },
    };
    const c = typeColors[node.type];
    return { ...base, background: c.bg, borderColor: c.border, color: c.color };
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}
    >
      {/* Left: Flow */}
      <Card>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)', marginBottom: '16px' }}>
          Demand Paging Flow
        </div>

        {/* Flow nodes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
          {FLOW_NODES.map((node, i) => {
            const isActive = i === step;
            const isDone = i < step;
            const style = getNodeStyle(node, isActive, isDone);

            return (
              <div key={node.id}>
                <div style={style}>
                  {isDone && <CheckCircle size={13} style={{ flexShrink: 0 }} />}
                  {!isDone && (
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: isActive ? 'var(--accent)' : 'var(--bg-3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '10px',
                        fontWeight: 700,
                        color: isActive ? '#fff' : 'var(--text-3)',
                        flexShrink: 0,
                      }}
                    >
                      {node.id}
                    </div>
                  )}
                  <div>
                    <div style={{ lineHeight: 1.2 }}>{node.label}</div>
                    {node.sublabel && (
                      <div style={{ fontSize: '10px', opacity: 0.7, fontWeight: 400 }}>{node.sublabel}</div>
                    )}
                  </div>
                  {node.type === 'decision' && (
                    <span style={{ marginLeft: 'auto', fontSize: '10px', opacity: 0.7 }}>◇ Decision</span>
                  )}
                </div>
                {i < FLOW_NODES.length - 1 && (
                  <div style={{ width: '1px', height: '4px', background: 'var(--border)', marginLeft: '26px' }} />
                )}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Button
            id="btn-dp-prev"
            variant="ghost"
            icon={<ChevronLeft size={14} />}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            Prev
          </Button>
          <Button
            id="btn-dp-next"
            variant="primary"
            icon={<ChevronRight size={14} />}
            onClick={() => setStep((s) => Math.min(FLOW_NODES.length - 1, s + 1))}
            disabled={step === FLOW_NODES.length - 1}
          >
            Next
          </Button>
          <Button
            id="btn-dp-reset"
            variant="ghost"
            icon={<RotateCcw size={14} />}
            onClick={() => setStep(0)}
          >
            Reset
          </Button>
          <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>
            Step {step + 1} / {FLOW_NODES.length}
          </span>
        </div>

        {/* Current step description */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <InfoBox
              type={currentNode.type === 'fault' ? 'error' : currentNode.type === 'success' ? 'success' : currentNode.type === 'decision' ? 'warning' : 'info'}
            >
              <strong>{currentNode.label}</strong>
              <div style={{ marginTop: '4px', opacity: 0.9 }}>{currentNode.description}</div>
            </InfoBox>
          </motion.div>
        </AnimatePresence>
      </Card>

      {/* Right: Theory Panel */}
      <Card>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)', marginBottom: '14px' }}>
          What is Demand Paging?
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.7, marginBottom: '12px' }}>
          Demand paging is a <strong style={{ color: 'var(--text-1)' }}>lazy loading</strong> memory
          management strategy. Instead of loading all pages of a process into RAM at startup, the OS
          loads pages only when they are first accessed by the CPU.
        </p>
        <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.7, marginBottom: '14px' }}>
          When a process accesses a page not in RAM, a <strong style={{ color: 'var(--fault)' }}>page fault</strong> interrupt
          triggers the OS to load that page from disk. The process is paused during the load, then
          resumes as if nothing happened.
        </p>

        <Divider />

        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Advantages
          </div>
          {[
            'Supports programs larger than physical RAM',
            'Efficient — only active pages are loaded',
            'Faster process startup time',
            'Allows more concurrent processes',
          ].map((a) => (
            <div key={a} style={{ fontSize: '13px', color: 'var(--text-2)', display: 'flex', gap: '8px', marginBottom: '4px' }}>
              <span style={{ color: 'var(--hit)' }}>✓</span> {a}
            </div>
          ))}
        </div>

        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Disadvantages
          </div>
          {[
            'Page fault overhead on first access',
            'Disk I/O is ~100,000× slower than RAM',
            'Complex OS kernel handling required',
          ].map((a) => (
            <div key={a} style={{ fontSize: '13px', color: 'var(--text-2)', display: 'flex', gap: '8px', marginBottom: '4px' }}>
              <span style={{ color: 'var(--fault)' }}>✗</span> {a}
            </div>
          ))}
        </div>

        <Divider />

        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            color: 'var(--text-3)',
            padding: '8px',
            background: 'var(--bg-3)',
            borderRadius: '6px',
          }}
        >
          Time Complexity: O(1) lookup · O(disk latency) on fault
        </div>
      </Card>
    </motion.div>
  );
}
