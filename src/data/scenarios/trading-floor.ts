import type { Scenario } from "@/types/simulator";

export const tradingFloor: Scenario = {
  id: "trading-floor",
  title: "Trading Floor",
  subtitle: "Parallel financial analysis",
  difficulty: "intermediate",
  type: "architect",
  brief: "Design a financial analysis pipeline that processes market data in parallel.",
  description: "Simultaneously analyze sentiment, technicals, and fundamentals, then synthesize into a recommendation.",
  expectedInputs: "Stock ticker symbol and market data",
  expectedOutputs: "Investment recommendation with combined analysis",
  constraints: ["Analyses must run in parallel", "Synthesis must combine all perspectives"],
  availableNodeTypes: ["executor", "evaluator", "router", "web_search", "file_rw", "context_gate", "tool_rag"],
  initialNodes: [
    { id: "input-1", type: "input", position: { x: 50, y: 250 }, data: { label: "Input", locked: true } },
    { id: "output-1", type: "output", position: { x: 900, y: 250 }, data: { label: "Output", locked: true } },
  ],
  initialEdges: [],
  optimalNodes: [],
  optimalEdges: [],
  thresholds: { maxCost: 0.15, maxLatency: 8, minReliability: 75 },
  llmThresholds: { minPromptScore: 55, minArchitectureScore: 60 },
  hints: ["These analyses are independent - can they run in parallel?", "Different analyses need different data sources", "The final step combines all analyses"],
  editorial: {
    explanation: "The scatter-gather pattern: Router dispatches to parallel analysis branches. Latency = max(branches), not sum.",
    commonMistakes: [
      { mistake: "Running all analyses sequentially", whyItFails: "Triples the latency unnecessarily" },
      { mistake: "Using one giant Executor", whyItFails: "Loses specialized prompts and parallel execution" },
    ],
    optimalCode: "def dispatch(state): return {'branches': ['sentiment', 'technical', 'fundamental']}\ndef synthesize(state): return {'recommendation': combine_analyses(state)}",
    keyConcepts: ["Scatter-gather pattern", "Parallel execution", "Latency optimization"],
  },
};
