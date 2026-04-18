# Phase 5: Scenarios + Editorials

## Goal
Create all 7 scenario data files with pre-built architectures (for Fixer scenarios), thresholds, hints, and editorials. Build the scenario selector page, localStorage progress tracking, and the editorial modal with read-only optimal canvas overlay.

---

## Step 5.1: Scenario Data Files (`src/data/scenarios/`)

Create 7 scenario files. Each exports a `Scenario` object matching the type from Phase 1.

### Scenario 1: Bloated Swarm (Fixer — Beginner)
**File**: `bloated-swarm.ts`

- **Brief**: "A customer support bot that's WAY over-engineered. 15 nodes doing a 3-node job."
- **Description**: The previous developer created an absurd architecture with redundant Executors, unnecessary Tools, and no clear data flow. The user must simplify it while maintaining functionality.
- **Type**: `fixer` — pre-built broken architecture loads
- **Initial Architecture**: 15+ nodes with redundant paths, multiple Executors doing the same thing, tools connected that aren't needed
- **Optimal Architecture**: Input → Executor (GPT-4o-mini, well-prompted) → Output (3 nodes)
- **Thresholds**: maxCost: $0.05, maxLatency: 5s, minReliability: 75%
- **LLM Thresholds**: minPromptScore: 50, minArchitectureScore: 60
- **Hints**: ["Count the Executors — do you really need all of them?", "Which tools are actually used by the prompts?", "Sometimes less is more — what's the minimum viable architecture?"]
- **Available Nodes**: executor, evaluator, router, web_search, context_gate
- **Editorial**: Explain YAGNI principle, cost of unnecessary nodes, how to identify redundancy

### Scenario 2: Gold Plater (Fixer — Beginner)
**File**: `gold-plater.ts`

- **Brief**: "Every node uses GPT-4 when most tasks only need a small model. The budget is blown."
- **Description**: Architecture is structurally sound but uses flagship models everywhere. A simple routing task uses Claude 3.5 Sonnet. A formatting task uses GPT-4o. User must right-size models.
- **Type**: `fixer`
- **Initial Architecture**: 5-node pipeline where every Brain node uses a flagship model
- **Optimal Architecture**: Same structure but with appropriate model tiers (Router uses micro, formatter uses small, main reasoning uses mid)
- **Thresholds**: maxCost: $0.02, maxLatency: 8s, minReliability: 70%
- **LLM Thresholds**: minPromptScore: 40, minArchitectureScore: 50
- **Hints**: ["Look at what each node actually does — does it need a flagship model?", "Routers often work fine with small models", "Match model capability to task complexity"]
- **Available Nodes**: executor, evaluator, router, web_search, file_rw
- **Editorial**: Model tiering principles, cost optimization, when flagship models are actually needed

### Scenario 3: Triage Nurse (Architect — Intermediate)
**File**: `triage-nurse.ts`

- **Brief**: "Build a support ticket router that categorizes and dispatches to specialist agents."
- **Description**: Incoming support tickets need to be categorized (billing, technical, general) and routed to appropriate specialist Executors. Each specialist needs different tools and prompts.
- **Type**: `architect` — blank canvas with Input/Output
- **Optimal Architecture**: Input → Router (3 routes: billing/technical/general) → 3 specialized Executors → Output
- **Thresholds**: maxCost: $0.10, maxLatency: 10s, minReliability: 80%
- **LLM Thresholds**: minPromptScore: 60, minArchitectureScore: 65
- **Hints**: ["Think about how to categorize tickets", "Each category might need different tools", "A Router node can dispatch to multiple paths"]
- **Available Nodes**: executor, evaluator, router, web_search, file_rw, context_gate, tool_rag
- **Editorial**: Dispatch pattern, single-responsibility principle, when to use routing vs. single-agent

### Scenario 4: Trading Floor (Architect — Intermediate)
**File**: `trading-floor.ts`

