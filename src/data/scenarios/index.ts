import type { Scenario } from "@/types/simulator";

// Placeholder scenario for Phase 1 testing — full scenarios added in Phase 5
export const demoScenario: Scenario = {
  id: "demo",
  title: "Demo Sandbox",
  subtitle: "Explore all node types",
  difficulty: "beginner",
  type: "architect",
  brief: "A free sandbox to explore node types and build any architecture.",
  description: "Use this sandbox to experiment with all available node types. Drag nodes from the palette, connect them, and configure their settings in the inspector panel.",
  expectedInputs: "Any user input",
  expectedOutputs: "Any processed output",
  constraints: [],
  availableNodeTypes: ["executor", "evaluator", "router", "fallback_router", "context_gate", "web_search", "file_rw", "tool_rag"],
  initialNodes: [
    { id: "input-1", type: "input", position: { x: 50, y: 200 }, data: { label: "Input", locked: true } },
    { id: "output-1", type: "output", position: { x: 700, y: 200 }, data: { label: "Output", locked: true } },
  ],
  initialEdges: [],
  optimalNodes: [],
  optimalEdges: [],
  thresholds: { maxCost: 1, maxLatency: 60, minReliability: 50 },
  llmThresholds: { minPromptScore: 40, minArchitectureScore: 40 },
  hints: ["Try connecting the Input to an Executor, then to the Output.", "Experiment with different model selections.", "Add an Evaluator to create a quality gate."],
  editorial: {
    explanation: "",
    commonMistakes: [],
    optimalCode: "",
    keyConcepts: [],
  },
};

export const scenarios: Scenario[] = [demoScenario];

export const scenarioMap: Record<string, Scenario> = Object.fromEntries(
  scenarios.map((s) => [s.id, s])
);
