# Phase 4: Simulation Experience

## Goal
Build the trace viewer, edge animations during simulation runs, the results panel (tabbed in right sidebar), score breakdown with per-bonus/penalty itemization, warnings system, and evaluation lock visual behavior.

---

## Step 4.1: Trace Generator (`src/engine/TraceGenerator.ts`)

Generates a deterministic step-by-step execution trace of the user's architecture:

```ts
interface TraceStep {
  stepNumber: number;
  nodeId: string;
  nodeType: SimNodeType;
  nodeLabel: string;
  action: string;           // e.g., "Processing input", "Routing to 'Code Review'", "Evaluating: PASS"
  inputSummary: string;     // Brief description of what this node received
  outputSummary: string;    // Brief description of what this node produced
  cost: number;             // Cost for this step
  latency: number;          // Latency for this step
  isLoopIteration?: boolean;
  loopIteration?: number;   // e.g., 1, 2, 3
  isParallel?: boolean;     // Part of a parallel branch
  branchIndex?: number;
  isFailure?: boolean;      // Tool failed (per failureSequence)
  failureMessage?: string;
}

function generateTrace(
  nodes: SimNode[],
  edges: SimEdge[],
  scenario: Scenario
): TraceStep[]
```

### Trace Generation Rules:

1. **Start at Input node**, follow edges in topological order
2. **Executor**: "Processing with {model} — {brief of system prompt}"
3. **Evaluator**: "Evaluating output..." → "PASS" (follow pass edge) or "FAIL" (follow fail edge, re-enter loop). On final loop iteration, always PASS.
4. **Router**: "Routing to '{route name}' based on input analysis"
5. **Fallback Router**: Check `failureSequence.pattern[callIndex]`:
   - `true` (success) → follow Success handle
   - `false` (failure) → follow Failure handle, show `failureMessage`
6. **Context Gate**: "Context boundary — {Full Reset / Structured Sendoff}"
7. **Tool nodes**: "{Tool name} — {action description}"
8. **Parallel branches**: Steps execute simultaneously (same step number), shown side-by-side
9. **Loop iterations**: Shown as indented sub-steps under the Evaluator
10. **End at Output node**

### Failure Simulation Logic:

For scenarios with `failureSequence`:
- Track a call counter for the specified `nodeType`
- Use `pattern` array to determine success/failure per call
- If Fallback Router exists downstream: trace follows appropriate handle
- If NO Fallback Router: trace continues but marks step with warning "Processing corrupted data" → reliability penalty already accounted for in grading engine

---

## Step 4.2: Trace Viewer Panel (`src/components/simulator/TraceViewer.tsx`)

A scrollable panel (opens as a bottom drawer or in the right sidebar):

- Shows trace steps as a vertical timeline
- Each step shows: step number, node icon, node label, action, cost, latency
- **Loop iterations** indented with a loop indicator
- **Parallel branches** shown side-by-side or with branch labels
- **Failed steps** highlighted in red with failure message
- **Click a step** → highlights and pans/zooms to the corresponding node on canvas
- Totals at the bottom: total cost, total latency, total steps

---

## Step 4.3: Edge Animation During Run

When the user clicks "Run":

1. Trace is generated
2. Edges animate in trace order:
   - Each edge that carries data in the trace gets an animated pulse (moving dots/particles along the edge)
   - Animation plays sequentially following the trace steps
   - Parallel branch edges animate simultaneously
   - Loop edges re-animate for each iteration
3. Animation speed: ~500ms per step (configurable)
4. During animation, the currently active node gets a glow/pulse effect
5. After animation completes, all edges return to static state

Implementation:
- Use React Flow's `animated` edge prop
- Use a timer/interval to step through the trace
- Set `animated: true` on the current edge, `false` on all others
- Highlight the active node with a CSS class

---

## Step 4.4: Results Panel (`src/components/simulator/ResultsPanel.tsx`)

Appears in the right sidebar (tabs: Inspector | Results). Activated after Run:

### Layout:
1. **Overall Status**: Large PASS/FAIL badge with color
2. **Score Cards** (3 cards in a row):
   - Cost: `$X.XX` with pass/fail indicator vs threshold
   - Latency: `X.Xs` with pass/fail indicator vs threshold
   - Reliability: `XX%` with pass/fail indicator vs threshold
3. **Score Breakdown** (expandable):
   - Base reliability: 60%
   - List of all bonuses with amounts (green +)
   - List of all penalties with amounts (red -)
   - Final reliability
   - LLM-dependent items marked with a sparkle icon and "pending LLM" or "confirmed"/"revoked" label
4. **LLM Feedback Section** (appears async):
   - Overall feedback text
   - Architecture score with bar
   - Prompt score with bar
   - Suggestions list
   - Per-node feedback (expandable per node)
   - Context management assessment
   - Evaluator criteria assessment
   - Loading spinner while waiting for LLM
5. **Warnings Section**:
   - List of all warnings from grading engine
   - Each warning has severity icon and message
6. **Trace Summary**:
   - "View Full Trace" button opens TraceViewer

### Stale State:
When `resultsStale` is true:
- Entire Results panel gets a dimmed overlay
- "Results from previous run" label shown at top
- "Re-run" button prominent

---

## Step 4.5: Warnings System

Warnings are collected from all analyzers and displayed in:
1. **HUD**: Warning count badge on a warning icon
2. **Results Panel**: Full warnings list
3. **Node badges**: Individual node warning badges (disconnected, unconfigured)

Warning types:
- `error`: Blocks passing (red) — e.g., "No path from Input to Output"
- `warning`: Hurts score (amber) — e.g., "Excessive tools on Executor"
- `info`: Suggestion (blue) — e.g., "Consider adding output schema"

---

## Step 4.6: Run Button Behavior (HUD)

1. Click "Run"
2. Disable Run button, show loading state
3. Generate trace
4. Play edge animation (non-blocking)
5. Compute deterministic results → display immediately
6. Switch right sidebar to Results tab
7. Call LLM Edge Function (async)
8. Lock canvas
9. When LLM returns: merge results, unlock canvas, update Results panel
10. Re-enable Run button

---

## Verification Checklist — Phase 4

- [ ] Trace Viewer shows step-by-step log with per-step metrics
- [ ] Click trace step → highlights and zooms to node on canvas
- [ ] Loop iterations shown as indented sub-steps
- [ ] Edge animation plays in trace order during Run
- [ ] Parallel branches animate simultaneously
- [ ] Results panel shows scores, breakdown, warnings
- [ ] Score breakdown shows all bonuses and penalties with amounts
- [ ] LLM feedback section loads async with spinner
- [ ] Stale results: dimmed overlay with "previous run" label
- [ ] Warnings displayed in HUD badge and Results panel
- [ ] Run button follows the full flow (trace → animate → deterministic → lock → LLM → unlock)
