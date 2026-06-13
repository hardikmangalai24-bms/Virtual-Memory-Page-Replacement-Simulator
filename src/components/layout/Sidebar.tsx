import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Zap,
  List,
  Clock,
  Star,
  Scale,
  Flame,
  Copy,
  GraduationCap,
  Cpu,
  Brain,
  Layers,
  Target,
  BookOpen,
} from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';
import type { PageId } from '../../types';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ReactNode;
  badge?: string; // optional "NEW" or "RESEARCH" badge
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'OVERVIEW',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={13} /> }],
  },
  {
    title: 'ALGORITHMS',
    items: [
      { id: 'demand-paging', label: 'Demand Paging', icon: <Zap size={13} /> },
      { id: 'fifo', label: 'FIFO', icon: <List size={13} /> },
      { id: 'lru', label: 'LRU', icon: <Clock size={13} /> },
      { id: 'optimal', label: 'Optimal', icon: <Star size={13} /> },
      { id: 'comparison', label: 'Comparison', icon: <Scale size={13} /> },
    ],
  },
  {
    title: 'RESEARCH ALGORITHMS',
    items: [
      { id: 'lpr', label: 'LPR', icon: <Brain size={13} />, badge: 'NEW' },
      { id: 'mglru', label: 'MG-LRU', icon: <Layers size={13} />, badge: 'NEW' },
      { id: 'llru', label: 'LLRU', icon: <Target size={13} />, badge: 'NEW' },
    ],
  },
  {
    title: 'ADVANCED',
    items: [
      { id: 'thrashing', label: 'Thrashing', icon: <Flame size={13} /> },
      { id: 'copy-on-write', label: 'Copy-On-Write', icon: <Copy size={13} /> },
    ],
  },
  {
    title: 'REFERENCE',
    items: [
      { id: 'viva-qa', label: 'Viva Q&A', icon: <GraduationCap size={13} /> },
      { id: 'research-extensions', label: 'Research Papers', icon: <BookOpen size={13} />, badge: 'NEW' },
    ],
  },
];

