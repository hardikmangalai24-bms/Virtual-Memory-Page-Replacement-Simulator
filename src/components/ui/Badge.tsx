type BadgeColor = 'accent' | 'accent2' | 'accent3' | 'hit' | 'fault' | 'replaced';

interface BadgeProps {
  label: string;
  color?: BadgeColor;
}

const colorMap: Record<BadgeColor, { bg: string; border: string; text: string; glow: string }> = {
  accent:   { bg: 'rgba(0,212,255,0.1)',   border: 'rgba(0,212,255,0.35)',   text: 'var(--accent)',   glow: 'rgba(0,212,255,0.2)' },
  accent2:  { bg: 'rgba(179,68,255,0.1)',  border: 'rgba(179,68,255,0.35)',  text: 'var(--accent2)',  glow: 'rgba(179,68,255,0.2)' },
  accent3:  { bg: 'rgba(0,255,157,0.1)',   border: 'rgba(0,255,157,0.35)',   text: 'var(--accent3)',  glow: 'rgba(0,255,157,0.2)' },
  hit:      { bg: 'rgba(0,255,157,0.1)',   border: 'rgba(0,255,157,0.35)',   text: 'var(--hit)',      glow: 'rgba(0,255,157,0.2)' },
  fault:    { bg: 'rgba(255,61,61,0.1)',   border: 'rgba(255,61,61,0.35)',   text: 'var(--fault)',    glow: 'rgba(255,61,61,0.2)' },
  replaced: { bg: 'rgba(255,170,0,0.1)',   border: 'rgba(255,170,0,0.35)',   text: 'var(--replaced)', glow: 'rgba(255,170,0,0.2)' },
};

export function Badge({ label, color = 'accent' }: BadgeProps) {
  const { bg, border, text, glow } = colorMap[color];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        background: bg,
        border: `1px solid ${border}`,
        borderLeft: `4px solid ${text}`,
        borderRadius: '4px',
        padding: '3px 10px 3px 8px',
        fontSize: '10px',
        fontWeight: 600,
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.08em',
        color: text,
        textTransform: 'uppercase',
        boxShadow: `0 0 8px ${glow}`,
      }}
    >
      {label}
    </span>
  );
}
