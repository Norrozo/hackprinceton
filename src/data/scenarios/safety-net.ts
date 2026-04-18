import type { Scenario } from "@/types/simulator";

export const safetyNet: Scenario = {
  id: "safety-net",
  title: "Safety Net",
  subtitle: "Handling tool failures",
  difficulty: "advanced",
  type: "architect",
  brief: "Build a data pipeline that gracefully handles tool failures. File R/W fails 30% of the time.",
  description: "The File R/W tool is unreliable. Design an architecture that detects failures and has a recovery strategy.",
  expectedInputs: "File paths and processing instructions",
  expectedOutputs: "Processed data or graceful failure report",
  constraints: ["File R/W fails 30% of the time", "Must detect and handle failures"],
  availableNodeTypes: ["executor", "evaluator", "router", "fallback_router", "web_search", "file_rw", "context_gate"],
  initialNodes: [
    { id: "input-1", type: "input", position: { x: 50, y: 250 }, data: { label: "Input", locked: true } },
    { id: "output-1", type: "output", position: { x: 900, y: 250 }, data: { label: "Output", locked: true } },
  ],
  initialEdges: [],
  optimalNodes: [],
  optimalEdges: [],
  thresholds: { maxCost: 0.12, maxLatency: 15, minReliability: 85 },
  llmThresholds: { minPromptScore: 60, minArchitectureScore: 70 },
  hints: ["What happens when a tool fails?", "The Fallback Router detects tool failures", "Have a plan B"],
  failureSequence: {
    nodeType: "file_rw",
    pattern: [true, false, true],
    failureMessage: "File returned corrupted/partial data",
  },
  editorial: {
    explanation: "After a potentially failing tool, use a Fallback Router that branches on success/failure.",
    commonMistakes: [
      { mistake: "No error handling", whyItFails: "Corrupted data flows through the pipeline" },
      { mistake: "Using Evaluator instead of Fallback Router", whyItFails: "Evaluators check quality, not tool failure" },
    ],
    optimalCode: "def read_file(state):\n    try: return {'data': file_tool.read(state['path']), 'success': True}\n    except: return {'success': False}",
    keyConcepts: ["Fallback Router pattern", "Error handling", "Graceful degradation"],
  },
};
