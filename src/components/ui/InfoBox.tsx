import React from 'react';

type InfoBoxType = 'info' | 'success' | 'warning' | 'error';

interface InfoBoxProps {
  type?: InfoBoxType;
  children: React.ReactNode;
  className?: string;
  pulsing?: boolean;
}

const typeStyles: Record<InfoBoxType, { bg: string; border: string; color: string; glow: string }> = {
  info:    { bg: 'rgba(0,212,255,0.06)',  border: 'rgba(0,212,255,0.25)',  color: 'var(--accent)',   glow: 'rgba(0,212,255,0.08)' },
  success: { bg: 'rgba(0,255,157,0.06)',  border: 'rgba(0,255,157,0.25)',  color: 'var(--hit)',      glow: 'rgba(0,255,157,0.08)' },
  warning: { bg: 'rgba(255,170,0,0.06)',  border: 'rgba(255,170,0,0.25)',  color: 'var(--replaced)', glow: 'rgba(255,170,0,0.08)' },
  error:   { bg: 'rgba(255,61,61,0.06)',  border: 'rgba(255,61,61,0.25)',  color: 'var(--fault)',    glow: 'rgba(255,61,61,0.08)' },
};

export function InfoBox({ type = 'info', children, className = '', pulsing = false }: InfoBoxProps) {
  const { bg, border, color, glow } = typeStyles[type];
  return (
    <div
      className={`${pulsing ? 'thrashing-alert' : ''} ${className}`}
      style={{
        background: bg,
        border: `1px solid ${border}`,
        borderLeft: `3px solid ${color}`,
        borderRadius: '8px',
        padding: '12px 14px',
        fontSize: '12px',
        color,
        lineHeight: 1.6,
        fontFamily: 'var(--font-sans)',
        boxShadow: `0 0 12px ${glow}`,
      }}
    >
      {children}
    </div>
  );
}
