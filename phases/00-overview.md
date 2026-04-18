# Phase 0: Project Overview & Prerequisites

## App Summary

**LangGraph Architecture Simulator** — an interactive, educational web app where users design AI agent architectures using a visual node-graph canvas (React Flow). Users wire together nodes (Executors, Evaluators, Routers, Tools, etc.), configure prompts and models, then submit for grading via a deterministic engine + LLM-as-Judge. The app includes 7 pre-built scenarios, an editorial system, undo/redo, trace simulation, and localStorage-based progress tracking.

---

## Technology Stack

- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS
- **Canvas**: `@xyflow/react` (React Flow v12)
- **State**: `zustand`
- **Backend**: Enter Cloud Edge Function (`grade-solution`) for LLM-as-Judge
- **Persistence**: localStorage for progress tracking
- **UI**: shadcn/ui components (already installed)

---

## Dependencies to Install

```bash
pnpm add @xyflow/react zustand
```

---

## File Structure

```
src/
├── components/
│   ├── nodes/                     # Custom React Flow node components (10)
│   │   ├── InputNode.tsx
│   │   ├── OutputNode.tsx
│   │   ├── ExecutorNode.tsx
│   │   ├── EvaluatorNode.tsx
│   │   ├── RouterNode.tsx
│   │   ├── WebSearchNode.tsx
│   │   ├── FileRWNode.tsx
│   │   ├── ContextGateNode.tsx
│   │   ├── ToolRAGNode.tsx
│   │   └── FallbackRouterNode.tsx
│   ├── simulator/                 # Main simulator UI
│   │   ├── HUD.tsx
│   │   ├── NodePalette.tsx
│   │   ├── Canvas.tsx
│   │   ├── InspectorPanel.tsx
│   │   ├── ResultsPanel.tsx
│   │   ├── TraceViewer.tsx
│   │   ├── Editorial.tsx
│   │   ├── ScenarioDetailsModal.tsx
│   │   └── ResetConfirmDialog.tsx
│   └── ui/                        # shadcn components (existing)
├── data/
│   ├── models.ts                  # Model definitions
│   ├── nodeTypes.ts               # Node type metadata, connection rules
│   └── scenarios/
│       ├── bloated-swarm.ts
│       ├── gold-plater.ts
│       ├── triage-nurse.ts
│       ├── trading-floor.ts
│       ├── content-machine.ts
│       ├── safety-net.ts
│       ├── full-stack-agent.ts
│       └── index.ts
├── engine/                        # Client-side grading
│   ├── GradingEngine.ts
│   ├── TraceGenerator.ts
│   ├── graphUtils.ts
│   └── analyzers/
│       ├── TopologyAnalyzer.ts
│       ├── ModelFitAnalyzer.ts
│       ├── SchemaAnalyzer.ts
│       └── CostCalculator.ts
├── hooks/
│   ├── useGrading.ts
│   └── use-mobile.tsx
├── store/
│   └── simulatorStore.ts
├── types/
│   └── simulator.ts
├── pages/
│   ├── ScenarioSelect.tsx
│   └── Simulator.tsx
└── router.tsx

supabase/
└── functions/
    └── grade-solution/
        └── index.ts
```

---

## Build Order

1. **Phase 1: Foundation** — Design system, types, layout, canvas, nodes, palette, inspector, store
2. **Phase 2: Grading Engine** — Client-side deterministic scoring engine
3. **Phase 3: LLM-as-Judge** — Edge Function + frontend integration
4. **Phase 4: Simulation Experience** — Trace viewer, animations, results panel, evaluation lock
5. **Phase 5: Scenarios + Editorials** — All 7 scenarios, scenario selector, progress, editorials
6. **Phase 6: Polish** — Hints, reset, welcome overlay, keyboard shortcuts, responsive warnings

---

## Verification Checklist (Full)

See the verification section in each phase file for phase-specific checks. The master checklist lives in `06-polish.md`.
