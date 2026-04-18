# Phase 3: LLM-as-Judge

## Goal
Create the Enter Cloud Edge Function for LLM-based evaluation, integrate it with the frontend, and implement the evaluation lock + async result merging flow.

---

## Prerequisites
- Enter Cloud (Supabase) must be enabled
- Load the `enter_llm_integration` skill for API details
- Use the highest-capability model available

---

## Step 3.1: Edge Function (`supabase/functions/grade-solution/index.ts`)

### Request Schema (from frontend):
```ts
interface GradeRequest {
  scenarioId: string;
  scenarioBrief: string;
  scenarioDescription: string;
  expectedInputs: string;
  expectedOutputs: string;
  graph: {
    nodes: Array<{
      id: string;
      type: string;
      config: {
        model?: string;
        systemPrompt?: string;
        evaluationPrompt?: string;
        passFailCriteria?: string;
        routingPrompt?: string;
        routes?: string[];
        outputSchema?: string;
        contextGateMode?: "full_reset" | "structured_sendoff";
        handoffBrief?: string;
        kValue?: number;
      };
      connections: { incoming: string[]; outgoing: string[] };
    }>;
    edges: Array<{ source: string; target: string; sourceHandle?: string }>;
    topology: {
      totalNodes: number;
      hasCycles: boolean;
      maxToolsOnSingleExecutor: number;
      chainedExecutorsWithoutGate: number;
      hasEvaluator: boolean;
      parallelBranches: number;
    };
  };
  deterministicResults: {
    cost: number;
    latency: number;
    reliability: number;
  };
}
```

### Response Schema (from Edge Function):
```ts
interface GradeResponse {
  overall: {
    pass: boolean;
    architectureScore: number;    // 0-100
    promptScore: number;          // 0-100 (average of per-node scores)
    feedback: string;             // 2-3 sentence overall assessment
    suggestions: string[];        // Specific actionable improvements
  };
  perNode: Array<{
    nodeId: string;
    promptScore: number;          // 0-100
    feedback: string;
    issues: string[];
  }>;
  contextManagement: {
    score: number;                // 0-100
    feedback: string;
    gateDecisions: Array<{
      gateNodeId: string;
      modeChosen: string;
      appropriate: boolean;
      reason: string;
    }>;
  };
  evaluatorQuality: {
    score: number;                // 0-100
    criteriaAssessments: Array<{
      evaluatorNodeId: string;
      criteriaQuality: "strong" | "adequate" | "weak" | "empty";
      feedback: string;
    }>;
  };
}
```

### System Prompt for LLM Judge:

```
You are an expert AI systems architect evaluating a student's agent architecture design.

SCENARIO CONTEXT:
{scenarioBrief}
{scenarioDescription}

Expected inputs: {expectedInputs}
Expected outputs: {expectedOutputs}

STUDENT'S ARCHITECTURE:
{serialized graph with all node configs, prompts, connections}

DETERMINISTIC SCORES (already calculated):
Cost: ${cost}, Latency: ${latency}s, Reliability: ${reliability}%

YOUR EVALUATION TASK:
Evaluate the student's solution on four dimensions:

1. PROMPT QUALITY (per node):
   For each Brain node, evaluate whether the system/evaluation/routing prompt:
   - Clearly defines the node's role and expected behavior
   - Includes output format instructions (if applicable)
   - Contains appropriate constraints and guardrails
   - Is appropriate for the selected model's capability level
   Score each 0-100 and provide specific, constructive feedback.

2. ARCHITECTURE REASONING (overall):
   Evaluate whether the overall architecture:
   - Uses an appropriate pattern for the scenario (dispatch vs pipeline vs parallel)
   - Selects models appropriate to task complexity at each step
   - Avoids unnecessary complexity (extra nodes that don't add value)
   - Handles the scenario's specific constraints effectively
   Score 0-100 with specific suggestions.

3. CONTEXT MANAGEMENT:
   For each Context Gate node, evaluate:
   - Is the mode (Full Reset vs Structured Sendoff) appropriate for this boundary?
   - If Structured Sendoff: does the handoff brief specify what to pass and what to exclude?
   - Are there missing context gates where one should exist?

4. EVALUATOR CRITERIA:
   For each Evaluator node, assess:
   - Does the Pass/Fail Criteria define concrete, measurable conditions?
   - Are the criteria relevant to the scenario's quality requirements?
   - Would these criteria actually catch the errors this scenario cares about?

Respond in the exact JSON format specified. Be constructive but honest.
Do NOT be lenient — a weak prompt should score below 40.
An empty prompt should score 0.
```

