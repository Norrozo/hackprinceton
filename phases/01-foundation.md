# Phase 1: Foundation

## Goal
Build the design system, TypeScript types, app layout, React Flow canvas, all 10 custom node components, node palette, inspector panel, and the zustand store. By the end of this phase, a user can navigate to a simulator page, drag nodes onto the canvas, connect them, select nodes, and configure them in the inspector.

---

## Step 1.1: Install Dependencies

```bash
pnpm add @xyflow/react zustand
```

---

## Step 1.2: Design System (index.css + tailwind.config.ts)

Update the design system to support the simulator's visual language. Add tokens for:

- **Node category colors** (Brain nodes = blue/indigo, Tool nodes = green/emerald, Control nodes = amber/orange, I/O nodes = slate/gray)
- **Status colors** (success = green, warning = amber, error = red, info = blue)
- **Canvas background** (subtle dot grid pattern)
- **Gradients** for node headers
- **Shadows** for selected/hovered nodes
- **Animation tokens** (transition durations, easing curves)

Dark mode should be the primary/default theme since this is a developer tool.

---

## Step 1.3: TypeScript Types (`src/types/simulator.ts`)

Define all core types:

```ts
// Node categories
type NodeCategory = "brain" | "tool" | "control" | "io";

// All 10 node types
type SimNodeType =
  | "input" | "output"           // I/O
  | "executor" | "evaluator"     // Brain
  | "router" | "fallback_router" // Control
  | "context_gate"               // Control
  | "web_search" | "file_rw" | "tool_rag"; // Tool

// Model definition
interface ModelDef {
  id: string;
  name: string;
  provider: string;
  costPer1kTokens: number;       // USD
  latencyPerCall: number;        // seconds
  contextWindow: number;         // tokens
  capabilities: string[];        // e.g. ["reasoning", "coding", "vision"]
  tier: "flagship" | "mid" | "small" | "micro";
}

// Node configuration (varies by type)
interface NodeConfig {
  label: string;
  model?: string;                // Brain nodes only
  systemPrompt?: string;         // Executor
  evaluationPrompt?: string;     // Evaluator
  passFailCriteria?: string;     // Evaluator
  routingPrompt?: string;        // Router
  routes?: string[];             // Router — dynamic handles
  outputSchema?: string;         // JSON schema string
  contextGateMode?: "full_reset" | "structured_sendoff" | null;
  handoffBrief?: string;         // Context Gate (structured_sendoff)
  kValue?: number;               // ToolRAG — top-k
  tools?: string[];              // Executor — attached tool node IDs
  locked?: boolean;              // Input/Output are locked
}

// Simulator node (extends React Flow Node)
interface SimNode {
  id: string;
  type: SimNodeType;
  position: { x: number; y: number };
  data: NodeConfig;
}

// Simulator edge
interface SimEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  animated?: boolean;
}

// Scenario definition
interface Scenario {
  id: string;
  title: string;
  subtitle: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  type: "fixer" | "architect";
  brief: string;
  description: string;
  expectedInputs: string;
  expectedOutputs: string;
  constraints: string[];
  availableNodeTypes: SimNodeType[];
  initialNodes: SimNode[];
  initialEdges: SimEdge[];
  optimalNodes: SimNode[];
  optimalEdges: SimEdge[];
  thresholds: {
    maxCost: number;
    maxLatency: number;
    minReliability: number;
  };
  llmThresholds: {
    minPromptScore: number;
    minArchitectureScore: number;
  };
  hints: string[];
  editorial: {
    explanation: string;
    commonMistakes: Array<{ mistake: string; whyItFails: string }>;
    optimalCode: string;       // Python LangGraph code
    keyConcepts: string[];
  };
  failureSequence?: {
    nodeType: string;
    pattern: boolean[];
    failureMessage: string;
  };
}

// Grading results
interface DeterministicResults {
  cost: number;
  latency: number;
  reliability: number;
  bonuses: Array<{ label: string; value: number }>;
  penalties: Array<{ label: string; value: number }>;
  warnings: string[];
}

interface LLMResults {
  overall: {
    pass: boolean;
    architectureScore: number;
    promptScore: number;
    feedback: string;
    suggestions: string[];
  };
  perNode: Array<{
    nodeId: string;
    promptScore: number;
    feedback: string;
    issues: string[];
  }>;
  contextManagement: {
    score: number;
    feedback: string;
    gateDecisions: Array<{
      gateNodeId: string;
      modeChosen: string;
      appropriate: boolean;
      reason: string;
    }>;
  };
  evaluatorQuality: {
    score: number;
    criteriaAssessments: Array<{
      evaluatorNodeId: string;
      criteriaQuality: "strong" | "adequate" | "weak" | "empty";
      feedback: string;
    }>;
  };
}

// Progress tracking
interface ScenarioProgress {
  scenarioId: string;
  status: "not_started" | "attempted" | "passed" | "optimal";
  attempts: number;
  bestDeterministicScore: number | null;
  bestLLMScore: number | null;
  lastAttemptTimestamp: number | null;
}

// Undo/redo history entry
interface HistoryEntry {
  nodes: SimNode[];
  edges: SimEdge[];
  timestamp: number;
}
```

