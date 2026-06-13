import { motion } from 'framer-motion';
import { List } from 'lucide-react';
import { runFIFO } from '../algorithms/fifo';
import { Card } from '../components/ui/Card';
import { SimConfig } from '../components/simulator/SimConfig';
import { SimControls } from '../components/simulator/SimControls';
import { RefStringRow } from '../components/simulator/RefStringRow';
import { FrameRow } from '../components/simulator/FrameRow';
import { StepLog } from '../components/simulator/StepLog';
import { TheoryPanel } from '../components/simulator/TheoryPanel';
import { useSimulatorControls } from '../hooks/useSimulatorControls';

export function FIFOSimulator() {
  const sim = useSimulatorControls();

  function handleRun(refStr: number[], frames: number) {
    const result = runFIFO(refStr, frames);
    sim.run(result);
  }

  const displayLog = sim.result ? sim.result.log.slice(0, sim.currentStep + 1) : [];
  const memory = sim.currentEntry?.memorySnapshot ?? [];
  const frames = sim.result?.log[0]?.memorySnapshot.length ?? 3;
  const queue: number[] = sim.currentEntry?.queueSnapshot ?? [];
  const hits = displayLog.filter((s) => s.type === 'hit').length;
  const faults = displayLog.filter((s) => s.type === 'fault').length;
  const hitRate = displayLog.length > 0 ? ((hits / displayLog.length) * 100).toFixed(1) : '—';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
    >
      {/* Config */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <List size={16} color="var(--accent)" />
          <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>
            FIFO Configuration
          </span>
        </div>
        <SimConfig onRun={handleRun} onReset={sim.reset} />
      </Card>

      {/* Reference string + Results */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <Card>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '10px' }}>
            Reference String
          </div>
          {sim.result ? (
            <>
              <RefStringRow
                refStr={sim.result.log.map((s) => s.page)}
                currentStep={sim.currentStep}
                log={sim.result.log}
              />
              <div style={{ marginTop: '12px' }}>
                <SimControls
                  onNext={sim.nextStep}
                  onPlay={sim.play}
                  onPause={sim.pause}
                  onReset={sim.reset}
                  isPlaying={sim.isPlaying}
                  isFinished={sim.isFinished}
                  currentStep={sim.currentStep}
                  totalSteps={sim.result.log.length}
                />
              </div>
            </>
          ) : (
            <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '20px 0' }}>
              Configure and run the simulation above to start.
            </div>
          )}
        </Card>

        <Card>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
            Results
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, color: 'var(--hit)' }}>{hits}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hits</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, color: 'var(--fault)' }}>{faults}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Faults</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, color: 'var(--text-1)' }}>{hitRate}{typeof hitRate === 'string' && hitRate !== '—' ? '%' : ''}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hit Rate</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Frame state + step log */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <Card>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
            Frame State
          </div>
          {sim.result ? (
            <>
              <FrameRow
                memorySnapshot={memory}
                currentStep={sim.currentStep}
                log={sim.result.log}
                frameCount={frames}
              />
              {queue.length > 0 && (
                <div style={{ marginTop: '12px', padding: '8px 10px', background: 'var(--bg-3)', borderRadius: '6px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    FIFO Queue (oldest → newest):{' '}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent)' }}>
                    {queue.map((p, i) => (
                      <span key={i}>
                        {i > 0 && <span style={{ color: 'var(--text-3)' }}> → </span>}
                        P{p}
                      </span>
                    ))}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div style={{ color: 'var(--text-3)', fontSize: '13px', padding: '20px 0' }}>
              Awaiting simulation…
            </div>
          )}
        </Card>

        <Card>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '12px' }}>
            Step Log
          </div>
          <StepLog log={displayLog} />
        </Card>
      </div>

      {/* Theory */}
      <Card>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '14px' }}>
          Algorithm Theory
        </div>
        <TheoryPanel algorithm="FIFO" />
      </Card>
    </motion.div>
  );
}