### Edge Function Implementation:
- **Model**: Use highest-capability model from Enter Cloud LLM integration
- **Temperature**: 0.1 (consistency)
- Parse the LLM response as JSON
- Validate response schema before returning
- If LLM fails or returns invalid JSON: return a fallback response with `overall.pass: false` and feedback "Prompt analysis unavailable — please try again"

---

## Step 3.2: Frontend Integration Hook (`src/hooks/useGrading.ts`)

```ts
function useGrading() {
  // Calls deterministic engine synchronously → instant results
  // Then calls Edge Function asynchronously → LLM results arrive later
  // Returns: { runGrading, isGrading, deterministicResults, llmResults, llmError }
}
```

### Flow:
1. User clicks "Run" in HUD
2. Immediately: run `GradingEngine.gradeDeterministic()` → store results, show in Results tab
3. Immediately: lock canvas (`isEvaluating = true`)
4. Async: call `grade-solution` Edge Function with serialized graph + deterministic results
5. On LLM response:
   - Merge LLM results into store
   - **Retroactively adjust reliability**: if LLM scored evaluator criteria as "weak"/"empty", remove the +15% bonus. If LLM scored context management poorly, remove the +5% bonus. Recalculate final reliability.
   - Determine final pass/fail (all thresholds must be met)
   - Unlock canvas (`isEvaluating = false`)
6. On LLM failure:
   - Show "Prompt analysis unavailable" message in Results tab
   - Still show deterministic results
   - Unlock canvas
   - LLM-dependent bonuses remain (benefit of the doubt)

---

## Step 3.3: Score Combination Logic

Final pass/fail requires ALL of these:

1. **Deterministic reliability** >= scenario's `minReliability`
2. **Deterministic cost** <= scenario's `maxCost`
3. **Deterministic latency** <= scenario's `maxLatency`
4. **LLM prompt score** >= scenario's `llmThresholds.minPromptScore`
5. **LLM architecture score** >= scenario's `llmThresholds.minArchitectureScore`

LLM scores are **independent checks** — they don't modify deterministic reliability directly. But LLM-dependent bonuses (Evaluator Criteria +15%, Context Management +5%) can be retroactively removed, which DOES modify the deterministic reliability.

This means:
- A topologically perfect architecture with empty prompts → PASS deterministic, FAIL LLM
- A well-prompted but poorly-structured architecture → PASS LLM, FAIL deterministic
- Both must pass for overall PASS

---

## Step 3.4: Evaluation Lock Behavior

When `isEvaluating` is true:
- Canvas is read-only (no drag, no connect, no delete)
- Semi-transparent dimming overlay on canvas
- "Evaluating..." spinner shown in HUD
- Undo/Redo buttons disabled
- Node palette drag disabled
- Inspector fields disabled
- Run button disabled

---

## Step 3.5: Stale Results

After any graph modification while results exist:
- `resultsStale = true`
- Results tab shows "previous run" label with dimmed styling
- A "Re-run" prompt appears in the Results tab

---

## Verification Checklist — Phase 3

- [ ] Edge Function deploys and responds correctly
- [ ] Deterministic results appear instantly on Run
- [ ] Canvas locks during evaluation (read-only, dimming overlay)
- [ ] Canvas unlocks when LLM feedback arrives
- [ ] LLM failure: graceful fallback with "Prompt analysis unavailable" message
- [ ] LLM-dependent bonuses retroactively removed if LLM scores poorly
- [ ] Final pass/fail requires all thresholds met
- [ ] Stale results: after graph modification, Results tab dims with "previous run" label
- [ ] Two different valid architectures for same scenario can both pass thresholds
