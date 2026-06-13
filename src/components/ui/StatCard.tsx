import { motion } from 'framer-motion';

interface StatCardProps {
  value: string | number;
  label: string;
  color?: string;
  index?: number;
}

export function StatCard({ value, label, color = 'var(--accent)', index = 0 }: StatCardProps) {
  const glowColor = color === 'var(--hit)' ? 'rgba(0,255,157,0.15)'
    : color === 'var(--fault)' ? 'rgba(255,61,61,0.15)'
    : color === 'var(--accent)' ? 'rgba(0,212,255,0.12)'
    : 'rgba(0,212,255,0.08)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotateX: -8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        transformPerspective: 800,
        background: `linear-gradient(135deg, ${glowColor} 0%, var(--bg-2) 50%, rgba(179,68,255,0.03) 100%)`,
        border: '1px solid var(--border)',
        borderRadius: '10px',
        padding: '20px 16px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Corner accent */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '16px',
          height: '16px',
          borderTop: `2px solid ${color}`,
          borderLeft: `2px solid ${color}`,
          borderRadius: '10px 0 0 0',
          opacity: 0.5,
        }}
      />
      {/* Bottom color bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: color,
          borderRadius: '0 0 10px 10px',
          opacity: 0.6,
        }}
      />

      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '32px',
          fontWeight: 700,
          color,
          lineHeight: 1,
          textShadow: `0 0 16px ${color}`,
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '10px',
          fontWeight: 600,
          color: 'var(--text-3)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}
      >
        {label}
      </span>
    </motion.div>
  );
}
