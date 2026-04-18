import type { Scenario } from "@/types/simulator";

export const fullStackAgent: Scenario = {
  id: "full-stack-agent",
  title: "Full Stack Agent",
  subtitle: "Code gen + review + test pipeline",
  difficulty: "advanced",
  type: "architect",
  brief: "Design a complex agent that handles code generation, review, testing, and deployment.",
  description: "Plan, generate code, review, test, fix issues, and produce final implementation. Full pipeline with quality gates.",
  expectedInputs: "Feature request description",
  expectedOutputs: "Complete implementation with code and tests",
  constraints: ["Must include code review gate", "Must handle test failures", "Must manage context"],
  availableNodeTypes: ["executor", "evaluator", "router", "fallback_router", "web_search", "file_rw", "context_gate", "tool_rag"],
  initialNodes: [
    { id: "input-1", type: "input", position: { x: 50, y: 300 }, data: { label: "Input", locked: true } },
    { id: "output-1", type: "output", position: { x: 1100, y: 300 }, data: { label: "Output", locked: true } },
  ],
  initialEdges: [],
  optimalNodes: [],
  optimalEdges: [],
  thresholds: { maxCost: 0.30, maxLatency: 45, minReliability: 80 },
  llmThresholds: { minPromptScore: 65, minArchitectureScore: 70 },
  hints: ["Think about the full dev lifecycle", "Code review is a quality gate", "Test failures should loop back", "Where do you need to trim context?"],
  editorial: {
    explanation: "Multi-stage pipeline with two quality gates and context management.",
    commonMistakes: [
      { mistake: "No context gate", whyItFails: "Context window overflows in long chains" },
      { mistake: "Only one quality gate", whyItFails: "Code review and test evaluation are different checks" },
    ],
    optimalCode: "def plan(state): return {'plan': llm.invoke(state['request'])}\ndef code(state): return {'code': llm.invoke(state['plan'])}\ndef review(state): return {'pass': check_code(state['code'])}",
    keyConcepts: ["Multi-stage pipeline", "Multiple quality gates", "Context management"],
  },
};
