import { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { InfoBox } from '../components/ui/InfoBox';
import { StatCard } from '../components/ui/StatCard';
import { Divider } from '../components/ui/Divider';

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function computeMetrics(frames: number) {
  const cpuUtil = clamp(
    frames <= 2 ? 8 :
    frames <= 3 ? 20 :
    frames <= 4 ? 45 :
    frames <= 5 ? 65 :
    frames <= 6 ? 78 :
    frames <= 7 ? 86 :
    frames <= 8 ? 91 : 94,
    5, 95
  );

  const faultRate = clamp(
    frames <= 2 ? 95 :
    frames <= 3 ? 80 :
    frames <= 4 ? 60 :
    frames <= 5 ? 40 :
    frames <= 6 ? 25 :
    frames <= 7 ? 15 :
    frames <= 8 ? 8 : 4,
    2, 98
  );

  const diskActivity = clamp(faultRate * 0.75 + 5, 2, 92);
  const isThrashing = frames <= 4;

  return { cpuUtil, faultRate, diskActivity, isThrashing };
}

export function ThrashingVisualization() {
  const [frames, setFrames] = useState(3);
  const { cpuUtil, faultRate, diskActivity, isThrashing } = computeMetrics(frames);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
    >
      {/* Top row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        {/* Thrashing simulator */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Flame size={16} color="var(--fault)" />
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>
              Thrashing Simulator
            </span>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>Allocated Frames</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: isThrashing ? 'var(--fault)' : 'var(--hit)' }}>
                {frames}
              </span>
            </div>
            <input
              id="thrashing-slider"
              type="range"
              min={1}
              max={10}
              value={frames}
              onChange={(e) => setFrames(parseInt(e.target.value))}
              style={{
                width: '100%',
                accentColor: isThrashing ? 'var(--fault)' : 'var(--hit)',
                cursor: 'pointer',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-3)', marginTop: '4px' }}>
              <span>1 frame</span>
              <span>10 frames</span>
            </div>
          </div>

          <Divider margin="14px 0" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <ProgressBar
              value={cpuUtil}
              label="CPU Utilization"
              color={cpuUtil < 50 ? 'var(--fault)' : 'var(--hit)'}
            />
            <ProgressBar
              value={faultRate}
              label="Page Fault Rate"
              color={faultRate > 50 ? 'var(--fault)' : 'var(--hit)'}
            />
            <ProgressBar
              value={diskActivity}
              label="Disk Activity"
              color="var(--replaced)"
            />
          </div>

          <div style={{ marginTop: '16px' }}>
            {isThrashing ? (
              <InfoBox type="error" pulsing>
                <strong>⚠ THRASHING DETECTED</strong> — CPU utilization critically low.
                The process is spending more time on page faults than execution.
              </InfoBox>
            ) : (
              <InfoBox type="success">
                <strong>✅ System Stable</strong> — Efficient page replacement with adequate frames.
              </InfoBox>
            )}
          </div>
        </Card>

        {/* Theory */}
        <Card>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)', marginBottom: '14px' }}>
            What is Thrashing?
          </div>
          <InfoBox type="warning">
            <strong>Thrashing</strong> occurs when a process has fewer allocated frames than its
            working set requires. It page-faults constantly, spending more time on disk I/O than
            actual CPU execution. The OS, detecting low CPU utilization, loads more processes —
            making things catastrophically worse.
          </InfoBox>

          <Divider margin="14px 0" />

          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Prevention Methods
          </div>
          {[
            { label: 'Working Set Model', desc: 'Track pages used in recent window Δ; allocate enough frames for the working set' },
            { label: 'Page Fault Frequency', desc: 'Monitor fault rate per process; add frames if rate too high, remove if too low' },
            { label: 'Local Replacement', desc: 'Process can only replace its own frames — prevents one process thrashing others' },
            { label: 'Reduce Multiprogramming', desc: 'Suspend some processes to free frames for remaining processes' },
          ].map((item) => (
            <div key={item.label} style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent)', marginBottom: '2px' }}>
                • {item.label}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.5 }}>
                {item.desc}
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Bottom stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        <StatCard value={`${cpuUtil}%`} label="CPU Utilization" color={cpuUtil < 50 ? 'var(--fault)' : 'var(--hit)'} index={0} />
        <StatCard value={`${faultRate}%`} label="Page Fault Rate" color={faultRate > 50 ? 'var(--fault)' : 'var(--hit)'} index={1} />
        <StatCard value={`${Math.round(diskActivity)}%`} label="Disk Activity" color="var(--replaced)" index={2} />
        <StatCard
          value={isThrashing ? 'YES' : 'NO'}
          label="Thrashing?"
          color={isThrashing ? 'var(--fault)' : 'var(--hit)'}
          index={3}
        />
      </div>
    </motion.div>
  );
}
