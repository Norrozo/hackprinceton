import type { Scenario } from "@/types/simulator";

export const triageNurse: Scenario = {
  id: "triage-nurse",
  title: "Triage Nurse",
  subtitle: "Support ticket dispatcher",
  difficulty: "intermediate",
  type: "architect",
  brief: "Build a support ticket router that categorizes and dispatches to specialist agents.",
  description: "Incoming support tickets need to be categorized and routed to specialist Executors. Design a clean dispatch pattern.",
  expectedInputs: "Support tickets with subject and body",
  expectedOutputs: "Specialist-appropriate responses",
  constraints: ["Must handle billing, technical, and general queries"],
  availableNodeTypes: ["executor", "evaluator", "router", "web_search", "file_rw", "context_gate", "tool_rag"],
  initialNodes: [
    { id: "input-1", type: "input", position: { x: 50, y: 250 }, data: { label: "Input", locked: true } },
    { id: "output-1", type: "output", position: { x: 800, y: 250 }, data: { label: "Output", locked: true } },
  ],
  initialEdges: [],
  optimalNodes: [],
  optimalEdges: [],
  thresholds: { maxCost: 0.10, maxLatency: 10, minReliability: 80 },
  llmThresholds: { minPromptScore: 60, minArchitectureScore: 65 },
  hints: ["Think about how to categorize tickets", "Each category needs a specialist", "A Router dispatches to multiple paths"],
  editorial: {
    explanation: "The dispatch pattern: a Router classifies tickets, then sends to the appropriate specialist.",
    commonMistakes: [
      { mistake: "Sending all tickets through all agents", whyItFails: "Wastes cost and latency" },
      { mistake: "Using a flagship model for the Router", whyItFails: "Simple classification needs a smaller model" },
    ],
    optimalCode: "def route_ticket(state):\n    category = classifier.invoke(state['ticket'])\n    return {'route': category}",
    keyConcepts: ["Dispatch pattern", "Single-responsibility agents", "Model right-sizing"],
  },
};
