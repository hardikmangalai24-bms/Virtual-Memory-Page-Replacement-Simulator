import { AnimatePresence, motion } from 'framer-motion';
import type { SimStep } from '../../types';

interface StepLogProps {
  log: SimStep[];
  maxVisible?: number;
}

export function StepLog({ log, maxVisible = 15 }: StepLogProps) {
  const visible = [...log].reverse().slice(0, maxVisible);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '3px',
        maxHeight: '280px',
        overflowY: 'auto',
        background: 'rgba(0,0,0,0.3)',
        borderRadius: '8px',
        padding: '6px',
        boxShadow: 'inset 0 1px 8px rgba(0,0,0,0.4)',
      }}
    >
      {visible.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            color: 'var(--text-3)',
            fontSize: '11px',
            padding: '24px 0',
            fontFamily: 'var(--font-mono)',
          }}
        >
          // awaiting simulation input
        </div>
      )}

      <AnimatePresence>
        {visible.map((step) => {
          const isHit = step.type === 'hit';
          return (
            <motion.div
              key={`${step.stepIndex}-${step.page}`}
              initial={{ opacity: 0, x: -16, backgroundColor: 'rgba(0,212,255,0.1)' }}
              animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(0,0,0,0)' }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.3 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 8px',
                borderRadius: '5px',
                background: isHit ? 'rgba(0,255,157,0.03)' : 'rgba(255,61,61,0.03)',
                borderLeft: `2px solid ${isHit ? 'var(--hit)' : 'var(--fault)'}`,
                fontSize: '11px',
              }}
            >
              {/* Step index */}
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-3)',
                  fontSize: '10px',
                  minWidth: '36px',
                }}
              >
                [{step.stepIndex + 1}]
              </span>

              {/* Page */}
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  color: 'var(--text-1)',
                  minWidth: '30px',
                }}
              >
                P:{step.page}
              </span>

              {/* Status */}
              <span
                style={{
                  fontWeight: 700,
                  color: isHit ? 'var(--hit)' : 'var(--fault)',
                  fontSize: '10px',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.04em',
                  textShadow: isHit
                    ? '0 0 6px rgba(0,255,157,0.4)'
                    : '0 0 6px rgba(255,61,61,0.4)',
                }}
              >
                {isHit ? '● HIT' : '✕ FAULT'}
              </span>

              {/* Eviction */}
              {step.replaced !== null && (
                <span
                  style={{
                    color: 'var(--replaced)',
                    fontSize: '10px',
                    marginLeft: 'auto',
                    fontFamily: 'var(--font-mono)',
                    letterSpacing: '0.02em',
                  }}
                >
                  ↳ EVICT P:{step.replaced}
                </span>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
