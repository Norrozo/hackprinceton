# Phase 2: Grading Engine

## Goal
Build the client-side deterministic grading engine that analyzes the user's graph and produces cost, latency, and reliability scores in real-time. Wire live metrics into the HUD so they update on every graph change.

---

## Step 2.1: Graph Utilities (`src/engine/graphUtils.ts`)

Core graph algorithms operating on `SimNode[]` and `SimEdge[]`:

### Functions:
- **`getAdjacencyList(nodes, edges)`** — Build adjacency list (forward and reverse)
- **`topologicalSort(nodes, edges)`** — Kahn's algorithm. Returns ordered node IDs or `null` if cyclic (with cycles detected)
- **`detectCycles(nodes, edges)`** — Returns list of cycles (arrays of node IDs). Uses DFS with back-edge detection
- **`findAllPaths(nodes, edges, sourceId, targetId)`** — All paths from source to target
- **`getParallelBranches(nodes, edges)`** — Detect parallel branches (Router → multiple paths → convergence point). Returns branch groups with their node lists
- **`getConnectedComponents(nodes, edges)`** — Find disconnected subgraphs
- **`getDisconnectedNodes(nodes, edges)`** — Nodes with no incoming OR no outgoing edges (excluding Input/Output)
- **`isReachable(nodes, edges, fromId, toId)`** — BFS reachability check
- **`getUpstreamNodes(nodes, edges, nodeId)`** — All ancestor nodes
- **`getDownstreamNodes(nodes, edges, nodeId)`** — All descendant nodes

---

## Step 2.2: Topology Analyzer (`src/engine/analyzers/TopologyAnalyzer.ts`)

Analyzes the graph structure and produces topology metrics:

```ts
interface TopologyAnalysis {
  totalNodes: number;
  totalEdges: number;
  hasCycles: boolean;
  cycles: string[][];                    // List of cycle node-ID arrays
  cyclesWithEvaluator: string[][];       // Cycles that include an Evaluator node
  cyclesWithoutEvaluator: string[][];    // Cycles WITHOUT Evaluator (bad! instant fail)
  maxDepth: number;                      // Longest path from Input to Output
  parallelBranches: number;              // Number of parallel branch groups
  hasEvaluator: boolean;
  evaluatorCount: number;
  hasContextGate: boolean;
  disconnectedNodes: string[];
  chainedExecutorsWithoutGate: number;   // Max consecutive Executors without a Context Gate
  maxToolsOnSingleExecutor: number;      // Max tool nodes connected to one Executor
  isInputToOutputConnected: boolean;     // Is there a path from Input to Output?
}
```

