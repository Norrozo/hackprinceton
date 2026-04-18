import type { SimNode } from "@/types/simulator";

export interface SchemaAnalysis {
  nodesWithSchema: string[];
  nodesWithoutSchema: string[];
  schemaValidationErrors: Array<{ nodeId: string; error: string }>;
  reliabilityBonus: number;
}

export function analyzeSchemas(nodes: SimNode[]): SchemaAnalysis {
  const brainNodes = nodes.filter((n) => ["executor", "evaluator", "router"].includes(n.type));
  const nodesWithSchema: string[] = [];
  const nodesWithoutSchema: string[] = [];
  const schemaValidationErrors: Array<{ nodeId: string; error: string }> = [];

  for (const node of brainNodes) {
    if (node.data.outputSchema && node.data.outputSchema.trim()) {
      try {
        JSON.parse(node.data.outputSchema);
        nodesWithSchema.push(node.id);
      } catch {
        schemaValidationErrors.push({ nodeId: node.id, error: `${node.data.label}: Invalid JSON schema` });
      }
    } else {
      nodesWithoutSchema.push(node.id);
    }
  }

  // +3% per schema, max +15%
  const reliabilityBonus = Math.min(nodesWithSchema.length * 3, 15);

  return { nodesWithSchema, nodesWithoutSchema, schemaValidationErrors, reliabilityBonus };
}
