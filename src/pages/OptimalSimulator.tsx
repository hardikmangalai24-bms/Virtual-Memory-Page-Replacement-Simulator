import { motion, AnimatePresence } from 'framer-motion';
import { Star, AlertTriangle } from 'lucide-react';
import { runOptimal } from '../algorithms/optimal';
import { Card } from '../components/ui/Card';
import { SimConfig } from '../components/simulator/SimConfig';
import { SimControls } from '../components/simulator/SimControls';
import { RefStringRow } from '../components/simulator/RefStringRow';
import { FrameRow } from '../components/simulator/FrameRow';
import { StepLog } from '../components/simulator/StepLog';
import { TheoryPanel } from '../components/simulator/TheoryPanel';
import { InfoBox } from '../components/ui/InfoBox';
import { useSimulatorControls } from '../hooks/useSimulatorControls';

export function OptimalSimulator() {
  const sim = useSimulatorControls();

  function handleRun(refStr: number[], frames: number) {
    const result = runOptimal(refStr, frames);
    sim.run(result);
  }

  const displayLog = sim.result ? sim.result.log.slice(0, sim.currentStep + 1) : [];
  const memory = sim.currentEntry?.memorySnapshot ?? [];
  const frames = sim.result?.log[0]?.memorySnapshot.length ?? 3;
  const hits = displayLog.filter((s) => s.type === 'hit').length;
  const faults = displayLog.filter((s) => s.type === 'fault').length;
  const hitRate = displayLog.length > 0 ? ((hits / displayLog.length) * 100).toFixed(1) : '—';
  const reason = sim.currentEntry?.reason ?? null;
  const refStr = sim.result?.log.map((s) => s.page) ?? [];

  // Compute "next use" distances for pages currently in memory
  function getNextUseInfo() {
    if (!sim.result || sim.currentStep < 0) return [];
    const remaining = refStr.slice(sim.currentStep + 1);
    return memory
      .filter((p) => p !== null)
      .map((page) => {
        const nextIdx = remaining.findIndex((p) => p === page);
        return {
          page: page as number,
          nextUse: nextIdx === -1 ? null : nextIdx + 1,
        };
      })
      .sort((a, b) => {
        if (a.nextUse === null) return -1;
        if (b.nextUse === null) return 1;
        return b.nextUse - a.nextUse;
      });
  }

  const nextUseInfo = getNextUseInfo();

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
          <Star size={16} color="var(--hit)" />
          <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>
            Optimal Configuration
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
                refStr={refStr}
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

      {/* Frame state + replacement reasoning */}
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
              {/* Replacement reasoning */}
              {reason && (
                <div style={{ marginTop: '12px' }}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={sim.currentStep}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <InfoBox type={sim.currentEntry?.type === 'hit' ? 'success' : 'error'}>
                        {reason}
                      </InfoBox>
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}

              {/* Future reference preview */}
              {nextUseInfo.length > 0 && (
                <div style={{ marginTop: '12px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                    Future Reference Preview
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {nextUseInfo.map((info, i) => (
                      <div
                        key={info.page}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '5px 10px',
                          borderRadius: '6px',
                          background: i === 0 ? 'rgba(245,158,11,0.08)' : 'var(--bg-3)',
                          border: `1px solid ${i === 0 ? 'rgba(245,158,11,0.25)' : 'var(--border)'}`,
                          fontSize: '12px',
                        }}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-1)', minWidth: '32px' }}>
                          P{info.page}
                        </span>
                        <span style={{ color: 'var(--text-3)' }}>next use:</span>
                        <span style={{ fontFamily: 'var(--font-mono)', color: info.nextUse === null ? 'var(--fault)' : 'var(--accent)' }}>
                          {info.nextUse === null ? 'never (∞)' : `in ${info.nextUse} steps`}
                        </span>
                        {i === 0 && (
                          <span style={{ marginLeft: 'auto', color: 'var(--replaced)', fontWeight: 700, fontSize: '11px' }}>
                            ← VICTIM
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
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

      {/* Impracticality warning */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          alignItems: 'flex-start',
          padding: '12px 16px',
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245,158,11,0.25)',
          borderRadius: '10px',
        }}
      >
        <AlertTriangle size={16} color="var(--replaced)" style={{ flexShrink: 0, marginTop: '1px' }} />
        <div style={{ fontSize: '13px', color: 'var(--replaced)', lineHeight: 1.6 }}>
          <strong>Optimal requires future knowledge</strong> of the entire reference string.
          A real OS cannot predict future memory accesses.
          This algorithm is used as a <strong>theoretical lower bound benchmark</strong> only.
        </div>
      </div>

      {/* Theory */}
      <Card>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '14px' }}>
          Algorithm Theory
        </div>
        <TheoryPanel algorithm="Optimal" />
      </Card>
    </motion.div>
  );
}
