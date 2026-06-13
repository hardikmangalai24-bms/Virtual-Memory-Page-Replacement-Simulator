import React, { useState } from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function Card({ children, className = '', style }: CardProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={className}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'linear-gradient(135deg, var(--bg-2) 0%, rgba(10,18,30,0.9) 100%)',
        border: `1px solid ${hovered ? 'var(--border-bright)' : 'var(--border)'}`,
        borderRadius: '10px',
        padding: '18px',
        boxShadow: hovered
          ? 'var(--shadow-card), 0 4px 16px rgba(0,0,0,0.4)'
          : 'var(--shadow-card)',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.2s ease',
        transform: hovered ? 'translateY(-1px)' : 'translateY(0)',
        ...style,
      }}
    >
      {/* Top-left corner bracket accent */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '20px',
          height: '20px',
          borderTop: '2px solid rgba(0,212,255,0.35)',
          borderLeft: '2px solid rgba(0,212,255,0.35)',
          borderRadius: '10px 0 0 0',
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  );
}