---

## Step 1.4: Data Files

### `src/data/models.ts`
Define available LLM models with pricing/latency/capabilities. Include a mix:
- **Flagship**: GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro (~$0.01-0.03/1k tokens, 2-4s latency)
- **Mid**: GPT-4o-mini, Claude 3 Haiku (~$0.001-0.005/1k tokens, 1-2s latency)
- **Small**: Gemini Flash, Llama 3.1 8B (~$0.0001-0.001/1k tokens, 0.5-1s latency)
- **Micro**: Rule-based/regex placeholder (~$0, 0.1s)

### `src/data/nodeTypes.ts`
Define metadata for each of the 10 node types:
- `displayName`, `category`, `icon` (lucide icon name), `color` token
- `maxIncoming`, `maxOutgoing` connection limits
- `defaultConfig` — initial config when node is created
- `handles` — input/output handle definitions (e.g., Router has dynamic output handles)
- Connection validation rules (e.g., Input can only connect outgoing, Output can only receive incoming, Tool nodes can only connect to Executors)

---

## Step 1.5: Zustand Store (`src/store/simulatorStore.ts`)

Central state management:

```ts
interface SimulatorState {
  // Scenario
  currentScenario: Scenario | null;
  setScenario: (scenario: Scenario) => void;

  // Graph
  nodes: SimNode[];
  edges: SimEdge[];
  setNodes: (nodes: SimNode[]) => void;
  setEdges: (edges: SimEdge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: SimNode) => void;
  removeNode: (nodeId: string) => void;
  updateNodeConfig: (nodeId: string, config: Partial<NodeConfig>) => void;

  // Selection
  selectedNodeId: string | null;
  selectNode: (id: string | null) => void;

  // Undo/Redo
  history: HistoryEntry[];
  historyIndex: number;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  // Evaluation
  isEvaluating: boolean;
  deterministicResults: DeterministicResults | null;
  llmResults: LLMResults | null;
  resultsStale: boolean;
  setEvaluating: (v: boolean) => void;
  setDeterministicResults: (r: DeterministicResults) => void;
  setLLMResults: (r: LLMResults) => void;
  markResultsStale: () => void;

  // UI
  activeRightTab: "inspector" | "results";
  setActiveRightTab: (tab: "inspector" | "results") => void;

  // Attempt tracking
  attemptCount: number;
  incrementAttempt: () => void;

  // Reset
  resetBoard: () => void;
}
```

Key behaviors:
- Every graph mutation (add/remove node, add/remove edge, move node, config change) calls `pushHistory()` and `markResultsStale()`
- `undo()`/`redo()` restore from history (max 50 entries)
- `resetBoard()` restores `initialNodes`/`initialEdges` from scenario
- When `isEvaluating` is true, all graph mutations are blocked

---

## Step 1.6: Node Components (`src/components/nodes/`)

Create 10 custom React Flow node components. Each should:

1. Use the design system node category colors
2. Display the node's label (editable in inspector, shown on node)
3. Show the selected model (Brain nodes) or type icon (Tool/Control nodes)
4. Show appropriate handles (inputs on left, outputs on right)
5. Show status badges:
   - Lock icon if `locked: true`
   - Yellow warning badge if disconnected (no incoming or outgoing edges)
   - Orange badge on Context Gate if mode is `null` (unconfigured)
6. Visual distinction by category (header color, border, icon)

### Node Specifics:

| Node | Category | Handles | Special UI |
|------|----------|---------|------------|
| **InputNode** | io | 1 output | Lock icon, "INPUT" label |
| **OutputNode** | io | 1 input | Lock icon, "OUTPUT" label |
| **ExecutorNode** | brain | 1 input, 1 output | Model badge, tool count indicator |
| **EvaluatorNode** | brain | 1 input, 2 outputs (pass/fail) | Model badge, "EVAL" label |
| **RouterNode** | control | 1 input, N outputs (dynamic) | Route labels on handles |
| **FallbackRouterNode** | control | 1 input, 2 outputs (success/failure) | Green "Success" / Red "Failure" labels |
| **ContextGateNode** | control | 1 input, 1 output | Mode badge (Full Reset / Structured Sendoff / Unconfigured) |
| **WebSearchNode** | tool | 1 input, 1 output | Search icon |
| **FileRWNode** | tool | 1 input, 1 output | File icon |
| **ToolRAGNode** | tool | 1 input, 1 output | Database icon, k-value badge |

