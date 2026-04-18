import type { SimNode } from "@/types/simulator";
import { modelMap } from "@/data/models";

export interface ModelFitWarning {
  nodeId: string;
  message: string;
  severity: "info" | "warning" | "error";
}

export function analyzeModelFit(nodes: SimNode[]): { warnings: ModelFitWarning[]; overallFit: number } {
  const warnings: ModelFitWarning[] = [];
  const brainNodes = nodes.filter((n) => ["executor", "evaluator", "router"].includes(n.type));

  let goodFitCount = 0;

  for (const node of brainNodes) {
    if (!node.data.model) {
      warnings.push({ nodeId: node.id, message: `${node.data.label}: No model selected`, severity: "error" });
      continue;
    }

    const model = modelMap[node.data.model];
    if (!model) {
      warnings.push({ nodeId: node.id, message: `${node.data.label}: Unknown model`, severity: "error" });
      continue;
    }

    if (node.type === "router" && model.tier === "flagship") {
      warnings.push({
        nodeId: node.id,
        message: `${node.data.label}: Flagship model for routing — consider a smaller model`,
        severity: "warning",
      });
    } else if (node.type === "executor" && model.tier === "micro") {
      warnings.push({
        nodeId: node.id,
        message: `${node.data.label}: Micro model may lack capability for processing tasks`,
        severity: "warning",
      });
    } else {
      goodFitCount++;
    }
  }

  const overallFit = brainNodes.length > 0 ? Math.round((goodFitCount / brainNodes.length) * 100) : 100;
  return { warnings, overallFit };
}
