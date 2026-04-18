import type { SimNode, SimEdge, Scenario, DeterministicResults } from "@/types/simulator";
import { analyzeTopology } from "./analyzers/TopologyAnalyzer";
import { calculateCost } from "./analyzers/CostCalculator";
import { analyzeModelFit } from "./analyzers/ModelFitAnalyzer";
import { analyzeSchemas } from "./analyzers/SchemaAnalyzer";
import { modelMap } from "@/data/models";
import { getAdjacencyList, findInputNode, findOutputNode } from "./graphUtils";

const TOOL_LATENCIES: Record<string, number> = {
  web_search: 1.5,
  file_rw: 0.5,
  tool_rag: 1.0,
  context_gate: 0.1,
  fallback_router: 0.05,
};

export function gradeDeterministic(
  nodes: SimNode[],
  edges: SimEdge[],
  scenario: Scenario
): DeterministicResults {
  const bonuses: Array<{ label: string; value: number }> = [];
  const penalties: Array<{ label: string; value: number }> = [];
  const warnings: string[] = [];

  const topo = analyzeTopology(nodes, edges);
  const costAnalysis = calculateCost(nodes, edges);
  const modelFit = analyzeModelFit(nodes);
  const schemaAnalysis = analyzeSchemas(nodes);

  // --- Reliability ---
  let reliability = 60;

  // Instant fail checks
  if (topo.cyclesWithoutEvaluator.length > 0) {
    penalties.push({ label: "Cycle without Evaluator (infinite loop)", value: -60 });
    reliability = 0;
    warnings.push("Architecture has a cycle without an Evaluator — this creates an infinite loop");
    return { cost: costAnalysis.totalCost, latency: 0, reliability: 0, bonuses, penalties, warnings };
  }

  if (!topo.isInputToOutputConnected) {
    penalties.push({ label: "No path from Input to Output", value: -60 });
    reliability = 0;
    warnings.push("No connected path from Input to Output — architecture is broken");
    return { cost: costAnalysis.totalCost, latency: 0, reliability: 0, bonuses, penalties, warnings };
  }

  // Bonuses
  if (topo.evaluatorCount > 0) {
    const evalBonus = topo.evaluatorCount === 1 ? 25 : topo.evaluatorCount === 2 ? 35 : 37 + (topo.evaluatorCount - 3) * 2;
    const capped = Math.min(evalBonus, 40);
    bonuses.push({ label: `Evaluator(s) present (${topo.evaluatorCount})`, value: capped });
    reliability += capped;
  }

  if (schemaAnalysis.reliabilityBonus > 0) {
    bonuses.push({ label: `Output schemas (${schemaAnalysis.nodesWithSchema.length} nodes)`, value: schemaAnalysis.reliabilityBonus });
    reliability += schemaAnalysis.reliabilityBonus;
  }

  if (topo.hasContextGate) {
    bonuses.push({ label: "Context Gate present", value: 5 });
    reliability += 5;
  }

  if (modelFit.overallFit >= 80) {
    bonuses.push({ label: "Good model-task fit", value: 5 });
    reliability += 5;
  }

  // LLM-dependent bonuses (added optimistically)
  const evaluators = nodes.filter((n) => n.type === "evaluator");
  const hasEvalCriteria = evaluators.some((n) => n.data.passFailCriteria && n.data.passFailCriteria.trim().length > 10);
  if (hasEvalCriteria) {
    bonuses.push({ label: "Evaluator criteria (pending LLM)", value: 15 });
    reliability += 15;
  }

  const gates = nodes.filter((n) => n.type === "context_gate" && n.data.contextGateMode);
  if (gates.length > 0) {
    bonuses.push({ label: "Context management (pending LLM)", value: 5 });
    reliability += 5;
  }

  // Penalties
  const toolPenalty = calculateToolPenalty(topo.maxToolsOnSingleExecutor);
  if (toolPenalty > 0) {
    penalties.push({ label: `Excessive tools on Executor (${topo.maxToolsOnSingleExecutor})`, value: -toolPenalty });
    reliability -= toolPenalty;
    warnings.push(`One Executor has ${topo.maxToolsOnSingleExecutor} tools attached — consider distributing`);
  }

  if (topo.chainedExecutorsWithoutGate > 2) {
    const chainPenalty = (topo.chainedExecutorsWithoutGate - 2) * 5;
    penalties.push({ label: `Chained Executors without Context Gate (${topo.chainedExecutorsWithoutGate})`, value: -chainPenalty });
    reliability -= chainPenalty;
    warnings.push("Long chain of Executors without Context Gate — risk of context overflow");
  }

  if (topo.disconnectedNodes.length > 0) {
    const discPenalty = topo.disconnectedNodes.length * 2;
    penalties.push({ label: `Disconnected nodes (${topo.disconnectedNodes.length})`, value: -discPenalty });
    reliability -= discPenalty;
  }

  const noModelNodes = nodes.filter((n) => ["executor", "evaluator", "router"].includes(n.type) && !n.data.model);
  if (noModelNodes.length > 0) {
    const modelPenalty = noModelNodes.length * 10;
    penalties.push({ label: `Missing model (${noModelNodes.length} nodes)`, value: -modelPenalty });
    reliability -= modelPenalty;
  }

  // Failure sequence without fallback router
  if (scenario.failureSequence) {
    const hasFallback = nodes.some((n) => n.type === "fallback_router");
    if (!hasFallback) {
      penalties.push({ label: "Tool failures without Fallback Router", value: -10 });
      reliability -= 10;
      warnings.push("This scenario has tool failures but no Fallback Router to handle them");
    }
  }

  // Model fit warnings
  for (const w of modelFit.warnings) warnings.push(w.message);
  for (const e of schemaAnalysis.schemaValidationErrors) warnings.push(e.error);

  reliability = Math.max(0, Math.min(100, reliability));

  // --- Latency ---
  const latency = calculateLatency(nodes, edges);

  return {
    cost: Math.round(costAnalysis.totalCost * 10000) / 10000,
    latency: Math.round(latency * 10) / 10,
    reliability: Math.round(reliability),
    bonuses,
    penalties,
    warnings,
  };
}

