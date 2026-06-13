import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { runLRU } from '../algorithms/lru';
import { Card } from '../components/ui/Card';
import { SimConfig } from '../components/simulator/SimConfig';
import { SimControls } from '../components/simulator/SimControls';
import { RefStringRow } from '../components/simulator/RefStringRow';
import { FrameRow } from '../components/simulator/FrameRow';
import { StepLog } from '../components/simulator/StepLog';
import { TheoryPanel } from '../components/simulator/TheoryPanel';
import { useSimulatorControls } from '../hooks/useSimulatorControls';

export function LRUSimulator() {
  const sim = useSimulatorControls();

  function handleRun(refStr: number[], frames: number) {
    const result = runLRU(refStr, frames);
    sim.run(result);
  }

  const displayLog = sim.result ? sim.result.log.slice(0, sim.currentStep + 1) : [];
  const memory = sim.currentEntry?.memorySnapshot ?? [];
  const usageSnapshot = sim.currentEntry?.usageSnapshot ?? [];
  const frames = sim.result?.log[0]?.memorySnapshot.length ?? 3;
  const hits = displayLog.filter((s) => s.type === 'hit').length;
  const faults = displayLog.filter((s) => s.type === 'fault').length;
  const hitRate = displayLog.length > 0 ? ((hits / displayLog.length) * 100).toFixed(1) : '—';

  // Find the LRU page (minimum usage timestamp)
  const lruIdx = usageSnapshot.length > 0
    ? usageSnapshot.reduce((minIdx, val, i) =>
        val < usageSnapshot[minIdx] ? i : minIdx, 0)
    : -1;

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
          <Clock size={16} color="var(--accent3)" />
          <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>
            LRU Configuration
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
            Frame State + Usage Timestamps
          </div>
          {sim.result ? (
            <>
              <FrameRow
                memorySnapshot={memory}
                currentStep={sim.currentStep}
                log={sim.result.log}
                frameCount={frames}
              />
              {/* Usage timestamp table */}
              {memory.length > 0 && (
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {memory.map((page, i) => {
                    if (page === null) return null;
                    const isLRU = i === lruIdx && memory.filter((p) => p !== null).length >= frames;
                    return (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '5px 10px',
                          borderRadius: '6px',
                          background: isLRU ? 'rgba(239,68,68,0.08)' : 'var(--bg-3)',
                          border: `1px solid ${isLRU ? 'rgba(239,68,68,0.25)' : 'var(--border)'}`,
                          fontSize: '12px',
                        }}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-1)', minWidth: '32px' }}>
                          P{page}
                        </span>
                        <span style={{ color: 'var(--text-3)' }}>Last used: step</span>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent3)' }}>
                          {usageSnapshot[i] + 1}
                        </span>
                        {isLRU && (
                          <span style={{ marginLeft: 'auto', color: 'var(--fault)', fontWeight: 700, fontSize: '11px' }}>
                            ← LRU
                          </span>
                        )}
                      </div>
                    );
                  })}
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
        <TheoryPanel algorithm="LRU" />
      </Card>
    </motion.div>
  );
}