---

## Step 1.7: Layout & Pages

### `src/pages/Simulator.tsx`
Main simulator page layout:
- **Left sidebar**: Node Palette (draggable node list, filtered by scenario's `availableNodeTypes`)
- **Center**: React Flow Canvas with HUD overlay (top bar with metrics)
- **Right sidebar**: Tabbed panel (Inspector / Results)

Use `react-resizable-panels` for the layout.

### `src/pages/ScenarioSelect.tsx`
Placeholder page (fully built in Phase 5). Just a card grid with scenario titles for now.

### Update `src/router.tsx`
Add routes:
- `/` → ScenarioSelect
- `/simulator/:scenarioId` → Simulator

---

## Step 1.8: Canvas Component (`src/components/simulator/Canvas.tsx`)

- Wraps `<ReactFlow>` with custom node types registered
- Background: dot grid pattern
- Minimap in bottom-right
- Controls (zoom in/out/fit) in bottom-left
- Drop handler: accepts dragged nodes from palette, creates node at drop position, auto-selects it
- Connection validation: use `isValidConnection` prop to enforce rules from `nodeTypes.ts`
- Invalid connection attempts show a toast with descriptive message
- When `isEvaluating` is true: canvas is read-only (pointer-events disabled), dimming overlay shown

---

## Step 1.9: Node Palette (`src/components/simulator/NodePalette.tsx`)

- Lists available node types for the current scenario (from `scenario.availableNodeTypes`)
- Each item is draggable (uses React Flow's drag-to-create pattern)
- Grouped by category (Brain, Tool, Control)
- Shows icon, name, brief description
- Input/Output are NOT in the palette (they're pre-placed)

---

## Step 1.10: Inspector Panel (`src/components/simulator/InspectorPanel.tsx`)

- Shows when a node is selected
- Displays config fields appropriate to the selected node's type:
  - **All nodes**: Label (text input)
  - **Executor**: Model selector (dropdown), System Prompt (textarea with placeholder guidance), Output Schema (JSON editor with template button)
  - **Evaluator**: Model selector, Evaluation Prompt (textarea), Pass/Fail Criteria (textarea)
  - **Router**: Model selector, Routing Prompt (textarea), Route Manager (add/remove/rename routes — each route becomes a handle on the node)
  - **Context Gate**: Mode selector (radio: Full Reset / Structured Sendoff), Handoff Brief (textarea, shown only for Structured Sendoff)
  - **ToolRAG**: k-value (number input)
  - **Input/Output**: Read-only info display
- All config changes update the store immediately and call `pushHistory()`

### Special Inspector Features:
- **Router Route Manager**: Add/remove/rename routes. Each route appears as a labeled output handle on the RouterNode. Minimum 2 routes.
- **JSON Schema Editor**: Textarea for `outputSchema` with a "Load Template" button that inserts a starter JSON schema.
- **Context Gate Mode Selector**: Two radio options with descriptions explaining each mode. If no mode is selected, show orange "Configuration Required" alert.

---

## Step 1.11: HUD (`src/components/simulator/HUD.tsx`)

Top overlay bar on the canvas showing:
- Scenario title
- **Live metrics** (placeholders for now, wired in Phase 2):
  - Cost: `$0.00`
  - Latency: `0.0s`
  - Reliability: `0%`
- **Run button** (disabled until Phase 2)
- **Undo/Redo buttons** (wired to store)
- **Info icon** (opens ScenarioDetailsModal — built in Phase 5)
- **Reset button** (opens ResetConfirmDialog)

---

## Verification Checklist — Phase 1

- [ ] All 10 node types drag from palette to canvas
- [ ] Newly dropped node is auto-selected (Inspector shows config immediately)
- [ ] Node palette filters to show only `availableNodeTypes` per scenario
- [ ] Input/Output pre-placed and locked in all scenarios
- [ ] Locked nodes show lock icon; delete attempt shows toast
- [ ] Edge validation rejects invalid connections with descriptive toast messages
- [ ] Router: route manager in Inspector — add/remove/rename routes, handles appear on node
- [ ] Fallback Router: success (green) and failure (red) labeled handles
- [ ] Context Gate: "Select a mode" default, orange badge if unconfigured
- [ ] JSON Schema editor: template button loads starter schema
- [ ] Undo/Redo works for node add/delete, edge add/delete, node move, config change
- [ ] Undo/Redo buttons + Ctrl+Z / Ctrl+Shift+Z keyboard shortcuts
- [ ] Canvas is responsive and works at reasonable viewport sizes
