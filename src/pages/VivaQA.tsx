import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, GraduationCap } from 'lucide-react';
import type { VivaQuestion } from '../types';

import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

type Category = 'all' | 'basics' | 'algorithms' | 'advanced' | 'practical';

const VIVA_QUESTIONS: VivaQuestion[] = [
  // BASICS (6)
  {
    id: 1,
    category: 'basics',
    question: 'What is a page fault?',
    answer: 'A page fault occurs when a process accesses a virtual memory page that is not currently loaded in physical RAM. The OS handles it by loading the page from secondary storage (disk) into a free frame, updating the page table, and resuming the process.',
  },
  {
    id: 2,
    category: 'basics',
    question: 'What is virtual memory?',
    answer: 'Virtual memory is a memory management technique that gives each process the illusion of a large, contiguous address space larger than physical RAM. Pages are loaded on demand, and the OS manages the mapping between virtual and physical addresses via the page table.',
  },
  {
    id: 3,
    category: 'basics',
    question: 'What is demand paging?',
    answer: "Demand paging is a lazy loading strategy where pages are loaded into RAM only when they are first accessed, not when the process starts. This reduces initial memory usage and startup time, at the cost of a page fault on each page's first access.",
  },
  {
    id: 4,
    category: 'basics',
    question: 'What is the page table?',
    answer: 'The page table is a data structure maintained by the OS that maps virtual page numbers to physical frame numbers. Each entry contains a valid bit (is the page in RAM?), a dirty bit (has it been modified?), and access permission bits.',
  },
  {
    id: 5,
    category: 'basics',
    question: 'What is the TLB (Translation Lookaside Buffer)?',
    answer: 'The TLB is a small, fast hardware cache that stores recent virtual-to-physical page address translations. A TLB hit avoids slow page table lookup in main memory. On a TLB miss, the OS walks the page table and loads the translation into the TLB.',
  },
  {
    id: 6,
    category: 'basics',
    question: 'What is the difference between a page and a frame?',
    answer: 'A page is a fixed-size block of virtual memory (the logical view). A frame is a fixed-size block of physical RAM (the physical view). They are the same size. The OS maps pages to frames via the page table.',
  },
  // ALGORITHMS (8)
  {
    id: 7,
    category: 'algorithms',
    question: 'Why is LRU generally better than FIFO?',
    answer: 'LRU exploits temporal locality — recently used pages are more likely to be used again soon. FIFO blindly evicts the oldest page regardless of access frequency. A page loaded long ago but accessed constantly will be wrongly evicted by FIFO but protected by LRU.',
  },
  {
    id: 8,
    category: 'algorithms',
    question: 'Why is the Optimal algorithm not practical?',
    answer: "Optimal requires advance knowledge of the entire future reference string — which pages will be accessed next. A real OS cannot predict future memory accesses, making Optimal impossible to implement. It is used as a theoretical lower bound to benchmark other algorithms.",
  },
  {
    id: 9,
    category: 'algorithms',
    question: "What is Bélády's Anomaly?",
    answer: "Bélády's Anomaly is the counterintuitive observation that with FIFO, adding more frames can sometimes increase the number of page faults. This does not occur with LRU or Optimal, which are called \"stack algorithms\" — a superset property guarantees more frames never increases faults.",
  },
  {
    id: 10,
    category: 'algorithms',
    question: 'What is a page replacement algorithm?',
    answer: 'When all frames are full and a new page must be loaded, the OS must choose an existing page to evict. A page replacement algorithm (FIFO, LRU, Optimal, Clock) decides which page to remove. The goal is to minimize future page faults.',
  },
  {
    id: 11,
    category: 'algorithms',
    question: 'How does the Clock (Second Chance) algorithm work?',
    answer: "The Clock algorithm uses a circular queue and a reference bit per frame. When a page is accessed, its reference bit is set to 1. On replacement, if a frame's reference bit is 1, clear it and move on (give it a second chance). Evict the first frame with reference bit = 0. It approximates LRU with O(1) overhead.",
  },
  {
    id: 12,
    category: 'algorithms',
    question: 'What is the difference between global and local page replacement?',
    answer: 'Local replacement: a process can only replace its own allocated frames. Global replacement: a process can steal frames from any other process. Global is more flexible and generally gives better system throughput, but can cause one process to thrash another by stealing its frames.',
  },
  {
    id: 13,
    category: 'algorithms',
    question: 'What are "stack algorithms"?',
    answer: "Stack algorithms (LRU, Optimal) have a superset property: the set of pages in memory with n frames is always a subset of pages in memory with n+1 frames. This guarantees Bélády's Anomaly cannot occur. FIFO is not a stack algorithm.",
  },
  {
    id: 14,
    category: 'algorithms',
    question: 'What is the reference bit (access bit) used for?',
    answer: 'The reference bit is set by hardware to 1 whenever a page is accessed (read or written). The OS periodically clears these bits. Algorithms like Clock use the reference bit to approximate LRU behavior without the high overhead of full timestamp tracking.',
  },
  // ADVANCED (5)
  {
    id: 15,
    category: 'advanced',
    question: 'What causes thrashing?',
    answer: 'Thrashing occurs when a process has fewer allocated frames than its working set requires. It page-faults constantly, spending more time on I/O than execution. CPU utilization drops, the OS tries to increase throughput by loading more processes, making things worse in a destructive cycle.',
  },
  {
    id: 16,
    category: 'advanced',
    question: 'What is the Working Set model?',
    answer: 'The Working Set model tracks the set of pages a process has accessed in a recent time window Δ (the working set). The OS allocates enough frames to hold the working set of each process. If total working set demand exceeds available frames, some processes are suspended.',
  },
  {
    id: 17,
    category: 'advanced',
    question: 'What is the dirty bit (modified bit) and why does it matter?',
    answer: 'The dirty bit is set when a page is written to. On eviction, if the dirty bit is 0 (page is clean, identical to disk copy), the page can simply be discarded — no I/O needed. If dirty bit is 1, the page must be written back to disk first. Clean page eviction is thus twice as fast.',
  },
  {
    id: 18,
    category: 'advanced',
    question: 'What is the difference between segmentation and paging?',
    answer: 'Paging divides memory into fixed-size units (pages/frames), eliminating external fragmentation but causing internal fragmentation. Segmentation divides memory into variable-size logical units (segments) matching program structure, but causes external fragmentation. Modern OSes often use both (segmented paging).',
  },
  {
    id: 19,
    category: 'advanced',
    question: 'What is page sharing and when is it used?',
    answer: 'Page sharing allows multiple processes to map the same physical frame. Used for: shared libraries (libc loaded once, used by all processes), inter-process communication (shared memory segments), and Copy-On-Write (fork). Shared frames are marked read-only to detect write attempts.',
  },
  // PRACTICAL (3)
  {
    id: 20,
    category: 'practical',
    question: 'What is Copy-On-Write (COW) and why is it used?',
    answer: "COW is a fork() optimization where the child process shares the parent's pages (marked read-only) instead of immediately copying them. A physical copy is only made when either process writes to a shared page. This makes fork() nearly instant and avoids copying pages that are never modified.",
  },
  {
    id: 21,
    category: 'practical',
    question: 'How does the OS handle a page fault step by step?',
    answer: '1) CPU detects invalid page table entry → raises trap. 2) OS kernel saves process state (registers, PC). 3) OS verifies the access is valid (not a segfault). 4) OS finds a free frame (or runs replacement algorithm). 5) OS reads the required page from disk into the frame. 6) OS updates the page table entry (valid bit = 1, frame number). 7) OS restores process state and retries the faulting instruction.',
  },
  {
    id: 22,
    category: 'practical',
    question: 'What is the resident set of a process?',
    answer: 'The resident set is the set of pages of a process currently loaded in physical memory (RAM). Its size is controlled by the frame allocation policy. A too-small resident set causes thrashing; a too-large one wastes memory. The Working Set model aims to make the resident set equal to the working set.',
  },
];