export function Sidebar() {
  const { activePage, setActivePage } = useSimulator();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <aside
      style={{
        width: '220px',
        minWidth: '220px',
        background: 'linear-gradient(180deg, var(--bg-1) 0%, #0a0f1a 100%)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Very subtle dot pattern */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle, rgba(77,184,212,0.15) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
          opacity: 0.04,
          pointerEvents: 'none',
        }}
      />

      {/* Logo Area */}
      <div
        style={{
          padding: '18px 16px 14px',
          borderBottom: '1px solid var(--border)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(179,68,255,0.2))',
              borderRadius: '8px',
              border: '1px solid rgba(0,212,255,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'logo-pulse 3s ease-in-out infinite',
              flexShrink: 0,
            }}
          >
            <Cpu size={15} color="var(--accent)" />
          </div>
          <div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '15px',
                fontWeight: 800,
                color: 'var(--accent)',
                lineHeight: 1.1,
                letterSpacing: '0.05em',
              }}
            >
              VM·SIM
            </div>
            <div
              style={{
                fontSize: '9px',
                color: 'var(--text-3)',
                fontWeight: 500,
                lineHeight: 1,
                letterSpacing: '0.15em',
                fontFamily: 'var(--font-sans)',
                marginTop: '2px',
              }}
            >
              VIRTUAL MEMORY OS
            </div>
          </div>
        </div>

        {/* Divider line */}
        <div
          style={{
            marginTop: '12px',
            height: '1px',
            background: 'var(--border)',
            opacity: 0.6,
          }}
        />
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0', position: 'relative', zIndex: 1 }}>
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} style={{ marginBottom: '4px' }}>
            {/* Section header */}
            <div
              style={{
                padding: '10px 14px 4px',
                fontSize: '9px',
                fontWeight: 500,
                color: section.title === 'RESEARCH ALGORITHMS'
                  ? 'rgba(139,92,246,0.7)'
                  : 'rgba(0, 212, 255, 0.5)',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                fontFamily: 'var(--font-mono)',
                borderBottom: '1px solid var(--border)',
                marginBottom: '2px',
              }}
            >
              // {section.title}
            </div>

            {section.items.map((item) => {
              const isActive = activePage === item.id;
              const isResearch = section.title === 'RESEARCH ALGORITHMS' || item.id === 'research-extensions';

              // Research items get purple accent; regular items get cyan
              const activeColor = isResearch ? '#8b5cf6' : 'var(--accent)';
              const activeBg = isResearch
                ? 'linear-gradient(90deg, rgba(139,92,246,0.12), transparent)'
                : 'linear-gradient(90deg, rgba(0,212,255,0.12), transparent)';
              const activeBorder = isResearch ? '#8b5cf6' : 'var(--accent)';
              const activeBoxShadow = isResearch
                ? '-2px 0 12px rgba(139,92,246,0.2) inset'
                : '-2px 0 12px rgba(0,212,255,0.2) inset';

              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => setActivePage(item.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 14px',
                    background: isActive ? activeBg : 'transparent',
                    border: 'none',
                    borderLeft: isActive
                      ? `2px solid ${activeBorder}`
                      : '2px solid transparent',
                    boxShadow: isActive ? activeBoxShadow : 'none',
                    color: isActive ? activeColor : 'var(--text-2)',
                    fontSize: '12px',
                    fontWeight: isActive ? 600 : 400,
                    fontFamily: 'var(--font-sans)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      const el = e.currentTarget as HTMLButtonElement;
                      el.style.background = isResearch
                        ? 'rgba(139,92,246,0.05)'
                        : 'rgba(0,212,255,0.05)';
                      el.style.color = 'var(--text-1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      const el = e.currentTarget as HTMLButtonElement;
                      el.style.background = 'transparent';
                      el.style.color = 'var(--text-2)';
                    }
                  }}
                >
                  {/* Icon in glowing box */}
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      border: isActive
                        ? `1px solid ${isResearch ? 'rgba(139,92,246,0.4)' : 'rgba(0,212,255,0.4)'}`
                        : `1px solid ${isResearch ? 'rgba(139,92,246,0.12)' : 'rgba(0,212,255,0.12)'}`,
                      flexShrink: 0,
                      opacity: isActive ? 1 : 0.7,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {item.icon}
                  </span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {/* NEW badge */}
                  {item.badge && !isActive && (
                    <span
                      style={{
                        fontSize: '8px',
                        fontWeight: 700,
                        color: isResearch ? '#8b5cf6' : 'var(--accent)',
                        background: isResearch
                          ? 'rgba(139,92,246,0.12)'
                          : 'rgba(0,212,255,0.12)',
                        border: `1px solid ${isResearch ? 'rgba(139,92,246,0.25)' : 'rgba(0,212,255,0.25)'}`,
                        borderRadius: '3px',
                        padding: '1px 4px',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                  {/* Active indicator */}
                  {isActive && (
                    <span
                      style={{
                        fontSize: '10px',
                        color: activeColor,
                        fontFamily: 'var(--font-mono)',
                        opacity: 0.7,
                      }}
                    >
                      ›
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: '10px 14px',
          borderTop: '1px solid var(--border)',
          boxShadow: '0 -4px 12px rgba(0,212,255,0.04)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
          <span className="status-dot" />
          <span
            style={{
              fontSize: '9px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--accent3)',
              fontWeight: 500,
              letterSpacing: '0.06em',
            }}
          >
            SYS: ONLINE
          </span>
        </div>
        <div
          style={{
            fontSize: '9px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--text-3)',
            letterSpacing: '0.04em',
          }}
        >
          {time.toLocaleTimeString('en-US', { hour12: false })} · B.Tech OS
        </div>
      </div>
    </aside>
  );
}
