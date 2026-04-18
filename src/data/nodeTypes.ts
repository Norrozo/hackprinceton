import type { NodeTypeMeta, SimNodeType } from "@/types/simulator";

export const nodeTypeMeta: Record<SimNodeType, NodeTypeMeta> = {
  input: {
    type: "input",
    displayName: "Input",
    category: "io",
    icon: "LogIn",
    description: "Entry point for data",
    maxIncoming: 0,
    maxOutgoing: 5,
    defaultConfig: { label: "Input", locked: true },
  },
  output: {
    type: "output",
    displayName: "Output",
    category: "io",
    icon: "LogOut",
    description: "Final output destination",
    maxIncoming: 5,
    maxOutgoing: 0,
    defaultConfig: { label: "Output", locked: true },
  },
  executor: {
    type: "executor",
    displayName: "Executor",
    category: "brain",
    icon: "Brain",
    description: "LLM-powered processing node",
    maxIncoming: 5,
    maxOutgoing: 5,
    defaultConfig: { label: "Executor", model: "", systemPrompt: "", outputSchema: "" },
  },
  evaluator: {
    type: "evaluator",
    displayName: "Evaluator",
    category: "brain",
    icon: "CheckCircle",
    description: "Quality gate with pass/fail",
    maxIncoming: 5,
    maxOutgoing: 2,
    defaultConfig: { label: "Evaluator", model: "", evaluationPrompt: "", passFailCriteria: "" },
  },
  router: {
    type: "router",
    displayName: "Router",
    category: "control",
    icon: "GitBranch",
    description: "Routes to different paths",
    maxIncoming: 5,
    maxOutgoing: 10,
    defaultConfig: { label: "Router", model: "", routingPrompt: "", routes: ["Route A", "Route B"] },
  },
  fallback_router: {
    type: "fallback_router",
    displayName: "Fallback Router",
    category: "control",
    icon: "ShieldAlert",
    description: "Success/failure branching",
    maxIncoming: 5,
    maxOutgoing: 2,
    defaultConfig: { label: "Fallback Router" },
  },
  context_gate: {
    type: "context_gate",
    displayName: "Context Gate",
    category: "control",
    icon: "Filter",
    description: "Context boundary control",
    maxIncoming: 5,
    maxOutgoing: 5,
    defaultConfig: { label: "Context Gate", contextGateMode: null, handoffBrief: "" },
  },
  web_search: {
    type: "web_search",
    displayName: "Web Search",
    category: "tool",
    icon: "Search",
    description: "Search the web for data",
    maxIncoming: 5,
    maxOutgoing: 5,
    defaultConfig: { label: "Web Search" },
  },
  file_rw: {
    type: "file_rw",
    displayName: "File R/W",
    category: "tool",
    icon: "FileText",
    description: "Read/write files",
    maxIncoming: 5,
    maxOutgoing: 5,
    defaultConfig: { label: "File R/W" },
  },
  tool_rag: {
    type: "tool_rag",
    displayName: "Tool RAG",
    category: "tool",
    icon: "Database",
    description: "Retrieval-augmented generation",
    maxIncoming: 5,
    maxOutgoing: 5,
    defaultConfig: { label: "Tool RAG", kValue: 5 },
  },
};

export const paletteNodeTypes: SimNodeType[] = [
  "executor",
  "evaluator",
  "router",
  "fallback_router",
  "context_gate",
  "web_search",
  "file_rw",
  "tool_rag",
];

/** Validate if a connection between two node types is allowed */
export function isConnectionValid(
  sourceType: SimNodeType,
  targetType: SimNodeType
): { valid: boolean; reason?: string } {
  if (sourceType === "output") {
    return { valid: false, reason: "Output node cannot have outgoing connections" };
  }
  if (targetType === "input") {
    return { valid: false, reason: "Input node cannot have incoming connections" };
  }
  return { valid: true };
}
