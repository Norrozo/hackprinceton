import type { SimNode, SimEdge } from "@/types/simulator";
import { modelMap } from "@/data/models";
import { detectCycles } from "../graphUtils";

export interface CostAnalysis {
  totalCost: number;
  perNodeCost: Array<{ nodeId: string; cost: number; breakdown: string }>;
}

const TOKEN_ESTIMATES: Record<string, number> = {
  executor: 2000,
  evaluator: 1500,
  router: 500,
};

const TOOL_COSTS: Record<string, number> = {
  web_search: 0.005,
  file_rw: 0.001,
  tool_rag: 0.003,
};

export function calculateCost(nodes: SimNode[], edges: SimEdge[]): CostAnalysis {
  const cycles = detectCycles(nodes, edges);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Find nodes in evaluator loops (loop 3x)
  const loopNodeIds = new Set<string>();
  for (const cycle of cycles) {
    if (cycle.some((id) => nodeMap.get(id)?.type === "evaluator")) {
      cycle.forEach((id) => loopNodeIds.add(id));
    }
  }

  const perNodeCost: CostAnalysis["perNodeCost"] = [];
  let totalCost = 0;

  for (const node of nodes) {
    let cost = 0;
    let breakdown = "";
    const loopMultiplier = loopNodeIds.has(node.id) ? 3 : 1;

    if (node.type === "executor" || node.type === "evaluator" || node.type === "router") {
      const model = node.data.model ? modelMap[node.data.model] : null;
      if (model) {
        const tokens = TOKEN_ESTIMATES[node.type] ?? 1000;
        cost = (model.costPer1kTokens * tokens) / 1000;
        breakdown = `${model.name}: ${tokens} tokens @ $${model.costPer1kTokens}/1k`;
      } else {
        breakdown = "No model selected";
      }
    } else if (TOOL_COSTS[node.type]) {
      cost = TOOL_COSTS[node.type];
      if (node.type === "tool_rag") {
        cost *= (node.data.kValue ?? 5);
        breakdown = `RAG: k=${node.data.kValue ?? 5} @ $0.003/call`;
      } else {
        breakdown = `${node.type}: $${cost}/call`;
      }
    }

    cost *= loopMultiplier;
    if (loopMultiplier > 1) breakdown += ` (x${loopMultiplier} loop)`;

    totalCost += cost;
    perNodeCost.push({ nodeId: node.id, cost, breakdown });
  }

  return { totalCost, perNodeCost };
}