### Key Rules:
- **Cycle without Evaluator** → instant fail (reliability = 0). The cycle creates an infinite loop with no exit condition.
- **Cycle WITH Evaluator** → allowed (it's a retry/refinement loop). Assumed to loop `maxIterations = 3` times for cost/latency calculation.
- **Disconnected nodes** → warning (they contribute to cost but not output)
- **No path from Input to Output** → instant fail (reliability = 0)

---

## Step 2.3: Cost Calculator (`src/engine/analyzers/CostCalculator.ts`)

Calculates estimated cost based on model pricing and graph topology:

```ts
interface CostAnalysis {
  totalCost: number;
  perNodeCost: Array<{ nodeId: string; cost: number; breakdown: string }>;
}
```

### Calculation Rules:
- Only **Brain nodes** (Executor, Evaluator, Router) have model costs
- Cost per node = `model.costPer1kTokens * estimatedTokens / 1000`
- Estimated tokens: use reasonable defaults per node type
  - Executor: ~2000 tokens (system prompt + input + output)
  - Evaluator: ~1500 tokens
  - Router: ~500 tokens
- **Loop multiplier**: Nodes inside an Evaluator loop pay cost × `loopIterations` (3)
- **Parallel branches**: All branches pay their full cost (branches run concurrently)
- Tool nodes: flat costs
  - WebSearch: $0.005 per call
  - FileRW: $0.001 per call
  - ToolRAG: $0.003 per call × kValue

---

## Step 2.4: Model-Task Fit Analyzer (`src/engine/analyzers/ModelFitAnalyzer.ts`)

Analyzes whether selected models are appropriate for their tasks:

```ts
interface ModelFitAnalysis {
  warnings: Array<{ nodeId: string; message: string; severity: "info" | "warning" | "error" }>;
  overallFit: number; // 0-100
}
```

### Rules:
- **Flagship model on simple routing**: warning ("Expensive model for simple routing — consider a smaller model")
- **Micro model on complex reasoning**: warning ("This model may lack capability for complex reasoning tasks")
- **No model selected** on Brain node: error ("No model selected")
- **Model capabilities vs. task**: if the node appears to do coding but model lacks "coding" capability, warning

---

## Step 2.5: Schema Analyzer (`src/engine/analyzers/SchemaAnalyzer.ts`)

Analyzes output schema usage:

```ts
interface SchemaAnalysis {
  nodesWithSchema: string[];
  nodesWithoutSchema: string[];         // Brain nodes that could benefit from schema
  schemaValidationErrors: Array<{ nodeId: string; error: string }>;
  reliabilityBonus: number;             // Percentage bonus for schema usage
}
```

### Rules:
- Each Brain node with a valid JSON output schema gets a +3% reliability bonus (max +15% total)
- Invalid JSON in schema field → warning
- Tool nodes don't need schemas

---

## Step 2.6: Grading Engine (`src/engine/GradingEngine.ts`)

Orchestrates all analyzers and produces final `DeterministicResults`:

```ts
function gradeDeterministic(
  nodes: SimNode[],
  edges: SimEdge[],
  scenario: Scenario
): DeterministicResults
```

### Reliability Calculation:

Start at **base reliability = 60%**. Apply bonuses and penalties:

**Bonuses:**
| Condition | Bonus | Notes |
|-----------|-------|-------|
| Evaluator present | +25% (first), +10% (second), +2% (each additional) | Evaluator stacking with diminishing returns |
| Output schema on Brain nodes | +3% per node (max +15%) | Structured output reduces errors |
| Context Gate (any mode) | +5% | Better context management |
| Evaluator with strong criteria | +15% | **LLM-dependent** — added optimistically, may be revoked |
| Context Gate proper usage | +5% | **LLM-dependent** — added optimistically, may be revoked |
| Model-task good fit | +5% | All models appropriate for their tasks |

**Penalties:**
| Condition | Penalty | Notes |
|-----------|---------|-------|
| Cycle without Evaluator | **Instant fail (0%)** | Infinite loop |
| No Input→Output path | **Instant fail (0%)** | Architecture is broken |
| Excessive tools on one Executor | Graduated: 10 tools = -15%, 11 = -18%, etc. | No cliff — graduated penalty |
| Chained Executors without Context Gate | -5% per chained pair beyond 2 | Context window overflow risk |
| Disconnected nodes | -2% per node | Wasted resources |
| Missing model on Brain node | -10% per node | Node can't function |
| Tool failure without Fallback Router | -10% | Only for scenarios with `failureSequence` |

**Reliability is capped at 100% and floored at 0%.**

### Latency Calculation:

- Sequential nodes: sum of latencies
- Parallel branches (via Router): `max(branch latencies)`
- Evaluator loops: multiply loop body latency × 3
- Tool latencies: WebSearch = 1.5s, FileRW = 0.5s, ToolRAG = 1.0s
- Context Gate: 0.1s
- Router: uses model latency for routing decision
- Fallback Router: 0.05s (deterministic check)

### Cost Calculation:

- Use CostCalculator (Step 2.3)

---

## Step 2.7: Wire Live Metrics to HUD

- In the zustand store, add a `liveMetrics` field computed from `GradingEngine.gradeDeterministic()` on every graph change
- Use `useEffect` or zustand middleware to recompute whenever `nodes` or `edges` change
- HUD displays live: Cost, Latency, Reliability percentage
- Add a **score breakdown popover** (click on any metric to see itemized bonuses/penalties)
- Add a **Context Thermometer** widget in HUD:
  - Shows the max number of tool nodes attached to any single Executor
  - Visual indicator: green (0-5), yellow (6-9), red (10+)
  - Shakes when in red zone (CSS animation)
- Show **warnings** as small badge count on a warnings icon in HUD

---

## Step 2.8: Disconnected Node Warnings

- Nodes with no incoming edges (except Input) or no outgoing edges (except Output) should display a yellow warning badge on the node itself
- The badge tooltip shows "This node is disconnected and won't contribute to the output"

---

## Verification Checklist — Phase 2

- [ ] HUD metrics update on every graph change (node add/delete, edge add/delete, model change, schema add)
- [ ] Loop detection runs live: back-edge creates "(loop x3)" indicator on metrics
- [ ] Score breakdown popover shows per-bonus/penalty itemization
- [ ] Context Thermometer updates based on max tool count per Executor
- [ ] Context Thermometer shakes in red zone (10+ tools)
- [ ] Disconnected nodes show yellow warning badge
- [ ] Graduated penalties: 10 tools = -15%, 11 tools = -18% (no cliff)
- [ ] Evaluator stacking: first +25%, second +10%, third+ +2%
- [ ] Generalized cycle detection: indirect loops without Evaluator → instant fail with explanation
- [ ] Parallel branches: Router → 2 Executors → latency = max(branches)
- [ ] No path from Input to Output → instant fail
- [ ] Warnings icon in HUD shows count of active warnings
