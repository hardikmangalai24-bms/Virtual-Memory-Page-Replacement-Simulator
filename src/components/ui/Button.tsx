import React from 'react';

type ButtonVariant = 'primary' | 'ghost' | 'success' | 'danger';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(0,212,255,0.05))',
    border: '1px solid var(--accent)',
    color: 'var(--accent)',
    boxShadow: '0 0 12px rgba(0,212,255,0.15), inset 0 1px 0 rgba(0,212,255,0.1)',
  },
  ghost: {
    background: 'transparent',
    border: '1px solid var(--border)',
    color: 'var(--text-2)',
  },
  success: {
    background: 'linear-gradient(135deg, rgba(0,255,157,0.12), rgba(0,255,157,0.04))',
    border: '1px solid rgba(0,255,157,0.5)',
    color: 'var(--hit)',
    boxShadow: '0 0 12px rgba(0,255,157,0.12)',
  },
  danger: {
    background: 'linear-gradient(135deg, rgba(255,61,61,0.12), rgba(255,61,61,0.04))',
    border: '1px solid rgba(255,61,61,0.5)',
    color: 'var(--fault)',
  },
};

const variantHover: Record<ButtonVariant, Partial<React.CSSProperties>> = {
  primary: {
    boxShadow: '0 0 20px rgba(0,212,255,0.3), 0 0 60px rgba(0,212,255,0.08), inset 0 1px 0 rgba(0,212,255,0.15)',
    background: 'linear-gradient(135deg, rgba(0,212,255,0.22), rgba(0,212,255,0.08))',
  },
  ghost: {
    borderColor: 'var(--border-bright)',
    color: 'var(--text-1)',
  },
  success: {
    boxShadow: '0 0 20px rgba(0,255,157,0.2)',
  },
  danger: {
    boxShadow: '0 0 12px rgba(255,61,61,0.2)',
  },
};

export function Button({
  variant = 'primary',
  icon,
  children,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const [hovered, setHovered] = React.useState(false);
  const [active, setActive] = React.useState(false);

  return (
    <button
      {...props}
      disabled={disabled}
      onMouseEnter={(e) => { setHovered(true); props.onMouseEnter?.(e); }}
      onMouseLeave={(e) => { setHovered(false); setActive(false); props.onMouseLeave?.(e); }}
      onMouseDown={(e) => { setActive(true); props.onMouseDown?.(e); }}
      onMouseUp={(e) => { setActive(false); props.onMouseUp?.(e); }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 16px',
        borderRadius: '6px',
        fontSize: '11px',
        fontWeight: 600,
        fontFamily: 'var(--font-sans)',
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s ease',
        opacity: disabled ? 0.4 : 1,
        transform: active ? 'scale(0.97)' : 'scale(1)',
        ...variantStyles[variant],
        ...(hovered && !disabled ? variantHover[variant] : {}),
        ...style,
      }}
    >
      {icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
      {children}
    </button>
  );
}
