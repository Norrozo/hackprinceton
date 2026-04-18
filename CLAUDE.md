# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # start dev server at http://localhost:8080
pnpm build        # production build
pnpm lint         # ESLint
pnpm preview      # preview production build locally
```

There are no tests. The app uses `pnpm` — do not use `npm`.

## Architecture

This is a **React + TypeScript + Vite** single-page app. The entry point is `src/main.tsx` → `src/App.tsx` → `src/router.tsx`. Routes are lazy-loaded: `/` loads `ScenarioSelect`, `/simulator/:scenarioId` loads `Simulator`.

### Two-page flow

1. **ScenarioSelect** — lists available scenarios from `src/data/scenarios/index.ts`
2. **Simulator** — the main canvas editor; loaded with a scenario ID from the URL

### State management (Zustand)

All simulator state lives in `src/store/simulatorStore.ts`. It holds:
- The node/edge graph (the user's current design)
- The loaded scenario
- Undo/redo history (up to 50 entries via `pushHistory`/`undo`/`redo`)
- Evaluation results (`DeterministicResults` + `LLMResults`)
- UI state (selected node, active panel tab, `isEvaluating` flag)

State mutations are blocked while `isEvaluating` is true. History entries use `structuredClone`.

### Node graph model (`src/types/simulator.ts`)

- **`SimNode`** — a node on the canvas with `type: SimNodeType`, `data: NodeConfig`, and React Flow position/style fields
- **`SimEdge`** — a directed edge between two nodes
- **`SimNodeType`** — one of: `input`, `output`, `executor`, `evaluator`, `router`, `context_gate`, `fallback_router`, `web_search`, `file_rw`, `tool_rag`
- **`NodeCategory`** — `"brain"` (executor/evaluator/router), `"tool"`, `"control"`, `"io"`
- **`Scenario`** — defines `initialNodes`/`initialEdges` (the starting state), `optimalNodes`/`optimalEdges` (reference solution), constraints (cost/latency/reliability thresholds), hints, and whether the scenario has a `failureSequence`

### Engine (`src/engine/`)

- **`GradingEngine.ts`** — exports `gradeDeterministic()` and `GradingEngine.computeLiveMetrics()`. Reliability starts at 60, applies bonuses/penalties, and short-circuits to 0 for broken architectures (no input→output path, or cycles without an evaluator). Latency is calculated by traversing the longest path through the graph; router branches are treated as parallel (takes the max).
- **`TraceGenerator.ts`** — walks the graph from the input node and emits a `TraceStep[]` for visualization in the Trace Viewer panel.
- **`graphUtils.ts`** — pure graph algorithms: adjacency list construction, topological sort (Kahn's), cycle detection (DFS), BFS reachability, disconnected node detection.
- **`analyzers/`** — four focused modules consumed by `GradingEngine`:
  - `TopologyAnalyzer` — evaluator count, context gate presence, disconnected nodes, chained executors without gates, cycles
  - `CostCalculator` — sums `costPer1kTokens × estimatedTokens` across all LLM nodes
  - `ModelFitAnalyzer` — checks whether assigned model capabilities match node task type
  - `SchemaAnalyzer` — checks for output schema presence on executor/evaluator nodes

### Data (`src/data/`)

- **`models.ts`** — defines 8 LLM models (GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, GPT-4o Mini, Claude 3 Haiku, Gemini Flash, Llama 3.1 8B, Rule-Based). Each has `costPer1kTokens`, `latencyPerCall`, `contextWindow`, `capabilities`, and `tier`. Exported as both array (`models`) and map (`modelMap`).
- **`nodeTypes.ts`** — UI metadata for each node type (label, category, icon, allowed connections, etc.)
- **`scenarios/`** — one file per scenario. Each exports a `Scenario` object. `index.ts` aggregates them and exports `getScenarioById()`.

### Adding a scenario

Add a new file in `src/data/scenarios/`, define and export a `Scenario` object, then import and add it to the array in `src/data/scenarios/index.ts`.

### Adding a route

Register it in `src/router.tsx` with a `path`, `name`, and lazy-loaded `element`. Add the route above the `"*"` catch-all. Update `CodeGuideline.md` to reflect structural changes.

### Routing convention

Routes are defined in `src/router.tsx` as a plain array (`routers`) and also assigned to `window.__routers__` for enter.pro's runtime. Do not use React Router's `<Routes>` wrapper directly — `App.tsx` consumes the `routers` array.
