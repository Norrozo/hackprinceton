import type { SimNode, SimEdge } from "@/types/simulator";
import { detectCycles, isReachable, getDisconnectedNodes, getParallelBranches, getChainedExecutorsWithoutGate, getMaxToolsOnExecutor, findInputNode, findOutputNode } from "../graphUtils";

export interface TopologyAnalysis {
  totalNodes: number;
  totalEdges: number;
  hasCycles: boolean;
  cycles: string[][];
  cyclesWithEvaluator: string[][];
  cyclesWithoutEvaluator: string[][];
  parallelBranches: number;
  hasEvaluator: boolean;
  evaluatorCount: number;
  hasContextGate: boolean;
  disconnectedNodes: string[];
  chainedExecutorsWithoutGate: number;
  maxToolsOnSingleExecutor: number;
  isInputToOutputConnected: boolean;
}

export function analyzeTopology(nodes: SimNode[], edges: SimEdge[]): TopologyAnalysis {
  const cycles = detectCycles(nodes, edges);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const cyclesWithEvaluator = cycles.filter((c) =>
    c.some((id) => nodeMap.get(id)?.type === "evaluator")
  );
  const cyclesWithoutEvaluator = cycles.filter(
    (c) => !c.some((id) => nodeMap.get(id)?.type === "evaluator")
  );

  const inputNode = findInputNode(nodes);
  const outputNode = findOutputNode(nodes);
  const connected = inputNode && outputNode
    ? isReachable(nodes, edges, inputNode.id, outputNode.id)
    : false;

  return {
    totalNodes: nodes.length,
    totalEdges: edges.length,
    hasCycles: cycles.length > 0,
    cycles,
    cyclesWithEvaluator,
    cyclesWithoutEvaluator,
    parallelBranches: getParallelBranches(nodes, edges),
    hasEvaluator: nodes.some((n) => n.type === "evaluator"),
    evaluatorCount: nodes.filter((n) => n.type === "evaluator").length,
    hasContextGate: nodes.some((n) => n.type === "context_gate"),
    disconnectedNodes: getDisconnectedNodes(nodes, edges),
    chainedExecutorsWithoutGate: getChainedExecutorsWithoutGate(nodes, edges),
    maxToolsOnSingleExecutor: getMaxToolsOnExecutor(nodes, edges),
    isInputToOutputConnected: connected,
  };
}
