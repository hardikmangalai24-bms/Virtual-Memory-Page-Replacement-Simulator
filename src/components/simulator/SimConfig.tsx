import { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Button } from '../ui/Button';
import { parseRefString } from '../../utils/parseRefString';

interface SimConfigProps {
  defaultRefStr?: string;
  defaultFrames?: number;
  onRun: (refStr: number[], frames: number) => void;
  onReset: () => void;
}

export function SimConfig({
  defaultRefStr = '7 0 1 2 0 3 0 4 2 3 0 3 2',
  defaultFrames = 3,
  onRun,
  onReset,
}: SimConfigProps) {
  const [refInput, setRefInput] = useState(defaultRefStr);
  const [frameCount, setFrameCount] = useState(defaultFrames);
  const [error, setError] = useState('');

  function handleRun() {
    const parsed = parseRefString(refInput);
    if (parsed.length === 0) {
      setError('INVALID INPUT — enter space or comma-separated integers (e.g. "7 0 1 2")');
      return;
    }
    if (frameCount < 1 || frameCount > 20) {
      setError('FRAME COUNT must be between 1 and 20');
      return;
    }
    setError('');
    onRun(parsed, frameCount);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Top accent line */}
      <div
        style={{
          height: '2px',
          background: 'linear-gradient(90deg, var(--accent), transparent)',
          borderRadius: '1px',
          marginBottom: '2px',
        }}
      />

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        {/* Reference String Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: '200px' }}>
          <label
            htmlFor="ref-string-input"
            style={{
              fontSize: '10px',
              fontWeight: 600,
              color: 'var(--text-3)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Reference String
          </label>
          <input
            id="ref-string-input"
            type="text"
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            placeholder="7 0 1 2 0 3 0 4 2 3 0 3 2"
            onKeyDown={(e) => e.key === 'Enter' && handleRun()}
            style={{
              background: 'var(--bg-3)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '9px 12px',
              color: 'var(--text-1)',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              width: '100%',
              outline: 'none',
              transition: 'all 0.2s ease',
            }}
          />
        </div>

        {/* Frame Count Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label
            htmlFor="frame-count-input"
            style={{
              fontSize: '10px',
              fontWeight: 600,
              color: 'var(--text-3)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Frames
          </label>
          <input
            id="frame-count-input"
            type="number"
            value={frameCount}
            min={1}
            max={20}
            onChange={(e) => setFrameCount(parseInt(e.target.value, 10) || 3)}
            style={{
              background: 'var(--bg-3)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '9px 12px',
              color: 'var(--text-1)',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              width: '80px',
              outline: 'none',
              transition: 'all 0.2s ease',
            }}
          />
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button
            id="btn-run-sim"
            variant="primary"
            icon={<Play size={13} />}
            onClick={handleRun}
          >
            Run
          </Button>
          <Button
            id="btn-reset-sim"
            variant="danger"
            icon={<RotateCcw size={13} />}
            onClick={() => { setError(''); onReset(); }}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div
          style={{
            fontSize: '11px',
            color: 'var(--fault)',
            background: 'rgba(255,61,61,0.06)',
            border: '1px solid rgba(255,61,61,0.25)',
            borderLeft: '3px solid var(--fault)',
            borderRadius: '6px',
            padding: '8px 12px',
            fontFamily: 'var(--font-mono)',
          }}
        >
          ✕ {error}
        </div>
      )}
    </div>
  );
}
