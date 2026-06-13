import React from 'react';

interface DividerProps {
  label?: string;
  style?: React.CSSProperties;
  margin?: string;
}

export function Divider({ label, style, margin }: DividerProps) {
  if (!label) {
    return (
      <div
        style={{
          height: '1px',
          background: 'linear-gradient(90deg, transparent, var(--border), transparent)',
          margin: margin ?? '8px 0',
          ...style,
        }}
      />
    );
  }
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        margin: margin ?? '8px 0',
        ...style,
      }}
    >
      <div
        style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(90deg, transparent, var(--border))',
        }}
      />
      <span
        style={{
          fontSize: '9px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-3)',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
      <div
        style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(90deg, var(--border), transparent)',
        }}
      />
    </div>
  );
}