function calculateToolPenalty(toolCount: number): number {
  if (toolCount < 10) return 0;
  // Graduated: 10=15%, 11=18%, 12=21%, etc.
  return 15 + (toolCount - 10) * 3;
}

function calculateLatency(nodes: SimNode[], edges: SimEdge[]): number {
  const { forward } = getAdjacencyList(nodes, edges);
  const inputNode = findInputNode(nodes);
  const outputNode = findOutputNode(nodes);
  if (!inputNode || !outputNode) return 0;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const visited = new Set<string>();
  const memo = new Map<string, number>();

  function getLatency(nodeId: string): number {
    if (memo.has(nodeId)) return memo.get(nodeId)!;
    if (visited.has(nodeId)) return 0; // cycle
    visited.add(nodeId);

    const node = nodeMap.get(nodeId);
    if (!node) return 0;

    let nodeLatency = 0;

    if (["executor", "evaluator", "router"].includes(node.type)) {
      const model = node.data.model ? modelMap[node.data.model] : null;
      nodeLatency = model?.latencyPerCall ?? 2;
    } else if (TOOL_LATENCIES[node.type]) {
      nodeLatency = TOOL_LATENCIES[node.type];
    }

    const children = forward[nodeId] ?? [];
    if (children.length === 0) {
      memo.set(nodeId, nodeLatency);
      return nodeLatency;
    }

    // If this is a router with multiple outputs, parallel = max
    const isRouter = node.type === "router";
    const childLatencies = children.map((c) => getLatency(c));

    const downstream = isRouter && childLatencies.length > 1
      ? Math.max(...childLatencies) // parallel
      : Math.max(...childLatencies); // sequential (longest path)

    // Check if node is in a loop with evaluator
    const isEval = node.type === "evaluator";
    const multiplier = isEval ? 3 : 1;

    const total = nodeLatency * multiplier + downstream;
    memo.set(nodeId, total);
    visited.delete(nodeId);
    return total;
  }

  return getLatency(inputNode.id);
}

export class GradingEngine {
  static computeLiveMetrics(nodes: SimNode[], edges: SimEdge[], scenario: Scenario) {
    const results = gradeDeterministic(nodes, edges, scenario);
    return {
      cost: results.cost,
      latency: results.latency,
      reliability: results.reliability,
      breakdown: [
        ...results.bonuses.map((b) => ({ label: b.label, value: b.value })),
        ...results.penalties.map((p) => ({ label: p.label, value: p.value })),
      ],
    };
  }
}
