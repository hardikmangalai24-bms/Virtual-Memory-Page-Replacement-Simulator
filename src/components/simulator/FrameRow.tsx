import { FrameCell } from './FrameCell';
import type { PageState, SimStep } from '../../types';

interface FrameRowProps {
  memorySnapshot: (number | null)[];
  currentStep: number;
  log: SimStep[];
  frameCount: number;
}

export function FrameRow({ memorySnapshot, currentStep, log, frameCount }: FrameRowProps) {
  const currentEntry = currentStep >= 0 ? log[currentStep] : null;

  function getState(value: number | null): PageState {
    if (value === null) return 'empty';
    if (!currentEntry) return 'normal';

    const { type, replaced } = currentEntry;

    if (replaced !== null && value === replaced) return 'replaced';
    if (value === currentEntry.page) {
      return type === 'hit' ? 'hit' : 'fault';
    }
    return 'normal';
  }

  return (
    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', padding: '4px 0' }}>
      {Array.from({ length: frameCount }).map((_, i) => {
        const value = memorySnapshot[i] ?? null;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '5px',
              padding: '6px',
              borderRadius: '8px',
              background: i % 2 === 0 ? 'rgba(0,212,255,0.02)' : 'transparent',
              transition: 'background 0.2s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = 'rgba(0,212,255,0.04)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.background =
                i % 2 === 0 ? 'rgba(0,212,255,0.02)' : 'transparent';
            }}
          >
            <span
              style={{
                fontSize: '9px',
                color: 'var(--accent)',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              F:{i}
            </span>
            <FrameCell value={value} state={getState(value)} />
          </div>
        );
      })}
    </div>
  );
}
