import type { Scenario } from "@/types/simulator";

export const contentMachine: Scenario = {
  id: "content-machine",
  title: "Content Machine",
  subtitle: "Quality-gated content pipeline",
  difficulty: "intermediate",
  type: "architect",
  brief: "Build a content generation pipeline with quality checks and iterative refinement.",
  description: "Generate a blog post, evaluate quality, refine if needed via Evaluator loop, then format for publication.",
  expectedInputs: "Blog post topic and target audience",
  expectedOutputs: "Polished, publication-ready blog post",
  constraints: ["Must include quality evaluation loop", "Max 3 refinement iterations"],
  availableNodeTypes: ["executor", "evaluator", "router", "web_search", "context_gate"],
  initialNodes: [
    { id: "input-1", type: "input", position: { x: 50, y: 200 }, data: { label: "Input", locked: true } },
    { id: "output-1", type: "output", position: { x: 900, y: 200 }, data: { label: "Output", locked: true } },
  ],
  initialEdges: [],
  optimalNodes: [],
  optimalEdges: [],
  thresholds: { maxCost: 0.20, maxLatency: 30, minReliability: 85 },
  llmThresholds: { minPromptScore: 65, minArchitectureScore: 65 },
  hints: ["Think about feedback loops for quality", "After refinement, the formatter does not need full history", "An Evaluator creates a retry loop"],
  editorial: {
    explanation: "Writer produces content, Evaluator checks quality. On fail, loops back. On pass, Context Gate trims before formatting.",
    commonMistakes: [
      { mistake: "No quality gate", whyItFails: "No way to catch bad content" },
      { mistake: "No Context Gate before formatting", whyItFails: "Formatter gets all drafts, wasting context" },
    ],
    optimalCode: "def write(state): return {'draft': llm.invoke(prompt + state['topic'])}\ndef evaluate(state): return {'pass': check_quality(state['draft'])}",
    keyConcepts: ["Evaluator loop pattern", "Context management", "Quality gates"],
  },
};
