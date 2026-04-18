export type NodeCategory = "brain" | "tool" | "control" | "io";

export type SimNodeType =
  | "input"
  | "output"
  | "executor"
  | "evaluator"
  | "router"
  | "fallback_router"
  | "context_gate"
  | "web_search"
  | "file_rw"
  | "tool_rag";

export interface ModelDef {
  id: string;
  name: string;
  provider: string;
  costPer1kTokens: number;
  latencyPerCall: number;
  contextWindow: number;
  capabilities: string[];
  tier: "flagship" | "mid" | "small" | "micro";
}

export interface NodeConfig {
  label: string;
  model?: string;
  systemPrompt?: string;
  evaluationPrompt?: string;
  passFailCriteria?: string;
  routingPrompt?: string;
  routes?: string[];
  outputSchema?: string;
  contextGateMode?: "full_reset" | "structured_sendoff" | null;
  handoffBrief?: string;
  kValue?: number;
  tools?: string[];
  locked?: boolean;
}

export interface SimNode {
  id: string;
  type: SimNodeType;
  position: { x: number; y: number };
  data: NodeConfig;
}

export interface SimEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  animated?: boolean;
}

export interface Scenario {
  id: string;
  title: string;
  subtitle: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  type: "fixer" | "architect";
  brief: string;
  description: string;
  expectedInputs: string;
  expectedOutputs: string;
  constraints: string[];
  availableNodeTypes: SimNodeType[];
  initialNodes: SimNode[];
  initialEdges: SimEdge[];
  optimalNodes: SimNode[];
  optimalEdges: SimEdge[];
  thresholds: {
    maxCost: number;
    maxLatency: number;
    minReliability: number;
  };
  llmThresholds: {
    minPromptScore: number;
    minArchitectureScore: number;
  };
  hints: string[];
  editorial: {
    explanation: string;
    commonMistakes: Array<{ mistake: string; whyItFails: string }>;
    optimalCode: string;
    keyConcepts: string[];
  };
  failureSequence?: {
    nodeType: string;
    pattern: boolean[];
    failureMessage: string;
  };
}

export interface DeterministicResults {
  cost: number;
  latency: number;
  reliability: number;
  bonuses: Array<{ label: string; value: number }>;
  penalties: Array<{ label: string; value: number }>;
  warnings: string[];
}

export interface LLMResults {
  overall: {
    pass: boolean;
    architectureScore: number;
    promptScore: number;
    feedback: string;
    suggestions: string[];
  };
  perNode: Array<{
    nodeId: string;
    promptScore: number;
    feedback: string;
    issues: string[];
  }>;
  contextManagement: {
    score: number;
    feedback: string;
    gateDecisions: Array<{
      gateNodeId: string;
      modeChosen: string;
      appropriate: boolean;
      reason: string;
    }>;
  };
  evaluatorQuality: {
    score: number;
    criteriaAssessments: Array<{
      evaluatorNodeId: string;
      criteriaQuality: "strong" | "adequate" | "weak" | "empty";
      feedback: string;
    }>;
  };
}

export interface ScenarioProgress {
  scenarioId: string;
  status: "not_started" | "attempted" | "passed" | "optimal";
  attempts: number;
  bestDeterministicScore: number | null;
  bestLLMScore: number | null;
  lastAttemptTimestamp: number | null;
}

export interface HistoryEntry {
  nodes: SimNode[];
  edges: SimEdge[];
  timestamp: number;
}

export interface NodeTypeMeta {
  type: SimNodeType;
  displayName: string;
  category: NodeCategory;
  icon: string;
  description: string;
  maxIncoming: number;
  maxOutgoing: number;
  defaultConfig: Partial<NodeConfig>;
}