- **Brief**: "Design a financial analysis pipeline that processes market data in parallel."
- **Description**: Given market data, the system must simultaneously analyze sentiment (from news), technicals (from price data), and fundamentals (from filings), then synthesize into a recommendation.
- **Type**: `architect`
- **Optimal Architecture**: Input → Router (3 parallel branches: sentiment/technical/fundamental) → 3 Executors (each with appropriate tools) → Synthesizer Executor → Output
- **Thresholds**: maxCost: $0.15, maxLatency: 8s, minReliability: 75%
- **LLM Thresholds**: minPromptScore: 55, minArchitectureScore: 60
- **Hints**: ["These analyses are independent — can they run in parallel?", "Different analyses need different data sources", "The final step needs to combine all analyses"]
- **Available Nodes**: executor, evaluator, router, web_search, file_rw, context_gate, tool_rag
- **Editorial**: Parallel execution pattern, scatter-gather, latency optimization through parallelism

### Scenario 5: Content Machine (Architect — Intermediate)
**File**: `content-machine.ts`

- **Brief**: "Build a content generation pipeline with quality checks and iterative refinement."
- **Description**: Generate a blog post, evaluate its quality, refine if needed (Evaluator loop), then format for publication.
- **Type**: `architect`
- **Optimal Architecture**: Input → Executor (writer) → Evaluator (quality check, loops up to 3x) → Context Gate (structured sendoff) → Executor (formatter) → Output
- **Thresholds**: maxCost: $0.20, maxLatency: 30s, minReliability: 85%
- **LLM Thresholds**: minPromptScore: 65, minArchitectureScore: 65
- **Hints**: ["How do you ensure quality? Think about feedback loops", "After refinement, the formatter doesn't need the full conversation history", "An Evaluator creates a retry loop"]
- **Available Nodes**: executor, evaluator, router, web_search, context_gate
- **Editorial**: Evaluator loop pattern, context management between stages, quality gates

### Scenario 6: Safety Net (Architect — Advanced)
**File**: `safety-net.ts`

- **Brief**: "Build a data pipeline that gracefully handles tool failures. File R/W fails 30% of the time."
- **Description**: The system reads files, processes data, and writes results. But the File R/W tool is unreliable. Design an architecture that handles failures gracefully.
- **Type**: `architect`
- **failureSequence**: `{ nodeType: "file_rw", pattern: [true, false, true], failureMessage: "File returned corrupted/partial data" }`
- **Optimal Architecture**: Input → Executor (planner) → FileRW → FallbackRouter → [Success: Executor (processor)] [Failure: Executor (retry/alternative)] → Output
- **Thresholds**: maxCost: $0.12, maxLatency: 15s, minReliability: 85%
- **LLM Thresholds**: minPromptScore: 60, minArchitectureScore: 70
- **Hints**: ["What happens when a tool fails?", "The Fallback Router can detect tool failures", "Have a plan B for when files can't be read"]
- **Available Nodes**: executor, evaluator, router, fallback_router, web_search, file_rw, context_gate
- **Editorial**: Error handling patterns, fallback strategies, defensive architecture

### Scenario 7: Full Stack Agent (Architect — Advanced)
**File**: `full-stack-agent.ts`

- **Brief**: "Design a complex agent that handles code generation, review, testing, and deployment."
- **Description**: Given a feature request, the system must: plan the implementation, generate code, review the code, run tests (simulated via Tool), fix issues if found, and deploy. Full pipeline with quality gates.
- **Type**: `architect`
- **Optimal Architecture**: Input → Executor (planner) → Executor (coder) → Evaluator (code review) → [Pass: Executor (test runner + FileRW)] → Evaluator (test results) → [Pass: Output] [Fail: Context Gate → back to coder]
- **Thresholds**: maxCost: $0.30, maxLatency: 45s, minReliability: 80%
- **LLM Thresholds**: minPromptScore: 65, minArchitectureScore: 70
- **Hints**: ["Think about the full development lifecycle", "Code review is a quality gate", "Test failures should loop back for fixes — but watch context window size", "Where might you need to trim context?"]
- **Available Nodes**: executor, evaluator, router, fallback_router, web_search, file_rw, context_gate, tool_rag
- **Editorial**: Multi-stage pipelines, multiple quality gates, context management in long chains

---

## Step 5.2: Scenario Index (`src/data/scenarios/index.ts`)

Export all scenarios as an array and a lookup map:
```ts
export const scenarios: Scenario[] = [...];
export const scenarioMap: Record<string, Scenario> = {...};
```

---

## Step 5.3: Scenario Select Page (`src/pages/ScenarioSelect.tsx`)

Full-featured scenario selection page:

