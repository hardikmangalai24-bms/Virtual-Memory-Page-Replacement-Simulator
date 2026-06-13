import type { SimStep } from '../../types';

interface RefStringRowProps {
  refStr: number[];
  currentStep: number;
  log: SimStep[];
}

export function RefStringRow({ refStr, currentStep, log }: RefStringRowProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px',
        padding: '10px 0',
        position: 'relative',
      }}
    >
      {/* Connecting rail line */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '4px',
          right: '4px',
          height: '1px',
          background: 'linear-gradient(90deg, transparent, var(--border), var(--border), transparent)',
          transform: 'translateY(-50%)',
          zIndex: 0,
          opacity: 0.5,
        }}
      />

      {refStr.map((page, i) => {
        const isCurrent = i === currentStep;
        const isPast = i < currentStep;
        const isHit = isPast && log[i]?.type === 'hit';
        const isFault = isPast && log[i]?.type === 'fault';

        const borderColor = isCurrent
          ? 'var(--accent)'
          : isHit ? 'rgba(0,255,157,0.4)'
          : isFault ? 'rgba(255,61,61,0.4)'
          : 'var(--border)';

        const bg = isCurrent
          ? 'rgba(0,212,255,0.15)'
          : isHit ? 'rgba(0,255,157,0.08)'
          : isFault ? 'rgba(255,61,61,0.08)'
          : 'var(--bg-3)';

        const textColor = isCurrent
          ? 'var(--accent)'
          : isHit ? 'var(--hit)'
          : isFault ? 'var(--fault)'
          : 'var(--text-3)';

        const shadow = isCurrent
          ? '0 0 12px rgba(0,212,255,0.4), 0 0 0 3px rgba(0,212,255,0.15)'
          : 'none';

        return (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '3px',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '20px',
                border: `1px solid ${borderColor}`,
                background: bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                fontWeight: 700,
                color: textColor,
                transition: 'all 0.2s ease',
                flexShrink: 0,
                boxShadow: shadow,
                transform: isCurrent ? 'scale(1.12)' : 'scale(1)',
              }}
            >
              {page}
            </div>
            {/* Status indicator dot below */}
            {isPast && (
              <div
                style={{
                  width: '4px',
                  height: '4px',
                  borderRadius: '50%',
                  background: isHit ? 'var(--hit)' : 'var(--fault)',
                  boxShadow: isHit
                    ? '0 0 4px var(--hit)'
                    : '0 0 4px var(--fault)',
                }}
              />
            )}
            {!isPast && <div style={{ width: '4px', height: '4px' }} />}
          </div>
        );
      })}
    </div>
  );
}
