# Virtual Memory & Page Replacement Simulator

A professional interactive simulator for B.Tech Operating Systems coursework. Built with React 18 + TypeScript + TailwindCSS.

---

## Features

- **FIFO, LRU, and Optimal** page replacement algorithms with step-by-step simulation
- **Demand Paging Flow** — animated 8-node interactive walkthrough
- **Step-by-step controls** — Next Step / Auto Play / Pause / Reset
- **Algorithm Comparison** — side-by-side charts (Recharts BarChart)
- **Thrashing Visualization** — interactive slider showing CPU utilization
- **Copy-On-Write** — 5-step fork() + COW memory visualization
- **22 Viva Q&A** — accordion questions with animated answers
- **CSV Export** — one-click download of comparison results
- **Quick Demo** — instant presentation mode with demo reference string

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Styling | TailwindCSS (dark mode) |
| Animations | Framer Motion |
| Charts | Recharts |
| Icons | Lucide React |
| Fonts | Space Grotesk + JetBrains Mono |
| Build | Vite |

---

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173/

---

## Demo Reference String

```
7 0 1 2 0 3 0 4 2 3 0 3 2   |   3 frames
```

| Algorithm | Faults | Hits | Hit Rate |
|-----------|--------|------|----------|
| FIFO      | 10     | 3    | 23.1%    |
| LRU       | 9      | 4    | 30.8%    |
| Optimal   | 7      | 6    | 46.2%    |

Press **Quick Demo** in the top bar for one-click presentation mode.

---

## Project Structure

```
src/
├── algorithms/     FIFO / LRU / Optimal implementations
├── components/
│   ├── layout/     Sidebar, Topbar, Layout
│   ├── simulator/  FrameCell, FrameRow, SimControls, TheoryPanel
│   └── ui/         Card, StatCard, Button, ProgressBar
├── context/        SimulatorContext (global state)
├── pages/          9 pages (Dashboard → Viva Q&A)
├── types/          TypeScript interfaces
└── utils/          parseRefString, stats, exportCSV, exportPDF
```

---

## Pages

| # | Page | Description |
|---|------|-------------|
| 1 | Dashboard | Algorithm overview with live stats and charts |
| 2 | Demand Paging | Step-through page fault handling flow |
| 3 | FIFO Simulator | First-In, First-Out with queue visualization |
| 4 | LRU Simulator | Least Recently Used with timestamp panel |
| 5 | Optimal Simulator | Belady's algorithm with future-reference preview |
| 6 | Comparison | Side-by-side charts and comparison table |
| 7 | Thrashing | Interactive CPU utilization simulator |
| 8 | Copy-On-Write | fork() + COW 5-step visualization |
| 9 | Viva Q&A | 22 exam questions with animated answers |

---

*B.Tech Operating Systems Presentation Project*
