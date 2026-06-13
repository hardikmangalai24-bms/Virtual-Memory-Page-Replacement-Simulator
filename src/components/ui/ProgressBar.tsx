import { motion } from 'framer-motion';

interface ProgressBarProps {
  value: number; // 0–100
  color?: string;
  height?: number;
  label?: string;
  showPercent?: boolean;
}

export function ProgressBar({
  value,
  color = 'var(--accent)',
  height = 8,
  label,
  showPercent = true,
}: ProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {(label || showPercent) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {label && (
            <span
              style={{
                fontSize: '11px',
                color: 'var(--text-2)',
                fontWeight: 500,
                fontFamily: 'var(--font-sans)',
                letterSpacing: '0.04em',
              }}
            >
              {label}
            </span>
          )}
          {showPercent && (
            <span
              style={{
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                color,
                fontWeight: 700,
                textShadow: `0 0 8px ${color}`,
              }}
            >
              {clampedValue.toFixed(1)}%
            </span>
          )}
        </div>
      )}

      {/* Track */}
      <div
        style={{
          width: '100%',
          height,
          background: 'var(--bg-3)',
          borderRadius: height / 2,
          overflow: 'hidden',
          boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)',
          position: 'relative',
        }}
      >
        {/* Fill */}
        <motion.div
          animate={{ width: `${clampedValue}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            height: '100%',
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
            borderRadius: height / 2,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Shimmer effect */}
          <motion.div
            animate={{ x: ['−100%', '200%'] }}
            transition={{ duration: 2, ease: 'linear', repeat: Infinity, repeatDelay: 1 }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '40%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}
