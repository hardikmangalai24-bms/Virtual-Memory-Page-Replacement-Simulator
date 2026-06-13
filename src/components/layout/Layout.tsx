import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at 20% 0%, rgba(0,212,255,0.04) 0%, transparent 50%), var(--bg-0)',
      }}
    >
      <Sidebar />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden',
          minWidth: 0,
        }}
      >
        <Topbar />
        <main
          id="main-content"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '24px',
            borderTop: '1px solid var(--border)',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
