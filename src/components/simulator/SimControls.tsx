import { SkipForward, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '../ui/Button';

interface SimControlsProps {
  onNext: () => void;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  isPlaying: boolean;
  isFinished: boolean;
  currentStep: number;
  totalSteps: number;
}

export function SimControls({
  onNext,
  onPlay,
  onPause,
  onReset,
  isPlaying,
  isFinished,
  currentStep,
  totalSteps,
}: SimControlsProps) {
  const progress = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Progress bar */}
      {totalSteps > 0 && (
        <div
          style={{
            height: '2px',
            background: 'var(--bg-3)',
            borderRadius: '1px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--accent), var(--accent3))',
              transition: 'width 0.3s ease',
              boxShadow: '0 0 6px rgba(0,212,255,0.5)',
            }}
          />
        </div>
      )}

      {/* Controls row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <Button
          id="btn-next-step"
          variant="ghost"
          icon={<SkipForward size={13} />}
          onClick={onNext}
          disabled={isFinished || isPlaying}
        >
          Next
        </Button>

        {isPlaying ? (
          <Button
            id="btn-pause"
            variant="primary"
            icon={<Pause size={13} />}
            onClick={onPause}
          >
            Pause
          </Button>
        ) : (
          <Button
            id="btn-autoplay"
            variant="success"
            icon={<Play size={13} />}
            onClick={onPlay}
            disabled={isFinished}
          >
            Auto Play
          </Button>
        )}

        <Button
          id="btn-reset"
          variant="danger"
          icon={<RotateCcw size={13} />}
          onClick={onReset}
        >
          Reset
        </Button>

        {totalSteps > 0 && (
          <span
            style={{
              marginLeft: 'auto',
              fontSize: '11px',
              color: 'var(--text-3)',
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.06em',
            }}
          >
            [{Math.max(0, currentStep + 1)}/{totalSteps}]
          </span>
        )}
      </div>
    </div>
  );
}