const BADGE_COLORS: Record<string, 'accent' | 'accent2' | 'accent3' | 'hit'> = {
  basics: 'accent',
  algorithms: 'accent3',
  advanced: 'accent2',
  practical: 'hit',
};

function QuestionCard({ q }: { q: VivaQuestion }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        background: 'var(--bg-2)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        overflow: 'hidden',
        transition: 'border-color 0.2s',
      }}
    >
      <button
        id={`viva-q-${q.id}`}
        onClick={() => setExpanded((e) => !e)}
        style={{
          width: '100%',
          padding: '14px 16px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
          textAlign: 'left',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            color: 'var(--text-3)',
            minWidth: '28px',
            marginTop: '2px',
          }}
        >
          Q{q.id}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', lineHeight: 1.4, marginBottom: '6px' }}>
            {q.question}
          </div>
          <Badge label={q.category} color={BADGE_COLORS[q.category]} />
        </div>
        <span style={{ color: 'var(--text-2)', flexShrink: 0 }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '0 16px 14px 56px',
                fontSize: '13px',
                color: 'var(--text-2)',
                lineHeight: 1.7,
                borderTop: '1px solid var(--border)',
                paddingTop: '12px',
              }}
            >
              {q.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function VivaQA() {
  const [category, setCategory] = useState<Category>('all');

  const filtered = category === 'all'
    ? VIVA_QUESTIONS
    : VIVA_QUESTIONS.filter((q) => q.category === category);

  const tabs: { id: Category; label: string }[] = [
    { id: 'all', label: `All (${VIVA_QUESTIONS.length})` },
    { id: 'basics', label: `Basics (${VIVA_QUESTIONS.filter(q => q.category === 'basics').length})` },
    { id: 'algorithms', label: `Algorithms (${VIVA_QUESTIONS.filter(q => q.category === 'algorithms').length})` },
    { id: 'advanced', label: `Advanced (${VIVA_QUESTIONS.filter(q => q.category === 'advanced').length})` },
    { id: 'practical', label: `Practical (${VIVA_QUESTIONS.filter(q => q.category === 'practical').length})` },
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <GraduationCap size={18} color="var(--accent)" />
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>
              Viva Q&A — 22 Questions
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>
              Click any question to reveal the answer
            </div>
          </div>
        </div>

        {/* Category filter tabs */}
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {tabs.map((tab) => {
            const isActive = category === tab.id;
            return (
              <button
                key={tab.id}
                id={`viva-tab-${tab.id}`}
                onClick={() => setCategory(tab.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: isActive ? 600 : 400,
                  fontFamily: 'var(--font-sans)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  border: '1px solid',
                  background: isActive ? 'rgba(79,110,247,0.15)' : 'transparent',
                  borderColor: isActive ? 'rgba(79,110,247,0.5)' : 'var(--border)',
                  color: isActive ? 'var(--accent)' : 'var(--text-2)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <AnimatePresence mode="popLayout">
          {filtered.map((q) => (
            <motion.div
              key={q.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <QuestionCard q={q} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