- **Header**: App title, brief description
- **Card Grid**: One card per scenario showing:
  - Title + subtitle
  - Difficulty badge (beginner/intermediate/advanced)
  - Type badge (Fixer/Architect)
  - Brief description
  - Progress badge (Not Started / Attempted / Passed / Optimal)
  - Best scores (if attempted)
  - Click → navigate to `/simulator/{scenarioId}`
- **Filter/sort**: By difficulty, by type, by status
- Responsive grid (3 cols on desktop, 2 on tablet, 1 on mobile)

---

## Step 5.4: localStorage Progress Tracking

```ts
interface ProgressStore {
  scenarios: Record<string, ScenarioProgress>;
  getProgress: (scenarioId: string) => ScenarioProgress;
  updateProgress: (scenarioId: string, update: Partial<ScenarioProgress>) => void;
  resetProgress: (scenarioId: string) => void;
}
```

Persist to localStorage key `"langgraph-sim-progress"`.

Update progress after each grading run:
- `attempts++`
- If passed: update `status` to `"passed"`, store best scores
- If passed with all scores > 90%: status = `"optimal"`
- Store `lastAttemptTimestamp`

---

## Step 5.5: Scenario Details Modal (`src/components/simulator/ScenarioDetailsModal.tsx`)

Opened by clicking the info icon in HUD:
- Full scenario description
- Expected inputs and outputs
- Constraints list
- Available node types (with icons)
- Threshold targets (cost, latency, reliability)
- LLM threshold targets

---

## Step 5.6: Editorial Modal (`src/components/simulator/Editorial.tsx`)

Full-screen modal/overlay with sections:

1. **Explanation** — Why the optimal solution works, what principles it demonstrates
2. **Common Mistakes** — List of `{ mistake, whyItFails }` with before/after descriptions
3. **Optimal Architecture** — Visual display:
   - **"Show on Canvas" button** opens a **read-only overlay canvas** (separate React Flow instance) showing the optimal node graph
   - User's architecture is preserved underneath
   - Close button returns to user's canvas
   - User's work is NEVER overwritten
4. **Optimal Code** — Hand-crafted LangGraph Python implementation (syntax-highlighted, read-only code block)
5. **Key Concepts** — Bullet list of transferable principles learned
6. **Close button** — Returns to user's working canvas with their architecture intact

### Unlock Conditions:
- Editorial is locked until 3 failed attempts on the scenario
- Show attempt counter: "Editorial unlocks after 3 attempts (1/3)"
- After unlocking: accessible via "View Editorial" button in HUD

### Read-Only Optimal Canvas:
- Separate `<ReactFlow>` instance with `nodesDraggable={false}`, `nodesConnectable={false}`, `elementsSelectable={false}`
- Uses the scenario's `optimalNodes` and `optimalEdges`
- Same node components as the main canvas but styled differently (maybe a subtle border/background difference)
- "Close" button in top-right corner
- Renders as an overlay on top of the main canvas (user's work is underneath, untouched)

---

## Step 5.7: Reset Board (`src/components/simulator/ResetConfirmDialog.tsx`)

Confirmation dialog before resetting:
- **Fixer scenarios**: Reset restores original broken architecture
- **Architect scenarios**: Reset clears to Input + Output only
- "Are you sure? This will reset your current architecture." with Cancel / Reset buttons
- After reset: clear results, reset attempt count? (No — keep attempt count)

---

## Verification Checklist — Phase 5

- [ ] All 7 scenarios playable from Scenario Select page
- [ ] Fixer scenarios: pre-built broken architecture loads correctly
- [ ] Architect scenarios: blank canvas with only Input + Output pre-placed
- [ ] Scenario cards show progress badges (Not Started / Attempted / Passed / Optimal)
- [ ] localStorage persists progress across page reloads
- [ ] Attempt counter shows after first fail: "Editorial unlocks after 3 attempts (1/3)"
- [ ] Editorial modal shows all 5 sections
- [ ] "Show on Canvas" opens optimal in separate read-only ReactFlow (user's work preserved)
- [ ] Closing optimal canvas overlay returns to user's work intact
- [ ] Reset Board: Fixer → original broken state; Architect → Input + Output only; confirmation dialog
- [ ] Scenario Details Modal shows full description, I/O, constraints, thresholds
- [ ] Info icon in HUD opens Scenario Details Modal
