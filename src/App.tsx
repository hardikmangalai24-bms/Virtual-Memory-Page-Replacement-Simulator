import type { PageId } from './types';
import { SimulatorProvider, useSimulator } from './context/SimulatorContext';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { DemandPaging } from './pages/DemandPaging';
import { FIFOSimulator } from './pages/FIFOSimulator';
import { LRUSimulator } from './pages/LRUSimulator';
import { OptimalSimulator } from './pages/OptimalSimulator';
import { AlgorithmComparison } from './pages/AlgorithmComparison';
import { ThrashingVisualization } from './pages/ThrashingVisualization';
import { CopyOnWrite } from './pages/CopyOnWrite';
import { VivaQA } from './pages/VivaQA';
// ── Research Algorithm Pages ──
import { LPRSimulator } from './pages/LPRSimulator';
import { MGLRUSimulator } from './pages/MGLRUSimulator';
import { LLRUSimulator } from './pages/LLRUSimulator';
import { ResearchExtensions } from './pages/ResearchExtensions';
import type { ReactNode } from 'react';

const PAGES: Record<PageId, ReactNode> = {
  // ── Classic Pages ──
  dashboard: <Dashboard />,
  'demand-paging': <DemandPaging />,
  fifo: <FIFOSimulator />,
  lru: <LRUSimulator />,
  optimal: <OptimalSimulator />,
  comparison: <AlgorithmComparison />,
  thrashing: <ThrashingVisualization />,
  'copy-on-write': <CopyOnWrite />,
  'viva-qa': <VivaQA />,
  // ── Research Algorithm Pages ──
  lpr: <LPRSimulator />,
  mglru: <MGLRUSimulator />,
  llru: <LLRUSimulator />,
  'research-extensions': <ResearchExtensions />,
};

function PageRouter() {
  const { activePage } = useSimulator();
  return <>{PAGES[activePage] ?? <Dashboard />}</>;
}

function App() {
  return (
    <SimulatorProvider>
      <Layout>
        <PageRouter />
      </Layout>
    </SimulatorProvider>
  );
}

export default App;
