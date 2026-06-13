import { motion } from 'framer-motion';
import type { PageState } from '../../types';

interface FrameCellProps {
  value: number | null;
  state: PageState;
  size?: number;
}

const stateMap: Record<PageState, {
  bg: string;
  border: string;
  color: string;
  shadow: string;
}> = {
  empty: {
    bg: 'rgba(10,18,30,0.8)',
    border: '1px dashed rgba(26,48,80,0.8)',
    color: 'var(--text-3)',
    shadow: 'none',
  },
  normal: {
    bg: 'linear-gradient(135deg, var(--bg-3), var(--bg-2))',
    border: '1px solid var(--border)',
    color: 'var(--text-1)',
    shadow: 'none',
  },
  current: {
    bg: 'linear-gradient(135deg, rgba(0,212,255,0.18), rgba(0,212,255,0.06))',
    border: '1px solid var(--accent)',
    color: 'var(--accent)',
    shadow: '0 0 16px rgba(0,212,255,0.3), inset 0 0 8px rgba(0,212,255,0.08)',
  },
  hit: {
    bg: 'linear-gradient(135deg, rgba(0,255,157,0.18), rgba(0,255,157,0.06))',
    border: '1px solid var(--hit)',
    color: 'var(--hit)',
    shadow: '0 0 16px rgba(0,255,157,0.3), inset 0 0 8px rgba(0,255,157,0.08)',
  },
  fault: {
    bg: 'linear-gradient(135deg, rgba(255,61,61,0.18), rgba(255,61,61,0.06))',
    border: '1px solid var(--fault)',
    color: 'var(--fault)',
    shadow: '0 0 16px rgba(255,61,61,0.3), inset 0 0 8px rgba(255,61,61,0.08)',
  },
  replaced: {
    bg: 'linear-gradient(135deg, rgba(255,170,0,0.18), rgba(255,170,0,0.06))',
    border: '1px solid var(--replaced)',
    color: 'var(--replaced)',
    shadow: '0 0 16px rgba(255,170,0,0.25)',
  },
};

export function FrameCell({ value, state, size = 52 }: FrameCellProps) {
  const { bg, border, color, shadow } = stateMap[state];

  return (
    <motion.div
      animate={{
        x: state === 'fault' ? [-2, 2, -2, 2, 0] : 0,
        scale: (state === 'fault' || state === 'hit') ? [1, 1.12, 0.97, 1] : 1,
        boxShadow: shadow,
      }}
      transition={{
        duration: 0.4,
        ease: 'easeInOut',
        type: state === 'fault' ? 'tween' : 'spring',
        stiffness: 300,
        damping: 20,
      }}
      style={{
        width: size,
        height: size,
        borderRadius: '8px',
        border,
        background: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: size > 44 ? '16px' : '13px',
        fontWeight: 700,
        color,
        flexShrink: 0,
        position: 'relative',
        textShadow: (state !== 'empty' && state !== 'normal') ? `0 0 8px ${color}` : 'none',
      }}
    >
      {value !== null ? value : '—'}
    </motion.div>
  );
}
